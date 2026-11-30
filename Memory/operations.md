# WPistic Ops Dashboard operations


<!-- galaxy-audit:start -->
## Operations and reconciliation

The VPS MCP component is distinct from the Vercel dashboard. The authenticated Vercel CLI confirmed production deployment records under jolly25. See the deployment follow-up for source SHA and alias behavior.

### Vercel project `ops` · 2026-12-01

| Setting | Value |
| --- | --- |
| Production branch | `main` (Git integration) |
| Deployment protection | `ssoProtection.deploymentType = "preview"` — production deployment URLs public, previews gated |
| Canonical address | `https://wpistic.vercel.app` (aliases: `ops-jolly25.vercel.app`, `ops-git-main-jolly25.vercel.app`) |

Environment variables (Production): `Telnyx_API_key` (Secret), `Telnyx_Public_Key` (Secret),
`Telnyx_Business_Number` (Secret), `MAIL_HOOK_TOKEN`, `VITE_AUTH_ENABLED=true`,
`VITE_GROK_BROKER=0`, `BETTER_AUTH_URL`, `BETTER_AUTH_SECRET`, `DATABASE_URL`.

`VITE_GROK_BROKER=0` means the shared auth broker is OFF: no broker OAuth provider is registered
and the desk signs in with email and password only. Changing it requires a matching server-side
change in `src/lib/auth/server.ts` — the two are read from the same variable.

### Database

Postgres on Neon. Schema is `migrations/*.sql`, applied by `npm run db:migrate` during the Vercel
build and recorded in `_migrations`. Applied: `0001_auth.sql`, `0002_support.sql`,
`0003_mailhook.sql`, `0004_telnyx_events.sql`.

| Observed VPS container | Image | Runtime state |
| --- | --- | --- |
| wpistic-ops-mcp | wpistic-ops-mcp:0.1.0 | Up 4 weeks |

Record the running revision, public check, business-hosting version and rollback evidence using the [reconciliation template](Templates/RELEASE-RECONCILIATION.md).

[Detailed audit](../Docs/GALAXY-AUDIT-2026-11-29.md).
<!-- galaxy-audit:end -->
