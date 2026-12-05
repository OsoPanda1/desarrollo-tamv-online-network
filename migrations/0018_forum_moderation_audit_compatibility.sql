-- Reconcile both immutable legacy forum moderation table shapes with the shared API.
-- The general moderation migration and the topic-lock audit migration both used
-- CREATE TABLE IF NOT EXISTS for different schemas. This migration adds a nullable
-- compatibility superset so either already-recorded history can be preserved.
ALTER TABLE public.forum_moderation_events
  ADD COLUMN IF NOT EXISTS entity_type text,
  ADD COLUMN IF NOT EXISTS entity_id text,
  ADD COLUMN IF NOT EXISTS action text,
  ADD COLUMN IF NOT EXISTS previous_state jsonb,
  ADD COLUMN IF NOT EXISTS new_state jsonb,
  ADD COLUMN IF NOT EXISTS previous_status text,
  ADD COLUMN IF NOT EXISTS new_status text;

-- The alternate legacy schema made these fields mandatory; generalized visibility-only
-- events do not have a lock transition and therefore require both fields to be nullable.
ALTER TABLE public.forum_moderation_events
  ALTER COLUMN previous_status DROP NOT NULL,
  ALTER COLUMN new_status DROP NOT NULL;

-- Historical audit rows are intentionally not rewritten: the append-only trigger
-- added by 0017 must remain effective during and after schema reconciliation.
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
     WHERE conname = 'forum_moderation_events_entity_type_ck'
       AND conrelid = 'public.forum_moderation_events'::regclass
  ) THEN
    ALTER TABLE public.forum_moderation_events
      ADD CONSTRAINT forum_moderation_events_entity_type_ck
      CHECK (entity_type IS NULL OR entity_type IN ('topic', 'reply'));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
     WHERE conname = 'forum_moderation_events_action_ck'
       AND conrelid = 'public.forum_moderation_events'::regclass
  ) THEN
    ALTER TABLE public.forum_moderation_events
      ADD CONSTRAINT forum_moderation_events_action_ck
      CHECK (action IS NULL OR action IN ('locked', 'unlocked', 'hidden', 'restored', 'removed', 'state_changed'));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
     WHERE conname = 'forum_moderation_events_generalized_shape_ck'
       AND conrelid = 'public.forum_moderation_events'::regclass
  ) THEN
    ALTER TABLE public.forum_moderation_events
      ADD CONSTRAINT forum_moderation_events_generalized_shape_ck
      CHECK (
        (entity_type IS NULL AND entity_id IS NULL AND action IS NULL AND previous_state IS NULL AND new_state IS NULL)
        OR (
          entity_type IS NOT NULL AND entity_id IS NOT NULL AND action IS NOT NULL
          AND previous_state IS NOT NULL AND new_state IS NOT NULL
        )
      );
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
     WHERE conname = 'forum_moderation_events_previous_status_ck'
       AND conrelid = 'public.forum_moderation_events'::regclass
  ) THEN
    ALTER TABLE public.forum_moderation_events
      ADD CONSTRAINT forum_moderation_events_previous_status_ck
      CHECK (previous_status IS NULL OR previous_status IN ('open', 'locked'));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
     WHERE conname = 'forum_moderation_events_new_status_ck'
       AND conrelid = 'public.forum_moderation_events'::regclass
  ) THEN
    ALTER TABLE public.forum_moderation_events
      ADD CONSTRAINT forum_moderation_events_new_status_ck
      CHECK (new_status IS NULL OR new_status IN ('open', 'locked'));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
     WHERE conname = 'forum_moderation_events_status_pair_ck'
       AND conrelid = 'public.forum_moderation_events'::regclass
  ) THEN
    ALTER TABLE public.forum_moderation_events
      ADD CONSTRAINT forum_moderation_events_status_pair_ck
      CHECK (
        (previous_status IS NULL AND new_status IS NULL)
        OR (previous_status IS NOT NULL AND new_status IS NOT NULL AND previous_status <> new_status)
      );
  END IF;
END $$;

COMMENT ON COLUMN public.forum_moderation_events.entity_type IS
  'Generalized audit entity type; NULL only for immutable historical topic-lock records.';
COMMENT ON COLUMN public.forum_moderation_events.previous_status IS
  'Optional prior topic lock status; NULL for visibility-only events and immutable historical rows.';
COMMENT ON COLUMN public.forum_moderation_events.new_status IS
  'Optional new topic lock status; NULL for visibility-only events and immutable historical rows.';
