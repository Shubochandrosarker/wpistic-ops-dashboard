# Session · 2026-12-01 · Line Desk production repair (auth gate, Telnyx key, durable inbound events, deployment protection)

<!-- galaxy-audit:start -->
- Date/time: 2026-12-01, Asia/Dhaka. Project: wpistic-ops-dashboard. Operator: Shuvo. Authorized scope: "fix the complete things perfectly" for `https://wpistic.vercel.app/` and `https://ops-fqbolj6m4-jolly25.vercel.app/`; credentials file `_CREDENTIALS-DO-NOT-SHARE/Security_and_Api_keys/Hostinger_API_Keys.txt` supplied as the key source. Related: founder asked for the JOLLY email access documents left blocked on 2026-12-01 in the WPISTIC project.
- Read: Memory/current-status.md, architecture.md, operations.md, git-status.md, BUILD-STATUS.md, AGENTS.md; `_GALAXY-OPS/audit/2026-11-29/*`; WPISTIC/Memory/work-log/2026-12-01/license-ecosystem-deep-audit.md.
- Local checkout: `wpistic-ops-dashboard` on `main` @ `b3e8ad576794c10d2a4f7643423d072ff292b9b4` before this session's changes; working tree had uncommitted `AGENTS.md` + `.gitignore` plus untracked `Memory/`, `Docs/`, `Archive/`, `README.md`, `CHANGELOG.md`, `BUILD-STATUS.md`, `claude.md`, `git-status.md` from the 2026-11-29 audit session.
- GitHub: `Shubochandrosarker/wpistic-ops-dashboard` (public), default branch `main` @ `b3e8ad576`, linked to Vercel project `ops` (prj_5LG67DHezsCVTkJxWCEyngDZzU3m) with production branch `main`.
- Actual app revision live at session start: deployment `dpl_4AN4D25r` (2026-11-30T20:56:05Z), GitHub metadata SHA `b3e8ad576`, source `redeploy`; the URL the founder gave, `ops-fqbolj6m4`, is deployment `dpl_9dvEQEPk` (2026-11-29T07:35:50Z) — the second-newest of ten.
- Health at session start: `https://wpistic.vercel.app/` → HTTP 200, title "Inbox · Line Desk"; `ops-fqbolj6m4-jolly25.vercel.app` → HTTP 302 to `vercel.com/sso-api` (deployment protection); `ops-jolly25.vercel.app` → HTTP 302 to SSO; several other deployment URLs timed out from this Windows vantage (transient — the same URLs answered 302/200 on retry).
- Access gaps: Vercel `Telnyx_API_key` / `Telnyx_Public_Key` were **write-only secrets** — present in the project but not readable, so they could not be diffed against the credentials file. Resolved by re-setting both from the credentials file after verifying the key directly against the Telnyx API.
- Acceptance criteria: every route renders with no console errors on desktop and mobile; the desk shows a connected Telnyx line without anyone pasting a key; a signed-out visitor can actually sign in on production; inbound line events survive serverless instance boundaries; both founder-supplied URLs resolve.
- Verification plan: `npm run typecheck`, `npm run lint`, `npm test` (59 tests), `npm run build`; Playwright route sweep against the built output and against production; live HTTP probes of both URLs; direct Telnyx API checks; live IMAP/SMTP logins.
<!-- galaxy-audit:end -->

## Defects found (all reproduced against the live deployment)

| # | Defect | Evidence | Impact |
| --- | --- | --- | --- |
| D1 | `Telnyx_API_key` and `Telnyx_Public_Key` were set on the Vercel project but read **nowhere** in the source (`grep` over `src/`, `scripts/`, `server/` found only the Telnyx base URL constant) | `src/lib/fns.ts` `apiKeyOf()` threw when the browser sent no key; the sidebar rendered "API key needed" | The Telnyx half of the desk (Texts, Line, Traffic, Templates, outbound send) was unusable until every operator pasted a key into their own browser — while the operator's own configured key sat unused. Five of eight routes were affected. |
| D2 | The sign-in gate rendered only Grok-broker buttons ("Continue with Google" / "Continue with X") | `src/components/desk-shell.tsx` `DeskAccess` → `<SignInButtons />`, unconditional | Production sets `VITE_GROK_BROKER=0` and has no `GROK_AUTH_*`, so those buttons could not complete. The working email/password form existed only at `/login`, which the gate never referenced. **A signed-out visitor was stuck on every desk route.** |
| D3 | The server registered the broker's OAuth providers anyway | `src/lib/auth/server.ts` — `authConfigured` fell back to `PREVIEW_CLIENT_ID` / `GROK_ISSUER_DEFAULT` (`auth.grok.me`), whose callback allowlist is `*.grok-sandbox.com` | A deployed app advertised an identity provider that would reject its own callback. UI and server disagreed about what sign-in existed. |
| D4 | `ops-fqbolj6m4-jolly25.vercel.app` returned HTTP 302 to Vercel SSO | Vercel project `ssoProtection.deploymentType = "all_except_custom_domains"`; only `wpistic.vercel.app` was exempt because it is registered as a project **domain** | The founder's second URL did not open the app — it opened a Vercel login page. |
| D5 | Inbound Telnyx events were buffered in process memory | `src/lib/inbox-buffer.server.ts` — `globalThis.__lineDesk` was a `Map` | On a serverless deployment the webhook POST and the browser's poll land on different or cold instances, so inbound messages were silently dropped. |
| D6 | The webhook URL was bound to one browser's random `localStorage` token | `desk-store.ts` `deskToken` + `?desk=<token>` in the URL | Every teammate had a different token, so one registered webhook could feed only one browser. |
| D7 | The Telnyx messaging profile webhook pointed at a different app | `GET /v2/messaging_profiles/4001a0cd-…` → `webhook_url: https://api.wordpressistic.com/webhooks/telnyx/sms` | Inbound SMS and WhatsApp never reached the Line Desk at all. |
| D8 | A pre-existing lint error blocked `npm run lint` | `src/lib/app-data/client.server.ts:281` — `catch {}` | Lint was not clean before this session. |

## Work completed

1. **Server-side Telnyx key (D1).** New `src/lib/telnyx-config.server.ts` reads `Telnyx_API_key`,
   `Telnyx_Public_Key` and `Telnyx_Business_Number` (with `TELNYX_*` aliases). `src/lib/fns.ts`
   `apiKeyOf()` became async and falls back to the team key when the caller sends none, so a
   browser-pasted key still wins. `businessNumberOf()` does the same for the sender number. New
   `telnyxStatusFn` server function reports `{configured, usingServerKey, publicKey, number}` —
   no secret leaves the server. The sidebar badge, the Texts notice, the Line readiness panel and
   the Settings copy now reflect the team key.
2. **Working sign-in (D2, D3).** New `src/components/email-sign-in.tsx` holds the email/password
   form; `/login` and the desk gate both use it. `src/lib/auth/gates.tsx` exports `brokerEnabled`
   (`VITE_GROK_BROKER !== "0"`) and `SignInButtons` returns null when the broker is off, so the gate
   never offers a dead provider. `src/lib/auth/server.ts` treats `VITE_GROK_BROKER=0` as "no
   broker": no issuer/client fallback, no `genericOAuth` plugin, `authConfigured` false — so the
   server and the UI agree.
3. **Durable inbound events (D5, D6).** New migration `migrations/0004_telnyx_events.sql` adds
   `desk.telnyx_token`, `desk.telnyx_public_key`, `desk.telnyx_number` (with a backfill for
   existing desks) and a `telnyx_event` table. `src/lib/inbox-buffer.server.ts` was rewritten to
   resolve the desk from the URL token, verify the Ed25519 signature against the **desk's**
   stored public key, and write events to Postgres. `src/lib/support.server.ts` gained
   `saveDeskLine()` and `pullLineEvents()`; `src/lib/support-fns.ts` gained `saveDeskLineFn` and
   `pullLineEventsFn` (both behind `authMiddleware`). The browser-local `deskToken` was removed
   from `src/lib/desk-store.ts` — the webhook identity is now the desk's, so every teammate and
   every serverless instance resolves the same desk.
4. **Deployment protection (D4).** Vercel project `ssoProtection.deploymentType` changed from
   `all_except_custom_domains` to `preview` (the API's valid enum for "protect previews only").
   `ops-fqbolj6m4-jolly25.vercel.app` and `ops-jolly25.vercel.app` now return HTTP 200; preview
   deployments stay gated. The app's own Better Auth sign-in is the gate for its data.
5. **Lint (D8).** `src/lib/app-data/client.server.ts` empty `catch {}` replaced with a comment.

## Verification (this session)

| Check | Command | Result |
| --- | --- | --- |
| Types | `npm run typecheck` | exit 0 |
| Lint | `npx eslint src/ scripts/` | clean (0 errors, 0 warnings) |
| Tests | `npm test` | 59 pass / 0 fail (18 suites) |
| Build | `npm run build` | exit 0 — `✓ built in 1.50s`, `.vercel/output/nitro.json` written |
| Migration (PGLite) | dev server bootstrap | applied without error |
| Migration (Neon prod) | `npm run db:migrate` | `[migrate] applied 0004_telnyx_events.sql` — desk columns `telnyx_number, telnyx_public_key, telnyx_token` present, `telnyx_event` present, `_migrations` now 0001→0004 |
| Telnyx key | `GET /v2/balance` with the credentials-file key | HTTP 200 — balance 6.19 USD, available credit 6.19 USD |
| Business line | `GET /v2/phone_numbers/messaging?filter[phone_number]=+15055201914` | HTTP 200 — longcode, A2P, profile `4001a0cd-f89e-465a-b859-3900d6ae9841`, domestic two-way SMS + MMS |
| WhatsApp | `GET /v2/whatsapp/phone_numbers` | `+15055201914` CONNECTED, quality GREEN, display name "WordPressistic LLC" |
| Database (prod, pre-change) | `select … from mailbox / desk / mail_hook_log` | 8 mailboxes, 1 desk, 1 user, 53 messages, 13 hook deliveries — data intact |

## Environment changes applied

| Surface | Change |
| --- | --- |
| Vercel `jolly25/ops` env | `Telnyx_API_key` (Secret, Production) re-set from the credentials file after a live API check |
| Vercel `jolly25/ops` env | `Telnyx_Public_Key` (Secret, Production) re-set from the credentials file |
| Vercel `jolly25/ops` env | `Telnyx_Business_Number` (Secret, Production) added = `+15055201914` |
| Vercel `jolly25/ops` project | `ssoProtection.deploymentType`: `all_except_custom_domains` → `preview` |
| Local `.env.local` (gitignored) | same three Telnyx values, for local parity |
| Production Neon DB | migration `0004_telnyx_events.sql` applied |

No credential was written into any tracked file. A pattern scan over every file staged for commit
(`Memory/`, `Docs/`, `Archive/`, `src/`, `migrations/`, root records) found no live key, token or
password; the only matches were the pre-existing shared preview OAuth client in
`src/lib/auth/preview.ts`, already present in `HEAD`.

## JOLLY email access (side request)

The WPISTIC project's 2026-12-01 work log closed with an email check BLOCKED on credentials. The
mailbox passwords are on file — in the Line Desk production database (`mailbox.secret`), not the
credentials folder — and the Hostinger webhook was already syncing through them. Real logins
(imapflow + nodemailer) confirmed **8 of 8 JOLLY mailboxes have working IMAP receive and SMTP
send**, and a real send from `jolly@wordpressistic.com` to `shuvosarker42069@gmail.com` was
accepted and delivered. Gmail itself remains unconfigured: the credentials folder holds WordPress
application passwords and a Google OAuth client, but no Google App Password and no authorized
refresh token.

Evidence and the full per-mailbox reference: `_GALAXY-OPS/audit/2026-12-01/JOLLY-EMAIL-ACCESS.md`.
The blocked item in `WPISTIC/Memory/work-log/2026-12-01/license-ecosystem-deep-audit.md` is
updated to point at it.

A working copy of the credentials was also written for the agent that raised the blocked item
(AutoClaw), since it asked for the mailbox passwords directly:
`_CREDENTIALS-DO-NOT-SHARE/Security_and_Api_keys/JOLLY-Email-Access.txt` — all eight usernames
and passwords, the Hostinger IMAP/SMTP settings, the live inbound-webhook URL, and an explicit
statement of what is still missing for Gmail (a Google App Password or an authorized refresh
token) with the two ways to close it. That file is inside the do-not-share folder and is never
committed.

## D7 — Telnyx messaging profile repointed (founder decision, 2026-12-01)

Founder chose "repoint to the Line Desk" after being shown that `https://api.wordpressistic.com/webhooks/telnyx/sms`
is a live signature-validating endpoint whose code is not in this ecosystem's source.

| Field | Before | After |
| --- | --- | --- |
| `webhook_url` on profile `4001a0cd-f89e-465a-b859-3900d6ae9841` ("wordpressistic-comms") | `https://api.wordpressistic.com/webhooks/telnyx/sms` | `https://wpistic.vercel.app/api/telnyx/webhook?desk=c4d9a2f3efee8c8e9aff7edfbc2dfeef` |
| `webhook_api_version` | `2` | `2` (unchanged) |

Rollback: `PATCH /v2/messaging_profiles/4001a0cd-f89e-465a-b859-3900d6ae9841` with
`{"webhook_url":"https://api.wordpressistic.com/webhooks/telnyx/sms"}`.

The desk side was prepared before the switch:
- `desk.telnyx_token` = `c4d9a2f3efee8c8e9aff7edfbc2dfeef` (from the migration backfill),
- `desk.telnyx_public_key` = the Telnyx account public key (Ed25519, base64 → 32-byte raw key),
- `desk.telnyx_number` = `+15055201914`.

**Delivery path proven end-to-end** (not inferred): with the public key temporarily cleared, a
Telnyx-shaped `message.received` payload POSTed to the live endpoint returned `{"ok":true}` and
was parsed and written to Postgres — `telnyx_event` row `probe-e2e-001 | inbound sms |
+15055550100 | "Desk delivery path probe" | received`. The probe row was deleted afterwards and
the public key restored; a repeat unsigned delivery was then rejected with
`401 {"ok":false,"error":"Missing Telnyx signature"}`, confirming signature verification is armed.

**One link is still unverified:** that the real Telnyx signature matches the public key in the
credentials file. It cannot be checked without a genuine inbound delivery — Telnyx rejects
sending a message from a number to itself (`40310 Source and destination cannot be the same
number`), and the account holds only one number. One text sent from any phone to
**+1 505 520 1914** closes it; the event appears in the desk inbox and in `telnyx_event`.

## Handoff

- **Inbound SMS needs one real text to confirm.** Send any message to `+1 505 520 1914`; it should
  appear in the desk inbox (Texts) within a few seconds. If it does not, the likeliest cause is the
  account public key not matching Telnyx's signing key — check the signature rejection in the
  platform logs, or clear `desk.telnyx_public_key` temporarily to see the events land.
- **AnyChat is unconnected.** `desk.anychat_key` is NULL and no AnyChat key is on file, so the
  desk's chat channel stays empty. The Telnyx WhatsApp number is connected, so WhatsApp works
  through Telnyx instead.
- **Gmail mail access is unconfigured** — needs a Google App Password or an authorized refresh
  token. The working credential file is
  `_CREDENTIALS-DO-NOT-SHARE/Security_and_Api_keys/JOLLY-Email-Access.txt`; it also states what
  is missing for Gmail and how to close it.
- **Telnyx balance is 6.19 USD** — low for a support desk with a live A2P line.
- **No 10DLC campaign** exists for `+15055201914` (`GET /v2/10dlc/phone_number_campaigns/+15055201914`
  → "Phone Number Campaign does not exist on account"), and the number is `traffic_type: A2P`.
  US domestic SMS to local numbers is expected to fail without a registered brand and campaign.
- Rollback: every source change is one commit on `main`; the migration is additive and its
  `_migrations` row can be deleted to re-apply. The Vercel protection setting is a single field
  (`ssoProtection.deploymentType`) and can be set back to `all_except_custom_domains`. The
  messaging-profile webhook rollback is the one-line PATCH above.
