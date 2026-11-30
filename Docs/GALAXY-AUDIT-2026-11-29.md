# WPistic Ops Dashboard audit

2026-11-29, Asia/Dhaka. TanStack/Vite operations dashboard with Vercel deployment configuration.

## Current assessment

The local app checkout and GitHub both reference regenerated routes for the mail hook. The Vercel production alias and provider deployment state are separate evidence and require explicit revision matching.

## Next verification

Check owning Vercel deployment metadata and an approved read-only dashboard session before reporting analytics, data sources or scheduled updates operational.

## Local evidence

316 scoped files, 81 document paths, 3 build manifests. [AGENTS.md](../AGENTS.md) · [vercel.json](../vercel.json) · [package.json](../package.json).

| Checkout | Branch and cached upstream | Local HEAD | Existing changes | Remotes | Fresh GitHub comparison |
| --- | --- | --- | --- | --- | --- |
| wpistic-ops-dashboard | main | b3e8ad5767 | 1 | [Shubochandrosarker/wpistic-ops-dashboard](https://github.com/Shubochandrosarker/wpistic-ops-dashboard) | matches current default |

## GitHub evidence

| Repository | Access | Current default branch | Open PR sample | Recent CI sample | Latest release | Recent deploy records |
| --- | --- | --- | --- | --- | --- | --- |
| [Shubochandrosarker/wpistic-ops-dashboard](https://github.com/Shubochandrosarker/wpistic-ops-dashboard) | public | main · [b3e8ad576](https://github.com/Shubochandrosarker/wpistic-ops-dashboard/commit/b3e8ad576794c10d2a4f7643423d072ff292b9b4) · 2026-11-28 02:05 | — | — | — | — |
| [Shubochandrosarker/wpistic-ops](https://github.com/Shubochandrosarker/wpistic-ops) | private | main · [ca4eaeb7f](https://github.com/Shubochandrosarker/wpistic-ops/commit/ca4eaeb7fb0f34e1d05a5c9c10a1933bff9a19f4) · 2026-11-25 18:32 | — | — | — | — |

- [Shubochandrosarker/wpistic-ops-dashboard current commit](https://github.com/Shubochandrosarker/wpistic-ops-dashboard/commit/b3e8ad576794c10d2a4f7643423d072ff292b9b4) · Regenerate route tree for /api/hooks/mail.
- [Shubochandrosarker/wpistic-ops current commit](https://github.com/Shubochandrosarker/wpistic-ops/commit/ca4eaeb7fb0f34e1d05a5c9c10a1933bff9a19f4) · Delete LICENSE.

## VPS and business hosting

The VPS MCP component is distinct from the Vercel dashboard. The authenticated Vercel CLI confirmed production deployment records under jolly25. See the deployment follow-up for source SHA and alias behavior.

| Observed VPS container | Image | Runtime state |
| --- | --- | --- |
| wpistic-ops-mcp | wpistic-ops-mcp:0.1.0 | Up 4 weeks |

## Public production evidence

| Surface | Requested URL | HTTP chain / attempts | Final redirect | Evidence |
| --- | --- | --- | --- | --- |
| Ops dashboard | [https://wpistic-ops-dashboard-nu.vercel.app/](https://wpistic-ops-dashboard-nu.vercel.app/) | 000 / 000 (curl 28) | — | — |

See [Galaxy production audit](../../_GALAXY-OPS/audit/2026-11-29/PRODUCTION-AUDIT.md) for timestamp, diagnostics and scope.


### Deployment follow-up

Vercel CLI authenticated under jolly25. Production project ops is Ready with wpistic.vercel.app and ops-jolly25.vercel.app aliases, and CLI deployment metadata cites GitHub SHA b3e8ad576. A separate Ready imported project has alias wpistic-ops-dashboard-nu.vercel.app and source SHA 05d4ac54af. All three aliases timed out from this machine. Provider Ready status does not resolve public reachability.

## Hosting provenance follow-up

Vercel production project ops is READY and links to Shubochandrosarker/wpistic-ops-dashboard. Current deployment dpl_9dvEQEPkRkeaKjePn2i5x4ZhMRRq is a redeploy with GitHub metadata b3e8ad576794c10d2a4f7643423d072ff292b9b4 and no native gitSource SHA. Local HEAD is the same. The primary alias wpistic.vercel.app returned HTTP 200 from the VPS with a Line Desk title also present in the recorded source. ops-jolly25.vercel.app returned HTTP 302. Earlier requests from the Windows vantage timed out. Functional sign-in and message handling remain separate checks.

[Evidence record](../Memory/work-log/2026-11-29/hosting-provenance-followup.md).

## VPS MCP and Vercel boundaries

The VPS wpistic-ops-mcp container and Vercel Line Desk are separate runtimes. The repository history checked for the MCP side did not contain root files corresponding to the sampled VPS Dockerfile and Node manifests. The Vercel READY deployment metadata and hosted Line Desk response apply to the dashboard frontend.

## Production browser workflow checks

The Vercel alias did not complete navigation from this browser. The separate Grok-hosted settings route yielded no verified Line Desk interface in this audit session. Earlier Vercel and VPS evidence remains recorded. This browser check did not establish a signed-in messaging workflow.

[Audit evidence](../../_GALAXY-OPS/audit/2026-11-29/PRODUCT-WORKFLOW-CHECKS.md).

## Production source and delivery evidence

The legacy wpistic-ops-dashboard-nu.vercel.app alias timed out from Windows. From the VPS it returned HTTP 404 and Vercel DEPLOYMENT_NOT_FOUND. The active ops project and its working alias wpistic.vercel.app are tracked separately.

[Hosting and probe evidence](../../_GALAXY-OPS/audit/2026-11-29/VPS-HOSTING-SOURCE-AND-PROBE-CHECKS.md).
