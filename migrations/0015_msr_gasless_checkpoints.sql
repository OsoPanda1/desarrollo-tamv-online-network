-- MSR local-first checkpoints: batch signed receipts before optional external anchoring.
-- PREPARED means durable locally; it does not mean an on-chain transaction was sent.
CREATE TABLE IF NOT EXISTS public.msr_checkpoint_batches (
  id varchar(96) PRIMARY KEY,
  tenant_id varchar(64) NOT NULL DEFAULT 'default',
  merkle_root varchar(64) NOT NULL CHECK (merkle_root ~ '^[a-f0-9]{64}$'),
  hash_algorithm varchar(16) NOT NULL DEFAULT 'SHA-256' CHECK (hash_algorithm = 'SHA-256'),
  tree_version varchar(64) NOT NULL DEFAULT 'TAMV-MSR-MERKLE-V1',
  leaf_count integer NOT NULL CHECK (leaf_count BETWEEN 1 AND 500),
  receipt_ids jsonb NOT NULL CHECK (jsonb_typeof(receipt_ids) = 'array'),
  leaves jsonb NOT NULL CHECK (jsonb_typeof(leaves) = 'array'),
  status varchar(24) NOT NULL DEFAULT 'PREPARED'
    CHECK (status IN ('PREPARED', 'ANCHOR_PENDING', 'ANCHORED', 'FAILED')),
  anchor_chain_id varchar(64),
  anchor_tx_hash varchar(66) CHECK (anchor_tx_hash IS NULL OR anchor_tx_hash ~ '^0x[a-fA-F0-9]{64}$'),
  anchor_error_code varchar(64),
  created_by varchar(128) NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  anchored_at timestamptz,
  CONSTRAINT msr_checkpoint_receipt_count_matches CHECK (jsonb_array_length(receipt_ids) = leaf_count),
  CONSTRAINT msr_checkpoint_leaf_count_matches CHECK (jsonb_array_length(leaves) = leaf_count)
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_msr_checkpoint_root_tenant_uniq
  ON public.msr_checkpoint_batches (tenant_id, merkle_root);
CREATE INDEX IF NOT EXISTS idx_msr_checkpoint_status_created
  ON public.msr_checkpoint_batches (status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_msr_checkpoint_tx_hash
  ON public.msr_checkpoint_batches (anchor_tx_hash)
  WHERE anchor_tx_hash IS NOT NULL;

COMMENT ON TABLE public.msr_checkpoint_batches IS
  'Local durable Merkle checkpoints for MSR receipts. PREPARED is not an on-chain finality claim.';
