# WPistic Ops Dashboard current status


<!-- galaxy-audit:start -->
## Evidence baseline · 2026-12-01

## Current assessment

The Line Desk is live and verified on production. Deployment `dpl_8YcRWo2bDAJS2z8RMUWmtQ85PbYr`
(SHA `cb39d49d378f87872bfb14897084a431c102ec6f`, source `git`) serves the canonical domain
`wpistic.vercel.app` plus the aliases `ops-jolly25.vercel.app` and
`ops-git-main-jolly25.vercel.app`. Server-rendered HTML shows the desk shell with the
**"Telnyx connected"** badge and the email/password sign-in form; the broker OAuth buttons are
hidden because production sets `VITE_GROK_BROKER=0`.

Eight defects found and fixed this session (dead server-side Telnyx key, a sign-in gate that
offered only a non-functional broker, the server registering that broker anyway, SSO-gated
deployment URLs, inbound events buffered in process memory, a webhook identity bound to one
browser, a messaging profile pointing away from the desk, and a pre-existing lint error). Full
evidence: [work log](work-log/2026-12-01/line-desk-production-repair.md).

## Next verification

Inbound SMS/WhatsApp still does not reach the desk: the Telnyx messaging profile
`4001a0cd-f89e-465a-b859-3900d6ae9841` still points at
`https://api.wordpressistic.com/webhooks/telnyx/sms`, a live endpoint outside this repository.
Repointing it moves inbound SMS away from that consumer and needs an explicit decision — see
the work log handoff. The desk is otherwise ready for it: the desk row carries its webhook token
`c4d9a2f3efee8c8e9aff7edfbc2dfeef`, the account public key, and the sender number, and
`/api/telnyx/webhook` rejects unsigned and unknown-desk payloads with 401.

## Known environment noise

This machine cannot reach some Vercel edge IPs (TCP 443 fails for 216.198.79.3 and 64.29.17.3
while 216.198.79.67 and 64.29.17.195 answer). DNS round-robins between them, so probes
intermittently return 000 — including for unrelated hosts such as
`easytech-tutorial.vercel.app`. This is a local network fault, not a deployment fault; the same
hostnames answer 200 when pinned to a reachable edge IP.

[Evidence across project surfaces](../Docs/GALAXY-AUDIT-2026-11-29.md) · [Build status](../BUILD-STATUS.md) · [Git status](../git-status.md)

[Latest automated observations](../Docs/RECONCILIATION-LATEST.md).

<!-- galaxy-audit:end -->


### Deployment follow-up

Vercel CLI authenticated under jolly25. Production project `ops` (prj_5LG67DHezsCVTkJxWCEyngDZzU3m)
is Ready, linked to Shubochandrosarker/wpistic-ops-dashboard with production branch `main`. The
active deployment is `dpl_8YcRWo2bDAJS2z8RMUWmtQ85PbYr` at SHA `cb39d49d`, built from the Git
integration. Deployment protection is now `ssoProtection.deploymentType = "preview"`, so
production deployment URLs are public and preview deployments stay gated.

### Per-deployment URLs are frozen snapshots

`ops-fqbolj6m4-jolly25.vercel.app` is deployment `dpl_9dvEQEPk` from 2026-11-29, built at SHA
`b3e8ad576`. It is public now (it previously 302'd to `vercel.com/sso-api`), but a Vercel
deployment URL always serves that deployment's own build, so it keeps showing the pre-fix desk
("API key needed", no email/password form). `wpistic.vercel.app`,
`ops-jolly25.vercel.app`, `ops-git-main-jolly25.vercel.app` and the newest per-deployment URL
`ops-aawh9x7nh-jolly25.vercel.app` all carry the fix. Treat `wpistic.vercel.app` as the
canonical address.

### Hosting provenance follow-up

Vercel production project ops is READY and links to Shubochandrosarker/wpistic-ops-dashboard.
The primary alias wpistic.vercel.app returned HTTP 200 from this machine with a Line Desk title
also present in the recorded source. Earlier requests from the Windows vantage timed out for
unrelated network reasons — see Known environment noise.

## VPS MCP and Vercel boundaries

The VPS wpistic-ops-mcp container and Vercel Line Desk are separate runtimes. The repository
history checked for the MCP side did not contain root files corresponding to the sampled VPS
Dockerfile and Node manifests. The Vercel READY deployment metadata and hosted Line Desk response
apply to the dashboard frontend.

## Production browser workflow checks

The desk renders on every route in a real browser at desktop (1440x900) and mobile (390x844)
viewports — 16 route/mode combinations, zero console errors, zero failed requests, zero 4xx/5xx
responses, against both the built output and production. A signed-in messaging workflow was not
exercised in this session; sign-in was verified at the API level
(`POST /api/auth/sign-in/email` → 401 `INVALID_EMAIL_OR_PASSWORD` for bad credentials, 200 for
`/api/auth/get-session`).

[Audit evidence](../../_GALAXY-OPS/audit/2026-11-29/PRODUCT-WORKFLOW-CHECKS.md).

## Production source and delivery evidence

`ops-fqbolj6m4-jolly25.vercel.app` is a historical deployment and remains reachable. Production
mail delivery is live and independently verified: the Hostinger `message.received` webhook
delivered to `/api/hooks/mail` as recently as 2026-12-01 03:01 (Asia/Dhaka), and all eight JOLLY
mailboxes were verified by real IMAP and SMTP logins — see
[`JOLLY-EMAIL-ACCESS.md`](../../_GALAXY-OPS/audit/2026-12-01/JOLLY-EMAIL-ACCESS.md).

[Hosting and probe evidence](../../_GALAXY-OPS/audit/2026-11-29/VPS-HOSTING-SOURCE-AND-PROBE-CHECKS.md).
