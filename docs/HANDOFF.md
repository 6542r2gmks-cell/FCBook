# Fueling Curiosity handoff

Last verified website release on January 1, 2027. Treat this as a dated baseline. For a strategy engagement read [Consulting](CONSULTING.md) first. For implementation read [AGENTS.md](../AGENTS.md) and the [release guide](../README.md#local-release-checks).

## Recover the working state

Read [monitoring responsibilities and manual validation](MONITORING.md) before changing checks. Use native results first and reserve AI review for exceptions.

1. Check [production](https://fuelingcuriosity.com/), the current heads of [main](https://github.com/6542r2gmks-cell/FCBook/tree/main) and [staging](https://github.com/6542r2gmks-cell/FCBook/tree/staging), and open issues and pull requests. Compare both directions and inspect actual tree differences. Merge commits can change ancestry without changing files.
2. The last website build was [PR 54](https://github.com/6542r2gmks-cell/FCBook/pull/54) into staging at `1d32e18`, followed by [PR 55](https://github.com/6542r2gmks-cell/FCBook/pull/55) into main at `8c3d8b5`. Their site files matched. Later documentation commits are expected. No website changes were waiting for approval at that point.
3. Before the documentation branch, 29 of 30 feature branches had no commits ahead of main. The exception was `codex/linked-heaters`, 84 behind and one ahead. [PR 8](https://github.com/6542r2gmks-cell/FCBook/pull/8) was closed unmerged. Use the current process-control lesson. Do not revive that experiment just because it has a unique commit.
4. Use a fresh branch from current staging for each approved change. With a GitHub connector, compare refs, fetch files by SHA, create a tree against that base and update only the feature ref with its expected SHA. Preserve binary assets, workflows and unrelated work. Review changed paths before merging. Recheck the exact staging tree before release.

## What shipped

The site had 46 HTML pages, 45 shared headers and a dedicated game shell. Learn held five question groups with 4, 3, 7, 7 and 8 lessons, plus eight Reference links. All 29 questions were searchable by title. Every lesson had an incoming link from another lesson, a directory link, a teacher guide and a practice link. Recompute counts after additions.

The last release fixed the 44 flat menus outside Home, restored Careers on Outreach, unified About Taylor destinations, linked Pipelines to the piping lesson and filled gaps in practice and teaching links. The night lesson covers recycled water, evaporation and steam losses. Game behavior, consent and reduced-motion handling were unchanged in that release.

## Where to work

| Area | Start here | Protect |
| --- | --- | --- |
| Shared navigation | `index.html`, `site.css`, `site.js`, `category.js` | Static copies of `nav#nav` on every non-game page. Update markup and asset versions together. Keep links discoverable without script. |
| Questions | `learn.html`, `field.js`, `field.css`, lesson HTML and the scripts it loads | Directory, embedded search data in `#index6`, structured list, lesson titles, source links, diagrams, calculator feedback and practice missions. |
| Examples | `barrel-of-oil.html`, `beaker.js`, `refinery-pipes.html`, `refinery-power-outage.html`, `refineries-at-night.html`, `night67.js` | Check inline scripts as well as shared assets. Keep physical cause and effect visible. |
| Jet estimator | `flight-cost.html`, `flight.js`, `flight.css`, `jet-price.json` | Check the live Worker route separately from the repository fallback. Verify the EIA observation date, units, price override and fallback. Separate total fuel cost from a per-passenger share. Check freshness before describing the price as current. |
| Game | `game.html`, `script.js`, `styles.css`, `run.css`, `units56.js`, `mission-question.js` | 16-unit counter, narration, facts, both difficulty modes, temporary practice, progress and completion. |
| School and sponsor requests | `schools.html`, `sponsor.html`, `plan.js`, `inquiry.js`, [quote service notes](../workers/quotes/README.md) | One unit price applies to all copies at a threshold. Exercise 24/25, 99/100 and 499/500. Preserve draft fallback. Simulate submissions. |
| Measurement | `measure.js`, `privacy.html`, `tests/question-privacy.js` | Distinguish consented marketing events, adult play statistics and question beacons. Inspect actual code and provider settings before interpreting missing data. |
| Discovery | `sitemap.xml`, `robots.txt`, page head and visible links | Check canonical, structured data, social preview, internal links and old printed URLs. Check repository automation before making manual submissions. |

## Adding or changing a question

- Check existing search terms and lesson overlap first. Prefer a more discoverable existing answer when intent matches. Avoid redirects between different questions.
- Update the category and counts across **all** headers, the Learn directory, search entries and structured list, sitemap, lesson metadata and relevant neighboring lessons. Preserve old fragments. Check a direct click from Home and from a different lesson.
- Give the reader a useful next action. Verify a practice mission actually teaches the promised action. The metadata test expects a mission, guide, directory and incoming lesson link. If no honest mission fits, resolve that design question before adding a placeholder.
- Check every category badge, tap from first to last, close and reopen, try Escape, and search by title and common wording. Confirm the active link, scroll position, touch reachability and narrow landscape behavior. Keep the dedicated game navigation intact.
- Test new pages explicitly. The lesson-links suite discovers pages through diagram PNGs and can miss newer inline illustrations. The navigation suite checks switching on every header but does not tap every destination.

## Motion and game regression checks

Before any wider motion change, trace completion callbacks, timers, CSS transitions, canvas loops and visibility changes. Exercise both motion preferences with fresh and resumed games. Verify each affected unit can start, respond, fail, retry and finish. Include the moving targets in hydrotreating and vacuum, blend feedback, jet and diesel labs, SRU trip and recovery, pump swap, delivery, map return and credit. Ensure facts, recaps, hints and optional practice leave normal progress intact. A frozen screen can pass an overflow check.

## Evidence and limits

The January 1 website build passed the README commands on Node 24 with Chromium on Linux, including both sets of 45 menu checks. All titles were found in the packaged preview at 320, 390, 844, 1024 and 1366 CSS pixels. The public HTML routes and shared menu assets were checked after deployment. Cloudflare rewrites email addresses, so inspect the actual differences before treating them as drift.

Browser emulation does not certify physical Safari. Stage jumps do not prove a complete uninterrupted playthrough. Simulated orders do not establish inbox delivery. A page loading does not establish indexing, ranking, sales or learning outcomes.

After the next release, update the dated baseline, evidence, outstanding questions and relevant standing instructions. Keep personal information, private metrics, review URLs and credentials outside the repository.
