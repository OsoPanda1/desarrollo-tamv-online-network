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
- LATIDO-G uses a Dockerfile container because its HTTP server is a long-running `ThreadingHTTPServer`, not a framework-discovered FastAPI application.
- `LATIDO_G_TOKEN` remains required by both the caller and the target. The URL binding does not inject or replace that secret.
- No public routes have been added for the three internal services.
- No deployment or production health check is claimed by this change.
