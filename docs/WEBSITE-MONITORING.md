# Monitoring a new website

Use this checklist before the first production release. Keep a separate copy per client. Record only public information here. Keep operator contacts, account identifiers, tokens and customer data in the client’s private systems.

## Fill in the site contract

| Decision | Example for a venue | Your project |
| --- | --- | --- |
| Canonical production host and timezone | Venue domain, America/Chicago | |
| Critical public journey | Home → events → booking inquiry | |
| Stable markers | Events heading, date selector, inquiry form | |
| Public data freshness | Calendar update date within the agreed interval | |
| Failure threshold | Two independent retries, then investigate | |
| Deployment proof | Hosting provider success for the same revision | |
| Private receipt signal | Count pending inquiries older than the agreed limit | |
| Recovery owner | Venue operator and technical lead | |
| Silent monitor threshold | Two missed hourly runs | |

## Build in this order

1. **Define success.** Pick three to six URLs that would cost the business money if broken. Require HTTP 200, the correct content type and one meaningful marker per page. Check a referenced script as text. Keep real reservations, payments, messages and customer lookups out of production tests.
2. **Create offline checks.** Use a trusted checkout and synthetic data for forms, mobile layouts, navigation, canonical URLs, redirects and failure handling. Break a fixture deliberately and verify the test fails. Fix it and verify recovery. Never test by damaging the live site.
3. **Protect the branches.** Run a stable, named regression job on pull requests to staging and production. Use read-only permissions, no secrets and no persisted checkout credentials. Review external work before executing it. After the first successful test, require that exact check from the correct app on both branches. Verify effective rules on each branch.
4. **Separate release and uptime checks.** Wait for the actual host to publish the expected revision. Compare static output with the deployed build, allowing for known generated fields. Retry drift after propagation. Schedule a short probe and a weekly inventory. Give operators a manual validation button with indexing and all writes off by default.
5. **Keep business signals private.** For a site with inquiries, use its own restricted database and private alert channel. Query aggregate counts only. Choose a threshold based on the expected processing delay. Verify accepted versus delivered semantics with the provider. Keep cleanup and retry policy separate from diagnostics. A site without inquiries needs no receipt database.
6. **Limit AI work.** First read compact run metadata and private counts. Investigate only failed, missing or stale checks and external requests. Avoid sending page bodies and full logs to a model. Keep a fallback if a scheduler stops. Remove recurring AI polls only after every required signal has a tested private event route and missed-event recovery.
7. **Prove the handoff.** Record links to a passed pull request, deployment, manual probe and natural timer run. Test a harmless simulated failure and recovery. Verify private notification routing. Assign an owner and a review date. If the new monitor misses a signal, restore the previous check until verified.

## Adapting the Fueling Curiosity implementation

Start from the public [workflow](https://github.com/6542r2gmks-cell/FCBook/blob/main/.github/workflows/indexnow.yml) and [checker](https://github.com/6542r2gmks-cell/FCBook/blob/main/.github/production.py). Extract the retry and response checks. Replace the allowed origin, routes, selectors, asset inventory, build output paths, timezone, freshness rules and deployment lookup before any network run. Replace the Learn directory comparison with the new site’s navigation model. Remove IndexNow unless the site has its own verified setup. Never share a database, sending identity, verification key or analytics token across clients.

For a booking site, check that the public calendar loads and dates parse. An empty weekend may mean fully booked. Test availability logic and duplicate prevention with a simulated calendar. Never reserve a live slot to prove the form works.

## Sign-off record

- Site and release revision
- Required check name and protected branches
- First manual run and first natural run
- Simulated failure, recovery and notification evidence
- Uncovered features and fallback owner
- Next review date and expected usage costs
