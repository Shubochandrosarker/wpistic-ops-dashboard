# Build status

<!-- galaxy-audit:start -->
## Evidence baseline · 2026-12-01

## Current assessment

Production serves the current source. Deployment `dpl_8YcRWo2bDAJS2z8RMUWmtQ85PbYr`
(SHA `cb39d49d378f87872bfb14897084a431c102ec6f`) was built by the Vercel Git integration from
`main` and is READY; its aliases `wpistic.vercel.app`, `ops-jolly25.vercel.app` and
`ops-git-main-jolly25.vercel.app` all resolve to it.

## Next verification

Repoint the Telnyx messaging profile at the desk so inbound SMS and WhatsApp reach the desk —
the desk row already carries the token, the account public key and the sender number, and
`/api/telnyx/webhook` is live with signature verification on. That change moves inbound SMS away
from `https://api.wordpressistic.com/webhooks/telnyx/sms`, which is a live consumer outside this
repository, so it needs an explicit decision. Also open: no AnyChat API key is on file, and the
Telnyx account has no 10DLC campaign for `+15055201914`.

| Repository | Access | Current default branch | Open PR sample | Recent CI sample | Latest release | Recent deploy records |
| --- | --- | --- | --- | --- | --- | --- |
| [Shubochandrosarker/wpistic-ops-dashboard](https://github.com/Shubochandrosarker/wpistic-ops-dashboard) | public | main · [cb39d49d3](https://github.com/Shubochandrosarker/wpistic-ops-dashboard/commit/cb39d49d378f87872bfb14897084a431c102ec6f) · 2026-12-01 | — | — | — | Vercel Git integration · `dpl_8YcRWo2b` READY |
| [Shubochandrosarker/wpistic-ops](https://github.com/Shubochandrosarker/wpistic-ops) | private | main · [ca4eaeb7f](https://github.com/Shubochandrosarker/wpistic-ops/commit/ca4eaeb7fb0f34e1d05a5c9c10a1933bff9a19f4) · 2026-11-25 18:32 | — | — | — | — |

### Hosting

The Vercel MCP component is distinct from the Vercel dashboard. The authenticated Vercel CLI
confirmed production deployment records under jolly25.

| Observed VPS container | Image | Runtime state |
| --- | --- | --- |
| wpistic-ops-mcp | wpistic-ops-mcp:0.1.0 | Up 4 weeks |

[Detailed audit](Docs/GALAXY-AUDIT-2026-11-29.md). CI results are sampled from GitHub.

### Local build gates · 2026-12-01

| Gate | Command | Result |
| --- | --- | --- |
| Types | `npm run typecheck` | exit 0 |
| Lint | `npx eslint src/ scripts/` | 0 errors, 0 warnings |
| Tests | `npm test` | 59 pass / 0 fail, 18 suites |
| Build | `npm run build` | exit 0 — `✓ built in 1.75s`, `.vercel/output/nitro.json` written |
| Browser sweep (built output) | Playwright, 8 routes x desktop/mobile | 16/16 status 200, 0 console errors, 0 failed requests, 0 4xx/5xx |
| Migration | `npm run db:migrate` | `0004_telnyx_events.sql` applied to production Neon |

### Deployment protection

Vercel project `ops` `ssoProtection.deploymentType` changed from `all_except_custom_domains` to
`preview` on 2026-12-01. Production deployment URLs are public; preview deployments remain
gated. The app's own Better Auth sign-in is the gate for its data.
<!-- galaxy-audit:end -->


### Deployment follow-up

Vercel CLI authenticated under jolly25. Production project ops is Ready with the
`wpistic.vercel.app`, `ops-jolly25.vercel.app` and `ops-git-main-jolly25.vercel.app` aliases.
The active deployment is `dpl_8YcRWo2bDAJS2z8RMUWmtQ85PbYr` at SHA `cb39d49d`, source `git`.
`ops-fqbolj6m4-jolly25.vercel.app` is the 2026-11-29 deployment `dpl_9dvEQEPk` at SHA
`b3e8ad576` — public now that protection changed, but a frozen pre-fix build.

## Hosting provenance follow-up

Vercel production project ops is READY and links to Shubochandrosarker/wpistic-ops-dashboard.
Local HEAD equals the deployed SHA `cb39d49d378f87872bfb14897084a431c102ec6f`. The primary alias
wpistic.vercel.app returned HTTP 200 from this machine with a Line Desk title also present in the
recorded source, and the server-rendered HTML shows the "Telnyx connected" badge. Intermittent
timeouts from the Windows vantage are a local edge-IP routing fault, not a deployment fault —
several unrelated Vercel hosts fail identically from this machine.

## VPS MCP and Vercel boundaries

The VPS wpistic-ops-mcp container and Vercel Line Desk are separate runtimes. The repository
history checked for the MCP side did not contain root files corresponding to the sampled VPS
Dockerfile and Node manifests. The Vercel READY deployment metadata and hosted Line Desk response
apply to the dashboard frontend.

## Production browser workflow checks

Every desk route renders in a real browser on desktop (1440x900) and mobile (390x844): 16
route/mode combinations, no console errors, no failed requests, no 4xx/5xx responses. The
sign-in gate shows the email/password form and hides the broker buttons, matching the server's
own configuration. A signed-in messaging workflow was not exercised; sign-in was verified at the
API level instead.

[Audit evidence](../_GALAXY-OPS/audit/2026-11-29/PRODUCT-WORKFLOW-CHECKS.md).

## Production source and delivery evidence

Hostinger mail delivery is live: the `message.received` webhook reached `/api/hooks/mail` at
2026-12-01 03:01 (Asia/Dhaka) and synced 20 messages for jolly@wordpressistic.com. All eight
JOLLY mailboxes were verified with real IMAP and SMTP logins, and a real send from
jolly@wordpressistic.com to shuvosarker42069@gmail.com was accepted and delivered. Gmail itself
is still unconfigured — no Google App Password and no authorized refresh token are on file.

[Hosting and probe evidence](../_GALAXY-OPS/audit/2026-11-29/VPS-HOSTING-SOURCE-AND-PROBE-CHECKS.md).
