# Portfolio verification map

This directory is the maintained source for verifying the user-facing behavior of the portfolio at `/`. Read this index before driving the site, then use the matching feature file as the recipe.

## Baseline preconditions

- Launch with `.claude/skills/verify-portfolio/scripts/verify.sh launch RUN_ID` and use the printed `URL`.
- `verify.sh doctor RUN_ID` prints only `ok` lines, including the build-freshness line.
- The site content is whatever is in `src/data/*.ts` at the built commit; there is no seed step and no state to reset.
- Never drive an instance that was not started by this verification run.

## Driving conventions

- Every recipe uses `verify.sh drive RUN_ID <snap|probe|popup> ...`; `V` below means `.claude/skills/verify-portfolio/scripts/verify.sh`.
- Prefer accessible names (`icon for github`, `ロゴ画像 what_a_pon`, `<serviceName>のサムネイル画像`) over CSS selectors. Use CSS only inside `probe` for facts the ARIA tree does not expose.
- Default viewport is desktop `1280x800`; mobile is `375x667`. The layout breakpoint is 640 px.
- External requests are always blocked. Prove external links by the recorded navigation target.

## Proof and skip reporting

- Capture the user action and the resulting state, not only the final screen.
- UI proof is a `snap` (ARIA snapshot + screenshot + network report with no failures) at each viewport the change touches.
- Link proof is a `popup` JSON, plus the ARIA snapshot showing the link.
- Record the feature ID and viewport in every artifact name.
- Report an unreachable path with the attempted command and the unmet precondition. Do not report a skipped entry point as verified through a different path.

## Feature entry contract

Each feature file starts with an H1 title and one paragraph describing the user-visible behavior. It then uses exactly four H2 sections in this order: `Sub-features`, `How to get to it (user POV)`, `Driving it with verify.sh`, `Gotchas`. Keep implementation details out; name user paths, stable handles, commands and observable proof.

## Features

- [Header and social links](./header-social.md) covers the avatar home link and the X/GitHub icons opening in a new tab.
- [Profile](./profile.md) covers the name heading and the biography paragraphs.
- [Projects](./projects.md) covers the project cards, their optimized thumbnails and the desktop grid / mobile stack.
- [Career timeline](./career-timeline.md) covers the Experience and Education lists.
- [Page metadata](./page-metadata.md) covers the tab title, description, Open Graph tags and favicon.
