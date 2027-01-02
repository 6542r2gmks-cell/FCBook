# US daily counts

Use the private Cloudflare D1 console for fc-us-counts. Run report.sql for the last seven complete UTC days. No public read endpoint. Read totals only. Do not join counts to order records, analytics sessions, security logs or advertising.

Each action is counted at most once per document, including when a visitor repeats it. Reloads count again. Missing requests, bots and midnight boundaries can skew rates. A blank rate means fewer than 20 page views or more events than views. This is a directional measure of action frequency, not a unique customer funnel.

- Compare retailer / view for home and game_home separately. The latter is a public link label, not proof of gameplay. Retailer combines Amazon and Barnes & Noble once per document. Placement counts overlap. Clicks cannot confirm sales.
- Compare preview_read (at least a quarter of the sample viewer visible), preview_open (enlarged sample) and preview_page (page change, including direct sample selection) to views.
- For public educator and printable pages compare PDF and bulk order clicks to page loads. Educator mode and classroom launches remain excluded.
- Compare question book_link and game_link to that question’s views. PDF counts mean clicks. No downstream tracking.
- Compare schools and sponsor quote_submitted to views. quote_draft and quote_email do not establish submission or delivery.
- For game use run_start (including resumes), first_delivery and game_complete. Practice has its own mission_start. No scores, player identities, equipment details or linked sessions. Completion may span multiple page loads.

## Deployment

Use a dedicated D1 database with schema.sql and only the TOTALS binding, no public workers.dev or preview URLs, logs, traces or log forwarding. Route the module exclusively to fuelingcuriosity.com/api/count. Run scheduled daily for expiry. Cloudflare processes normal transport data including IP and user agent. Country is checked at the edge and never stored. Cloudflare backup and security retention is separate from the live table. Set ENABLED to no until the notice is deployed and the browser and worker tests pass. Set yes for collection. Set no again for an immediate stop. Do not repurpose stored totals for targeting.

Run npm test including the lesson and privacy suites. Exercise GET and POST through tests/count-transport.js and tests/counts.js. Unknown country, privacy signals, a disabled worker or missing configuration must never fall back to collecting. If totals are absent, check the route, binding and aggregate Worker response status before assuming zero activity. No test data belongs in production.
