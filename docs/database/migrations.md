# Database migrations and integrity

## Contract

- Migrations are forward-only, versioned SQL files named `NNNN_description.sql` in `migrations/`.
- Never edit a migration after it has been applied. The runner stores the SHA-256 digest and refuses to rerun a file whose content changed.
- Generate a read-only plan with `pnpm db:migrate:plan`; apply only with `pnpm db:migrate:apply --plan-digest DIGEST_DEL_PLAN` from a trusted operator environment. CI and application startup must not mutate production schema automatically.
- The runner uses a PostgreSQL advisory lock and a transaction per migration. It logs filenames and safe status only; it does not print DATABASE_URL.
- Keep a tested backup and a reviewed rollback/recovery plan before any production migration.

## Read-only preflight

Run `pnpm db:preflight` against the intended database before any migration. It verifies required table/column presence and reports orphan/duplicate counts without printing row contents or changing data. Use `pnpm db:preflight -- --strict` to return a failing exit code when integrity findings exist. A non-strict run is diagnostic only; warnings still require review.

## First migration

`0001_integrity_indexes.sql` adds non-unique indexes to improve owner-scoped queries, evidence version lookup, event history, appeals and HCU run retrieval. It does not delete, rewrite or validate existing data. It assumes the tables/columns in the current Drizzle schema already exist; it is not an initial schema bootstrap.

## Second migration

`0002_public_query_indexes.sql` adds indexes for public research-topic/project/publication listings, researcher directory reads, HCU graph queries, and topic-scoped proposal/interest lookups. It is additive and does not add constraints or rewrite rows. Apply it through the same strict-preflight migration runner only after a backup/restore rehearsal and query-plan review on a disposable database.

## Third migration

`0003_memberships_billing.sql` adds membership subscriptions, signed-webhook event ledger, and member course progress tables with plan/status/currency/terms checks. It is additive and does not enable live billing by itself.

## Fourth migration

`0004_public_rate_limits.sql` adds `public.tamv_rate_limit_counters` with a `(bucket, window_start_ms)` primary key so the shared limiter increments atomically across instances. Bucket identifiers use **HMAC-SHA-256** with the secret `TAMV_RATE_LIMIT_SALT`; the salt must be unique per environment, secret, high-entropy and at least 32 characters. There is no default/fallback salt. Raw IP addresses are not persisted.

**Deployment ordering is mandatory:** before deploying a build to Vercel production (where the shared limiter is enabled automatically unless deliberately disabled) or setting `TAMV_RATE_LIMIT_ENABLED=true` elsewhere, verify the intended database and then run `pnpm db:preflight`, `pnpm db:migrate:plan`, `pnpm db:migrate:apply --plan-digest DIGEST_DEL_PLAN`, and `pnpm db:preflight` again from the trusted operator environment. Take and verify a recoverable backup first. The migration must be applied only through `scripts/db-migrate.mjs`, which enforces the repository's preflight, advisory lock, transaction, and SHA-256 checksum safeguards. Do not apply the SQL manually. A missing migration or missing/weak salt causes the limiter to fail closed and protected routes can return HTTP 503; that is an operational block, not a reason to silently bypass the limiter.

## 0008 — gobernanza de colaboración (creada, no aplicada)

`0008_collaboration_governance.sql` existe en el repositorio, pero **no está aplicada**. Crea once tablas: proyectos, colaboradores, aceptaciones CLA, concesiones, contribuciones, revisiones, migraciones, promociones, eventos, eventos de webhook y estados OAuth.

La siembra inserta nueve proyectos sólo cuando se ejecuta la migración. Isabella Terminus V6 queda en `pilot`; Método 4L, Aegis, RDM Digital, Atlas TAMV, Litle, Xclusive, TAMV Intelligence Creator y Play and Go quedan en `paused`.

La migración impone `security_review_required = true` y `tjg_scan_required = true` mediante CHECK. Un propietario de proyecto no puede desactivarlos. También restringe `did` al formato interno `did:tamv:collab:<id>`; no es un método DID registrado ante W3C.

Los triggers append-only se limitan a `collaborator_cla_acceptances` y `collaboration_events`. Las demás tablas conservan operaciones de actualización autorizadas. La hash-chain detecta alteraciones dentro de la secuencia consultada; no prueba autoría, verdad, firma externa ni anclaje externo.

Para aplicarla, generar primero `pnpm db:migrate:plan` y después ejecutar `pnpm db:migrate:apply --plan-digest DIGEST_DEL_PLAN` en un entorno autorizado. El plan debe mostrar `0008` como pendiente antes y aplicada después.

**Preflight:** `pnpm db:preflight` sigue siendo el perfil previo a la migración y no exige las tablas de `0008`. Después de aplicarla, ejecutar `pnpm db:preflight:0008` (equivalente a `pnpm db:preflight -- --strict --expect-0008`) comprueba, en modo de sólo lectura, la presencia de las once tablas y sus columnas críticas. No lee filas de siembra, nombres de proyectos ni contenido de CLA; no prueba constraints, triggers, datos ni despliegue. Deben comprobarse también el tracker, el plan posterior y la respuesta de `GET /api/v1/collaboration/projects`.

Las APIs de migración y promoción sólo registran evidencia. No ejecutan SQL ni despliegan infraestructura.

## Important limitation

The repository did not contain a verified migration history at the time of this audit. Before running the migration against any shared database:

1. Confirm the database and environment are correct.
2. Compare actual table/column names against `lib/db/schema.ts`.
3. Take a recoverable backup and verify a restore to a disposable database.
4. Apply the migration to a disposable copy and test key queries.
5. Record the operator, commit SHA, database environment and result.

Foreign keys and unique constraints are intentionally not introduced until duplicate/orphan checks and deletion/retention semantics have been reviewed. A follow-up migration should add them using a documented cleanup plan and, where appropriate, PostgreSQL `NOT VALID` constraints followed by explicit validation.

## Recovery

Do not delete rows from `tamv_schema_migrations` to force a rerun. If a migration fails, inspect its exact error and database state, repair forward with a new migration when possible, and use the provider's verified restore process for data corruption. Indexes from migration 0001 can be removed individually with reviewed `DROP INDEX CONCURRENTLY` operations outside a transaction if rollback is necessary.

## Required next constraints

After data profiling and integration tests, evaluate:
- unique researcher profile per user;
- foreign keys for user-owned proposals, evidence, reviews, appeals, interests and simulation runs;
- unique proposal evidence version per proposal and owner;
- one active appeal per proposal;
- check constraints for role/status/visibility and bounded simulation fields.

Do not enable these constraints until the data has been checked and the account deletion/retention policy is explicit.
