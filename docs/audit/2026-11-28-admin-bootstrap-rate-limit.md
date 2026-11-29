# Initial administrator bootstrap abuse control

**Date:** 2026-11-28  
**Scope:** app/api/v1/admin/bootstrap/route.ts

The initial administrator bootstrap endpoint now uses the shared distributed limiter after same-origin validation, session authentication, and the member-role check, but before reading or comparing the bootstrap token.

- Policy: auth-independent scope admin-bootstrap, 5 requests per 10 minutes per trusted ingress identity bucket.
- Existing requirements remain: authenticated member, configured token of at least 32 characters, constant-time comparison, and an atomic one-time claim guarded by the database.
- Rate limiting does not replace token entropy, session security, or database atomicity.
- The static contract test does not prove runtime resistance. Production requires a configured rate-limit salt and the shared rate-limit migration to be applied.
- Validate the bootstrap route in an isolated staging database before deployment. Never test bootstrap against the production database or share the token in issue comments, source control, or logs.
