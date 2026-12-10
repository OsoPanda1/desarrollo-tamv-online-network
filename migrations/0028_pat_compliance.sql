-- TAMV PAT compliance controls. Additive only; no historical data is rewritten.
-- This is an operational policy register, not a legal-compliance certification.

CREATE TABLE IF NOT EXISTS public.pat_processing_policy (
  id text PRIMARY KEY,
  domain text NOT NULL CHECK (length(btrim(domain)) BETWEEN 1 AND 160),
  jurisdiction text NOT NULL CHECK (jurisdiction IN ('MX','EU','UK','BR','US-CA','CA','CH','GLOBAL')),
  version text NOT NULL CHECK (length(btrim(version)) BETWEEN 1 AND 80),
  purposes text[] NOT NULL CHECK (cardinality(purposes) > 0),
  data_classes text[] NOT NULL CHECK (cardinality(data_classes) > 0),
  legal_basis text NOT NULL CHECK (legal_basis IN ('consent','contract','legal_obligation','vital_interests','public_task','legitimate_interests','not_applicable','manual_review_required')),
  ai_external_processing boolean NOT NULL DEFAULT false,
  ai_transparency_required boolean NOT NULL DEFAULT true,
  cross_border_transfer_allowed boolean NOT NULL DEFAULT false,
  retention_days integer NOT NULL CHECK (retention_days BETWEEN 0 AND 36500),
  privacy_notice_uri text NOT NULL CHECK (length(btrim(privacy_notice_uri)) BETWEEN 1 AND 2048),
  rights_endpoint text NOT NULL CHECK (length(btrim(rights_endpoint)) BETWEEN 1 AND 2048),
  licensing_ref text NOT NULL CHECK (length(btrim(licensing_ref)) BETWEEN 1 AND 500),
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (domain, jurisdiction, version)
);
CREATE INDEX IF NOT EXISTS pat_processing_policy_active_idx
  ON public.pat_processing_policy(domain, jurisdiction, active, created_at DESC);

CREATE TABLE IF NOT EXISTS public.pat_data_subject_request (
  id text PRIMARY KEY,
  user_id text NOT NULL REFERENCES public."user"(id) ON DELETE CASCADE,
  request_type text NOT NULL CHECK (
    request_type IN ('access','rectification','erasure','restriction','objection','portability','opt_out_admt')
  ),
  jurisdiction text NOT NULL CHECK (jurisdiction IN ('MX','EU','UK','BR','US-CA','CA','CH','GLOBAL')),
  status text NOT NULL DEFAULT 'received'
    CHECK (status IN ('received','triage','in_progress','fulfilled','partially_fulfilled','denied','closed')),
  requested_at timestamptz NOT NULL DEFAULT now(),
  due_at timestamptz,
  resolution_note text,
  completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS pat_dsr_user_created_idx
  ON public.pat_data_subject_request(user_id, created_at DESC, id);
CREATE INDEX IF NOT EXISTS pat_dsr_status_due_idx
  ON public.pat_data_subject_request(status, due_at);

CREATE OR REPLACE FUNCTION public.pat_dsr_touch_updated_at() RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS pat_dsr_touch_updated_at ON public.pat_data_subject_request;
CREATE TRIGGER pat_dsr_touch_updated_at
BEFORE UPDATE ON public.pat_data_subject_request
FOR EACH ROW EXECUTE FUNCTION public.pat_dsr_touch_updated_at();

CREATE TABLE IF NOT EXISTS public.pat_processing_event (
  sequence bigserial PRIMARY KEY,
  id text NOT NULL UNIQUE,
  policy_id text REFERENCES public.pat_processing_policy(id) ON DELETE RESTRICT,
  actor_id text NOT NULL REFERENCES public."user"(id) ON DELETE RESTRICT,
  action text NOT NULL CHECK (length(btrim(action)) BETWEEN 1 AND 160),
  purpose text NOT NULL CHECK (length(btrim(purpose)) BETWEEN 1 AND 300),
  jurisdiction text NOT NULL CHECK (jurisdiction IN ('MX','EU','UK','BR','US-CA','CA','CH','GLOBAL')),
  legal_basis text NOT NULL,
  ai_disclosed boolean NOT NULL DEFAULT false,
  external_transfer boolean NOT NULL DEFAULT false,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(metadata) = 'object'),
  previous_hash text NOT NULL CHECK (previous_hash ~ '^[0-9a-f]{64}$'),
  event_hash text NOT NULL UNIQUE CHECK (event_hash ~ '^[0-9a-f]{64}$'),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS pat_processing_event_created_idx
  ON public.pat_processing_event(created_at, sequence);

CREATE OR REPLACE FUNCTION public.pat_processing_event_immutable() RETURNS trigger AS $$
BEGIN
  RAISE EXCEPTION 'pat: processing events are append-only';
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS pat_processing_event_immutable ON public.pat_processing_event;
CREATE TRIGGER pat_processing_event_immutable
BEFORE UPDATE OR DELETE ON public.pat_processing_event
FOR EACH ROW EXECUTE FUNCTION public.pat_processing_event_immutable();
