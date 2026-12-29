# Page metadata

The page identifies itself in browser tabs and link previews: title `Wataru Ono`, a description, Open Graph and Twitter card tags with an image served from the site, a canonical URL, a favicon, an Apple touch icon and a web app manifest.

## Sub-features

- `meta-title` the document title is `Wataru Ono`.
- `meta-description` `<meta name="description">` and `og:description` are `Wataru Ono's portfolio page`.
- `meta-og` `og:type` is `website`, `og:url` and `<link rel=canonical>` are `https://www.onwtr.dev/`, `og:title` is `Wataru Ono`, `og:image` is `https://www.onwtr.dev/og.png`, and `twitter:card` is `summary_large_image`.
- `meta-favicon` `/favicons/favicon.ico` is linked and served.
- `meta-icons` `/favicons/apple-touch-icon.png`, `/favicons/site.webmanifest` and `/og.png` are served.

## How to get to it (user POV)

- Look at the browser tab title and icon when `/` is open.
- Paste the site URL into a chat app or social network and look at the preview card.

## Driving it with verify.sh

Preconditions:

- `V doctor RUN_ID` is all `ok`.

- **Tab title.** Run `V drive RUN_ID snap --name meta-page`. `meta-page.network.json` has `"title": "Wataru Ono"`.
- **Meta tags.** Run `V drive RUN_ID probe --name meta-tags --js 'Object.fromEntries([...document.head.querySelectorAll("meta[name=description],meta[property^=og],meta[name^=twitter]")].map(m=>[m.name||m.getAttribute("property"),m.content]))'`. Values match the sub-features above.
- **Favicon served.** Run `V drive RUN_ID asset --name meta-favicon --js 'document.querySelector("link[rel=icon]").href'`. `url` ends `/favicons/favicon.ico`, `status` is `200`, `contentType` is `image/x-icon`, exit code `0`.
- **Icons, manifest and OG image served.** Run `V drive RUN_ID asset --name meta-touch-icon --js 'document.querySelector("link[rel=apple-touch-icon]").href'`, then the same with `--name meta-manifest` and `link[rel=manifest]`, then `--name meta-og-image --js 'new URL(new URL(document.querySelector("meta[property=\"og:image\"]").content).pathname, location.origin).href'`. Each has `status` `200`.

## Gotchas

- Do not check the favicon with an in-page `fetch()` in `probe`: while external requests are blocked, Chromium fails `fetch("/favicons/favicon.ico")` with `Failed to fetch` even though the file is served. `asset` fetches outside the page and is not affected.
- `og:image` and `og:url` are absolute URLs on `https://www.onwtr.dev`, built from `site` in `astro.config.mjs`. Check that the same path is served locally; the deployed file is outside what this skill can prove.
- Real preview cards depend on the deployed `site` (`https://www.onwtr.dev`) and the social network's cache; local verification proves the tags, not how a given network renders them.
