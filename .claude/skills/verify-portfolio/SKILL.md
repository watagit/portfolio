---
name: verify-portfolio
description: Launch and drive the onwtr.dev portfolio (a single static Astro page at /) in a private preview server with headless Chromium, and capture ARIA snapshots, screenshots, DOM probes and new-tab link checks as proof. Use when you need to show that a change to src/, public/, styles or data renders correctly in the real built site, not just that lint or the build passes.
---

# Verify the portfolio site

The product is one static page, `/`, built by Astro (`astro build`) and served from `dist/`. There is no backend, no auth and no persisted state; everything a user sees comes from `src/data/*.ts`, `src/component/**` and `public/`. The only interactions are links: the home link around the avatar, and the X and GitHub icons that open in a new tab. Verification therefore means: build what is in the working tree, serve it, load it in a real browser at real viewports, and prove what renders.

Other surfaces, which this skill does not cover: `pnpm test:visual` (Playwright + Argos visual regression against Vercel previews in CI, see `docs/visual-regression-testing.md`) and `pnpm lint`. Run them separately when the task asks for them.

All commands below run from the repo root. The helper is `.claude/skills/verify-portfolio/scripts/verify.sh`; call it `V` in your head:

```bash
V=.claude/skills/verify-portfolio/scripts/verify.sh
```

## Launch

```bash
$V launch [RUN_ID]          # RUN_ID defaults to <timestamp>-<pid>
```

It installs deps if `node_modules` is missing, installs Playwright's headless Chromium if needed, runs `astro build --outDir .verify/RUN_ID/dist`, then starts `astro preview` for that dist on `127.0.0.1` at the first free port in 4400–4499. It is ready when `/` returns HTML containing `<h1>Wataru Ono</h1>`; the helper waits for that and prints:

```
RUN_ID=...
URL=http://127.0.0.1:44xx
EVIDENCE=<repo>/.verify/RUN_ID/evidence
```

Build output goes to the run's own directory, never to `dist/`, so the user's `dist/`, their `pnpm dev`/`pnpm preview` on 4321, and other runs are untouched. Several runs can coexist. The build is a snapshot: after editing source, `cleanup` and `launch` again (doctor flags a stale build).

## Doctor

```bash
$V doctor RUN_ID
```

Read-only. Checks the recorded server pid is alive and is the listener on the recorded port, `/` serves `<title>Wataru Ono</title>`, the optimized avatar `/_astro/avatar*.webp` is served, and no file in `src/`, `public/`, `astro.config.mjs` or `package.json` is newer than the build. Exit 0 only when every line says `ok`. Run it first, and again whenever a drive result looks wrong. Never drive a server this skill did not launch (for example the user's port 4321).

## Drive

```bash
$V drive RUN_ID snap  --name NAME [--path /] [--viewport 1280x800]
$V drive RUN_ID probe --name NAME --js "<JS expression>" [--viewport WxH]
$V drive RUN_ID asset --name NAME --js "<JS expression returning a URL>" [--path /]
$V drive RUN_ID popup --name NAME --link "<accessible link name>" [--viewport WxH]
```

Each call starts a fresh headless Chromium, loads the page, waits for every `<img>` to finish, and blocks all non-local requests (so no traffic reaches X, GitHub or the og:image host).

- `snap` writes `NAME.aria.yml` (Playwright ARIA snapshot of `body`), `NAME.png` (full-page screenshot) and `NAME.network.json` (title, console errors, failed or ≥400 same-origin requests). Exits 1 if there are any console errors or failed same-origin requests.
- `probe` evaluates the expression in the page and writes its JSON result to `NAME.probe.json`. Use it for facts the ARIA tree hides: image `naturalWidth`/`currentSrc`, `<meta>` tags, computed layout.
- `asset` evaluates the expression in the page to get the URL the page references (for example a `<link>` href), fetches it outside the page, and writes `NAME.asset.json` with `status`, `contentType` and `bytes`. Exits 1 unless the status is 200. Use it instead of `fetch()` inside `probe` for static files.
- `popup` clicks the link with that exact accessible name, waits for the new tab, and writes `NAME.popup.json` with the link's `href`/`target`/`rel`, whether a new tab opened, where the new tab tried to navigate, and the original tab's URL afterwards. Fails within 5 s if the link does not exist or opens no tab.

Stable handles on the page (from the real ARIA tree): banner link `ロゴ画像 what_a_pon` (href `/`), links `icon for x` and `icon for github`, `heading "Wataru Ono" [level=1]`, section headings `Project`, `Experience`, `Education` (level 2), project images named `<serviceName>のサムネイル画像`. Feature recipes are in `features/`; read `features/README.md` first.

## Evidence

Everything goes to `.verify/RUN_ID/evidence/` (gitignored), next to `build.log`, `server.log` and `git-head` (the commit the run was built from). Proof standards:

- Drive the built site through the browser. Do not count reading `src/data/*.ts` or the build log as proof that something renders.
- Capture the action and the resulting state: for links, the `popup.json` (action + new tab target + original tab unchanged), not only a screenshot.
- Check side effects the user would see: images actually decoded (`naturalWidth > 0`, `.webp` from `/_astro/`), no 404s in `network.json`.
- Cover the viewports the change affects. The layout switches at Tailwind `sm` (640 px): check at least `1280x800` and `375x667` for layout changes.
- External link targets are proven by the blocked navigation URL, never by visiting the external site.
- Name files `<feature-id>-<viewport-or-step>` so the report can cite them.

## Cleanup

```bash
$V cleanup RUN_ID
```

Kills only the pids recorded at launch (never by process name), then deletes `.verify/RUN_ID/dist`. `evidence/`, logs and `git-head` survive; cite them by path in your report. Run cleanup after every run, including failed ones. To discard old evidence the user no longer needs, delete `.verify/RUN_ID/` yourself.

## Gotchas

- The global `pnpm` on this machine may fail to switch to the pinned `packageManager` version (`ENOEXEC` from a half-installed native binary). The helper falls back to `npx -y pnpm@<pinned>`; do the same if you run pnpm by hand.
- `astro preview` keeps a lock file per project; the helper passes `--ignore-lock` so it does not collide with the user's own preview.
- Item titles inside sections are also `h2`, so `getByRole("heading", { level: 2 })` matches both section and item headings. Scope by section text or use `probe` with `main section` selectors.
- `<section>` elements have no accessible name, so they are not ARIA regions; the snapshot shows them as flat headings + lists under `main`.
