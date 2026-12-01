-- TAMV Community Forum: persistent public discussions with authenticated contributions.
CREATE TABLE IF NOT EXISTS public.forum_topics (
  id text PRIMARY KEY,
  user_id text NOT NULL REFERENCES public."user"(id) ON DELETE CASCADE,
  title text NOT NULL CHECK (length(btrim(title)) BETWEEN 5 AND 180),
  body text NOT NULL CHECK (length(btrim(body)) BETWEEN 10 AND 6000),
  category text NOT NULL CHECK (category IN ('general', 'research', 'projects', 'community')),
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'locked')),
  created_at timestamptz NOT NULL DEFAULT now(),
  last_activity_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS forum_topics_activity_idx
  ON public.forum_topics (status, last_activity_at DESC, id DESC);
CREATE INDEX IF NOT EXISTS forum_topics_user_created_idx
  ON public.forum_topics (user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS public.forum_replies (
  id text PRIMARY KEY,
  topic_id text NOT NULL REFERENCES public.forum_topics(id) ON DELETE CASCADE,
  user_id text NOT NULL REFERENCES public."user"(id) ON DELETE CASCADE,
  body text NOT NULL CHECK (length(btrim(body)) BETWEEN 2 AND 4000),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS forum_replies_topic_created_idx
  ON public.forum_replies (topic_id, created_at ASC, id ASC);
CREATE INDEX IF NOT EXISTS forum_replies_user_created_idx
  ON public.forum_replies (user_id, created_at DESC);
