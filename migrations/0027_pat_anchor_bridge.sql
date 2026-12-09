-- TAMV PAT (Puente de Anclas TAMV). Additive schema; no existing data is rewritten.
-- Sequence 0027 follows the current repository's 0026_forum_notifications.sql.
-- Plaintext payloads are encoded float32/float64 little-endian and then sealed with AES-256-GCM at the application layer.
-- Ciphertext is nonce(12) || tag(16) || ciphertext. AAD binds record identity and dimensions.
-- The application must validate SHA-256 digests and retain source/license/consent evidence.

CREATE TABLE IF NOT EXISTS public.pat_anchor (
  id text PRIMARY KEY,
  modality text NOT NULL CHECK (modality IN ('image','audio','document','graph','signal','other')),
  encoder_name text NOT NULL CHECK (length(btrim(encoder_name)) BETWEEN 1 AND 180),
  encoder_rev text NOT NULL CHECK (length(btrim(encoder_rev)) BETWEEN 1 AND 120),
  weights_sha256 text NOT NULL CHECK (weights_sha256 ~ '^[0-9a-f]{64}$'),
  dim integer NOT NULL CHECK (dim BETWEEN 1 AND 65536),
  saw_text boolean NOT NULL DEFAULT false CHECK (saw_text = false),
  status text NOT NULL DEFAULT 'catalogued'
    CHECK (status IN ('catalogued','contracted','adapter_implemented','contract_tested','verified')),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (encoder_name, encoder_rev, weights_sha256)
);

-- An anchor is an encoder definition; each anchor item is a concrete, consented sample.
CREATE TABLE IF NOT EXISTS public.pat_anchor_item (
  id text PRIMARY KEY,
  anchor_id text NOT NULL REFERENCES public.pat_anchor(id) ON DELETE RESTRICT,
  source_ref text NOT NULL CHECK (length(btrim(source_ref)) BETWEEN 1 AND 1000),
  item_sha256 text NOT NULL CHECK (item_sha256 ~ '^[0-9a-f]{64}$'),
  vector_ciphertext bytea NOT NULL CHECK (octet_length(vector_ciphertext) >= 32),
  vector_sha256 text NOT NULL CHECK (vector_sha256 ~ '^[0-9a-f]{64}$'),
  consent_ref text NOT NULL CHECK (length(btrim(consent_ref)) BETWEEN 1 AND 500),
  provenance jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(provenance) = 'object'),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (anchor_id, item_sha256)
);
CREATE INDEX IF NOT EXISTS pat_anchor_item_anchor_idx ON public.pat_anchor_item(anchor_id, created_at, id);

CREATE TABLE IF NOT EXISTS public.pat_corpus (
  id text PRIMARY KEY,
  domain text NOT NULL CHECK (length(btrim(domain)) BETWEEN 1 AND 160),
  version text NOT NULL CHECK (length(btrim(version)) BETWEEN 1 AND 120),
  source_ref text NOT NULL CHECK (length(btrim(source_ref)) BETWEEN 1 AND 1000),
  license text NOT NULL CHECK (length(btrim(license)) BETWEEN 1 AND 300),
  manifest_sha256 text NOT NULL CHECK (manifest_sha256 ~ '^[0-9a-f]{64}$'),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (domain, version)
);

CREATE TABLE IF NOT EXISTS public.pat_corpus_text (
  corpus_id text NOT NULL REFERENCES public.pat_corpus(id) ON DELETE RESTRICT,
  ordinal integer NOT NULL CHECK (ordinal >= 0),
  text_sha256 text NOT NULL CHECK (text_sha256 ~ '^[0-9a-f]{64}
  body_ciphertext bytea NOT NULL CHECK (octet_length(body_ciphertext) BETWEEN 29 AND 4000028),
  provenance jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(provenance) = 'object'),
  PRIMARY KEY (corpus_id, ordinal)
);
CREATE INDEX IF NOT EXISTS pat_corpus_text_hash_idx ON public.pat_corpus_text(text_sha256);

CREATE TABLE IF NOT EXISTS public.pat_text_encoder (
  id text PRIMARY KEY,
  kind text NOT NULL CHECK (kind IN ('platonic_jepa','sentence_encoder')),
  revision text NOT NULL CHECK (length(btrim(revision)) BETWEEN 1 AND 120),
  artifact_sha256 text NOT NULL CHECK (artifact_sha256 ~ '^[0-9a-f]{64}$'),
  dim integer NOT NULL CHECK (dim BETWEEN 1 AND 65536),
  view_prompt text,
  pvs_run_id text,
  status text NOT NULL DEFAULT 'catalogued'
    CHECK (status IN ('catalogued','contracted','adapter_implemented','contract_tested','verified')),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (kind, revision, artifact_sha256)
);

CREATE TABLE IF NOT EXISTS public.pat_corpus_embedding (
  corpus_id text NOT NULL,
  ordinal integer NOT NULL,
  encoder_id text NOT NULL REFERENCES public.pat_text_encoder(id) ON DELETE RESTRICT,
  vector_ciphertext bytea NOT NULL CHECK (octet_length(vector_ciphertext) >= 32),
  vector_sha256 text NOT NULL CHECK (vector_sha256 ~ '^[0-9a-f]{64}$'),
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (corpus_id, ordinal, encoder_id),
  FOREIGN KEY (corpus_id, ordinal) REFERENCES public.pat_corpus_text(corpus_id, ordinal) ON DELETE RESTRICT
);
CREATE INDEX IF NOT EXISTS pat_corpus_embedding_lookup_idx ON public.pat_corpus_embedding(corpus_id, encoder_id, ordinal);

CREATE TABLE IF NOT EXISTS public.pat_pair (
  id text PRIMARY KEY,
  domain text NOT NULL CHECK (length(btrim(domain)) BETWEEN 1 AND 160),
  role text NOT NULL CHECK (role IN ('fit','validation','test')),
  anchor_ref text NOT NULL REFERENCES public.pat_anchor_item(id) ON DELETE RESTRICT,
  corpus_id text NOT NULL,
  ordinal integer NOT NULL,
  consent_ref text NOT NULL CHECK (length(btrim(consent_ref)) BETWEEN 1 AND 500),
  created_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (corpus_id, ordinal) REFERENCES public.pat_corpus_text(corpus_id, ordinal) ON DELETE RESTRICT,
  UNIQUE (domain, role, anchor_ref, corpus_id, ordinal)
);
CREATE INDEX IF NOT EXISTS pat_pair_domain_role_idx ON public.pat_pair(domain, role, id);
CREATE INDEX IF NOT EXISTS pat_pair_corpus_idx ON public.pat_pair(corpus_id, ordinal, role);

CREATE TABLE IF NOT EXISTS public.pat_pvs_run (
  id text PRIMARY KEY,
  domain text NOT NULL,
  corpus_id text NOT NULL REFERENCES public.pat_corpus(id) ON DELETE RESTRICT,
  anchor_id text NOT NULL REFERENCES public.pat_anchor(id) ON DELETE RESTRICT,
  candidates jsonb NOT NULL CHECK (jsonb_typeof(candidates) = 'array'),
  picked text NOT NULL,
  baseline_reward double precision NOT NULL CHECK (baseline_reward BETWEEN -1 AND 1),
  picked_reward double precision NOT NULL CHECK (picked_reward BETWEEN -1 AND 1),
  n_validation integer NOT NULL CHECK (n_validation >= 100),
  job_image_digest text NOT NULL CHECK (job_image_digest ~ '^[a-f0-9]{64}$'),
  receipt_id text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.pat_map (
  id text PRIMARY KEY,
  domain text NOT NULL CHECK (length(btrim(domain)) BETWEEN 1 AND 160),
  anchor_id text NOT NULL REFERENCES public.pat_anchor(id) ON DELETE RESTRICT,
  encoder_id text NOT NULL REFERENCES public.pat_text_encoder(id) ON DELETE RESTRICT,
  kind text NOT NULL CHECK (kind IN ('rotation','ridge','anchored')),
  n_pairs integer NOT NULL CHECK (n_pairs >= 2),
  lambda double precision CHECK (lambda IS NULL OR lambda >= 0),
  matrix_ciphertext bytea NOT NULL, matrix_sha256 text NOT NULL CHECK (matrix_sha256 ~ '^[0-9a-f]{64}
  matrix_dtype text NOT NULL DEFAULT 'float64-le' CHECK (matrix_dtype = 'float64-le'),
  rows integer NOT NULL CHECK (rows BETWEEN 1 AND 65536),
  cols integer NOT NULL CHECK (cols BETWEEN 1 AND 65536),
  pairs_sha256 text NOT NULL CHECK (pairs_sha256 ~ '^[0-9a-f]{64}$'),
  receipt_id text,
  status text NOT NULL DEFAULT 'catalogued'
    CHECK (status IN ('catalogued','contracted','adapter_implemented','contract_tested','verified')),
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(metadata) = 'object'),
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (octet_length(matrix_ciphertext) = rows * cols * 8 + 28),
  CHECK ((kind = 'ridge' AND lambda IS NOT NULL) OR (kind <> 'ridge' AND lambda IS NULL))
);
CREATE INDEX IF NOT EXISTS pat_map_domain_status_idx ON public.pat_map(domain, status, created_at DESC);

CREATE TABLE IF NOT EXISTS public.pat_eval_run (
  id text PRIMARY KEY,
  map_id text NOT NULL REFERENCES public.pat_map(id) ON DELETE RESTRICT,
  metric text NOT NULL,
  score double precision NOT NULL CHECK (score BETWEEN -1 AND 1),
  control_no_input double precision NOT NULL CHECK (control_no_input BETWEEN -1 AND 1),
  control_random_hyp double precision NOT NULL CHECK (control_random_hyp BETWEEN -1 AND 1),
  n_test integer NOT NULL CHECK (n_test > 0),
  protocol_version text NOT NULL,
  report jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(report) = 'object'),
  passed_gate boolean NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (passed_gate = false OR (score > control_no_input AND score > control_random_hyp))
);
CREATE INDEX IF NOT EXISTS pat_eval_map_created_idx ON public.pat_eval_run(map_id, created_at DESC);

-- Append-only application-level audit ledger. Hashes are calculated by the server under
-- a transaction-scoped advisory lock; these constraints do not alone prove independent anchoring.
CREATE TABLE IF NOT EXISTS public.pat_audit_event (
  sequence bigserial PRIMARY KEY,
  id text NOT NULL UNIQUE,
  actor_id text NOT NULL,
  action text NOT NULL CHECK (length(btrim(action)) BETWEEN 1 AND 120),
  target_id text,
  payload jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(payload) = 'object'),
  prev_hash text NOT NULL CHECK (prev_hash ~ '^[0-9a-f]{64}$'),
  record_hash text NOT NULL UNIQUE CHECK (record_hash ~ '^[0-9a-f]{64}$'),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS pat_audit_created_idx ON public.pat_audit_event(created_at, sequence);

CREATE OR REPLACE FUNCTION public.pat_validate_anchor_vector() RETURNS trigger AS $$
DECLARE anchor_dim integer;
BEGIN
  SELECT dim INTO anchor_dim FROM public.pat_anchor WHERE id = NEW.anchor_id;
  IF anchor_dim IS NULL OR octet_length(NEW.vector_ciphertext) <> anchor_dim * 4 + 28 THEN
    RAISE EXCEPTION 'pat: anchor vector length does not match registered dimension';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS pat_anchor_item_vector_dimension ON public.pat_anchor_item;
CREATE TRIGGER pat_anchor_item_vector_dimension
BEFORE INSERT OR UPDATE OF anchor_id, vector_ciphertext ON public.pat_anchor_item
FOR EACH ROW EXECUTE FUNCTION public.pat_validate_anchor_vector();

CREATE OR REPLACE FUNCTION public.pat_validate_corpus_embedding() RETURNS trigger AS $$
DECLARE encoder_dim integer;
BEGIN
  SELECT dim INTO encoder_dim FROM public.pat_text_encoder WHERE id = NEW.encoder_id;
  IF encoder_dim IS NULL OR octet_length(NEW.vector_ciphertext) <> encoder_dim * 4 + 28 THEN
    RAISE EXCEPTION 'pat: corpus embedding length does not match registered encoder dimension';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS pat_corpus_embedding_vector_dimension ON public.pat_corpus_embedding;
CREATE TRIGGER pat_corpus_embedding_vector_dimension
BEFORE INSERT OR UPDATE OF encoder_id, vector_ciphertext ON public.pat_corpus_embedding
FOR EACH ROW EXECUTE FUNCTION public.pat_validate_corpus_embedding();

CREATE OR REPLACE FUNCTION public.pat_guard_immutable() RETURNS trigger AS $$
DECLARE old_value jsonb := to_jsonb(OLD); new_value jsonb := to_jsonb(NEW);
BEGIN
  IF TG_OP = 'DELETE' THEN
    RAISE EXCEPTION 'pat: records are append-only; create a new version instead';
  END IF;
  IF TG_TABLE_NAME IN ('pat_anchor', 'pat_text_encoder') THEN
    IF (old_value - 'status') IS DISTINCT FROM (new_value - 'status') THEN
      RAISE EXCEPTION 'pat: encoder definitions are immutable; create a new version';
    END IF;
    IF NOT (
      (OLD.status = NEW.status) OR
      (OLD.status = 'catalogued' AND NEW.status = 'contracted') OR
      (OLD.status = 'contracted' AND NEW.status = 'adapter_implemented') OR
      (OLD.status = 'adapter_implemented' AND NEW.status = 'contract_tested') OR
      (OLD.status = 'contract_tested' AND NEW.status = 'verified')
    ) THEN RAISE EXCEPTION 'pat: invalid lifecycle transition'; END IF;
    RETURN NEW;
  END IF;
  IF TG_TABLE_NAME = 'pat_map' THEN
    IF (old_value - 'status' - 'receipt_id') IS DISTINCT FROM (new_value - 'status' - 'receipt_id') THEN
      RAISE EXCEPTION 'pat: map parameters are immutable; create a new map version';
    END IF;
    IF NOT (
      (OLD.status = NEW.status) OR
      (OLD.status = 'catalogued' AND NEW.status = 'contracted') OR
      (OLD.status = 'contracted' AND NEW.status = 'adapter_implemented') OR
      (OLD.status = 'adapter_implemented' AND NEW.status = 'contract_tested') OR
      (OLD.status = 'contract_tested' AND NEW.status = 'verified')
    ) THEN RAISE EXCEPTION 'pat: invalid map lifecycle transition'; END IF;
    RETURN NEW;
  END IF;
  RAISE EXCEPTION 'pat: records are append-only; create a new version instead';
END;
$$ LANGUAGE plpgsql;

DO $$
DECLARE table_name text;
BEGIN
  FOREACH table_name IN ARRAY ARRAY[
    'pat_anchor','pat_anchor_item','pat_corpus','pat_corpus_text','pat_text_encoder',
    'pat_corpus_embedding','pat_pair','pat_pvs_run','pat_map','pat_eval_run','pat_audit_event'
  ] LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS %I ON public.%I', table_name || '_immutable_guard', table_name);
    EXECUTE format(
      'CREATE TRIGGER %I BEFORE UPDATE OR DELETE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.pat_guard_immutable()',
      table_name || '_immutable_guard', table_name
    );
  END LOOP;
END;
$$;
),
  matrix_dtype text NOT NULL DEFAULT 'float64-le' CHECK (matrix_dtype = 'float64-le'),
  rows integer NOT NULL CHECK (rows BETWEEN 1 AND 65536),
  cols integer NOT NULL CHECK (cols BETWEEN 1 AND 65536),
  pairs_sha256 text NOT NULL CHECK (pairs_sha256 ~ '^[0-9a-f]{64}$'),
  receipt_id text,
  status text NOT NULL DEFAULT 'catalogued'
    CHECK (status IN ('catalogued','contracted','adapter_implemented','contract_tested','verified')),
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(metadata) = 'object'),
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (octet_length(matrix) = rows * cols * 8),
  CHECK ((kind = 'ridge' AND lambda IS NOT NULL) OR (kind <> 'ridge' AND lambda IS NULL))
);
CREATE INDEX IF NOT EXISTS pat_map_domain_status_idx ON public.pat_map(domain, status, created_at DESC);

CREATE TABLE IF NOT EXISTS public.pat_eval_run (
  id text PRIMARY KEY,
  map_id text NOT NULL REFERENCES public.pat_map(id) ON DELETE RESTRICT,
  metric text NOT NULL,
  score double precision NOT NULL CHECK (score BETWEEN -1 AND 1),
  control_no_input double precision NOT NULL CHECK (control_no_input BETWEEN -1 AND 1),
  control_random_hyp double precision NOT NULL CHECK (control_random_hyp BETWEEN -1 AND 1),
  n_test integer NOT NULL CHECK (n_test > 0),
  protocol_version text NOT NULL,
  report jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(report) = 'object'),
  passed_gate boolean NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (passed_gate = false OR (score > control_no_input AND score > control_random_hyp))
);
CREATE INDEX IF NOT EXISTS pat_eval_map_created_idx ON public.pat_eval_run(map_id, created_at DESC);

-- Append-only application-level audit ledger. Hashes are calculated by the server under
-- a transaction-scoped advisory lock; these constraints do not alone prove independent anchoring.
CREATE TABLE IF NOT EXISTS public.pat_audit_event (
  sequence bigserial PRIMARY KEY,
  id text NOT NULL UNIQUE,
  actor_id text NOT NULL,
  action text NOT NULL CHECK (length(btrim(action)) BETWEEN 1 AND 120),
  target_id text,
  payload jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(payload) = 'object'),
  prev_hash text NOT NULL CHECK (prev_hash ~ '^[0-9a-f]{64}$'),
  record_hash text NOT NULL UNIQUE CHECK (record_hash ~ '^[0-9a-f]{64}$'),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS pat_audit_created_idx ON public.pat_audit_event(created_at, sequence);

CREATE OR REPLACE FUNCTION public.pat_validate_anchor_vector() RETURNS trigger AS $$
DECLARE anchor_dim integer;
BEGIN
  SELECT dim INTO anchor_dim FROM public.pat_anchor WHERE id = NEW.anchor_id;
  IF anchor_dim IS NULL OR octet_length(NEW.vector) <> anchor_dim * 4 THEN
    RAISE EXCEPTION 'pat: anchor vector length does not match registered dimension';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS pat_anchor_item_vector_dimension ON public.pat_anchor_item;
CREATE TRIGGER pat_anchor_item_vector_dimension
BEFORE INSERT OR UPDATE OF anchor_id, vector ON public.pat_anchor_item
FOR EACH ROW EXECUTE FUNCTION public.pat_validate_anchor_vector();

CREATE OR REPLACE FUNCTION public.pat_validate_corpus_embedding() RETURNS trigger AS $$
DECLARE encoder_dim integer;
BEGIN
  SELECT dim INTO encoder_dim FROM public.pat_text_encoder WHERE id = NEW.encoder_id;
  IF encoder_dim IS NULL OR octet_length(NEW.vector) <> encoder_dim * 4 THEN
    RAISE EXCEPTION 'pat: corpus embedding length does not match registered encoder dimension';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS pat_corpus_embedding_vector_dimension ON public.pat_corpus_embedding;
CREATE TRIGGER pat_corpus_embedding_vector_dimension
BEFORE INSERT OR UPDATE OF encoder_id, vector ON public.pat_corpus_embedding
FOR EACH ROW EXECUTE FUNCTION public.pat_validate_corpus_embedding();

CREATE OR REPLACE FUNCTION public.pat_guard_immutable() RETURNS trigger AS $$
DECLARE old_value jsonb := to_jsonb(OLD); new_value jsonb := to_jsonb(NEW);
BEGIN
  IF TG_OP = 'DELETE' THEN
    RAISE EXCEPTION 'pat: records are append-only; create a new version instead';
  END IF;
  IF TG_TABLE_NAME IN ('pat_anchor', 'pat_text_encoder') THEN
    IF (old_value - 'status') IS DISTINCT FROM (new_value - 'status') THEN
      RAISE EXCEPTION 'pat: encoder definitions are immutable; create a new version';
    END IF;
    IF NOT (
      (OLD.status = NEW.status) OR
      (OLD.status = 'catalogued' AND NEW.status = 'contracted') OR
      (OLD.status = 'contracted' AND NEW.status = 'adapter_implemented') OR
      (OLD.status = 'adapter_implemented' AND NEW.status = 'contract_tested') OR
      (OLD.status = 'contract_tested' AND NEW.status = 'verified')
    ) THEN RAISE EXCEPTION 'pat: invalid lifecycle transition'; END IF;
    RETURN NEW;
  END IF;
  IF TG_TABLE_NAME = 'pat_map' THEN
    IF (old_value - 'status' - 'receipt_id') IS DISTINCT FROM (new_value - 'status' - 'receipt_id') THEN
      RAISE EXCEPTION 'pat: map parameters are immutable; create a new map version';
    END IF;
    IF NOT (
      (OLD.status = NEW.status) OR
      (OLD.status = 'catalogued' AND NEW.status = 'contracted') OR
      (OLD.status = 'contracted' AND NEW.status = 'adapter_implemented') OR
      (OLD.status = 'adapter_implemented' AND NEW.status = 'contract_tested') OR
      (OLD.status = 'contract_tested' AND NEW.status = 'verified')
    ) THEN RAISE EXCEPTION 'pat: invalid map lifecycle transition'; END IF;
    RETURN NEW;
  END IF;
  RAISE EXCEPTION 'pat: records are append-only; create a new version instead';
END;
$$ LANGUAGE plpgsql;

DO $$
DECLARE table_name text;
BEGIN
  FOREACH table_name IN ARRAY ARRAY[
    'pat_anchor','pat_anchor_item','pat_corpus','pat_corpus_text','pat_text_encoder',
    'pat_corpus_embedding','pat_pair','pat_pvs_run','pat_map','pat_eval_run','pat_audit_event'
  ] LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS %I ON public.%I', table_name || '_immutable_guard', table_name);
    EXECUTE format(
      'CREATE TRIGGER %I BEFORE UPDATE OR DELETE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.pat_guard_immutable()',
      table_name || '_immutable_guard', table_name
    );
  END LOOP;
END;
$$;
),
  body_ciphertext bytea NOT NULL CHECK (octet_length(body_ciphertext) BETWEEN 29 AND 4000028),
  provenance jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(provenance) = 'object'),
  PRIMARY KEY (corpus_id, ordinal)
);
CREATE INDEX IF NOT EXISTS pat_corpus_text_hash_idx ON public.pat_corpus_text(text_sha256);

CREATE TABLE IF NOT EXISTS public.pat_text_encoder (
  id text PRIMARY KEY,
  kind text NOT NULL CHECK (kind IN ('platonic_jepa','sentence_encoder')),
  revision text NOT NULL CHECK (length(btrim(revision)) BETWEEN 1 AND 120),
  artifact_sha256 text NOT NULL CHECK (artifact_sha256 ~ '^[0-9a-f]{64}$'),
  dim integer NOT NULL CHECK (dim BETWEEN 1 AND 65536),
  view_prompt text,
  pvs_run_id text,
  status text NOT NULL DEFAULT 'catalogued'
    CHECK (status IN ('catalogued','contracted','adapter_implemented','contract_tested','verified')),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (kind, revision, artifact_sha256)
);

CREATE TABLE IF NOT EXISTS public.pat_corpus_embedding (
  corpus_id text NOT NULL,
  ordinal integer NOT NULL,
  encoder_id text NOT NULL REFERENCES public.pat_text_encoder(id) ON DELETE RESTRICT,
  vector_ciphertext bytea NOT NULL CHECK (octet_length(vector_ciphertext) >= 32),
  vector_sha256 text NOT NULL CHECK (vector_sha256 ~ '^[0-9a-f]{64}$'),
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (corpus_id, ordinal, encoder_id),
  FOREIGN KEY (corpus_id, ordinal) REFERENCES public.pat_corpus_text(corpus_id, ordinal) ON DELETE RESTRICT
);
CREATE INDEX IF NOT EXISTS pat_corpus_embedding_lookup_idx ON public.pat_corpus_embedding(corpus_id, encoder_id, ordinal);

CREATE TABLE IF NOT EXISTS public.pat_pair (
  id text PRIMARY KEY,
  domain text NOT NULL CHECK (length(btrim(domain)) BETWEEN 1 AND 160),
  role text NOT NULL CHECK (role IN ('fit','validation','test')),
  anchor_ref text NOT NULL REFERENCES public.pat_anchor_item(id) ON DELETE RESTRICT,
  corpus_id text NOT NULL,
  ordinal integer NOT NULL,
  consent_ref text NOT NULL CHECK (length(btrim(consent_ref)) BETWEEN 1 AND 500),
  created_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (corpus_id, ordinal) REFERENCES public.pat_corpus_text(corpus_id, ordinal) ON DELETE RESTRICT,
  UNIQUE (domain, role, anchor_ref, corpus_id, ordinal)
);
CREATE INDEX IF NOT EXISTS pat_pair_domain_role_idx ON public.pat_pair(domain, role, id);
CREATE INDEX IF NOT EXISTS pat_pair_corpus_idx ON public.pat_pair(corpus_id, ordinal, role);

CREATE TABLE IF NOT EXISTS public.pat_pvs_run (
  id text PRIMARY KEY,
  domain text NOT NULL,
  corpus_id text NOT NULL REFERENCES public.pat_corpus(id) ON DELETE RESTRICT,
  anchor_id text NOT NULL REFERENCES public.pat_anchor(id) ON DELETE RESTRICT,
  candidates jsonb NOT NULL CHECK (jsonb_typeof(candidates) = 'array'),
  picked text NOT NULL,
  baseline_reward double precision NOT NULL CHECK (baseline_reward BETWEEN -1 AND 1),
  picked_reward double precision NOT NULL CHECK (picked_reward BETWEEN -1 AND 1),
  n_validation integer NOT NULL CHECK (n_validation >= 100),
  job_image_digest text NOT NULL CHECK (job_image_digest ~ '^[a-f0-9]{64}$'),
  receipt_id text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.pat_map (
  id text PRIMARY KEY,
  domain text NOT NULL CHECK (length(btrim(domain)) BETWEEN 1 AND 160),
  anchor_id text NOT NULL REFERENCES public.pat_anchor(id) ON DELETE RESTRICT,
  encoder_id text NOT NULL REFERENCES public.pat_text_encoder(id) ON DELETE RESTRICT,
  kind text NOT NULL CHECK (kind IN ('rotation','ridge','anchored')),
  n_pairs integer NOT NULL CHECK (n_pairs >= 2),
  lambda double precision CHECK (lambda IS NULL OR lambda >= 0),
  matrix_ciphertext bytea NOT NULL, matrix_sha256 text NOT NULL CHECK (matrix_sha256 ~ '^[0-9a-f]{64}
  matrix_dtype text NOT NULL DEFAULT 'float64-le' CHECK (matrix_dtype = 'float64-le'),
  rows integer NOT NULL CHECK (rows BETWEEN 1 AND 65536),
  cols integer NOT NULL CHECK (cols BETWEEN 1 AND 65536),
  pairs_sha256 text NOT NULL CHECK (pairs_sha256 ~ '^[0-9a-f]{64}$'),
  receipt_id text,
  status text NOT NULL DEFAULT 'catalogued'
    CHECK (status IN ('catalogued','contracted','adapter_implemented','contract_tested','verified')),
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(metadata) = 'object'),
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (octet_length(matrix_ciphertext) = rows * cols * 8 + 28),
  CHECK ((kind = 'ridge' AND lambda IS NOT NULL) OR (kind <> 'ridge' AND lambda IS NULL))
);
CREATE INDEX IF NOT EXISTS pat_map_domain_status_idx ON public.pat_map(domain, status, created_at DESC);

CREATE TABLE IF NOT EXISTS public.pat_eval_run (
  id text PRIMARY KEY,
  map_id text NOT NULL REFERENCES public.pat_map(id) ON DELETE RESTRICT,
  metric text NOT NULL,
  score double precision NOT NULL CHECK (score BETWEEN -1 AND 1),
  control_no_input double precision NOT NULL CHECK (control_no_input BETWEEN -1 AND 1),
  control_random_hyp double precision NOT NULL CHECK (control_random_hyp BETWEEN -1 AND 1),
  n_test integer NOT NULL CHECK (n_test > 0),
  protocol_version text NOT NULL,
  report jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(report) = 'object'),
  passed_gate boolean NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (passed_gate = false OR (score > control_no_input AND score > control_random_hyp))
);
CREATE INDEX IF NOT EXISTS pat_eval_map_created_idx ON public.pat_eval_run(map_id, created_at DESC);

-- Append-only application-level audit ledger. Hashes are calculated by the server under
-- a transaction-scoped advisory lock; these constraints do not alone prove independent anchoring.
CREATE TABLE IF NOT EXISTS public.pat_audit_event (
  sequence bigserial PRIMARY KEY,
  id text NOT NULL UNIQUE,
  actor_id text NOT NULL,
  action text NOT NULL CHECK (length(btrim(action)) BETWEEN 1 AND 120),
  target_id text,
  payload jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(payload) = 'object'),
  prev_hash text NOT NULL CHECK (prev_hash ~ '^[0-9a-f]{64}$'),
  record_hash text NOT NULL UNIQUE CHECK (record_hash ~ '^[0-9a-f]{64}$'),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS pat_audit_created_idx ON public.pat_audit_event(created_at, sequence);

CREATE OR REPLACE FUNCTION public.pat_validate_anchor_vector() RETURNS trigger AS $$
DECLARE anchor_dim integer;
BEGIN
  SELECT dim INTO anchor_dim FROM public.pat_anchor WHERE id = NEW.anchor_id;
  IF anchor_dim IS NULL OR octet_length(NEW.vector_ciphertext) <> anchor_dim * 4 + 28 THEN
    RAISE EXCEPTION 'pat: anchor vector length does not match registered dimension';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS pat_anchor_item_vector_dimension ON public.pat_anchor_item;
CREATE TRIGGER pat_anchor_item_vector_dimension
BEFORE INSERT OR UPDATE OF anchor_id, vector_ciphertext ON public.pat_anchor_item
FOR EACH ROW EXECUTE FUNCTION public.pat_validate_anchor_vector();

CREATE OR REPLACE FUNCTION public.pat_validate_corpus_embedding() RETURNS trigger AS $$
DECLARE encoder_dim integer;
BEGIN
  SELECT dim INTO encoder_dim FROM public.pat_text_encoder WHERE id = NEW.encoder_id;
  IF encoder_dim IS NULL OR octet_length(NEW.vector_ciphertext) <> encoder_dim * 4 + 28 THEN
    RAISE EXCEPTION 'pat: corpus embedding length does not match registered encoder dimension';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS pat_corpus_embedding_vector_dimension ON public.pat_corpus_embedding;
CREATE TRIGGER pat_corpus_embedding_vector_dimension
BEFORE INSERT OR UPDATE OF encoder_id, vector_ciphertext ON public.pat_corpus_embedding
FOR EACH ROW EXECUTE FUNCTION public.pat_validate_corpus_embedding();

CREATE OR REPLACE FUNCTION public.pat_guard_immutable() RETURNS trigger AS $$
DECLARE old_value jsonb := to_jsonb(OLD); new_value jsonb := to_jsonb(NEW);
BEGIN
  IF TG_OP = 'DELETE' THEN
    RAISE EXCEPTION 'pat: records are append-only; create a new version instead';
  END IF;
  IF TG_TABLE_NAME IN ('pat_anchor', 'pat_text_encoder') THEN
    IF (old_value - 'status') IS DISTINCT FROM (new_value - 'status') THEN
      RAISE EXCEPTION 'pat: encoder definitions are immutable; create a new version';
    END IF;
    IF NOT (
      (OLD.status = NEW.status) OR
      (OLD.status = 'catalogued' AND NEW.status = 'contracted') OR
      (OLD.status = 'contracted' AND NEW.status = 'adapter_implemented') OR
      (OLD.status = 'adapter_implemented' AND NEW.status = 'contract_tested') OR
      (OLD.status = 'contract_tested' AND NEW.status = 'verified')
    ) THEN RAISE EXCEPTION 'pat: invalid lifecycle transition'; END IF;
    RETURN NEW;
  END IF;
  IF TG_TABLE_NAME = 'pat_map' THEN
    IF (old_value - 'status' - 'receipt_id') IS DISTINCT FROM (new_value - 'status' - 'receipt_id') THEN
      RAISE EXCEPTION 'pat: map parameters are immutable; create a new map version';
    END IF;
    IF NOT (
      (OLD.status = NEW.status) OR
      (OLD.status = 'catalogued' AND NEW.status = 'contracted') OR
      (OLD.status = 'contracted' AND NEW.status = 'adapter_implemented') OR
      (OLD.status = 'adapter_implemented' AND NEW.status = 'contract_tested') OR
      (OLD.status = 'contract_tested' AND NEW.status = 'verified')
    ) THEN RAISE EXCEPTION 'pat: invalid map lifecycle transition'; END IF;
    RETURN NEW;
  END IF;
  RAISE EXCEPTION 'pat: records are append-only; create a new version instead';
END;
$$ LANGUAGE plpgsql;

DO $$
DECLARE table_name text;
BEGIN
  FOREACH table_name IN ARRAY ARRAY[
    'pat_anchor','pat_anchor_item','pat_corpus','pat_corpus_text','pat_text_encoder',
    'pat_corpus_embedding','pat_pair','pat_pvs_run','pat_map','pat_eval_run','pat_audit_event'
  ] LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS %I ON public.%I', table_name || '_immutable_guard', table_name);
    EXECUTE format(
      'CREATE TRIGGER %I BEFORE UPDATE OR DELETE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.pat_guard_immutable()',
      table_name || '_immutable_guard', table_name
    );
  END LOOP;
END;
$$;
),
  matrix_dtype text NOT NULL DEFAULT 'float64-le' CHECK (matrix_dtype = 'float64-le'),
  rows integer NOT NULL CHECK (rows BETWEEN 1 AND 65536),
  cols integer NOT NULL CHECK (cols BETWEEN 1 AND 65536),
  pairs_sha256 text NOT NULL CHECK (pairs_sha256 ~ '^[0-9a-f]{64}$'),
  receipt_id text,
  status text NOT NULL DEFAULT 'catalogued'
    CHECK (status IN ('catalogued','contracted','adapter_implemented','contract_tested','verified')),
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(metadata) = 'object'),
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (octet_length(matrix) = rows * cols * 8),
  CHECK ((kind = 'ridge' AND lambda IS NOT NULL) OR (kind <> 'ridge' AND lambda IS NULL))
);
CREATE INDEX IF NOT EXISTS pat_map_domain_status_idx ON public.pat_map(domain, status, created_at DESC);

CREATE TABLE IF NOT EXISTS public.pat_eval_run (
  id text PRIMARY KEY,
  map_id text NOT NULL REFERENCES public.pat_map(id) ON DELETE RESTRICT,
  metric text NOT NULL,
  score double precision NOT NULL CHECK (score BETWEEN -1 AND 1),
  control_no_input double precision NOT NULL CHECK (control_no_input BETWEEN -1 AND 1),
  control_random_hyp double precision NOT NULL CHECK (control_random_hyp BETWEEN -1 AND 1),
  n_test integer NOT NULL CHECK (n_test > 0),
  protocol_version text NOT NULL,
  report jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(report) = 'object'),
  passed_gate boolean NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (passed_gate = false OR (score > control_no_input AND score > control_random_hyp))
);
CREATE INDEX IF NOT EXISTS pat_eval_map_created_idx ON public.pat_eval_run(map_id, created_at DESC);

-- Append-only application-level audit ledger. Hashes are calculated by the server under
-- a transaction-scoped advisory lock; these constraints do not alone prove independent anchoring.
CREATE TABLE IF NOT EXISTS public.pat_audit_event (
  sequence bigserial PRIMARY KEY,
  id text NOT NULL UNIQUE,
  actor_id text NOT NULL,
  action text NOT NULL CHECK (length(btrim(action)) BETWEEN 1 AND 120),
  target_id text,
  payload jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(payload) = 'object'),
  prev_hash text NOT NULL CHECK (prev_hash ~ '^[0-9a-f]{64}$'),
  record_hash text NOT NULL UNIQUE CHECK (record_hash ~ '^[0-9a-f]{64}$'),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS pat_audit_created_idx ON public.pat_audit_event(created_at, sequence);

CREATE OR REPLACE FUNCTION public.pat_validate_anchor_vector() RETURNS trigger AS $$
DECLARE anchor_dim integer;
BEGIN
  SELECT dim INTO anchor_dim FROM public.pat_anchor WHERE id = NEW.anchor_id;
  IF anchor_dim IS NULL OR octet_length(NEW.vector) <> anchor_dim * 4 THEN
    RAISE EXCEPTION 'pat: anchor vector length does not match registered dimension';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS pat_anchor_item_vector_dimension ON public.pat_anchor_item;
CREATE TRIGGER pat_anchor_item_vector_dimension
BEFORE INSERT OR UPDATE OF anchor_id, vector ON public.pat_anchor_item
FOR EACH ROW EXECUTE FUNCTION public.pat_validate_anchor_vector();

CREATE OR REPLACE FUNCTION public.pat_validate_corpus_embedding() RETURNS trigger AS $$
DECLARE encoder_dim integer;
BEGIN
  SELECT dim INTO encoder_dim FROM public.pat_text_encoder WHERE id = NEW.encoder_id;
  IF encoder_dim IS NULL OR octet_length(NEW.vector) <> encoder_dim * 4 THEN
    RAISE EXCEPTION 'pat: corpus embedding length does not match registered encoder dimension';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS pat_corpus_embedding_vector_dimension ON public.pat_corpus_embedding;
CREATE TRIGGER pat_corpus_embedding_vector_dimension
BEFORE INSERT OR UPDATE OF encoder_id, vector ON public.pat_corpus_embedding
FOR EACH ROW EXECUTE FUNCTION public.pat_validate_corpus_embedding();

CREATE OR REPLACE FUNCTION public.pat_guard_immutable() RETURNS trigger AS $$
DECLARE old_value jsonb := to_jsonb(OLD); new_value jsonb := to_jsonb(NEW);
BEGIN
  IF TG_OP = 'DELETE' THEN
    RAISE EXCEPTION 'pat: records are append-only; create a new version instead';
  END IF;
  IF TG_TABLE_NAME IN ('pat_anchor', 'pat_text_encoder') THEN
    IF (old_value - 'status') IS DISTINCT FROM (new_value - 'status') THEN
      RAISE EXCEPTION 'pat: encoder definitions are immutable; create a new version';
    END IF;
    IF NOT (
      (OLD.status = NEW.status) OR
      (OLD.status = 'catalogued' AND NEW.status = 'contracted') OR
      (OLD.status = 'contracted' AND NEW.status = 'adapter_implemented') OR
      (OLD.status = 'adapter_implemented' AND NEW.status = 'contract_tested') OR
      (OLD.status = 'contract_tested' AND NEW.status = 'verified')
    ) THEN RAISE EXCEPTION 'pat: invalid lifecycle transition'; END IF;
    RETURN NEW;
  END IF;
  IF TG_TABLE_NAME = 'pat_map' THEN
    IF (old_value - 'status' - 'receipt_id') IS DISTINCT FROM (new_value - 'status' - 'receipt_id') THEN
      RAISE EXCEPTION 'pat: map parameters are immutable; create a new map version';
    END IF;
    IF NOT (
      (OLD.status = NEW.status) OR
      (OLD.status = 'catalogued' AND NEW.status = 'contracted') OR
      (OLD.status = 'contracted' AND NEW.status = 'adapter_implemented') OR
      (OLD.status = 'adapter_implemented' AND NEW.status = 'contract_tested') OR
      (OLD.status = 'contract_tested' AND NEW.status = 'verified')
    ) THEN RAISE EXCEPTION 'pat: invalid map lifecycle transition'; END IF;
    RETURN NEW;
  END IF;
  RAISE EXCEPTION 'pat: records are append-only; create a new version instead';
END;
$$ LANGUAGE plpgsql;

DO $$
DECLARE table_name text;
BEGIN
  FOREACH table_name IN ARRAY ARRAY[
    'pat_anchor','pat_anchor_item','pat_corpus','pat_corpus_text','pat_text_encoder',
    'pat_corpus_embedding','pat_pair','pat_pvs_run','pat_map','pat_eval_run','pat_audit_event'
  ] LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS %I ON public.%I', table_name || '_immutable_guard', table_name);
    EXECUTE format(
      'CREATE TRIGGER %I BEFORE UPDATE OR DELETE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.pat_guard_immutable()',
      table_name || '_immutable_guard', table_name
    );
  END LOOP;
END;
$$;
