# Profile

The top of the main content introduces the owner with the `Wataru Ono` heading and a short Japanese biography in separate paragraphs.

## Sub-features

- `profile-heading` a single level-1 heading `Wataru Ono`.
- `profile-bio` three biography paragraphs directly under the heading, in order.

## How to get to it (user POV)

- Open `/`; the profile is the first block below the header at every viewport.

## Driving it with verify.sh

Preconditions:

- `V doctor RUN_ID` is all `ok`.

- **Heading and bio.** Run `V drive RUN_ID snap --name profile-desktop`. `profile-desktop.aria.yml` has, as the first children of `main`, `heading "Wataru Ono" [level=1]` followed by three `paragraph` entries; the first starts with `株式会社ディー・エヌ・エーにて`.
- **Only one h1.** Run `V drive RUN_ID probe --name profile-h1 --js 'document.querySelectorAll("h1").length'`. Result is `1`.
- **Mobile wrapping.** Run `V drive RUN_ID snap --name profile-mobile --viewport 375x667`. The PNG shows the bio wrapped inside the viewport with no horizontal overflow; confirm with `V drive RUN_ID probe --name profile-overflow --viewport 375x667 --js 'document.documentElement.scrollWidth <= innerWidth'` returning `true`.

## Gotchas

- The bio is hard-coded in `Biography.astro`, not in `src/data`; a content change there is still a profile change.
- The third paragraph contains line breaks rendered with `whitespace-pre-line`; the ARIA snapshot collapses them to spaces, so check line breaks in the PNG.
