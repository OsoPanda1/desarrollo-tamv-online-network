-- Forum moderation decisions are recorded transactionally with the topic status change.
CREATE TABLE IF NOT EXISTS public.forum_moderation_events (
  id text PRIMARY KEY,
  topic_id text NOT NULL REFERENCES public.forum_topics(id) ON DELETE RESTRICT,
  actor_user_id text NOT NULL REFERENCES public."user"(id) ON DELETE RESTRICT,
  previous_status text NOT NULL CHECK (previous_status IN ('open', 'locked')),
  new_status text NOT NULL CHECK (new_status IN ('open', 'locked')),
  reason text NOT NULL CHECK (length(btrim(reason)) BETWEEN 10 AND 1000),
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (previous_status <> new_status)
);
CREATE INDEX IF NOT EXISTS forum_moderation_events_topic_created_idx
  ON public.forum_moderation_events (topic_id, created_at DESC);
CREATE INDEX IF NOT EXISTS forum_moderation_events_actor_created_idx
  ON public.forum_moderation_events (actor_user_id, created_at DESC);

CREATE OR REPLACE FUNCTION public.reject_forum_moderation_event_mutation()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'forum_moderation_events is append-only';
END;
$$;

DROP TRIGGER IF EXISTS forum_moderation_events_no_update ON public.forum_moderation_events;
CREATE TRIGGER forum_moderation_events_no_update
  BEFORE UPDATE OR DELETE ON public.forum_moderation_events
  FOR EACH ROW EXECUTE FUNCTION public.reject_forum_moderation_event_mutation();

COMMENT ON TABLE public.forum_moderation_events IS
  'Append-only audit trail of moderator status changes. It records moderation actions, not the truth of user-submitted content.';

DROP TRIGGER IF EXISTS forum_moderation_events_no_truncate ON public.forum_moderation_events;
CREATE TRIGGER forum_moderation_events_no_truncate
  BEFORE TRUNCATE ON public.forum_moderation_events
  FOR EACH STATEMENT EXECUTE FUNCTION public.reject_forum_moderation_event_mutation();
