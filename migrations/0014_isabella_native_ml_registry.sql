-- Isabella Native ML artifact registry.
-- Training and inference endpoints remain disabled unless dedicated server-side tokens are configured.
CREATE TABLE IF NOT EXISTS public.isabella_ml_models (
  model_id varchar(180) PRIMARY KEY,
  territory_id varchar(128) NOT NULL,
  dataset_id varchar(128) NOT NULL,
  consent_ref varchar(256) NOT NULL,
  dataset_hash varchar(64) NOT NULL CHECK (dataset_hash ~ '^[a-f0-9]{64}$'),
  model_hash varchar(64) NOT NULL CHECK (model_hash ~ '^[a-f0-9]{64}$'),
  algorithm varchar(64) NOT NULL CHECK (algorithm = 'standardized-logistic-regression'),
  status varchar(24) NOT NULL DEFAULT 'PENDING_REVIEW'
    CHECK (status IN ('PENDING_REVIEW', 'APPROVED', 'REJECTED', 'REVOKED')),
  model_artifact jsonb NOT NULL,
  metrics jsonb NOT NULL,
  created_by varchar(128) NOT NULL,
  reviewed_by varchar(128),
  review_rationale text,
  created_at timestamptz NOT NULL DEFAULT now(),
  reviewed_at timestamptz,
  revoked_at timestamptz,
  CONSTRAINT isabella_ml_review_state_ck CHECK (
    (status = 'APPROVED' AND reviewed_by IS NOT NULL AND review_rationale IS NOT NULL AND reviewed_at IS NOT NULL)
    OR status <> 'APPROVED'
  )
);
CREATE INDEX IF NOT EXISTS isabella_ml_models_territory_status_idx
  ON public.isabella_ml_models (territory_id, status, created_at DESC);
CREATE INDEX IF NOT EXISTS isabella_ml_models_dataset_idx
  ON public.isabella_ml_models (dataset_hash, created_at DESC);
