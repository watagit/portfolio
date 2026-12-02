#!/usr/bin/env node
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { chromium } from "@playwright/test";

const USAGE = `usage (via verify.sh drive RUN_ID ...):
  snap  --name N [--path /] [--viewport 1280x800]
        writes N.aria.yml, N.png (full page), N.network.json; exits 1 on console errors or failed same-origin requests
  probe --name N --js "<expression>" [--path /] [--viewport WxH]
        evaluates the expression in the page, prints and writes N.probe.json
  asset --name N --js "<expression returning a URL>" [--path /]
        resolves the URL the page references, fetches it outside the page, writes status/type/bytes to N.asset.json; exits 1 unless 200
  popup --name N --link "<accessible name>" [--path /] [--viewport WxH]
        clicks the link with external requests blocked, writes the new tab's navigation target to N.popup.json`;

const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: {
    name: { type: "string" },
    path: { type: "string", default: "/" },
    viewport: { type: "string", default: "1280x800" },
    js: { type: "string" },
    link: { type: "string" },
  },
});

const base = process.env.VERIFY_URL;
const out = process.env.VERIFY_OUT;
const [cmd] = positionals;
if (!base || !out || !cmd || !values.name) {
  console.error(USAGE);
  process.exit(2);
}
mkdirSync(out, { recursive: true });
const file = (ext) => join(out, `${values.name}.${ext}`);
const [width, height] = values.viewport.split("x").map(Number);
const origin = new URL(base).origin;

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width, height } });
const blockedNavigations = [];
await context.route(
  (url) => url.origin !== origin,
  (route) => {
    if (route.request().isNavigationRequest())
      blockedNavigations.push(route.request().url());
    return route.abort();
  },
);
const page = await context.newPage();

const consoleErrors = [];
const failed = [];
page.on("console", (m) => m.type() === "error" && consoleErrors.push(m.text()));
page.on("requestfailed", (r) => {
  if (new URL(r.url()).origin === origin)
    failed.push({ url: r.url(), error: r.failure()?.errorText });
});
page.on("response", (r) => {
  if (new URL(r.url()).origin === origin && r.status() >= 400)
    failed.push({ url: r.url(), status: r.status() });
});

let code = 0;
try {
  await page.goto(new URL(values.path, base).href, { waitUntil: "load" });
  await page.waitForFunction(() =>
    [...document.images].every((img) => img.complete),
  );

  if (cmd === "snap") {
    writeFileSync(file("aria.yml"), await page.locator("body").ariaSnapshot());
    await page.screenshot({ path: file("png"), fullPage: true });
    const report = {
      url: page.url(),
      viewport: values.viewport,
      title: await page.title(),
      consoleErrors,
      failed,
    };
    writeFileSync(file("network.json"), JSON.stringify(report, null, 2));
    console.log(JSON.stringify(report, null, 2));
    if (consoleErrors.length || failed.length) code = 1;
  } else if (cmd === "probe") {
    if (!values.js) throw new Error("--js is required");
    const result = await page.evaluate(values.js);
    const report = { url: page.url(), viewport: values.viewport, js: values.js, result };
    writeFileSync(file("probe.json"), JSON.stringify(report, null, 2));
    console.log(JSON.stringify(result, null, 2));
  } else if (cmd === "asset") {
    if (!values.js) throw new Error("--js is required");
    const assetUrl = new URL(await page.evaluate(values.js), page.url()).href;
    const res = await context.request.get(assetUrl);
    const report = {
      from: page.url(),
      js: values.js,
      url: assetUrl,
      status: res.status(),
      contentType: res.headers()["content-type"],
      bytes: (await res.body()).length,
    };
    writeFileSync(file("asset.json"), JSON.stringify(report, null, 2));
    console.log(JSON.stringify(report, null, 2));
    if (res.status() !== 200) code = 1;
  } else if (cmd === "popup") {
    if (!values.link) throw new Error("--link is required");
    const link = page.getByRole("link", { name: values.link, exact: true });
    const [popup] = await Promise.all([
      context.waitForEvent("page", { timeout: 5000 }),
      link.click({ timeout: 5000 }),
    ]);
    await popup.waitForLoadState().catch(() => {});
    const report = {
      from: page.url(),
      link: values.link,
      attributes: await link.evaluate((a) => ({
        href: a.getAttribute("href"),
        target: a.getAttribute("target"),
        rel: a.getAttribute("rel"),
      })),
      openedInNewTab: popup !== page,
      newTabNavigatedTo: blockedNavigations[0] ?? popup.url(),
      originalTabUrl: page.url(),
    };
    writeFileSync(file("popup.json"), JSON.stringify(report, null, 2));
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.error(USAGE);
    code = 2;
  }
} catch (e) {
  console.error(String(e));
  code = 1;
} finally {
  await browser.close();
}
process.exit(code);
