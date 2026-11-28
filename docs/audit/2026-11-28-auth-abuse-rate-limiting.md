# Authentication abuse-rate limiting

**Date:** 2026-11-28  
**Scope:** app/api/auth/[...all]/route.ts and tests/auth-rate-limit-contract.test.mjs

## Change

Sensitive Better Auth POST operations now pass through the existing PostgreSQL-backed distributed rate limiter before the Better Auth handler is invoked:

- email sign-in and sign-up;
- password reset request and completion;
- verification-email send and verification;
- password change.

The shared policy is auth-sensitive, 20 requests per 10 minutes per identity bucket. The identity comes from the existing trusted-proxy policy in lib/rate-limit/distributed.ts; the route does not trust a client-supplied X-Forwarded-For value directly. If the shared limiter is enabled but misconfigured or its storage is unavailable, its existing fail-closed 503 behavior is preserved.

Other Better Auth POST operations are delegated without this sensitive-operation limiter, and GET behavior is unchanged. This avoids rate-limiting routine session reads under the sensitive-auth policy.

## Boundaries and release conditions

- This is an IP/ingress-bucket control, not a per-account, per-email, device, or CAPTCHA control.
- The route-level contract test is static; it does not prove brute-force resistance under a live ingress or actual Better Auth path routing.
- Production needs TAMV_RATE_LIMIT_SALT configured and migration 0004_public_rate_limits.sql applied to the intended database. Do not disable the limiter to hide a missing migration.
- Before release, run the full suite, typecheck, production build, and Preview smoke tests for sign-in, sign-up, reset, verification, password change, and expected 429/503 behavior.
- This change does not rotate exposed secrets, prove account enumeration resistance, or replace Better Auth's trusted-origin/session protections.
