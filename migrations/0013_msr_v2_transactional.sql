-- TAMV MSR v2 transactional issuance.
-- This migration is numbered after remote main's 0011 Social Relay and 0012
-- Community Forum migrations. Apply only through the repository migration runner.
BEGIN;

CREATE TABLE IF NOT EXISTS public.msr_idempotency_keys (
  id text PRIMARY KEY DEFAULT gen_random_uuid()::text,
  tenant_id varchar(64) NOT NULL DEFAULT 'default',
  principal_id varchar(128) NOT NULL,
  idempotency_scope varchar(128) NOT NULL,
  idempotency_key varchar(256) NOT NULL,
  request_hash varchar(64) NOT NULL CHECK (request_hash ~ '^[a-f0-9]{64}$'),
  status varchar(32) NOT NULL DEFAULT 'processing'
    CHECK (status IN ('processing', 'completed', 'failed')),
  response_status_code varchar(8),
  response_body jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz,
  CONSTRAINT msr_idempotency_response_state_ck CHECK (
    (status = 'completed' AND response_status_code IS NOT NULL AND response_body IS NOT NULL)
    OR status <> 'completed'
  )
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_msr_idempotency_strict_uniq
  ON public.msr_idempotency_keys
    (tenant_id, principal_id, idempotency_scope, idempotency_key);

CREATE INDEX IF NOT EXISTS idx_msr_idempotency_lookup
  ON public.msr_idempotency_keys
    (tenant_id, principal_id, idempotency_scope, idempotency_key);

CREATE TABLE IF NOT EXISTS public.msr_receipts (
  id varchar(128) PRIMARY KEY,
  tenant_id varchar(64) NOT NULL DEFAULT 'default',
  principal_id varchar(128) NOT NULL,
  operation varchar(128) NOT NULL,
  policy_id varchar(128) NOT NULL,
  policy_version varchar(32) NOT NULL,
  canonical_payload_hash varchar(64) NOT NULL CHECK (canonical_payload_hash ~ '^[a-f0-9]{64}$'),
  checkpoint_root varchar(64),
  merkle_leaf_index bigint CHECK (merkle_leaf_index IS NULL OR merkle_leaf_index >= 0),
  evidence_state varchar(32) NOT NULL
    CHECK (evidence_state IN ('MANUAL_REVIEW', 'COMMITTED', 'FINALIZED', 'REJECTED')),
  signature_algorithm varchar(32) NOT NULL CHECK (signature_algorithm = 'Ed25519'),
  signature_value text NOT NULL,
  public_key_fingerprint varchar(64) NOT NULL,
  payload_metadata jsonb NOT NULL,
  receipt jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_msr_receipts_tenant_op
  ON public.msr_receipts (tenant_id, operation, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_msr_receipts_checkpoint
  ON public.msr_receipts (checkpoint_root) WHERE checkpoint_root IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_msr_receipts_state
  ON public.msr_receipts (evidence_state, created_at DESC);

CREATE TABLE IF NOT EXISTS public.msr_outbox (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  receipt_id varchar(128) NOT NULL REFERENCES public.msr_receipts(id) ON DELETE RESTRICT,
  event_type varchar(64) NOT NULL CHECK (event_type IN ('MSR_RECEIPT_ISSUED')),
  payload jsonb NOT NULL,
  status varchar(32) NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'processing', 'dispatched', 'failed')),
  retry_count bigint NOT NULL DEFAULT 0 CHECK (retry_count >= 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  dispatched_at timestamptz,
  CONSTRAINT msr_outbox_dispatched_at_ck CHECK (
    (status = 'dispatched' AND dispatched_at IS NOT NULL)
    OR status <> 'dispatched'
  ),
  CONSTRAINT msr_outbox_receipt_event_uq UNIQUE (receipt_id, event_type)
);

CREATE INDEX IF NOT EXISTS idx_msr_outbox_pending
  ON public.msr_outbox (status, created_at, id)
  WHERE status IN ('pending', 'failed');

COMMIT;
