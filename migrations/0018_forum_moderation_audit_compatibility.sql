-- Reconcile the immutable legacy forum moderation table with the topic-lock audit API.
-- 0016_community_forum_moderation.sql creates the generalized event shape first;
-- 0017_forum_moderation_audit.sql then adds append-only triggers but its CREATE TABLE
-- IF NOT EXISTS cannot add the topic-lock columns. This forward-only migration does.
ALTER TABLE public.forum_moderation_events
  ADD COLUMN IF NOT EXISTS previous_status text,
  ADD COLUMN IF NOT EXISTS new_status text;

-- Recover lock transitions when they were recorded in the generalized JSON state.
UPDATE public.forum_moderation_events
   SET previous_status = NULLIF(previous_state ->> 'lockStatus', ''),
       new_status = NULLIF(new_state ->> 'lockStatus', '')
 WHERE previous_status IS NULL
   AND new_status IS NULL
   AND previous_state ? 'lockStatus'
   AND new_state ? 'lockStatus';

-- Older lock-only events may have been recorded before JSON state was populated.
UPDATE public.forum_moderation_events
   SET previous_status = CASE action WHEN 'locked' THEN 'open' WHEN 'unlocked' THEN 'locked' ELSE NULL END,
       new_status = CASE action WHEN 'locked' THEN 'locked' WHEN 'unlocked' THEN 'open' ELSE NULL END
 WHERE previous_status IS NULL
   AND new_status IS NULL
   AND action IN ('locked', 'unlocked');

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
  'Optional prior topic lock status; NULL for visibility-only moderation events.';
COMMENT ON COLUMN public.forum_moderation_events.new_status IS
  'Optional new topic lock status; NULL for visibility-only moderation events.';
