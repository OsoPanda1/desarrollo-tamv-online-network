# TAMV ↔ Isabella live smoke validation

This operational probe validates the authenticated HTTP happy path. It does not replace CI, code review, or deployment approval.

Required environment variables: TAMV_EVOLUTION_REGISTRY_URL (HTTPS exact path /api/v1/governance/evolution) and TAMV_EVOLUTION_API_TOKEN (same high-entropy URL-safe token on both services, minimum 32 characters).

Optional Isabella probe: ISABELLA_EVOLUTION_PROXY_URL (HTTPS exact path /api/v1/integrations/tamv/evolution) and GENESIS_ADMIN_API_TOKEN. The Isabella route has its own admin authorization; do not assume the TAMV service token is an admin token.

Run the live probe with: node scripts/smoke-tamv-isabella.mjs

Run offline configuration tests with: node --test tests/smoke-tamv-isabella.test.mjs

The script rejects redirects, enforces a seven-second timeout and 1 MiB body limit, validates JSON/schema version/unique system IDs, and compares system count and schema across both services. It never prints credentials or response bodies.

Exit codes: 0 = configured probes passed; 1 = live HTTP/response failure; 2 = missing or invalid configuration.

Never commit tokens or place them in shell history, URLs, screenshots, logs, or documentation. Configure them using the approved secret manager. Run against staging first. Record environment, timestamp, and exact deployment SHAs separately without recording secrets.

This happy-path probe does not verify 503/401/304 negative paths, durable persistence, external anchoring, or broader identity federation. Those require separate tests.