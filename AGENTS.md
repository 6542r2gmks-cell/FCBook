# Fueling Curiosity project instructions

Read this file and [README.md](README.md) before editing. These are standing project decisions. Follow Taylor’s latest explicit direction when it changes a decision and update the affected section in the same change. Keep this file about the public project. Leave personal details, credentials, private review URLs and conversation transcripts out of the repository.

## Starting a fresh conversation

Read [monitoring responsibilities and manual validation](docs/MONITORING.md) before changing checks. Use native results first and reserve AI review for exceptions.

Read [the project handoff](docs/HANDOFF.md) for the last verified release, ownership of each feature and checks that reach beyond the homepage. For consulting, start with [the discovery brief](docs/CONSULTING.md). Recheck the current repository and production before relying on dated observations. A request for an assessment does not approve a build, publication, outreach or a new analytics deployment. Keep commercial data and private review links out of this repository.

## Start from the current project

- Fetch current main and staging, compare both directions and inspect relevant open pull requests. Check for concurrent work before writing and again before merging. Use current repository files as the baseline. Never restore an old ZIP, chat snippet or downloaded live page over newer work.
- Follow the README branch workflow. Work on a codex/* branch from staging, review the diff, then integrate into staging. Keep unrelated work separate. Never force-push a shared branch. Use a staging-to-main pull request for publication when authorized. Honor approval already given for the same scope.
- Keep the static site usable on phones without developer tools. For each visible change, show Taylor an in-chat preview at phone width or give him a working private URL that opens the changed screen on his phone. For interactive work, provide playable controls. A screenshot, GitHub branch or localhost address alone is insufficient.
- Use the existing owner-only Fueling Curiosity playtest for multi-page and game releases. Refresh it from the candidate, disable production tracking, label the revision, test the direct links and controls, and disclose any differences. Keep private links and identifiers out of this public repository. Provide the preview before requesting release approval. Distinguish local checks, staging, a main merge and verified production. Do not describe a merge alone as a verified deployment.

## Why the site exists

- Fueling Curiosity connects children with the people and equipment they see around a refinery. Help a child ask a better question on the drive home or understand what a family member does at work. Use the author’s practical, conversational engineering voice. Explain real tradeoffs without turning the site into an operating manual, a corporate advertisement or a collection of search keywords.
- Keep the picture book, *Fueling Curiosity: The ABCs of Refining*, and the free browser game, *The Great Refinery Run*, easy to find from the homepage. Give families a clear choice between getting the book and playing right away. Preserve the limited sample pages, direct book links, affiliate disclosure and alternate retailer. Keep the game and classroom downloads accessible without an account, email gate or analytics opt-in.
- Keep the Learn menu identical across every shared header. Start with collapsed categories, preserve the full question directory and test category switching on desktop and mobile. The game keeps its own navigation.
- Make Learn useful on its own. Start with questions children actually ask about towers, ships, night shifts and everyday fuels. Give each question a distinct visual explanation, a relevant next question and a natural link to the book, game or classroom. Keep unrelated maritime copy off the author page. Avoid generic dinosaur content and forced product pitches.
- Preserve routes for teachers, schools, museums and community sponsors. Keep the printable activity pack, coloring pages, educator guide, classroom mode, bulk inquiries and sponsorship sheet discoverable. Verify price, availability and institutional claims before changing them. A resource listing does not imply an endorsement.
- For new book-style artwork use fine pencil and ink with restrained refinery blue and safety orange washes, open space and a few purposeful labels. Preserve the existing separation between illustration, interactive equipment and precision diagrams. Keep the game action-led and easy to read on a phone. Explain what the tap or drag changed before adding more text.
- Keep book and game titles consistent in page copy and search previews. Preserve legacy and printed QR destinations. Respect the current robots.txt distinction between search, AI answers and model training. Keep consent controls separate from navigation and external retailer links.

## Visual and editorial continuity

- Use the homepage and a neighboring lesson as references. Reuse site.css, labs.css and field.css where applicable. Keep Fraunces headings, DM Sans body text, navy ink, warm orange emphasis, teal feedback and light backgrounds. Maintain readable contrast and visible keyboard focus.
- Preserve the book’s hand-drawn illustrations, the game’s dimensional equipment and the lessons’ simplified diagrams. The game opening uses the website fonts on its dark refinery scene. Scope changes to the intended screen. Keep gameplay controls readable and compact. Avoid decorative book inserts, crowded labels and white flashes between screens.
- Write for curious kids and families first. Start with a real question and a short answer. Let readers do or notice something, then explain why. Keep deeper facts available for adults. Avoid repetitive facts, generic filler, unrelated cross-links and long instructions. Share enough to teach without reproducing the book.
- Validate process explanations and units. Identify illustrative numbers and site-specific examples. Preserve engineering accuracy when simplifying. Keep technical correctness first, then readability, game usability and brand polish.
- State assumptions when setting up the example. Once the reader sees what changed, stop. Avoid trailing disclaimers about how real results vary. Keep meaningful limits, safety advice and source links, and explain the specific reason a condition matters. Use the author’s direct, practical voice and familiar situations.
- Read the finished page from top to bottom, including live calculator feedback, expanded answers and related links. Cut paragraphs that walk through obvious button presses or repeat a displayed answer. Keep worked examples that explain a new consequence or a decision. Link a game where it lets the reader try that decision, or put it with the related links.
- Keep a single live reading under each lesson slider. Show a useful difference in the graphic or result. Do not bring back the saved-reading button and duplicate comparison box.

## Approved learning examples

- Turnaround — keep the same unit and viewpoint in Running and Turnaround. Show open manways, scaffold, catalyst loading by crane and a removed pump beside its empty base. Other units may keep running. Preserve the family shift story, inspection and tool accountability, overlapping P6 work and the interactive moving critical path. A decade between inspections is a possibility, not a universal interval. Schedule pressure never overrides safe restart checks.
- Process control — start with shower feedback, then show several interacting loops over time and why one adjustment calls for another. Keep the connected tower example before introducing analyzer delay. Avoid a loop count or a hidden-cause guessing exercise as the central lesson.
- Flares — compare a stretching balloon that pops with rising pressure in a rigid vessel. Show the relief valve opening and vapor flowing to the flare.
- Night operations — avoid presenting routine flaring as the purpose of a flare. Keep the roles of lighting and safety systems distinct.
- Marine logistics — retain draft, loaded versus empty vessels, barges versus ships, bridge clearance, channel depth, waiting and demurrage. Keep these examples on relevant pages.
- Preserve unique lesson diagrams, useful Learn navigation, author attribution, sources, educator materials, QR destinations and links back to relevant game activities.

- Cooling towers — explain recirculation, effluent reuse to reduce freshwater demand, evaporative losses and visible droplets. Keep steam releases distinct from the cooling process.
- Piping — build one connected system through the rack, starting with tank feed to the tower, then instrument air, heating, cooling and dedicated product lines. Preserve the expansion loop.
- Power loss — explain cooling, control visibility, flaring for risk mitigation and coordinated restart with controlled heating.
- Barrel yield — retain the molecular view of hydrogen addition, the volume change and the cracking links. Keep crude input, total product volume and gasoline yield distinct.

## Game behavior to protect

- Keep the Home, Questions and Book ribbon usable from question launches, Full game, active play, dialogs and bonus missions. Reserve its space above the phone safe area. Book opens the site’s sample reader. Educator mode hides website links and explains why on the start screen.

- Audit before introducing or widening any reduced-motion behavior anywhere. Never apply a blanket animation override. Compare normal and reduced preferences on the affected interactions and on game progression. Check timers, visible cues, animation callbacks, inputs, retries, phase changes and saved credit. See [the regression checklist](docs/HANDOFF.md#motion-and-game-regression-checks).
- Keep the oil journey visible on desktop and stage recaps available on phones. Keep blend failure feedback specific and actionable without giving away the first attempt. Preserve the reformer’s everyday examples of benzene, toluene and xylene uses.

- Preserve Home, map, difficulty choice, readable instructions, tap and drag, saved progress, pause/resume, bonus access and the completion card with congratulations and certificate. Keep logistics routing back to the map. Check the current unit count against V-804 and README before changing it.
- Protect the README DOM hooks, Just the Facts navigation without gameplay credit, adult facts, narration and fallback behavior. Check audio paths when changing narration. Never make progression depend solely on an animation finishing.
- Preserve integrated gasoline blend header, tanks, octane, vapor pressure and cost feedback. Keep diesel treatment icons and small ppm dose meters. Keep one randomized jet test visible long enough to read and allow hints to appear. Prefer a clear equipment action over a grid of numbers.
- For alarm work retain the equipment graphic, selectable alarms, faceplate, trend and setpoint interaction. Check SRU, alternate routes, retries and end states when changing shared game code. Merge styles.css, run.css and unit-specific rules by component.

## Release checks

Before any build release, the releasing agent must set up localhost and run `npm ci` and `npm test` on the exact candidate. Follow [the release runbook](README.md#local-release-checks). Do the work in the agent environment without asking Taylor to host or run tests. Require a clean syntax check and both browser suites before merging to production. A timeout, missing browser, partial run or previous baseline failure is not a pass. The site suite runs `node tests/continuity-check.js`. It exercises mobile and desktop paths, including reduced motion, the two turnaround views, the schedule, the facts browser and mission dialogs. The game pauses during briefings. Tests should complete the visible practice step and press Ready before waiting for simulated time. Compare the rendered summary and expanded explanation separately from the source data. Keep the full-flow check and report any remaining failures.

1. Run the README syntax and full-flow checks. On Unix use node tests/full-flow-check.js with Playwright and Chromium installed. Investigate failures against the unchanged baseline. Report any unresolved gaps. Do not weaken assertions to get a pass.
2. Exercise affected paths on narrow phones, portrait and landscape, and desktop. Check overflow, overlap, touch targets, keyboard focus, reduced motion, reload and back navigation. Distinguish simulated viewports from physical devices. For the turnaround, toggle both views and all schedule scenarios. For the game opening, test both modes, Just the Facts and Start.
3. When changing shared navigation, verify Home, Learn, book retailer destinations, activity pack, game launch and legacy fragments. Keep consent choices clear and independent of gameplay and outbound links. Preserve the project license and separate Matter.js attribution.
4. For public page changes check canonical URLs, metadata, structured data, social previews, sitemap and internal links as applicable. Keep existing search and AI crawler preferences. Reuse compressed assets and local fonts. Avoid loading social previews as decorative images. Update asset versions when changed files are cached.
5. Review the exact release diff and head SHA. After merge check deployment status and affected production URLs when accessible. Report the PR, verified checks and anything still unverified. Record lasting decisions here, not one-off release logs.

## Question pages and practice missions

- Place a short challenge beside a relevant lesson diagram only when players can do that task in an existing mission. Use the correct game.html?mission= key. Standalone missions use temporary progress. Verify the main run, player slots, badges and resume position survive practice. Keep normal gameplay persistent.
- One book invitation at most in the body of a learning page. Count the whole reading experience, including unlinked illustrations, captions, companion prompts, retailer links and classroom-set pitches. A linked thumbnail with its label counts as one. Never stack it with a second copy of the art, a “Continue with the book” box, a generic book link or an order request. Do not interrupt an explanation or worked example.
- Use one relevant B, D, F or O sample (index.html?sample=b#book, d, f or o) or one quiet family link at the end. Omit both if neither fits. Keep a useful discussion question in the lesson itself. Preserve the free teacher guide and the shared navigation and footer. Direct bulk inquiries to the dedicated school and educator routes. The homepage book storefront, necessary attribution, privacy disclosures and citations serve separate purposes.
- Review every sitemap page on mobile and desktop. Check rendered text and artwork as well as links. The site continuity suite enforces this rule, including on Distillation and Cracking.
- Cloudflare automatic injection is excluded for all paths. Keep the manual question beacon behind adult permission, scoped to the question pages. No Google tags on questions, no Cloudflare beacon on the game or classroom pages. Keep game playtest permission separate. Do not enable a sitewide automatic rule. Edge requests are not unique visitors.
- Keep tests/lesson-links.js and tests/question-privacy.js in npm test. The latter serves local files under a simulated live hostname and intercepts outbound requests.

## School orders and sponsorship

- Use the same calculator on both pages. At 25, 100 and 500 books the planning rate is $10.99, $9.99 and $8.99 respectively for every copy. Leave smaller orders for custom pricing. Include price breaks when computing reach and show when a larger order costs less. Shipping and taxes are separate.
- Keep the email draft available when direct service is offline. See workers/quotes/README.md. Route inquiries to hello@fuelingcuriosity.com only. No visitor-entered values in analytics. Keep form submissions disabled in previews.
- Run npm run test:orders for the calculator, privacy-safe simulated submission, failure recovery, deduplication and sitemap metadata.

## US daily counts

Use workers/count/README.md and privacy.html#counts. Keep US-only, per-document aggregate actions independent of optional tags. Do not add visitor identifiers, unrestricted event values, raw referrers, attribution IDs, form data, scores or per-request logs. Preserve the separate counts opt-out, browser signals, classroom exclusion, Google and advertising opt-ins, and the daily retention job. Verify the Worker allowlist and browser coverage when adding questions or game routes. Keep automatic RUM off. Public resource pages use only the first-party counter. Exclude classroom launches and Educator mode. Keep the Texas resource listing in the teacher section only.
