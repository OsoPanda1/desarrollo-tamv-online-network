-- Community forum attachments stored in PostgreSQL. Files are public like the rest of
-- the forum: they are served only while their topic (and reply, if any) is visible.
CREATE TABLE IF NOT EXISTS public.forum_attachments (
  id text PRIMARY KEY,
  topic_id text NOT NULL REFERENCES public.forum_topics(id) ON DELETE CASCADE,
  reply_id text REFERENCES public.forum_replies(id) ON DELETE CASCADE,
  user_id text NOT NULL REFERENCES public."user"(id) ON DELETE CASCADE,
  filename text NOT NULL CHECK (length(btrim(filename)) BETWEEN 1 AND 120),
  mime_type text NOT NULL CHECK (mime_type IN ('image/png', 'image/jpeg', 'image/webp', 'application/pdf', 'text/plain', 'text/markdown')),
  byte_size integer NOT NULL CHECK (byte_size BETWEEN 1 AND 1572864),
  sha256 text NOT NULL CHECK (sha256 ~ '^[a-f0-9]{64}$'),
  content bytea NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (octet_length(content) = byte_size)
);

CREATE INDEX IF NOT EXISTS forum_attachments_topic_idx
  ON public.forum_attachments (topic_id, created_at ASC, id ASC);

CREATE INDEX IF NOT EXISTS forum_attachments_reply_idx
  ON public.forum_attachments (reply_id)
  WHERE reply_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS forum_attachments_user_created_idx
  ON public.forum_attachments (user_id, created_at DESC);
