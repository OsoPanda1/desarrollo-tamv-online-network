-- TAMV Social Relay: canonical records, immutable revisions, per-network adaptations and audit events.
CREATE TABLE IF NOT EXISTS public.social_relay_publications (
  id text PRIMARY KEY,
  user_id text NOT NULL REFERENCES public."user"(id) ON DELETE CASCADE,
  title text NOT NULL CHECK (length(btrim(title)) BETWEEN 1 AND 200),
  body text NOT NULL CHECK (length(btrim(body)) BETWEEN 1 AND 6000),
  publication_type text NOT NULL CHECK (publication_type IN ('evidence','debate','history','announcement')),
  source_url text,
  image_bytes bytea,
  image_mime text,
  image_sha256 text,
  revision integer NOT NULL DEFAULT 1 CHECK (revision > 0),
  canonical_sha256 text NOT NULL CHECK (canonical_sha256 ~ '^[a-f0-9]{64}$'),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, id)
);
CREATE INDEX IF NOT EXISTS social_relay_publications_user_created_idx
  ON public.social_relay_publications (user_id, created_at DESC);
CREATE TABLE IF NOT EXISTS public.social_relay_publication_revisions (
  id text PRIMARY KEY,
  publication_id text NOT NULL REFERENCES public.social_relay_publications(id) ON DELETE CASCADE,
  revision integer NOT NULL CHECK (revision > 0),
  title text NOT NULL,
  body text NOT NULL,
  publication_type text NOT NULL CHECK (publication_type IN ('evidence','debate','history','announcement')),
  source_url text,
  image_sha256 text,
  canonical_sha256 text NOT NULL CHECK (canonical_sha256 ~ '^[a-f0-9]{64}
  id text PRIMARY KEY,
  publication_id text NOT NULL REFERENCES public.social_relay_publications(id) ON DELETE CASCADE,
  revision integer NOT NULL CHECK (revision > 0),
  network text NOT NULL CHECK (network IN ('facebook','instagram','threads','tiktok','youtube','telegram','reddit','linkedin','x','whatsapp')),
  content jsonb NOT NULL,
  content_sha256 text NOT NULL CHECK (content_sha256 ~ '^[a-f0-9]{64}$'),
  delivery_status text NOT NULL DEFAULT 'ready' CHECK (delivery_status IN ('pending','ready','published','failed','user_reported_published')),
  external_url text,
  external_post_id text,
  failure_reason text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (publication_id, revision, network)
);
CREATE INDEX IF NOT EXISTS social_relay_versions_publication_revision_idx
  ON public.social_relay_versions (publication_id, revision);
CREATE TABLE IF NOT EXISTS public.social_relay_events (
  id text PRIMARY KEY,
  publication_id text NOT NULL REFERENCES public.social_relay_publications(id) ON DELETE CASCADE,
  version_id text REFERENCES public.social_relay_versions(id) ON DELETE SET NULL,
  user_id text NOT NULL REFERENCES public."user"(id) ON DELETE CASCADE,
  action text NOT NULL CHECK (action IN ('created','edited','version_regenerated','copied','opened_platform','user_reported_published','evidence_added','status_changed')),
  detail jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS social_relay_events_publication_created_idx
  ON public.social_relay_events (publication_id, created_at DESC);
),
  created_by text NOT NULL REFERENCES public."user"(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (publication_id, revision)
);
CREATE INDEX IF NOT EXISTS social_relay_revisions_publication_created_idx
  ON public.social_relay_publication_revisions (publication_id, revision DESC);

CREATE TABLE IF NOT EXISTS public.social_relay_versions (
  id text PRIMARY KEY,
  publication_id text NOT NULL REFERENCES public.social_relay_publications(id) ON DELETE CASCADE,
  revision integer NOT NULL CHECK (revision > 0),
  network text NOT NULL CHECK (network IN ('facebook','instagram','threads','tiktok','youtube','telegram','reddit','linkedin','x','whatsapp')),
  content jsonb NOT NULL,
  content_sha256 text NOT NULL CHECK (content_sha256 ~ '^[a-f0-9]{64}$'),
  delivery_status text NOT NULL DEFAULT 'ready' CHECK (delivery_status IN ('pending','ready','published','failed','user_reported_published')),
  external_url text,
  external_post_id text,
  failure_reason text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (publication_id, revision, network)
);
CREATE INDEX IF NOT EXISTS social_relay_versions_publication_revision_idx
  ON public.social_relay_versions (publication_id, revision);
CREATE TABLE IF NOT EXISTS public.social_relay_events (
  id text PRIMARY KEY,
  publication_id text NOT NULL REFERENCES public.social_relay_publications(id) ON DELETE CASCADE,
  version_id text REFERENCES public.social_relay_versions(id) ON DELETE SET NULL,
  user_id text NOT NULL REFERENCES public."user"(id) ON DELETE CASCADE,
  action text NOT NULL CHECK (action IN ('created','edited','version_regenerated','copied','opened_platform','user_reported_published','evidence_added','status_changed')),
  detail jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS social_relay_events_publication_created_idx
  ON public.social_relay_events (publication_id, created_at DESC);
