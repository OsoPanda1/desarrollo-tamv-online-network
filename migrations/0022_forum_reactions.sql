-- Community forum reactions ("me gusta"). One row per user and target. A topic
-- reaction has reply_id NULL; a reply reaction has reply_id set. Reactions are
-- public only as counts; the server never returns who reacted.
CREATE TABLE IF NOT EXISTS public.forum_reactions (
  id text PRIMARY KEY,
  user_id text NOT NULL REFERENCES public."user"(id) ON DELETE CASCADE,
  topic_id text NOT NULL REFERENCES public.forum_topics(id) ON DELETE CASCADE,
  reply_id text REFERENCES public.forum_replies(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS forum_reactions_topic_user_uidx
  ON public.forum_reactions (user_id, topic_id)
  WHERE reply_id IS NULL;

CREATE UNIQUE INDEX IF NOT EXISTS forum_reactions_reply_user_uidx
  ON public.forum_reactions (user_id, reply_id)
  WHERE reply_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS forum_reactions_topic_idx
  ON public.forum_reactions (topic_id)
  WHERE reply_id IS NULL;

CREATE INDEX IF NOT EXISTS forum_reactions_reply_idx
  ON public.forum_reactions (reply_id)
  WHERE reply_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS forum_reactions_user_created_idx
  ON public.forum_reactions (user_id, created_at DESC);
