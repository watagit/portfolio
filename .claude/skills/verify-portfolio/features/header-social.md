# Header and social links

The header shows the avatar and handle `what_a_pon` as a link back to the top page, and X and GitHub icons that open the owner's profiles in a new tab without giving the new tab access to the portfolio window.

## Sub-features

- `header-home` the avatar + `what_a_pon` link points to `/` and the avatar image loads.
- `header-x` the `icon for x` link opens `https://twitter.com/what_a_pon` in a new tab.
- `header-github` the `icon for github` link opens `https://github.com/watagit` in a new tab.
- `header-noopener` both social links carry `rel="noopener noreferrer"` and leave the original tab on the portfolio.

## How to get to it (user POV)

- Look at the top of the page at any viewport; the header is always visible at the top of `/`.
- Click the avatar or `what_a_pon`.
- Click the X icon or the GitHub icon at the top right.

## Driving it with verify.sh

Preconditions:

- `V doctor RUN_ID` is all `ok`.

- **Header renders.** Run `V drive RUN_ID snap --name header-social-desktop`. `header-social-desktop.aria.yml` has a `banner` containing `link "ロゴ画像 what_a_pon"` with `/url: /`, and links `icon for x` and `icon for github`; `network.json` has empty `failed`.
- **Avatar decoded.** Run `V drive RUN_ID probe --name header-home-avatar --js 'const i=document.querySelector("header img");({src:i.currentSrc.replace(location.origin,""),naturalWidth:i.naturalWidth,alt:i.alt})'`. `src` starts with `/_astro/avatar` and ends `.webp`, `naturalWidth` is `100`, `alt` is `ロゴ画像`.
- **Home link.** Run `V drive RUN_ID probe --name header-home-href --js 'document.querySelector("header a").getAttribute("href")'`. Result is `"/"`.
- **X opens in new tab.** Run `V drive RUN_ID popup --name header-x --link "icon for x"`. `openedInNewTab` is `true`, `newTabNavigatedTo` is `https://twitter.com/what_a_pon`, `originalTabUrl` is the run's `URL/`, `attributes.rel` is `noopener noreferrer`.
- **GitHub opens in new tab.** Run `V drive RUN_ID popup --name header-github --link "icon for github"`. Same checks with `https://github.com/watagit`.
- **Mobile header.** Run `V drive RUN_ID snap --name header-social-mobile --viewport 375x667`. The PNG shows avatar, handle and both icons on one row.

## Gotchas

- The icons are `<img>` SVGs from `/sns/`; the link's accessible name comes from the image `alt` (`icon for x`, `icon for github`), so changing the alt changes the handle.
- External requests are blocked, so the new tab ends on `chrome-error://`; the proof is `newTabNavigatedTo`, not the new tab's final URL.
- `popup` fails after 5 s if the link name does not match exactly or no new tab opens; that is a real failure (for example a missing `target="_blank"`), not a flake.
