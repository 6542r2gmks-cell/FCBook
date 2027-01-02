# Fueling Curiosity

© 2026 Taylor Bloomquist. See [project permissions](LICENSE) for classroom printing, sharing and commercial reuse. [Matter.js](third-party/matter-license.txt) has its own MIT license.

Start with [standing project decisions](AGENTS.md), [the engineering handoff](docs/HANDOFF.md) and [the consulting brief](docs/CONSULTING.md). This file covers local development and release checks for the website and game.

## Branch Model

- `main`: production only
- `staging`: release candidate branch
- `codex/*`: feature and workflow branches

Do not implement directly on `main`.

## Standard Workflow

1. Start from `staging`
   - `git fetch origin --prune`
   - `git checkout staging`
   - `git merge --ff-only origin/staging`
   - `git checkout -b codex/<feature-name>`
2. Implement on the `codex/*` branch.
3. Run the [local release checks](#local-release-checks) on the candidate and inspect the changed screens.
4. Merge reviewed work into staging. Repeat the checks on the exact staging revision.
5. Publish only the approved diff after a clean pass. Verify the deployment and affected public URLs.

## Local release checks

The agent doing the release owns setup, execution, investigation and cleanup. Run from the repository root in a complete checkout, including media and the classroom PDFs. Use Node 24 and npm with dev dependencies. No global Playwright, personal browser profile or running preview is required.

```sh
npm ci
npm test
```

On Windows use `npm.cmd` and `npx.cmd` if PowerShell restricts scripts. On macOS or Windows, install the matching browser after npm ci with `npx playwright install chromium --only-shell`. Linux x64 can use the same command. If Playwright's headless shell is absent on Linux x64, the runner uses the npm-pinned Chromium package automatically, including where the browser CDN is blocked. Set CHROMIUM_PATH to the absolute path of a working local Chromium executable to override browser selection. A package download failure is a setup error, never a passing test.

Each suite starts its own HTTP server on 127.0.0.1 with a free port, blocks requests outside that origin and closes the browser and server when finished. The manual preview runs separately. The tests use disposable profiles. They do not exercise real analytics, off-site purchases, CDN caching or a physical phone.

| Command | Coverage |
| --- | --- |
| `npm run test:syntax` | Game script and test runner syntax |
| `npm run test:game` | Homepage links and PDF download, game boot, tuning, fuel labs, sulfur recovery controls and trip, pump failure and successful retry, delivery card, receipt, map and saved credit |
| `npm run test:site` | Sitemap pages at 320, 390 and 1366 px, links, structured data parsing, turnaround controls, both modes, every fact and its expanded text, smoke and mission checks |
| `npm run test:questions` | Interactive lessons, calculations, pressure and control examples, research, search, lesson links and privacy checks |
| `npm run test:orders` | Page metadata, lesson paths, simulated quote service and bulk planner |
| `npm test` | Syntax, questions, orders, game and site in order. The site suite also runs the shared menu checks at phone and desktop widths. |
| `node tests/lesson-links.js` | Lesson art, book samples, practice links and preservation of saved progress |
| `node tests/question-privacy.js` | Intercepted requests under a simulated production hostname, consent, educator mode and privacy choices |

A pass requires exit code 0 from both commands and successful completion of each suite. Tests use stage jumps to isolate scenarios. They do not play every possible route from extraction to the certificate. Manually exercise the changed interaction on phone and desktop, including orientation changes, touch and reduced motion where relevant.

### When a check fails

- Read the first failed action and inspect the local screenshot in `test-results/` when available. Reproduce with the individual command. Check the same scenario on the unmodified base before attributing a regression. Rerun the entire gate after a fix.
- The game clock pauses during mission dialogs. Complete the practice question and press the enabled Ready button before waiting for game time. Never bypass the pause by changing production timers. Use bounded waits for visible state. Each browser suite has a three-minute watchdog.
- The fact browser splits a child-friendly summary and an expanded explanation. Check visible text, navigation, uniqueness and unchanged credit. Internal data can differ from displayed wording. The completion card is an image with descriptive alt text.
- If the checkout is incomplete, restore missing files from the same commit. Never substitute dummy PDFs, fake server responses or stale builds. Keep screenshots, installed packages, caches and local logs out of Git.
- Record the tested commit, environment, pass/fail status and gaps in the release report. If blocked, report the failing check and keep the build off production until resolved.

## Phone Preview

Use a local static server from the repo root.

Local desktop preview:

```powershell
npm run preview
```

For a physical phone on a trusted LAN only, run the following in a separate PowerShell session. Stop the server with Ctrl+C and close that session when finished. The server defaults to loopback and port 4173.

```powershell
$env:HOST='0.0.0.0'
$env:PORT='8000'
npm run preview
```

Find the machine IP:

```powershell
ipconfig
```

Open on the phone, on the same Wi-Fi:

```text
http://YOUR-IP:8000/index.html
http://YOUR-IP:8000/game.html
```

If Windows asks, allow private-network access.

## Source-of-Truth Rules

- `index.html`: use the current repository homepage and compare with production. Resolve differences before editing.
- `game.html`: repo game shell is authoritative.
- `styles.css`: merge by subsystem, not by file age.
- `script.js`: current repo behavior and required DOM hooks are authoritative.

Never lose these game hooks without explicit intent:

- `#fun-fact-label`
- `#fun-fact-counter`
- `#fun-fact-controls`
- `#fun-fact-prev-btn`
- `#fun-fact-next-btn`
- `#fun-fact-close-btn`
- `#phase-sru`
- `#sru-root`
- splash `Just the Facts`
- V-804 count/max at `16`

The role names below describe review responsibilities. When a named tool is unavailable, carry out the corresponding review directly.

## Core Workflow Skills

- `release-gate`
  - final branch sanity, checks, and release-blocker review
- `visual-qa-game`
  - desktop/phone UI review for overflow, clipping, dead controls, and game readability
- `merge-guardian`
  - protects the `index.html` / `game.html` / `styles.css` ownership split during merges
- `static-phone-preview`
  - provides the local server and phone-preview workflow

## Specialist Review Team

These are review-first agents. They should surface findings, risks, and suggested changes before implementation.

- `fueling-curiosity-brand-manager`
  - homepage/game tone, CTA consistency, audience fit, and brand discipline
- `game-style-director`
  - visual hierarchy, affordances, HUD/overlay quality, and whether a minigame feels like a system instead of webpage UI
- `chemical-engineer-consultant`
  - technical correctness, refinery/process plausibility, and safe simplification
- `educator-consultant`
  - readability, sequencing, age accessibility, and misconception risk

### Conflict Resolution Order

If specialist reviewers disagree, resolve in this order:

1. `chemical-engineer-consultant`
2. `educator-consultant`
3. `game-style-director`
4. `fueling-curiosity-brand-manager`

## Recommended Review Order

### New gameplay mechanic

1. `chemical-engineer-consultant`
2. `educator-consultant`
3. `game-style-director`
4. `release-gate`

### Homepage or facts copy

1. `fueling-curiosity-brand-manager`
2. `educator-consultant`
3. `chemical-engineer-consultant` if technical content changed

### Live-file merge

1. `merge-guardian`
2. `fueling-curiosity-brand-manager` for homepage copy review
3. `release-gate`

### Mobile UI cleanup

1. `game-style-director`
2. `visual-qa-game`
3. `release-gate`

## Branch Review Cadence

For each `codex/*` branch:

1. Implement locally.
2. Run `game-style-director` if UI or game feel changed.
3. Run `chemical-engineer-consultant` if facts, specs, or process logic changed.
4. Run `educator-consultant` if onboarding, instructions, or learning flow changed.
5. Run `fueling-curiosity-brand-manager` if homepage or game copy changed.
6. Run `visual-qa-game` for desktop and phone layout review.
7. Run `release-gate` before merging into `staging`.
8. Run `static-phone-preview` for the final branch or `staging` phone pass.

## Release Checklist

- Branch is not `main` during active work.
- Working tree is clean or intentionally staged.
- `npm test` passes on the exact release candidate.
- Splash screen and `Just the Facts` work.
- Gasoline intro and cost HUD work.
- SRU renders cleanly on desktop and phone.
- V-804 shows `16`.
- Homepage activity-pack link still points to `fueling-curiosity-stem-activity-pack.pdf`.

## Native monitoring

Read [monitoring responsibilities and manual validation](docs/MONITORING.md) before changing checks. Use native results first and reserve AI review for exceptions.

The existing IndexNow workflow separates PR tests, search submission and public site verification. Production pushes trigger search submissions. Manual runs on main require an explicit full submission request to notify search engines. Hourly checks at minute 19 use health mode, switching to release mode during the Monday 8 a.m. Chicago hour. GitHub can delay scheduled runs. Fork PRs stop before checkout for manual review. Internal PRs targeting staging or main run the FC regression checks job without secrets. Require that exact job name in each branch rule to enforce it. Never require the production job on a PR.

After Pages completes, the verification job checks the public pages, navigation, quote forms and configuration, same-origin assets and jet benchmark. The observation may be at most seven calendar days old in Chicago. The check uses GET only and retries anomalies. Run locally from the repository root with Python 3.11 or newer.

```sh
python3 .github/production.py local
python3 .github/production.py health
python3 .github/production.py release
```

Local mode checks linked files and fragments. Health mode probes the key public endpoints. Release mode compares against your checkout, so use the revision deployed on main. Inspect the failed job before taking action. A failure does not roll back a deployment. IndexNow and verification run independently. Keep the private monitor for alerts and fallback coverage, plus the weekly review. See the [quote Worker](workers/quotes/README.md) for handling uncertain receipts.

## Refreshing classroom PDFs

Install Python dependencies in a virtual environment with `python3 -m pip install reportlab pymupdf pillow fonttools brotli`. Run `npm ci` and `npm run resources:build` from the repository root. Chromium captures Educator mode on loopback. The PDF builder reads the three original illustrations from the existing coloring book and validates the page sizes, navigation, artwork, facts and screenshot count.

Review the five PDFs in `test-results/guide/` against the game, including randomized tasks, printed answers and mobile controls. Keep the guide link version in script.js aligned with game.html. After review, copy the five PDFs to the root, run `node tests/resources/check.js --record`, then `npm test`. Commit the PDFs and reviewed.json together. The regression check flags changes to the reviewed inputs or downloads. Keep captures and temporary fonts out of git.
