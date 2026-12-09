-- Durable, user-scoped forum notifications. Notification bodies contain no private report details.
CREATE TABLE IF NOT EXISTS public.forum_notifications (
  id text PRIMARY KEY,
  recipient_user_id text NOT NULL REFERENCES public."user"(id) ON DELETE CASCADE,
  actor_user_id text REFERENCES public."user"(id) ON DELETE SET NULL,
  notification_type text NOT NULL CHECK (notification_type IN ('reply', 'report_resolved', 'moderation')),
  topic_id text REFERENCES public.forum_topics(id) ON DELETE CASCADE,
  reply_id text REFERENCES public.forum_replies(id) ON DELETE CASCADE,
  title text NOT NULL CHECK (length(btrim(title)) BETWEEN 1 AND 180),
  body text NOT NULL CHECK (length(btrim(body)) BETWEEN 1 AND 500),
  created_at timestamptz NOT NULL DEFAULT now(),
  read_at timestamptz,
  CHECK (reply_id IS NULL OR topic_id IS NOT NULL)
);
CREATE INDEX IF NOT EXISTS forum_notifications_recipient_created_idx
  ON public.forum_notifications (recipient_user_id, created_at DESC, id DESC);
CREATE INDEX IF NOT EXISTS forum_notifications_unread_idx
  ON public.forum_notifications (recipient_user_id, created_at DESC)
  WHERE read_at IS NULL;
CREATE UNIQUE INDEX IF NOT EXISTS forum_notifications_reply_once_idx
  ON public.forum_notifications (recipient_user_id, reply_id, notification_type)
  WHERE reply_id IS NOT NULL;
