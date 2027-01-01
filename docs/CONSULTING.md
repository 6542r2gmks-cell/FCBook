# Fueling Curiosity consulting brief

## The decision

What should Fueling Curiosity do over the next 90 days to help more families and classrooms learn about refining and sustain the work through book sales or sponsored access? Compare the options before proposing a build. Confirm the owner's primary outcome if it would change the ranking.

Start with the [live site](https://fuelingcuriosity.com/), [project handoff](HANDOFF.md) and [standing decisions](../AGENTS.md). Treat past releases as context. Revisit the assumptions independently. A strong recommendation may be to keep a feature unchanged.

## Follow four real journeys

| Visitor | Start from | Task to attempt | Evidence that would help |
| --- | --- | --- | --- |
| Curious family | [A barrel of oil](https://fuelingcuriosity.com/barrel-of-oil.html) or a leading search landing page | Explain what changes, try a relevant mission, return to the lesson and find the book sample | Search clicks by landing page, observed task completion, available sample and retailer events |
| New player | [The Great Refinery Run](https://fuelingcuriosity.com/game.html) | Start in Explorer, follow the oil, fail a blend, recover and resume later | Observed confusion, retries and successful recovery in a voluntary playtest |
| Teacher | [Educator resources](https://fuelingcuriosity.com/educators.html) | Prepare one class with the guide, printable activity and game without signing up | Download evidence where available, teacher feedback, verified use and repeat requests |
| School or sponsor | [Schools](https://fuelingcuriosity.com/schools.html) or [Sponsorship](https://fuelingcuriosity.com/sponsor.html) | Estimate 100 copies and describe what happens after a quote request. Stop before sending. | Planner use, qualified requests, confirmed orders, copies delivered and contribution after costs |

Try a deep link on a phone before going through Home. Record the first point of confusion and what the visitor can do next. Capture the route, viewport, expected outcome, observation and confidence. Identify one thing worth preserving on each journey.

## Build an evidence table

1. Check the available Google Search Console and Bing reports for identical recent, complete date windows. Separate engines and branded queries. Record query, landing URL, impressions, clicks, CTR, position where supplied, date, country and device. Use the previous comparable period as context. Flag sparse samples.
2. Compare actual landing pages with the Learn directory, search aliases, game missions and downloads. Classify each intent as answered, hard to find, partially answered, missing or outside scope. Explain what a better answer would let the reader do. Verify exclusions in URL-level reports before suggesting an indexing fix.
3. Inventory what the current consent settings and event handlers actually measure. Check the reporting destination and date range. Do not assume every page records equivalent events. Keep search clicks, visits, downloads, play starts, retailer exits, quotes and paid orders separate. Never infer that a child bought a book or join identities across systems.
4. Request only material missing inputs after checking authorized sources. If sales or inquiry counts are available, reconcile aggregate totals and separate retail, school, museum and sponsored orders. Use actual fulfillment and shipping costs where available. Label estimates and unknowns. Keep customer records and commercial terms private.
5. For each proposed action write the strongest counterargument, the evidence that would change the decision, the likely effort, recurring maintenance and a way to test it without a permanent commitment.

## Return a recommendation

- Lead with one decision and the strongest evidence against it.
- Rank at most three actions, including a low-effort option. Separate educational usefulness, commercial value and confidence. Give one thing to stop or defer.
- For the first test specify audience, existing asset, owner, effort, baseline, success measure, review date and decision rule. For small samples prefer observed tasks and actual counts over precise conversion claims.
- Lay out 30, 60 and 90 day decisions. Name which result would warrant a build, another test or stopping. Keep the game and classroom resources freely accessible.
- Keep the assessment separate from permission to publish, contact people, submit forms, spend money or change tracking. Record accepted decisions in the appropriate place after review.

## Alerts and outreach

These are proposed thresholds. This document creates no active monitors.

| Timing | Signal | Response |
| --- | --- | --- |
| Immediate | New issue, external pull request or direct mention | Review the report, reproduce privately and remove any personal details from public replies. Never run untrusted contributions with secrets. |
| Immediate | Failed release or two consecutive failed checks five minutes apart for Home, game shell or quote configuration | Verify the public response and expected content, then compare with the last release. A GET of /api/quote should return a configured site key. Never send synthetic leads to test availability. |
| Immediate | A pending receipt older than 15 minutes or repeated 5xx responses from the quote service | Review provider acceptance and the shared inbox privately before retrying. Avoid duplicate submissions. Alert on counts and time only. |
| Next business day | New adult inquiry, teacher request or sponsor reply | Assign an owner and due date in the private tracker. Confirm the requested quantity, timing and next decision. |
| Weekly | Repo traffic, stars, forks, search performance, guide use, samples, quotes, orders and feedback | Compare complete periods by source. Investigate anomalies before acting. Neither a fork nor a page view is a sales lead. |

Use [GitHub notification settings](https://github.com/settings/notifications) and the repository Watch menu. Workflow notifications can depend on who triggered a run. Check production separately. For a monitor, alert once per incident, confirm recovery and test the alert destination with a deliberate test before relying on it. Never post business alerts to public issues.

The quote service keeps a short-lived duplicate prevention record and prunes entries older than one day. It is unsuitable for historical reporting. Configuration checks cannot prove inbox delivery. Review recipient routing and spam filtering separately.

For outreach, start with a small group of relevant adult contacts or existing relationships. Check prior contact and opt-outs first. Offer one useful resource and ask one specific question. Follow up once after a week if appropriate, then pause. Record actual replies, classroom use, quotes and orders separately. Keep records private and avoid tracking individual opens.

Before using campaign links, inspect `landing()` in `measure.js`. The current allowlist does not retain arbitrary outreach campaign parameters. Use a private campaign code in the tracker until any new attribution is approved and tested. Keep names, emails and individual identifiers out of URLs and analytics. Check the [GitHub traffic window](https://docs.github.com/en/repositories/viewing-activity-and-data-for-your-repository/viewing-traffic-to-a-repository) when saving weekly aggregates.
