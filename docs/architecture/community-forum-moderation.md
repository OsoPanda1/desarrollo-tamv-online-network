# TAMV Community Forum — moderation and permissions contract

## Permission model

- Public visitors can read only topics and replies whose `moderation_status` is `visible`.
- Authenticated users can create topics and replies; existing per-account rate limits remain enforced.
- Replies are accepted only when the parent topic is visible and open.
- Only users with the server-side roles `admin`, `editor`, or `reviewer` can read the moderation queue or change moderation state.
- The moderation endpoint checks same-origin requests for writes, validates identifiers and allowed state transitions, requires a reason, and writes the state change and audit event in the same PostgreSQL transaction.
- Moderation states are `visible`, `hidden`, and `removed`. Topic participation state is independently `open` or `locked`.
- A moderation action is not a legal judgment or a claim that the underlying statement is false. It is a platform visibility/participation decision with a recorded reason.

## Migration 0016

`0016_community_forum_moderation.sql` adds visibility state and moderator metadata to existing forum topics/replies, indexes public listings, and creates `public.forum_moderation_events`. Existing rows receive the default `visible` state; no message content is rewritten or deleted.

The migration is **prepared but not confirmed applied**. Before applying:

1. Take and verify a recoverable database backup.
2. Run `pnpm db:preflight -- --strict` against the intended database.
3. Run `pnpm db:migrate:plan` and inspect the target identity, applied files, pending files, and digest.
4. Check for historical name/hash conflicts in `public.tamv_schema_migrations`.
5. Apply only with the exact fresh digest using `pnpm db:migrate:apply --plan-digest DIGEST_DEL_PLAN`.
6. Repeat preflight and the migration plan; preserve output with the database identity and commit SHA.
7. Deploy the code only after the migration is confirmed applied, then run authenticated and unauthenticated HTTP smoke tests.

Do not run production migration commands from application startup or CI. No database mutation is claimed by this repository change alone.

## Known limitations

- The moderation UI currently manages topics. The API supports reply moderation, but a dedicated reply-level control surface remains future work.
- Audit records capture actor, entity, transition, reason and timestamp. They do not copy message bodies or credentials.
- Hiding a topic also prevents public access to its replies through the replies endpoint. A hidden reply is excluded from public reply listings and counts.
