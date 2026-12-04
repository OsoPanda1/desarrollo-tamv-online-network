-- Forum moderation states and append-only moderation audit trail.
-- Apply through the repository migration runner after reviewing the exact plan.
ALTER TABLE public.forum_topics
  ADD COLUMN IF NOT EXISTS moderation_status text NOT NULL DEFAULT 'visible'
    CHECK (moderation_status IN ('visible', 'hidden', 'removed')),
  ADD COLUMN IF NOT EXISTS moderated_by text REFERENCES public."user"(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS moderated_at timestamptz,
  ADD COLUMN IF NOT EXISTS moderation_reason text;

ALTER TABLE public.forum_replies
  ADD COLUMN IF NOT EXISTS moderation_status text NOT NULL DEFAULT 'visible'
    CHECK (moderation_status IN ('visible', 'hidden', 'removed')),
  ADD COLUMN IF NOT EXISTS moderated_by text REFERENCES public."user"(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS moderated_at timestamptz,
  ADD COLUMN IF NOT EXISTS moderation_reason text;

CREATE INDEX IF NOT EXISTS forum_topics_public_activity_idx
  ON public.forum_topics (moderation_status, status, last_activity_at DESC, id DESC);

CREATE INDEX IF NOT EXISTS forum_replies_public_topic_created_idx
  ON public.forum_replies (topic_id, moderation_status, created_at ASC, id ASC);

CREATE TABLE IF NOT EXISTS public.forum_moderation_events (
  id text PRIMARY KEY,
  actor_user_id text NOT NULL REFERENCES public."user"(id) ON DELETE RESTRICT,
  entity_type text NOT NULL CHECK (entity_type IN ('topic', 'reply')),
  entity_id text NOT NULL,
  topic_id text NOT NULL,
  action text NOT NULL CHECK (action IN ('locked', 'unlocked', 'hidden', 'restored', 'removed', 'state_changed')),
  previous_state jsonb NOT NULL,
  new_state jsonb NOT NULL,
  reason text NOT NULL CHECK (length(btrim(reason)) BETWEEN 3 AND 1000),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS forum_moderation_events_topic_created_idx
  ON public.forum_moderation_events (topic_id, created_at DESC);

CREATE INDEX IF NOT EXISTS forum_moderation_events_actor_created_idx
  ON public.forum_moderation_events (actor_user_id, created_at DESC);

COMMENT ON TABLE public.forum_moderation_events IS
  'Audit trail for moderator actions; records state transitions and reasons, not message bodies or credentials.';
