# Adult quote requests

The static site offers an email draft until the production origin returns a configured public Turnstile key from GET /api/quote. The browser sends the order only on explicit submission. No analytics field carries order data.

Use a Worker with workers.dev and preview URLs disabled. Bind only fuelingcuriosity.com/api/quote. Use a dedicated sending subdomain, verified recipient hello@fuelingcuriosity.com, a restricted EMAIL binding, FROM on the verified subdomain, a private D1 binding DB initialized with schema.sql, SITE_KEY for a hostname-restricted Turnstile widget, and TURNSTILE_SECRET in Worker secrets. Schedule hourly pruning. Keep inbound MX unchanged. Disable payload logging.

Run node workers/quotes/test.mjs and node tests/planner.js before deployment. Check both a confirmed test receipt and the email fallback. An uncertain delivery stays pending until expiry to avoid duplicate sends. Email acceptance does not guarantee inbox delivery. Removing the route restores email drafts. Never put secrets, private addresses or inquiries in the repository.

The existing hourly cleanup now counts unconfirmed receipts older than 15 minutes. Pending receipts make the scheduled invocation fail with an aggregate count so the condition is visible in Cloudflare. The job still prunes expired records and never resends an inquiry. A failure can mean uncertain provider acceptance. Check the provider and the recipient inbox before any manual follow-up. A scheduled error alone does not send a notification.
