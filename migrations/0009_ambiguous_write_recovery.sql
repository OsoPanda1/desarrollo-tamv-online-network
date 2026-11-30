-- Durable operation identity and append-only evidence for ambiguous-write recovery.
-- The operation row and matching event must be written in the same DB transaction.
-- Event hashes are application-computed; this schema validates shape and linkage,
-- but does not independently recompute SHA-256 or prove external anchoring.

CREATE TABLE IF NOT EXISTS public.governance_operations (
  operation_id text PRIMARY KEY CHECK (operation_id ~ '^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$'),
  tenant_id text NOT NULL CHECK (tenant_id ~ '^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$'),
  operation_name text NOT NULL CHECK (operation_name ~ '^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$'),
  idempotency_key text NOT NULL CHECK (char_length(idempotency_key) BETWEEN 8 AND 200),
  request_digest text NOT NULL CHECK (request_digest ~ '^[a-f0-9]{64}$'),
  state text NOT NULL DEFAULT 'PENDING' CHECK (state IN ('PENDING','IN_PROGRESS','RECONCILING','COMMITTED','REJECTED','MANUAL_REVIEW')),
  result_digest text CHECK (result_digest IS NULL OR result_digest ~ '^[a-f0-9]{64}$'),
  requested_by text NOT NULL CHECK (char_length(requested_by) BETWEEN 1 AND 200),
  version integer NOT NULL DEFAULT 1 CHECK (version >= 1),
  recovery_reason text CHECK (recovery_reason IS NULL OR char_length(recovery_reason) <= 500),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  committed_at timestamptz,
  UNIQUE (tenant_id, operation_name, idempotency_key),
  CHECK ((state = 'COMMITTED') = (result_digest IS NOT NULL)),
  CHECK ((state = 'COMMITTED') = (committed_at IS NOT NULL))
);
CREATE INDEX IF NOT EXISTS governance_operations_state_updated_idx ON public.governance_operations (state, updated_at);

CREATE TABLE IF NOT EXISTS public.governance_operation_events (
  operation_id text NOT NULL REFERENCES public.governance_operations(operation_id) ON DELETE RESTRICT,
  operation_version integer NOT NULL CHECK (operation_version >= 1),
  event_type text NOT NULL CHECK (event_type IN ('CREATED','STARTED','COMMITTED','REJECTED','RECONCILIATION_REQUIRED','MANUAL_REVIEW')),
  from_state text CHECK (from_state IS NULL OR from_state IN ('PENDING','IN_PROGRESS','RECONCILING','COMMITTED','REJECTED','MANUAL_REVIEW')),
  to_state text NOT NULL CHECK (to_state IN ('PENDING','IN_PROGRESS','RECONCILING','COMMITTED','REJECTED','MANUAL_REVIEW')),
  request_digest text NOT NULL CHECK (request_digest ~ '^[a-f0-9]{64}$'),
  result_digest text CHECK (result_digest IS NULL OR result_digest ~ '^[a-f0-9]{64}$'),
  previous_event_hash text CHECK (previous_event_hash IS NULL OR previous_event_hash ~ '^[a-f0-9]{64}$'),
  event_hash text NOT NULL CHECK (event_hash ~ '^[a-f0-9]{64}$'),
  observed_at timestamptz NOT NULL,
  actor_ref text NOT NULL CHECK (char_length(actor_ref) BETWEEN 1 AND 200),
  trace_id text NOT NULL CHECK (trace_id ~ '^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$'),
  recovery_reason text CHECK (recovery_reason IS NULL OR char_length(recovery_reason) <= 500),
  PRIMARY KEY (operation_id, operation_version),
  UNIQUE (operation_id, event_hash),
  CHECK ((to_state = 'COMMITTED') = (result_digest IS NOT NULL)),
  CHECK ((operation_version = 1) = (from_state IS NULL)),
  CHECK ((operation_version = 1) = (previous_event_hash IS NULL))
);

CREATE OR REPLACE FUNCTION public.tamv_guard_governance_operation()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF NEW.state <> 'PENDING' OR NEW.version <> 1 OR NEW.result_digest IS NOT NULL OR NEW.committed_at IS NOT NULL THEN
      RAISE EXCEPTION 'new governance operation must start at PENDING version 1';
    END IF;
    RETURN NEW;
  END IF;
  IF NEW.operation_id <> OLD.operation_id OR NEW.tenant_id <> OLD.tenant_id
     OR NEW.operation_name <> OLD.operation_name OR NEW.idempotency_key <> OLD.idempotency_key
     OR NEW.request_digest <> OLD.request_digest OR NEW.requested_by <> OLD.requested_by
     OR NEW.created_at <> OLD.created_at THEN
    RAISE EXCEPTION 'governance operation identity is immutable';
  END IF;
  IF NEW.version <> OLD.version + 1 THEN RAISE EXCEPTION 'operation version must increment by exactly one'; END IF;
  IF NOT (
    (OLD.state = 'PENDING' AND NEW.state IN ('IN_PROGRESS','REJECTED','MANUAL_REVIEW')) OR
    (OLD.state = 'IN_PROGRESS' AND NEW.state IN ('COMMITTED','REJECTED','RECONCILING','MANUAL_REVIEW')) OR
    (OLD.state = 'RECONCILING' AND NEW.state IN ('COMMITTED','REJECTED','MANUAL_REVIEW'))
  ) THEN RAISE EXCEPTION 'invalid operation transition: % -> %', OLD.state, NEW.state; END IF;
  IF NEW.state = 'COMMITTED' THEN
    IF NEW.result_digest IS NULL OR NEW.committed_at IS NULL THEN RAISE EXCEPTION 'COMMITTED requires result_digest and committed_at'; END IF;
  ELSIF NEW.result_digest IS NOT NULL OR NEW.committed_at IS NOT NULL THEN
    RAISE EXCEPTION 'non-COMMITTED operation cannot carry result_digest or committed_at';
  END IF;
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS governance_operation_guard ON public.governance_operations;
CREATE TRIGGER governance_operation_guard BEFORE INSERT OR UPDATE ON public.governance_operations
FOR EACH ROW EXECUTE FUNCTION public.tamv_guard_governance_operation();

CREATE OR REPLACE FUNCTION public.tamv_reject_governance_event_mutation()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN RAISE EXCEPTION 'governance operation events are append-only'; END;
$$;
DROP TRIGGER IF EXISTS governance_operation_events_no_update ON public.governance_operation_events;
CREATE TRIGGER governance_operation_events_no_update BEFORE UPDATE OR DELETE ON public.governance_operation_events
FOR EACH ROW EXECUTE FUNCTION public.tamv_reject_governance_event_mutation();

CREATE OR REPLACE FUNCTION public.tamv_reject_governance_ledger_truncate()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN RAISE EXCEPTION 'governance ledger tables cannot be truncated'; END;
$$;
DROP TRIGGER IF EXISTS governance_operations_no_truncate ON public.governance_operations;
CREATE TRIGGER governance_operations_no_truncate BEFORE TRUNCATE ON public.governance_operations
FOR EACH STATEMENT EXECUTE FUNCTION public.tamv_reject_governance_ledger_truncate();
DROP TRIGGER IF EXISTS governance_operation_events_no_truncate ON public.governance_operation_events;
CREATE TRIGGER governance_operation_events_no_truncate BEFORE TRUNCATE ON public.governance_operation_events
FOR EACH STATEMENT EXECUTE FUNCTION public.tamv_reject_governance_ledger_truncate();

CREATE OR REPLACE FUNCTION public.tamv_assert_governance_operation_event()
RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE current_operation public.governance_operations%ROWTYPE;
BEGIN
  SELECT * INTO current_operation FROM public.governance_operations WHERE operation_id = NEW.operation_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'governance event has no operation'; END IF;
  IF NOT EXISTS (
    SELECT 1 FROM public.governance_operation_events e
    WHERE e.operation_id = current_operation.operation_id
      AND e.operation_version = current_operation.version
      AND e.to_state = current_operation.state
      AND e.request_digest = current_operation.request_digest
      AND e.result_digest IS NOT DISTINCT FROM current_operation.result_digest
  ) THEN RAISE EXCEPTION 'operation state requires a matching event in the same transaction'; END IF;
  RETURN NULL;
END;
$$;
DROP TRIGGER IF EXISTS governance_operation_requires_event ON public.governance_operations;
CREATE CONSTRAINT TRIGGER governance_operation_requires_event AFTER INSERT OR UPDATE ON public.governance_operations
DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION public.tamv_assert_governance_operation_event();

CREATE OR REPLACE FUNCTION public.tamv_assert_governance_event_matches_operation()
RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE current_operation public.governance_operations%ROWTYPE; prior_event public.governance_operation_events%ROWTYPE;
BEGIN
  SELECT * INTO current_operation FROM public.governance_operations WHERE operation_id = NEW.operation_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'governance event has no operation'; END IF;
  IF NEW.operation_version > current_operation.version THEN RAISE EXCEPTION 'event version exceeds operation version'; END IF;
  IF NEW.operation_version = current_operation.version AND (
    NEW.to_state <> current_operation.state OR NEW.request_digest <> current_operation.request_digest
    OR NEW.result_digest IS DISTINCT FROM current_operation.result_digest
  ) THEN RAISE EXCEPTION 'latest event does not match current operation'; END IF;
  IF NEW.operation_version > 1 THEN
    SELECT * INTO prior_event FROM public.governance_operation_events
      WHERE operation_id = NEW.operation_id AND operation_version = NEW.operation_version - 1;
    IF NOT FOUND THEN RAISE EXCEPTION 'event sequence has a gap'; END IF;
    IF NEW.previous_event_hash IS DISTINCT FROM prior_event.event_hash OR NEW.from_state IS DISTINCT FROM prior_event.to_state THEN
      RAISE EXCEPTION 'event chain link or state predecessor mismatch';
    END IF;
  ELSIF NEW.to_state <> 'PENDING' OR NEW.event_type <> 'CREATED' THEN
    RAISE EXCEPTION 'first event must create a PENDING operation';
  END IF;
  RETURN NULL;
END;
$$;
DROP TRIGGER IF EXISTS governance_event_matches_operation ON public.governance_operation_events;
CREATE CONSTRAINT TRIGGER governance_event_matches_operation AFTER INSERT ON public.governance_operation_events
DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION public.tamv_assert_governance_event_matches_operation();

-- Apply deployment-specific grants/RLS before enabling any API; this migration grants no public access.
