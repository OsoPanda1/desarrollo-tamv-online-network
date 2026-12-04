-- Reconcile the immutable legacy forum moderation table with the topic-lock audit API.
-- 0016_community_forum_moderation.sql creates the generalized event shape first;
-- 0017_forum_moderation_audit.sql adds append-only triggers, but its CREATE TABLE
-- IF NOT EXISTS cannot add the topic-lock columns. This migration is additive.
ALTER TABLE public.forum_moderation_events
  ADD COLUMN IF NOT EXISTS previous_status text,
  ADD COLUMN IF NOT EXISTS new_status text;

-- Historical audit rows are intentionally not rewritten: the append-only trigger
-- added by 0017 must remain effective during and after schema reconciliation.
DO $$
BEGIN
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

COMMENT ON COLUMN public.forum_moderation_events.previous_status IS
  'Optional prior topic lock status; NULL for visibility-only moderation events and immutable historical rows.';
COMMENT ON COLUMN public.forum_moderation_events.new_status IS
  'Optional new topic lock status; NULL for visibility-only moderation events and immutable historical rows.';
