-- Community forum content reports. A report never changes content by itself;
-- moderators resolve it, and any hiding is recorded in forum_moderation_events.
CREATE TABLE IF NOT EXISTS public.forum_reports (
  id text PRIMARY KEY,
  reporter_user_id text NOT NULL REFERENCES public."user"(id) ON DELETE CASCADE,
  target_type text NOT NULL CHECK (target_type IN ('topic', 'reply')),
  target_id text NOT NULL,
  topic_id text NOT NULL REFERENCES public.forum_topics(id) ON DELETE CASCADE,
  reason text NOT NULL CHECK (reason IN ('spam', 'harassment', 'misinformation', 'privacy', 'illegal', 'other')),
  details text CHECK (details IS NULL OR length(details) <= 500),
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'dismissed', 'actioned')),
  resolved_by text REFERENCES public."user"(id) ON DELETE SET NULL,
  resolved_at timestamptz,
  resolution_note text CHECK (resolution_note IS NULL OR length(resolution_note) <= 1000),
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK ((status = 'open' AND resolved_at IS NULL) OR (status <> 'open' AND resolved_at IS NOT NULL))
);

-- One open report per reporter and target: repeated reports cannot inflate the queue.
CREATE UNIQUE INDEX IF NOT EXISTS forum_reports_one_open_per_reporter_idx
  ON public.forum_reports (reporter_user_id, target_type, target_id)
  WHERE status = 'open';

CREATE INDEX IF NOT EXISTS forum_reports_queue_idx
  ON public.forum_reports (status, created_at DESC, id DESC);

CREATE INDEX IF NOT EXISTS forum_reports_reporter_hour_idx
  ON public.forum_reports (reporter_user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS forum_reports_target_idx
  ON public.forum_reports (target_type, target_id);
