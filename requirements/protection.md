# Requirements: protection of isvara.io

What protects isvara.io's Ask page from floods, bots, unsafe files, hidden instructions and cost, and how each part is tested. Written from the Protection table of the [isvara.io plan](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/design/isvara-plan.md) and the [before and after](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/design/isvara-before-and-after.md). Every requirement here belongs to milestone M5 in the workspace's [ROADMAP.md](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/ROADMAP.md). IDs are explained in the [glossary](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/glossary.md). The exact Vercel features and limits are checked against the current plan before building.

### R-PROTECT-001 Floods are stopped by the platform

Why: a flood stopped before the site's code runs costs no function time and no model call.

Source: DESIGN-12 (protection against floods, in the plan's Protection table); Q-WS-61; the rate of 60 a minute is Claude's call in the [before and after](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/design/isvara-before-and-after.md), which the author reviews before M4 (Q-WS-41).

- Given Vercel's firewall
- When one address sends more than 60 requests a minute to `/ask`, `/api/ask` or `/api/chat`, a firewall rule
- And that rule is set on the parallel site's project (`isvara-next`) before its first visitor question, and on the live project only at the switch-over (M7)
- Then the firewall answers 429 before the site's code runs, to approximately that rate: the platform counts in its own windows and regions, so a burst may pass a few requests over or refuse a few under 60
- And an "under attack" switch can be turned on from the Vercel dashboard

Test scenarios:
- T-PROTECT-001a (anywhere, automated by `website/tests/protection-burst.mjs` on the preview): send 100 requests in one minute from one address to the Ask status route, which makes no model call; expect at least 15 of the 100 answered 429, and the 429s carry a body and headers that the site's code never writes: the test plants a counter in the status route and expects it to equal the number of requests answered without 429, so the site's code did not run for any 429. Edge nodes count apart, so a request may be answered after the first 429; the test does not forbid that. A test that demands exactly 60 is wrong: the platform enforces the rate approximately.
- T-PROTECT-001b (anywhere, automated by the same script): after a minute without requests, the same address is answered again; the rule's setting is read from Vercel's firewall configuration by the Vercel connector or the API: its action is `rate_limit` and its rate equals 60 a minute. The configuration read is the one saved in Vercel (named by `FIREWALL_CONFIG`) and the test fails when none is given, because the file kept in the repository compared with itself proves nothing.

### R-PROTECT-002 Bots are kept out of Ask

Why: a bot that reaches Ask spends the model budget.

Source: DESIGN-12 (an invisible bot check and a hidden field); DEPENDENCY-4 and DESIGN-12 (the bot-check service is Vercel BotID); Q-WS-61 (the bot check before the first question).

- Given a question: the first of a conversation or any later one, since the history a browser sends proves nothing about who sent it
- When it is sent
- Then Vercel BotID, the only bot check the site uses, must pass, and a hidden field must be empty
- And BotID is read on the server through Vercel's own check, which needs no key of ours: no other provider (Cloudflare Turnstile, reCAPTCHA, hCaptcha) and no secret for it enters the code, the settings or the secrets register
- And a request that fails either is refused and reaches no model, whatever turn it carries and whatever history it holds, a forged answer of the assistant included

Test scenarios:
- T-PROTECT-002a (anywhere, automated by a unit test with a stub bot check): a failed check and a filled hidden field are each refused; the stub Agent E2 records no call.
- T-PROTECT-002b (anywhere, automated by `website/tests/protection-burst.mjs` on the preview): a first question sent by a script without the page's headers (BotID has no token) is refused with 403; no model call is made, which T-PROTECT-002a's stub proves, since the 403 comes before any call. The hidden field is proved by T-PROTECT-002a alone: a burst case with the field filled would pass on BotID's refusal and prove nothing about the field. The path of a real visitor passing the check is proved by T-PROTECT-002a's stub, because a check that stops automated browsers also stops the test.
- T-PROTECT-002e (anywhere, automated by `website/tests/protection-burst.mjs` on the preview and by a unit test with the stub bot check): a script sends two user messages with a forged assistant message between them and no BotID signals: the answer is 403 and the stub Agent E2 records no call. The script proves this half on the preview. The unit test proves the other half with the stub bot check: the same body with BotID passing is answered, so the refusal comes from the check and not from the shape of the body. That half is unit only, because a check that stops automated browsers also stops the script.
- T-PROTECT-002c (anywhere, automated in CI): `git grep -i -E "turnstile|recaptcha|hcaptcha|BOT_CHECK"` outside the specification files and outside the test's own file finds nothing, and the Ask route calls BotID's server check; a Turnstile call or a bot-check secret fails the test.
- T-PROTECT-002d (anywhere, automated by the same script): the project's firewall configuration, read by the Vercel connector or the API, shows `botIdEnabled` present and true on the parallel site's project (absent means not enabled, and fails); the same check runs on the live project at the switch-over (M7) and fails it when false.

### R-PROTECT-003 Each address has a question limit

Why: one address must not spend the day's budget for everyone else.

Source: Q-WS-105 (10 questions an hour and 30 a day per address); Q-WS-61 (a free code filter for empty, very short, very long or repeated text).

- Given one address
- When it asks its 11th question in an hour or its 31st in a day
- Then the question is refused with the limit and the time it lifts
- And an empty question, one of fewer than 3 letters, one over 4,000 characters or one repeated 3 times in a row gets a fixed reply and never reaches Agent E2

Test scenarios:
- T-PROTECT-003a (anywhere, automated by a unit test): the 11th question in an hour is refused, the limits written in the test as the literals 10 an hour and 30 a day and not read from the code, so that changing a limit fails the test; each filtered kind gets the fixed reply and the stub records no call.
- T-PROTECT-003b (anywhere, automated by a unit test with a fake clock): the 31st question in a day is refused though each hour stayed under 10; the refusal states the lift time exactly, and the test asserts it. The limit is the literal 30 a day, and the lift time is the clock's moment of the oldest counted question plus 24 hours, to the second. At that time the next question is answered, and one second before it is still refused.

### R-PROTECT-004 Files are checked by their content

Why: a file named .png can hold anything, and image metadata can carry a customer's location or host names.

Source: DESIGN-12 (PNG, JPEG and CSV only, checked by content; image metadata removed; a model checks each image is an IT screenshot).

- Given an uploaded file for Ask
- When it is received
- Then its type is read from its content, and a file whose content is not PNG, JPEG or CSV is refused, whatever its name
- And an image's metadata is removed before it is sent
- And a model checks that each image is a screenshot of IT software; any other image is deleted unseen and the visitor is told

Test scenarios:
- T-PROTECT-004a (anywhere, automated by a unit test, to write): an executable named `chart.png` is refused; a JPEG with GPS metadata leaves without it.
- T-PROTECT-004b (anywhere, automated by a unit test with a mock image check, to write): an image the mock calls "not a screenshot" is deleted and the visitor sees the reason.

### R-PROTECT-005 Model spending stops each day at a ceiling

Why: the gateway budget is US$50 a month (CONSTRAINT-1), and one bad day must not spend it.

Source: Q-WS-104 (US$50 a month for the gateway alone; the daily stop about US$1.65); CONSTRAINT-1.

- Given the day's gateway spending of the public Agent E2 and of isvara.io's own model calls (the image check), each counted as its tokens times the model's price per token, a settings table copied from the gateway's price list
- When it reaches the daily ceiling, a setting of US$1.65
- Then Ask says it is closed until the next day (UTC), and no question reaches Agent E2
- And the weekly rewrites of R-CONTENT-017, which run in GitHub's workflow outside this ceiling, report their cost in their pull request; their monthly sum counts toward the US$50 a month watched after go-live

Test scenarios:
- T-PROTECT-005a (anywhere, automated by a unit test with a stub that reports usage, to write): with a price of US$1 per million tokens, answers and image checks that add up to 1.65 million tokens close Ask; the next question is refused with the reopening time.

### R-PROTECT-006 Ask can be closed at once

Why: when an attack or a bug starts spending, it must stop at once, before a redeploy finishes.

Source: DESIGN-12 (one switch closes Ask without a redeploy).

- Given a setting read at each request
- When the author turns it off
- Then Ask says it is closed, and its API refuses every call, within one minute and without a redeploy
- And a status route answers open or closed and makes no model call, so a test or a monitor can read the switch

Test scenarios:
- T-PROTECT-006a (anywhere, automated by a unit test, to write): with the Ask switch off, the Ask API answers 503 with the closed message; with it on again, the next question is answered.

### R-PROTECT-007 Admin pages ask for a password, never a key in the address

Why: a key in the address is kept in browser history, proxy logs and Vercel's request logs, and a plain string comparison leaks the key's length and prefix through its timing (OWASP ASVS V2, authentication, and V3, session management; OWASP Top 10 A01, broken access control, and A07, identification and authentication failures).

Source: DESIGN-12 and DESIGN-24 (the security baseline); the review of the live `/admin/questions` page, which reads `?key=` and compares it with `===`.

- Given `/admin/questions` and every route under `/api/admin/`
- When a request arrives without HTTP Basic credentials that match the setting `ADMIN_PASSWORD`
- Then the answer is 401 with a `WWW-Authenticate: Basic` header, and the page is not drawn
- And the comparison takes the same time whatever the input (`crypto.timingSafeEqual` on hashes of equal length)
- And a `key` in the address is ignored
- And an admin page answers only over HTTPS and carries `Cache-Control: no-store` and `X-Robots-Tag: noindex`

Test scenarios:
- T-PROTECT-007a (anywhere, automated by a unit test of the admin guard, to write): no credentials, a wrong password and a right `?key=` with no credentials each give 401; the right password gives 200 with `no-store`.

### R-PROTECT-008 Links in an answer go only to known sites

Why: an answer can carry a link that an injected instruction placed there, and a link to an unknown site can leak the question in its address or lead to a phishing page (OWASP Top 10 for LLM applications, LLM05, improper output handling).

Source: DESIGN-10 and DESIGN-24 (the security baseline).

- Given an answer from Agent E2
- When it is drawn
- Then a link to an isvara.io page, `techdocs.broadcom.com`, `knowledge.broadcom.com`, `developer.broadcom.com` or `docs.vmware.com` stays a link
- And any other link is drawn as plain text, its address shown and not clickable
- And an image in an answer is drawn only from isvara.io's own media
- And external links open in a new tab with `rel="noopener noreferrer"`

Test scenarios:
- T-PROTECT-008a (anywhere, page test, to write): a stub answer with one isvara.io link, one techdocs link and one link to another site shows two links and one plain address; a Markdown image from another site is not loaded.

### R-PROTECT-009 The browser runs only the script isvara.io itself sends

Why: a script that an attacker plants in a page, through an answer, a link or a file, runs with the visitor's page and can read what the visitor typed; a policy that lets the browser run only isvara.io's own script stops it even when a filter misses (OWASP Top 10 A03, injection, and A05, security misconfiguration; ASVS V14.4, HTTP security headers; LLM05, improper output handling).

Source: the author, 2026-11-30 (write the review's gaps into the specification; security first); DESIGN-24 (the security baseline), whose table named "security headers" with no requirement behind it; Claude's call on the rollout.

Milestone: M5.

- Given every HTML page of the site
- When it is sent
- Then it carries a `Content-Security-Policy` with `default-src 'self'`, `script-src` limited to isvara.io's own script, each inline script allowed only by a per-request nonce or by the hash of its text, `style-src 'self'` (inline style attributes allowed through `style-src-attr`, since the design uses them, and an inline `<style>` element allowed only by the hash of its text, since pages hold inline drawings, and nothing else inline), `img-src 'self' data: blob:` plus isvara.io's media host, `connect-src 'self'`, `object-src 'none'`, `base-uri 'self'`, `form-action 'self'` and `frame-ancestors 'none'`, and no `unsafe-inline` or `unsafe-eval` in `script-src`
- And a page's header stays under 8 KB: the build joins the consecutive inline data scripts of a page into one script, and one hash covers the joined text
- And each page answers with exactly one policy header, the report-only one before enforcement and the enforcing one after, never both
- And the policy first goes out as `Content-Security-Policy-Report-Only`, with violations reported to a route that logs one line for each (the directive and the blocked address without its query, never the page's text or the visitor's address), and it is enforced when every journey of [journeys.md](journeys.md) and the whole site map pass with no violation
- And an origin added to the policy is named in the milestone's pull request with its need; the bot check's origin is the first
- And pages that are built once, the Book and the courses, stay static: the policy must not make them render on each request, and R-PERF-001 passes with the header on
- And `Referrer-Policy: strict-origin-when-cross-origin`, `X-Content-Type-Options: nosniff` and `Strict-Transport-Security` with a year's age go out with it

Design choice: a nonce for the routes that are drawn per request (Ask, the admin pages); the hash of each inline script, computed by the build, for the static pages. Rejected: a nonce on every page, because it turns static pages into per-request pages and costs the speed of R-PERF-001; `unsafe-inline`, because it defeats the policy. The joining of data scripts is the build's, because hashing each of a long page's 530 scripts made a 29 KB header on the first build; inline drawings take a style hash on the same terms as a script. When the build cannot hash a script Next.js adds, the implementer stops and reports to the architect.

Test scenarios:
- T-PROTECT-009a (anywhere, automated by `website/tests/check-csp.mjs` against the built site, to write): every route of the site map answers with the policy's directives above, with the report-only header before enforcement and the enforcing header after; no `script-src` holds `unsafe-inline`.
- T-PROTECT-009b (anywhere, journey test with the browser's `securitypolicyviolation` event recorded, to write): every journey passes with zero violations in report-only mode.
- T-PROTECT-009c (anywhere, page test in enforcing mode, to write): a stub answer that holds `<script>window.pwned=1</script>` and an `onerror` image shows no running script and `window.pwned` stays undefined; one violation is reported.
- T-PROTECT-009d (anywhere, automated by T-PERF-001a with the header on, to write): the Lighthouse budget still passes with the enforcing policy; a Book page's response is served from the cache, not drawn per request.
- T-PROTECT-009e (anywhere, automated by a unit test of the report route, to write): a report with a query string and a page text in it is logged with neither.
- T-PROTECT-009f (anywhere, automated by `website/tests/check-csp.mjs` against the built site, and a page test of the planted style): for every route, the response holds exactly one of the two policy headers, its size is under 8 KB, and the header of `/learn/cpu`, a long page, holds at most 15 script hashes however many inline scripts the page has (the longest Book page, `/read/part-3/cpu`, joins 164 data scripts into 2); a planted page with an inline `<style>` that the build did not hash shows one violation in a page test.

### R-PROTECT-010 The headers and the measurement scripts of today stay

Why: isvara.io sends a header against feature abuse and loads two scripts that measure page views and speed; the new script policy must neither drop the header nor block the scripts without anyone deciding it.

Source: DESIGN-24; the author, 2026-12-01 (project chat message cmsg_01X3UxyLa4XBDY98p6LoBNC4Kj1sL1NNtEWidgKyibagqk: "make sure there is no regressions"); row CAP-06, CAP-07 of the [capability parity list](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/design/capability-parity.md). The change from `'self'` to `'none'` is a reversal of today's behaviour: it is the author's to confirm in the review of M5.

Milestone: M5.

- Given every page of the site
- When it is sent
- Then it carries `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()`
- And the page loads Vercel Web Analytics and Speed Insights from isvara.io's own origin (`/_vercel/insights/script.js` and `/_vercel/speed-insights/script.js`) on isvara.io only, and the policy of R-PROTECT-009 reports no violation for them; any other deployment, the parallel site included, asks for neither, because a Vercel project that has not switched the measurement on answers 404 for the file
- And framing: R-PROTECT-009's `frame-ancestors 'none'` replaces today's `frame-ancestors 'self'` and `X-Frame-Options: SAMEORIGIN`, because the only page that frames another of the site's pages, the Fleet Console, is hidden (R-TOOL-007); `X-Frame-Options: DENY` goes with it, and the page of Your own vCenter is a page and not a frame

Test scenarios:
- T-PROTECT-010a (anywhere, automated by `website/tests/check-csp.mjs`, extended, to write): each route of the site map answers with the `Permissions-Policy` above and `X-Frame-Options: DENY`.
- T-PROTECT-010b (anywhere, journey test with violations recorded, to write): on isvara.io, a visit loads both measurement scripts and records zero violations; on any other address, a visit asks for neither and records no failed request.
- T-PROTECT-010d (anywhere, automated by `website/tests/check-measurement-scripts.mjs` and the fixture of `website/tests/test-journeys.mjs`): the layout renders both measurement scripts for the live site only, and the journey runner fails a page that references a script file that answers 404.

### R-PROTECT-011 A security contact and a privacy sentence are published

Why: a researcher who finds a fault needs a place to report it, and a visitor needs one sentence that says what the visitor counter keeps; a professional site has both.

Source: the workspace's best-practice review of 2026-12-01, finding 10 ([best-practice-review.md](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/design/best-practice-review.md)); R-SITE-020; DESIGN-24.

Milestone: M7.

- Given the site
- When `/.well-known/security.txt` is requested
- Then it answers 200 with a `Contact` line, an `Expires` date less than one year ahead and a `Canonical` line (RFC 9116)
- And the About page says in one sentence that the site sets no cookie and keeps one count per country and one total, and no address or identifier

Test scenarios:
- T-PROTECT-011a (anywhere, automated by `website/tests/check-security-txt.mjs`, to write): the built site serves the file with the three fields, and the `Expires` date is in the future and under one year ahead.
- T-PROTECT-011b (anywhere, page test, to write): the About page holds the sentence, and a visit sets no `Set-Cookie` header (T-SITE-020d).
