# Page metadata

The page identifies itself in browser tabs and link previews: title `Wataru Ono`, a description, Open Graph tags with a hosted image, and a favicon.

## Sub-features

- `meta-title` the document title is `Wataru Ono`.
- `meta-description` `<meta name="description">` and `og:description` are `Wataru Ono's portfolio page`.
- `meta-og` `og:title` is `Wataru Ono` and `og:image` is `https://raw.githubusercontent.com/watagit/portfolio/image/og.png`.
- `meta-favicon` `/favicons/favicon.ico` is linked and served.

## How to get to it (user POV)

- Look at the browser tab title and icon when `/` is open.
- Paste the site URL into a chat app or social network and look at the preview card.

## Driving it with verify.sh

Preconditions:

- `V doctor RUN_ID` is all `ok`.

- **Tab title.** Run `V drive RUN_ID snap --name meta-page`. `meta-page.network.json` has `"title": "Wataru Ono"`.
- **Meta tags.** Run `V drive RUN_ID probe --name meta-tags --js 'Object.fromEntries([...document.head.querySelectorAll("meta[name=description],meta[property^=og]")].map(m=>[m.name||m.getAttribute("property"),m.content]))'`. Values match the sub-features above.
- **Favicon served.** Run `V drive RUN_ID asset --name meta-favicon --js 'document.querySelector("link[rel=icon]").href'`. `url` ends `/favicons/favicon.ico`, `status` is `200`, `contentType` is `image/x-icon`, exit code `0`.

## Gotchas

- Do not check the favicon with an in-page `fetch()` in `probe`: while external requests are blocked, Chromium fails `fetch("/favicons/favicon.ico")` with `Failed to fetch` even though the file is served. `asset` fetches outside the page and is not affected.
- `og:image` is an external URL on GitHub; drives block external requests, so verify the URL string only. Whether that image exists is outside what this skill can prove.
- `<html lang="en">` while the content is Japanese is current behavior, not a verification failure.
- Real preview cards depend on the deployed `site` (`https://onwtr.dev`) and the social network's cache; local verification proves the tags, not how a given network renders them.
