# Career timeline

The `Experience` and `Education` sections list the owner's jobs and schools, newest first, each with a name, period (and for jobs, a position) and a description.

## Sub-features

- `experience-list` one entry per job in `src/data/experience.ts` order (currently 11, first `株式会社ディー・エヌ・エー`), with position when present, period, and description.
- `education-list` one entry per school (currently 3: `奈良先端科学技術大学院大学`, `山口大学`, `大分工業高等専門学校`) with period and description.

## How to get to it (user POV)

- Open `/` and scroll past `Project` to the `Experience` heading, then to `Education` at the bottom.

## Driving it with verify.sh

Preconditions:

- `V doctor RUN_ID` is all `ok`.

- **Lists render.** Run `V drive RUN_ID snap --name career-desktop`. The ARIA snapshot has `heading "Experience" [level=2]` followed by a list whose first item contains `heading "株式会社ディー・エヌ・エー"`, then `heading "Education" [level=2]` followed by a list of three items.
- **Counts and order.** Run `V drive RUN_ID probe --name career-counts --js '[...document.querySelectorAll("main section")].slice(1).map(s=>({section:s.querySelector(":scope>h2").textContent,names:[...s.querySelectorAll(":scope>ul>li h2")].map(h=>h.textContent)}))'`. `Experience` names match the `companyName` order in `src/data/experience.ts`; `Education` names match `universityName` order in `src/data/education.ts`.
- **Position and period.** In the same snapshot the first Experience item has paragraphs `ソフトウェアエンジニア(フルタイム)` and `2024/4 - 現在`.
- **Mobile.** Run `V drive RUN_ID snap --name career-mobile --viewport 375x667` and confirm in the PNG that periods and descriptions wrap without overflow.

## Gotchas

- Entries without `position` render no position line; that is expected, not a missing field.
- Experience ids are random UUIDs generated at build; never assert on them.
- Company and school names are `h2`, the same level as the section headings.
