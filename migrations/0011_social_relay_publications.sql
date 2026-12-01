-- TAMV Social Relay: canonical records, immutable revisions, per-network adaptations and audit events.
CREATE TABLE IF NOT EXISTS public.social_relay_publications (
  id text PRIMARY KEY,
  user_id text NOT NULL REFERENCES public."user"(id) ON DELETE CASCADE,
  title text NOT NULL CHECK (length(btrim(title)) BETWEEN 1 AND 200),
  body text NOT NULL CHECK (length(btrim(body)) BETWEEN 1 AND 6000),
  publication_type text NOT NULL CHECK (publication_type IN ('evidence','debate','history','announcement')),
  source_url text CHECK (source_url IS NULL OR source_url ~ '^https://'),
  image_bytes bytea,
  image_mime text CHECK (image_mime IS NULL OR image_mime IN ('image/jpeg','image/png','image/webp')),
  image_sha256 text CHECK (image_sha256 IS NULL OR image_sha256 ~ '^[a-f0-9]{64}$'),
  revision integer NOT NULL DEFAULT 1 CHECK (revision > 0),
  canonical_sha256 text NOT NULL CHECK (canonical_sha256 ~ '^[a-f0-9]{64}$'),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, id),
  UNIQUE (id, revision),
  CHECK (
    (image_bytes IS NULL AND image_mime IS NULL AND image_sha256 IS NULL)
    OR (image_bytes IS NOT NULL AND octet_length(image_bytes) <= 3145728
        AND image_mime IS NOT NULL AND image_sha256 IS NOT NULL)
  )
);
CREATE INDEX IF NOT EXISTS social_relay_publications_user_created_idx
  ON public.social_relay_publications (user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS public.social_relay_publication_revisions (
  id text PRIMARY KEY,
  publication_id text NOT NULL REFERENCES public.social_relay_publications(id) ON DELETE RESTRICT,
  revision integer NOT NULL CHECK (revision > 0),
  title text NOT NULL CHECK (length(btrim(title)) BETWEEN 1 AND 200),
  body text NOT NULL CHECK (length(btrim(body)) BETWEEN 1 AND 6000),
  publication_type text NOT NULL CHECK (publication_type IN ('evidence','debate','history','announcement')),
  source_url text CHECK (source_url IS NULL OR source_url ~ '^https://'),
  image_sha256 text CHECK (image_sha256 IS NULL OR image_sha256 ~ '^[a-f0-9]{64}$'),
  canonical_sha256 text NOT NULL CHECK (canonical_sha256 ~ '^[a-f0-9]{64}$'),
  created_by text NOT NULL REFERENCES public."user"(id) ON DELETE RESTRICT,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (publication_id, revision)
);
CREATE INDEX IF NOT EXISTS social_relay_revisions_publication_created_idx
  ON public.social_relay_publication_revisions (publication_id, revision DESC);

CREATE TABLE IF NOT EXISTS public.social_relay_versions (
  id text PRIMARY KEY,
  publication_id text NOT NULL REFERENCES public.social_relay_publications(id) ON DELETE RESTRICT,
  revision integer NOT NULL CHECK (revision > 0),
  network text NOT NULL CHECK (network IN ('facebook','instagram','threads','tiktok','youtube','telegram','reddit','linkedin','x','whatsapp')),
  content jsonb NOT NULL,
  content_sha256 text NOT NULL CHECK (content_sha256 ~ '^[a-f0-9]{64}$'),
  delivery_status text NOT NULL DEFAULT 'ready' CHECK (delivery_status IN ('pending','ready','published','failed','user_reported_published')),
  external_url text CHECK (external_url IS NULL OR external_url ~ '^https://'),
  external_post_id text,
  failure_reason text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (publication_id, revision, network),
  FOREIGN KEY (publication_id, revision)
    REFERENCES public.social_relay_publication_revisions(publication_id, revision)
    ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED
);
CREATE INDEX IF NOT EXISTS social_relay_versions_publication_revision_idx
  ON public.social_relay_versions (publication_id, revision);

CREATE TABLE IF NOT EXISTS public.social_relay_events (
  id text PRIMARY KEY,
  publication_id text NOT NULL REFERENCES public.social_relay_publications(id) ON DELETE RESTRICT,
  version_id text REFERENCES public.social_relay_versions(id) ON DELETE SET NULL,
  user_id text NOT NULL REFERENCES public."user"(id) ON DELETE RESTRICT,
  action text NOT NULL CHECK (action IN ('created','edited','version_regenerated','copied','opened_platform','user_reported_published','evidence_added','status_changed')),
  detail jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS social_relay_events_publication_created_idx
  ON public.social_relay_events (publication_id, created_at DESC);

-- Keep current publication pointers and attributed writes tied to the owning user/revision.
ALTER TABLE public.social_relay_publications
  ADD CONSTRAINT social_relay_current_revision_fk
  FOREIGN KEY (id, revision)
  REFERENCES public.social_relay_publication_revisions(publication_id, revision)
  DEFERRABLE INITIALLY DEFERRED;

CREATE OR REPLACE FUNCTION public.social_relay_assert_owner()
RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE owner_id text;
BEGIN
  SELECT user_id INTO owner_id FROM public.social_relay_publications WHERE id = NEW.publication_id;
  IF owner_id IS NULL OR owner_id <> NEW.created_by THEN
    RAISE EXCEPTION 'Social Relay revision creator must own publication';
  END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER social_relay_revision_owner_guard
  BEFORE INSERT ON public.social_relay_publication_revisions
  FOR EACH ROW EXECUTE FUNCTION public.social_relay_assert_owner();

CREATE OR REPLACE FUNCTION public.social_relay_assert_event_owner()
RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE owner_id text;
BEGIN
  SELECT user_id INTO owner_id FROM public.social_relay_publications WHERE id = NEW.publication_id;
  IF owner_id IS NULL OR owner_id <> NEW.user_id THEN
    RAISE EXCEPTION 'Social Relay event actor must own publication';
  END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER social_relay_event_owner_guard
  BEFORE INSERT ON public.social_relay_events
  FOR EACH ROW EXECUTE FUNCTION public.social_relay_assert_event_owner();

CREATE OR REPLACE FUNCTION public.social_relay_reject_mutation()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'Social Relay history is append-only';
END;
$$;
CREATE TRIGGER social_relay_revisions_no_update_delete
  BEFORE UPDATE OR DELETE ON public.social_relay_publication_revisions
  FOR EACH ROW EXECUTE FUNCTION public.social_relay_reject_mutation();
CREATE TRIGGER social_relay_revisions_no_truncate
  BEFORE TRUNCATE ON public.social_relay_publication_revisions
  FOR EACH STATEMENT EXECUTE FUNCTION public.social_relay_reject_mutation();
CREATE TRIGGER social_relay_events_no_update_delete
  BEFORE UPDATE OR DELETE ON public.social_relay_events
  FOR EACH ROW EXECUTE FUNCTION public.social_relay_reject_mutation();
CREATE TRIGGER social_relay_events_no_truncate
  BEFORE TRUNCATE ON public.social_relay_events
  FOR EACH STATEMENT EXECUTE FUNCTION public.social_relay_reject_mutation();
