-- Central TAMV collaboration identity, project-scoped authorization, contribution
-- governance, webhook idempotency and append-only hash-linked event chains.

CREATE TABLE IF NOT EXISTS public.collaboration_projects (
  id text PRIMARY KEY,
  name_es text NOT NULL CHECK (char_length(name_es) BETWEEN 2 AND 160),
  staging_repo text NOT NULL UNIQUE CHECK (staging_repo ~ '^[A-Za-z0-9_.-]+(?:/[A-Za-z0-9_.-]+)?$'),
  production_repo text,
  reachability_es text NOT NULL CHECK (char_length(reachability_es) BETWEEN 10 AND 1000),
  default_branch text NOT NULL DEFAULT 'main' CHECK (default_branch = 'main'),
  external_contribution_paths text[] NOT NULL CHECK (cardinality(external_contribution_paths) BETWEEN 1 AND 64),
  security_review_required boolean NOT NULL DEFAULT true CHECK (security_review_required),
  tjg_scan_required boolean NOT NULL DEFAULT true CHECK (tjg_scan_required),
  status text NOT NULL DEFAULT 'pilot' CHECK (status IN ('pilot', 'active', 'paused')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO public.collaboration_projects
  (id, name_es, staging_repo, reachability_es, external_contribution_paths, status)
VALUES
  ('isabella-terminus-v6', 'Isabella Terminus V6', 'isabella-terminus-v6-staging',
   'Solo conectores y SDK; el núcleo, identidad, secretos y despliegue quedan fuera del alcance externo.',
   ARRAY['connectors/**', 'sdk/**'], 'pilot'),
  ('metodo-4l', 'Método 4L', 'metodo-4l-staging',
   'Solo plantillas de contenido, documentación de procesos y textos de interfaz.',
   ARRAY['content/templates/**', 'docs/procesos/**', 'ui/copy/**'], 'paused'),
  ('aegis', 'Aegis', 'aegis-staging',
   'Solo componentes del panel de seguridad y plantillas de reglas de alerta; no motor, claves ni infraestructura.',
   ARRAY['components/security-dashboard/**', 'config/alert-rules/**'], 'paused'),
  ('rdm-digital', 'RDM Digital', 'rdm-digital-staging',
   'Solo componentes de interfaz y flujos de gestión de contenido.',
   ARRAY['components/ui/**', 'content/flows/**'], 'paused'),
  ('atlas-tamv', 'Atlas TAMV', 'atlas-tamv-staging',
   'Solo plantillas de informes y componentes de visualización de datos.',
   ARRAY['report-templates/**', 'components/data-visualization/**'], 'paused'),
  ('litle', 'Litle', 'litle-staging',
   'Solo componentes de experiencia de usuario y módulos de contenido.',
   ARRAY['components/ux/**', 'content/modules/**'], 'paused'),
  ('xclusive', 'Xclusive', 'xclusive-staging',
   'Solo módulos de experiencia de producto; pagos, identidad y datos quedan fuera del alcance.',
   ARRAY['modules/product-experience/**'], 'paused'),
  ('tamv-intelligence-creator', 'TAMV Intelligence Creator', 'tamv-intelligence-creator-staging',
   'Solo interfaz de creación y plantillas de automatización; modelos, credenciales y ejecución quedan fuera.',
   ARRAY['components/creation-tool/**', 'automation/templates/**'], 'paused'),
  ('play-and-go', 'Play and Go', 'play-and-go-staging',
   'Solo módulos de interacción y contenido.',
   ARRAY['modules/interaction/**', 'content/**'], 'paused')
ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.collaborators (
  id text PRIMARY KEY REFERENCES public."user"(id) ON DELETE RESTRICT,
  did text NOT NULL UNIQUE CHECK (did = 'did:tamv:collab:' || id),
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended', 'revoked', 'alumni')),
  github_handle text UNIQUE CHECK (github_handle IS NULL OR github_handle ~ '^[A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?$'),
  github_user_id text UNIQUE,
  github_verification_status text NOT NULL DEFAULT 'unlinked' CHECK (github_verification_status IN ('unlinked', 'declared', 'verified')),
  cla_version text CHECK (cla_version IS NULL OR char_length(cla_version) BETWEEN 1 AND 80),
  cla_sha512 text CHECK (cla_sha512 IS NULL OR cla_sha512 ~ '^[a-f0-9]{128}$'),
  cla_signed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK ((github_verification_status = 'verified') = (github_handle IS NOT NULL AND github_user_id IS NOT NULL)),
  CHECK ((cla_version IS NULL) = (cla_sha512 IS NULL) AND (cla_sha512 IS NULL) = (cla_signed_at IS NULL))
);

CREATE TABLE IF NOT EXISTS public.collaborator_cla_acceptances (
  id text PRIMARY KEY,
  collaborator_id text NOT NULL REFERENCES public.collaborators(id) ON DELETE RESTRICT,
  version text NOT NULL CHECK (char_length(version) BETWEEN 1 AND 80),
  sha512 text NOT NULL CHECK (sha512 ~ '^[a-f0-9]{128}$'),
  accepted_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS collaborator_cla_acceptances_collaborator_idx
  ON public.collaborator_cla_acceptances (collaborator_id, accepted_at);

CREATE TABLE IF NOT EXISTS public.collaboration_grants (
  id text PRIMARY KEY,
  collaborator_id text NOT NULL REFERENCES public.collaborators(id) ON DELETE RESTRICT,
  project_id text NOT NULL REFERENCES public.collaboration_projects(id) ON DELETE RESTRICT,
  role text NOT NULL CHECK (role IN ('admin', 'project_owner', 'developer', 'reviewer', 'read_only', 'external_cocreator')),
  allowed_paths text[] NOT NULL CHECK (cardinality(allowed_paths) BETWEEN 1 AND 64),
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'revoked')),
  starts_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz,
  granted_by text NOT NULL REFERENCES public."user"(id) ON DELETE RESTRICT,
  revoked_by text REFERENCES public."user"(id) ON DELETE RESTRICT,
  revocation_reason text CHECK (revocation_reason IS NULL OR char_length(revocation_reason) BETWEEN 10 AND 1000),
  created_at timestamptz NOT NULL DEFAULT now(),
  revoked_at timestamptz,
  CHECK (status = 'active' OR (revoked_by IS NOT NULL AND revoked_at IS NOT NULL AND revocation_reason IS NOT NULL)),
  CHECK (expires_at IS NULL OR expires_at > starts_at)
);

CREATE INDEX IF NOT EXISTS collaboration_grants_collaborator_idx
  ON public.collaboration_grants (collaborator_id, status);
CREATE INDEX IF NOT EXISTS collaboration_grants_project_idx
  ON public.collaboration_grants (project_id, status);

CREATE TABLE IF NOT EXISTS public.collaboration_contributions (
  id text PRIMARY KEY,
  project_id text NOT NULL REFERENCES public.collaboration_projects(id) ON DELETE RESTRICT,
  proposer_id text NOT NULL REFERENCES public.collaborators(id) ON DELETE RESTRICT,
  title text NOT NULL CHECK (char_length(title) BETWEEN 8 AND 160),
  summary text NOT NULL CHECK (char_length(summary) BETWEEN 40 AND 5000),
  requested_path text NOT NULL CHECK (char_length(requested_path) BETWEEN 1 AND 512),
  contribution_type text NOT NULL CHECK (contribution_type IN ('feature', 'fix', 'documentation', 'dataset', 'other')),
  requires_database_migration boolean NOT NULL DEFAULT false,
  state text NOT NULL DEFAULT 'submitted' CHECK (state IN ('submitted', 'analysis', 'development', 'review', 'authorization', 'migration', 'closed', 'rejected')),
  revision integer NOT NULL DEFAULT 1 CHECK (revision BETWEEN 1 AND 1000),
  external_code boolean NOT NULL DEFAULT true,
  security_review_required boolean NOT NULL DEFAULT true CHECK (security_review_required),
  source_url text CHECK (source_url IS NULL OR source_url ~ '^https://'),
  connector_manifest jsonb CHECK (connector_manifest IS NULL OR jsonb_typeof(connector_manifest) = 'object'),
  scan_status text NOT NULL DEFAULT 'pending' CHECK (scan_status IN ('pending', 'passed', 'failed')),
  scan_evidence_sha256 text CHECK (scan_evidence_sha256 IS NULL OR scan_evidence_sha256 ~ '^[a-f0-9]{64}$'),
  scan_result jsonb CHECK (scan_result IS NULL OR jsonb_typeof(scan_result) = 'object'),
  staging_pr_number integer CHECK (staging_pr_number IS NULL OR staging_pr_number > 0),
  staging_pr_url text CHECK (staging_pr_url IS NULL OR staging_pr_url ~ '^https://github\.com/'),
  base_sha text CHECK (base_sha IS NULL OR base_sha ~ '^[a-fA-F0-9]{7,40}$'),
  head_sha text CHECK (head_sha IS NULL OR head_sha ~ '^[a-fA-F0-9]{7,40}$'),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  closed_at timestamptz,
  CHECK (scan_status <> 'passed' OR (scan_evidence_sha256 IS NOT NULL AND scan_result IS NOT NULL))
);

CREATE INDEX IF NOT EXISTS collaboration_contributions_project_state_idx
  ON public.collaboration_contributions (project_id, state);
CREATE INDEX IF NOT EXISTS collaboration_contributions_proposer_idx
  ON public.collaboration_contributions (proposer_id, created_at);
CREATE UNIQUE INDEX IF NOT EXISTS collaboration_contributions_project_pr_uq
  ON public.collaboration_contributions (project_id, staging_pr_number)
  WHERE staging_pr_number IS NOT NULL;

CREATE TABLE IF NOT EXISTS public.collaboration_reviews (
  id text PRIMARY KEY,
  contribution_id text NOT NULL REFERENCES public.collaboration_contributions(id) ON DELETE RESTRICT,
  reviewer_id text NOT NULL REFERENCES public.collaborators(id) ON DELETE RESTRICT,
  kind text NOT NULL CHECK (kind IN ('security', 'license', 'interface', 'general')),
  outcome text NOT NULL CHECK (outcome IN ('pending', 'approved', 'changes_requested', 'rejected', 'recused')),
  feedback text NOT NULL CHECK (char_length(feedback) BETWEEN 10 AND 3000),
  evidence_url text CHECK (evidence_url IS NULL OR evidence_url ~ '^https://'),
  evidence_sha256 text CHECK (evidence_sha256 IS NULL OR evidence_sha256 ~ '^[a-f0-9]{64}$'),
  conflict_of_interest boolean NOT NULL DEFAULT false,
  revision integer NOT NULL CHECK (revision BETWEEN 1 AND 1000),
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (outcome <> 'recused' OR conflict_of_interest),
  CHECK (outcome <> 'approved' OR NOT conflict_of_interest)
);

CREATE UNIQUE INDEX IF NOT EXISTS collaboration_reviews_revision_reviewer_kind_uq
  ON public.collaboration_reviews (contribution_id, revision, kind, reviewer_id);
CREATE INDEX IF NOT EXISTS collaboration_reviews_contribution_idx
  ON public.collaboration_reviews (contribution_id, created_at);

CREATE TABLE IF NOT EXISTS public.collaboration_migrations (
  id text PRIMARY KEY,
  project_id text NOT NULL REFERENCES public.collaboration_projects(id) ON DELETE RESTRICT,
  contribution_id text REFERENCES public.collaboration_contributions(id) ON DELETE RESTRICT,
  contribution_revision integer CHECK (contribution_revision BETWEEN 1 AND 1000),
  scan_evidence_sha256 text CHECK (scan_evidence_sha256 IS NULL OR scan_evidence_sha256 ~ '^[a-f0-9]{64}$'),
  head_sha text CHECK (head_sha IS NULL OR head_sha ~ '^[a-fA-F0-9]{7,40}$'),
  base_sha text CHECK (base_sha IS NULL OR base_sha ~ '^[a-fA-F0-9]{7,40}$'),
  environment text NOT NULL CHECK (environment IN ('staging', 'production')),
  status text NOT NULL DEFAULT 'planned' CHECK (status IN ('planned', 'authorized', 'applied', 'verified', 'rolled_back', 'failed')),
  migration_name text NOT NULL CHECK (migration_name ~ '^[0-9]{4}_[a-z0-9_-]+\.sql$'),
  sha256 text NOT NULL CHECK (sha256 ~ '^[a-f0-9]{64}$'),
  plan_digest text CHECK (plan_digest IS NULL OR plan_digest ~ '^[a-f0-9]{64}$'),
  rollback_plan text NOT NULL CHECK (char_length(rollback_plan) BETWEEN 20 AND 3000),
  requested_by text NOT NULL REFERENCES public."user"(id) ON DELETE RESTRICT,
  authorized_by text REFERENCES public."user"(id) ON DELETE RESTRICT,
  applied_by text REFERENCES public."user"(id) ON DELETE RESTRICT,
  staging_merge_sha text CHECK (staging_merge_sha IS NULL OR staging_merge_sha ~ '^[a-fA-F0-9]{7,40}$'),
  production_promotion_sha text CHECK (production_promotion_sha IS NULL OR production_promotion_sha ~ '^[a-fA-F0-9]{7,40}$'),
  applied_at timestamptz,
  verified_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (authorized_by IS NULL OR authorized_by <> requested_by),
  CHECK (contribution_id IS NULL OR (contribution_revision IS NOT NULL AND scan_evidence_sha256 IS NOT NULL AND head_sha IS NOT NULL AND base_sha IS NOT NULL)),
  CHECK (status NOT IN ('authorized', 'applied', 'verified') OR authorized_by IS NOT NULL),
  CHECK (status NOT IN ('applied', 'verified') OR applied_at IS NOT NULL),
  CHECK (status <> 'verified' OR verified_at IS NOT NULL)
);

CREATE UNIQUE INDEX IF NOT EXISTS collaboration_migrations_identity_uq
  ON public.collaboration_migrations (project_id, environment, migration_name, sha256)
  WHERE status IN ('planned', 'authorized', 'applied', 'verified');
CREATE INDEX IF NOT EXISTS collaboration_migrations_project_status_idx
  ON public.collaboration_migrations (project_id, status);

CREATE TABLE IF NOT EXISTS public.collaboration_promotions (
  id text PRIMARY KEY,
  project_id text NOT NULL REFERENCES public.collaboration_projects(id) ON DELETE RESTRICT,
  contribution_id text NOT NULL REFERENCES public.collaboration_contributions(id) ON DELETE RESTRICT,
  contribution_revision integer NOT NULL CHECK (contribution_revision BETWEEN 1 AND 1000),
  scan_evidence_sha256 text NOT NULL CHECK (scan_evidence_sha256 ~ '^[a-f0-9]{64}$'),
  head_sha text NOT NULL CHECK (head_sha ~ '^[a-fA-F0-9]{7,40}$'),
  base_sha text NOT NULL CHECK (base_sha ~ '^[a-fA-F0-9]{7,40}$'),
  status text NOT NULL DEFAULT 'planned' CHECK (status IN ('planned', 'authorized', 'promoted', 'verified', 'rolled_back', 'failed')),
  source_sha256 text NOT NULL CHECK (source_sha256 ~ '^[a-f0-9]{64}$'),
  staging_merge_sha text NOT NULL CHECK (staging_merge_sha ~ '^[a-fA-F0-9]{7,40}$'),
  production_sha text CHECK (production_sha IS NULL OR production_sha ~ '^[a-fA-F0-9]{7,40}$'),
  rollback_plan text NOT NULL CHECK (char_length(rollback_plan) BETWEEN 20 AND 3000),
  requested_by text NOT NULL REFERENCES public."user"(id) ON DELETE RESTRICT,
  authorized_by text REFERENCES public."user"(id) ON DELETE RESTRICT,
  promoted_by text REFERENCES public."user"(id) ON DELETE RESTRICT,
  verified_by text REFERENCES public."user"(id) ON DELETE RESTRICT,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  promoted_at timestamptz,
  verified_at timestamptz,
  CHECK (authorized_by IS NULL OR authorized_by <> requested_by),
  CHECK (status NOT IN ('authorized', 'promoted', 'verified') OR authorized_by IS NOT NULL),
  CHECK (status NOT IN ('promoted', 'verified') OR (production_sha IS NOT NULL AND promoted_by IS NOT NULL AND promoted_at IS NOT NULL)),
  CHECK (status <> 'verified' OR verified_by IS NOT NULL AND verified_at IS NOT NULL)
);

CREATE UNIQUE INDEX IF NOT EXISTS collaboration_promotions_contribution_uq
  ON public.collaboration_promotions (contribution_id)
  WHERE status IN ('planned', 'authorized', 'promoted');
CREATE INDEX IF NOT EXISTS collaboration_promotions_project_status_idx
  ON public.collaboration_promotions (project_id, status);

CREATE TABLE IF NOT EXISTS public.collaboration_events (
  id text PRIMARY KEY,
  project_id text REFERENCES public.collaboration_projects(id) ON DELETE RESTRICT,
  stream_key text NOT NULL CHECK (
    (project_id IS NOT NULL AND stream_key = 'project:' || project_id) OR
    (project_id IS NULL AND stream_key IN ('global:collaborators', 'global:github'))
  ),
  contribution_id text REFERENCES public.collaboration_contributions(id) ON DELETE RESTRICT,
  sequence integer NOT NULL CHECK (sequence > 0),
  event_id text NOT NULL UNIQUE,
  occurred_at timestamptz NOT NULL,
  actor_user_id text REFERENCES public."user"(id) ON DELETE RESTRICT,
  actor_ref text NOT NULL CHECK (char_length(actor_ref) BETWEEN 1 AND 200),
  action text NOT NULL CHECK (action IN (
    'collaborator.registered', 'collaborator.status_changed', 'collaborator.cla.signed', 'collaborator.access.granted',
    'collaborator.access.revoked', 'external_contribution.pr.opened',
    'external_contribution.security_reviewed', 'external_contribution.merged',
    'external_contribution.promoted', 'contribution.state_changed', 'contribution.reviewed',
    'contribution.scanned', 'migration.authorized', 'migration.applied', 'migration.verified',
    'migration.rolled_back', 'migration.failed'
  )),
  subject_ref text NOT NULL CHECK (char_length(subject_ref) BETWEEN 1 AND 200),
  outcome text NOT NULL CHECK (outcome IN ('success', 'denied', 'failure')),
  policy_version text NOT NULL,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(metadata) = 'object'),
  previous_hash text NOT NULL CHECK (previous_hash ~ '^[a-f0-9]{64}$'),
  event_hash text NOT NULL UNIQUE CHECK (event_hash ~ '^[a-f0-9]{64}$'),
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (actor_user_id IS NOT NULL OR actor_ref LIKE 'github:%' OR actor_ref LIKE 'system:%')
);

CREATE UNIQUE INDEX IF NOT EXISTS collaboration_events_stream_sequence_uq
  ON public.collaboration_events (stream_key, sequence);
CREATE INDEX IF NOT EXISTS collaboration_events_project_occurred_idx
  ON public.collaboration_events (project_id, occurred_at);
CREATE INDEX IF NOT EXISTS collaboration_events_contribution_sequence_idx
  ON public.collaboration_events (contribution_id, sequence);

CREATE TABLE IF NOT EXISTS public.github_webhook_events (
  delivery_id text PRIMARY KEY,
  event_name text NOT NULL,
  repository_full_name text NOT NULL,
  action text NOT NULL,
  payload_sha256 text NOT NULL CHECK (payload_sha256 ~ '^[a-f0-9]{64}$'),
  status text NOT NULL DEFAULT 'received' CHECK (status IN ('received', 'processed', 'ignored', 'failed')),
  error_code text,
  received_at timestamptz NOT NULL DEFAULT now(),
  processed_at timestamptz
);

CREATE INDEX IF NOT EXISTS github_webhook_events_repository_idx
  ON public.github_webhook_events (repository_full_name, received_at);

CREATE TABLE IF NOT EXISTS public.collaboration_oauth_states (
  state_hash text PRIMARY KEY,
  user_id text NOT NULL REFERENCES public."user"(id) ON DELETE CASCADE,
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (expires_at > created_at)
);

CREATE INDEX IF NOT EXISTS collaboration_oauth_states_expiry_idx
  ON public.collaboration_oauth_states (expires_at);

CREATE OR REPLACE FUNCTION public.tamv_reject_governance_mutation()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  RAISE EXCEPTION 'TAMV governance evidence is append-only; UPDATE/DELETE/TRUNCATE is prohibited';
END;
$$;

CREATE TRIGGER collaborator_cla_acceptances_no_mutation
BEFORE UPDATE OR DELETE ON public.collaborator_cla_acceptances
FOR EACH ROW EXECUTE FUNCTION public.tamv_reject_governance_mutation();
CREATE TRIGGER collaborator_cla_acceptances_no_truncate
BEFORE TRUNCATE ON public.collaborator_cla_acceptances
FOR EACH STATEMENT EXECUTE FUNCTION public.tamv_reject_governance_mutation();
CREATE TRIGGER collaboration_events_no_mutation
BEFORE UPDATE OR DELETE ON public.collaboration_events
FOR EACH ROW EXECUTE FUNCTION public.tamv_reject_governance_mutation();
CREATE TRIGGER collaboration_events_no_truncate
BEFORE TRUNCATE ON public.collaboration_events
FOR EACH STATEMENT EXECUTE FUNCTION public.tamv_reject_governance_mutation();

REVOKE ALL ON TABLE public.collaborator_cla_acceptances FROM PUBLIC;
REVOKE ALL ON TABLE public.collaboration_events FROM PUBLIC;
