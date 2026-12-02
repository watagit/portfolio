# Projects

The `Project` section shows one card per project with an optimized thumbnail, the service name and a description, laid out three across on desktop and stacked on mobile.

## Sub-features

- `projects-list` one card per entry in the project data, in data order (currently `Easy Review`, `山口県公認 新型コロナウイルス感染症対策サイト`, `Yowin`).
- `projects-thumbnails` each card's thumbnail is served as an optimized `/_astro/*.webp`, decodes, and has alt `<serviceName>のサムネイル画像`.
- `projects-layout` cards form a 3-column grid at ≥640 px and a single column below.

## How to get to it (user POV)

- Open `/` and scroll to the `Project` heading, the first section after the profile.

## Driving it with verify.sh

Preconditions:

- `V doctor RUN_ID` is all `ok`.

- **Cards render.** Run `V drive RUN_ID snap --name projects-desktop`. Under `heading "Project" [level=2]` the ARIA snapshot has a `list` with three `listitem`s, each with `img "<name>のサムネイル画像"`, `heading "<name>" [level=2]` and a `paragraph`; `network.json` has empty `failed`.
- **Thumbnails optimized and decoded.** Run `V drive RUN_ID probe --name projects-thumbnails --js '[...document.querySelectorAll("main section:first-of-type li")].map(li=>({title:li.querySelector("h2")?.textContent,img:li.querySelector("img")?.currentSrc.replace(location.origin,""),naturalWidth:li.querySelector("img")?.naturalWidth,alt:li.querySelector("img")?.alt}))'`. Every entry has `img` matching `/_astro/<file>.*.webp`, `naturalWidth` `500`, and `alt` equal to `title + "のサムネイル画像"`.
- **Desktop grid.** Run `V drive RUN_ID probe --name projects-layout-desktop --js 'new Set([...document.querySelectorAll("main section:first-of-type li")].map(li=>Math.round(li.getBoundingClientRect().top))).size'`. Result is `1` (all cards on one row).
- **Mobile stack.** Run the same probe with `--name projects-layout-mobile --viewport 375x667`. Result is `3`. Capture `V drive RUN_ID snap --name projects-mobile --viewport 375x667`.

## Gotchas

- Thumbnails are picked up from `public/projects/*.png` by path; a project whose file is missing falls back to a plain `<img>` with the raw `.png` URL. The probe's `img` then ends in `.png`, and a typo shows up as a 404 in `network.json`.
- Card titles are `h2`, the same level as the section heading `Project`.
- With more than three projects the desktop grid wraps; adjust the expected row count to `ceil(n/3)` rather than weakening the check.
