# Database migrations and integrity

## Contract

- Migrations are forward-only, versioned SQL files named `NNNN_description.sql` in `migrations/`.
- Never edit a migration after it has been applied. The runner stores the SHA-256 digest and refuses to rerun a file whose content changed.
- Generate a read-only plan with `pnpm db:migrate:plan`; apply only with `pnpm db:migrate:apply --plan-digest DIGEST_DEL_PLAN` from a trusted operator environment. CI and application startup must not mutate production schema automatically.
- The runner uses a PostgreSQL advisory lock and a transaction per migration. It logs filenames and safe status only; it does not print DATABASE_URL.
- Keep a tested backup and a reviewed rollback/recovery plan before any production migration.
- **The repository inventory is not a live database status.** Only a fresh plan against the explicitly identified database can establish which migrations are pending there.

## Canonical sequence inventory

| Sequence | File |
|---|---|
| 0001 | `0001_integrity_indexes.sql` |
| 0002 | `0002_public_query_indexes.sql` |
| 0003 | `0003_memberships_billing.sql` |
| 0004 | `0004_public_rate_limits.sql` |
| 0005 | `0005_lgs_audit_events.sql` |
| 0006 | `0006_stripe_checkout_ordering.sql` |
| 0007 | `0007_hcu_run_reservations.sql` |
| 0008 | `0008_collaboration_governance.sql` |
| 0009 | `0009_ambiguous_write_recovery.sql` |
| 0010 | `0010_account_policy_consents.sql` |
| 0011 | `0011_social_relay_publications.sql` |
| 0012 | `0012_community_forum.sql` |
| 0013 | `0013_msr_v2_transactional.sql` |
| 0014 | `0014_isabella_native_ml_registry.sql` |
| 0015 | `0015_msr_gasless_checkpoints.sql` |
| 0016 | `0016_orcid_oauth.sql` |
| 0017 | `0017_forum_moderation_audit.sql` |

The migration contract rejects duplicate four-digit prefixes. The historical ordering for 0014/0015 is deliberate: Isabella's registry remains 0014 and MSR checkpoints use 0015.

**Compatibility warning:** before applying a plan to a shared database, inspect `public.tamv_schema_migrations`. If an external environment registered an older filename for the MSR checkpoint migration, do not delete or edit its record to force execution. Stop and reconcile the history with a reviewed backup and verification. Migration 0016 is documented as not applied in the latest repository evidence due to the absence of `DATABASE_URL`; this is not proof of its status in every remote environment. No production migration is run by this code change.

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

**Deployment ordering is mandatory:** before deploying a build to Vercel production (where the shared limiter is enabled automatically unless deliberately disabled) or setting `TAMV_RATE_LIMIT_ENABLED=true` elsewhere, verify the intended database and then run `pnpm db:preflight`, `pnpm db:migrate:plan`, `pnpm db:migrate:apply --plan-digest DIGEST_DEL_PLAN`, and `pnpm db:preflight` again from the trusted operator environment. Take and verify a recoverable backup first. The migration must be applied only through `scripts/db-migrate.mjs`, which enforces the repository's preflight, advisory lock, transaction, and SHA-256 checksum safeguards. Do not apply the SQL manually. A missing migration or missing/weak salt causes the limiter to fail closed and protected routes can return HTTP 503; that is an operational block, not a reason to silently bypass it.

## 0008 — collaboration governance

`0008_collaboration_governance.sql` creates collaboration projects, collaborators, CLA acceptances, project-scoped grants, contribution/review/migration/promotion records, webhook idempotency and hash-linked events. The migration seeds nine projects only if applied. It requires security review and TJG scanning and does not itself grant external collaborators production access. Its live application state must be confirmed by the plan and post-migration preflight.

## 0012 — persistent community forum

`0012_community_forum.sql` creates `forum_topics` and `forum_replies`. Public users can read discussions; authenticated users can create topics and replies through same-origin API handlers. Server-side limits are five new topics per user per hour and twenty replies per user per hour. The schema alone does not prove the migration is applied or the live forum is healthy.

## 0017 — forum moderation audit

`0017_forum_moderation_audit.sql` creates an append-only moderation event log. The moderator-only API changes topic status and writes actor, old/new status and a reason in the same transaction. The allowed roles are `admin`, `editor` and `reviewer`; the API enforces them server-side and does not trust the client panel. Until 0017 is applied to the forum database, the moderation operation is expected to fail closed and report temporary unavailability. The audit log records a moderation action; it does not establish whether user-submitted claims are true.

## Applying a migration safely

1. Identify the exact environment and database through the authorized operator console; do not copy secrets into chat or source control.
2. Confirm backup creation and perform a restore rehearsal or verify a recent tested restore point.
3. Run `pnpm db:preflight` and `pnpm db:migrate:plan`; save the plan, target identity and digest securely.
4. Review all pending migrations in sequence, including historical compatibility and destructive-risk review.
5. Apply only with the reviewed digest using `pnpm db:migrate:apply --plan-digest <digest>`.
6. Re-run preflight and verify the target tables, constraints, triggers and expected runtime paths.
7. Record the exact database/environment, commit, digest, timestamps and exit codes. Never publish connection strings or row-level personal data.
