# Vercel Services deployment topology

## Approved topology

The root `vercel.json` defines four deployable services in one Vercel project:

| Service | Root | Public access | Build/runtime |
| --- | --- | --- | --- |
| `app` | `.` | All public paths via the final catch-all rewrite | Next.js |
| `isabella` | `services/isabella` | Internal only | Express-compatible Node.js handler |
| `latam-aegis-x` | `services/isabella/latam-aegis-x` | Internal only | FastAPI / ASGI |
| `latido-g` | `services/latido-g` | Internal only | Dockerfile container |

`govcard_unified`, `tamv-msr`, and `tamv-msr/tts` remain code modules, not independently deployed HTTP services, until dedicated and verified HTTP adapters exist.

## Public routing

The only top-level rewrite sends `/(.*)` to `app`. No rewrite targets Isabella, LATAM AEGIS-X, or LATIDO-G, so those services do not receive public ingress. A service binding grants private network reachability; it does not create a public route and does not replace application-level authorization.

## Interconnection matrix

| Caller | Target | State | Reason |
| --- | --- | --- | --- |
| `app` | `latido-g` | **Wired in config** | `lib/isabella/latido.ts` already reads `LATIDO_G_URL` and sends a Bearer token. |
| `app` | `isabella` | **Not wired** | No verified HTTP caller from the Next.js app was found in this audit. Do not add a speculative binding. |
| `isabella` | `latam-aegis-x` | **Adapter pending** | Isabella's existing `src/lib/lib/latam-aegis-x.ts` is an in-process TypeScript implementation; it contains no HTTP `fetch`/Axios call. Python AEGIS-X exposes `POST /analyze`, which requires an AEGIS-issued JWT validated by its own identity service. `LATIDO_G_TOKEN` is not an interchangeable credential. |
| `isabella` | `latido-g` | **Not wired** | The verified existing caller is in the root app's `lib/isabella/latido.ts`; no separate Isabella caller was found. |
| `govcard_unified`, `tamv-msr`, `tts` | HTTP services | **Module only** | Keep local until a dedicated adapter and its authentication/contract tests are implemented. |

**Do not create a binding to AEGIS-X merely because both services are deployable.** The remaining integration requires a deliberate service-to-service identity contract (token issuance/rotation, tenant and request IDs, timeout/retry policy, and fail-closed behavior), then a typed HTTP adapter replacing or explicitly delegating from the current TypeScript implementation. Until that exists, the Python service is deployable but not yet an active Isabella dependency.

## Service binding

The Next.js service declares a binding to `latido-g`:

- Target service: `latido-g`
- Injected environment variable: `LATIDO_G_URL`
- Existing caller: `lib/isabella/latido.ts`
- Required separate secret: `LATIDO_G_TOKEN`

Do not manually set `LATIDO_G_URL` in Vercel project environment variables; Vercel injects it from the binding. Keep the existing Docker Compose URL (`http://latido-g:8080`) for local Compose networking only. Configure `LATIDO_G_TOKEN` securely for the app and LATIDO-G service, with the same value on both sides. Never commit the value.

Bindings are available at runtime in server-side functions, not at build time or in middleware. The current LATIDO-G client reads the URL at request time.

## Local verification

Use a current Vercel CLI version with Services support:

```sh
vercel dev -L
```

The repository contract test can be run with:

```sh
node --experimental-strip-types --test tests/vercel-services-contract.test.mjs
```

Before enabling production traffic, run the full repository test suite, Next.js typecheck/build, the Isabella build and tests, LATAM AEGIS-X import/startup checks, and a Vercel preview deployment. Confirm the project's framework setting is **Services** in Vercel's Build & Development settings. A valid JSON file alone does not prove Vercel Services is enabled or that each service builds.

## Known deployment gates

- The Vercel project must be configured to use Services; otherwise the `services` block may be ignored.
- The LATAM AEGIS-X entrypoint imports the app factory from its `src/` layout. Its Python dependencies and environment configuration still need verification in a real Vercel build.
- AEGIS-X currently has development defaults for environment/secrets in `Settings`; production must explicitly configure and validate secure values before enabling the service for real traffic.
- LATIDO-G uses a Dockerfile container because its HTTP server is a long-running `ThreadingHTTPServer`, not a framework-discovered FastAPI application.
- `LATIDO_G_TOKEN` remains required by both the caller and the target. The URL binding does not inject or replace that secret.
- No public routes have been added for the three internal services.
- No deployment or production health check is claimed by this change.
