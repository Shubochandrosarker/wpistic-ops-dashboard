# WPistic Ops Dashboard hosting provenance follow-up

November 29, 2026, Asia/Dhaka.

1. Checked the relevant production and provider or source evidence.
2. Reconciled the outcome with the existing project status.

Vercel production project ops is READY and links to Shubochandrosarker/wpistic-ops-dashboard. Current deployment dpl_9dvEQEPkRkeaKjePn2i5x4ZhMRRq is a redeploy with GitHub metadata b3e8ad576794c10d2a4f7643423d072ff292b9b4 and no native gitSource SHA. Local HEAD is the same. The primary alias wpistic.vercel.app returned HTTP 200 from the VPS with a Line Desk title also present in the recorded source. ops-jolly25.vercel.app returned HTTP 302. Earlier requests from the Windows vantage timed out. Functional sign-in and message handling remain separate checks.

[Galaxy evidence](../../../../_GALAXY-OPS/audit/2026-11-29/HOSTING-PROVENANCE-FOLLOWUP.md).

## VPS MCP and Vercel boundaries

The VPS wpistic-ops-mcp container and Vercel Line Desk are separate runtimes. The repository history checked for the MCP side did not contain root files corresponding to the sampled VPS Dockerfile and Node manifests. The Vercel READY deployment metadata and hosted Line Desk response apply to the dashboard frontend.
