-- Reconcile the immutable legacy forum moderation table with the topic-lock audit API.
-- 0016_community_forum_moderation.sql creates the generalized event shape first;
-- 0017_forum_moderation_audit.sql then adds append-only triggers but its CREATE TABLE
-- IF NOT EXISTS cannot add the topic-lock columns. This forward-only migration does.
ALTER TABLE public.forum_moderation_events
  ADD COLUMN IF NOT EXISTS previous_status text,
  ADD COLUMN IF NOT EXISTS new_status text;

-- Historical events remain immutable; legacy JSON payloads are not rewritten.
