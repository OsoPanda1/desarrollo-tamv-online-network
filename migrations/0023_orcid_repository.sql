-- ORCID repository integration: work synchronization, co-author invitations and
-- an auditable operation log. None of these tables store tokens; the OAuth
-- ciphertexts remain in public.orcid_connections.

CREATE TABLE IF NOT EXISTS public.orcid_work_syncs (
  id text PRIMARY KEY CHECK (id ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'),
  user_id text NOT NULL REFERENCES public."user"(id) ON DELETE CASCADE,
  connection_id text NOT NULL REFERENCES public.orcid_connections(id) ON DELETE CASCADE,
  proposal_id text NOT NULL REFERENCES public.research_proposals(id) ON DELETE CASCADE,
  orcid text NOT NULL CHECK (orcid ~ '^[0-9]{4}-[0-9]{4}-[0-9]{4}-[0-9]{3}[0-9X]$'),
  put_code text CHECK (put_code IS NULL OR put_code ~ '^[0-9]{1,20}$'),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'synced', 'failed', 'deleted')),
  visibility text CHECK (visibility IS NULL OR visibility IN ('public', 'limited', 'private')),
  last_http_status integer CHECK (last_http_status IS NULL OR last_http_status BETWEEN 100 AND 599),
  last_error text CHECK (last_error IS NULL OR char_length(last_error) <= 500),
  last_synced_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT orcid_work_syncs_synced_put_code_ck CHECK (
    status <> 'synced' OR put_code IS NOT NULL
  )
);

CREATE UNIQUE INDEX IF NOT EXISTS orcid_work_syncs_proposal_connection_uq
  ON public.orcid_work_syncs (proposal_id, connection_id);
CREATE INDEX IF NOT EXISTS orcid_work_syncs_user_created_idx
  ON public.orcid_work_syncs (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS orcid_work_syncs_put_code_idx
  ON public.orcid_work_syncs (put_code);

CREATE TABLE IF NOT EXISTS public.orcid_coauthor_invitations (
  id text PRIMARY KEY CHECK (id ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'),
  proposal_id text NOT NULL REFERENCES public.research_proposals(id) ON DELETE CASCADE,
  owner_user_id text NOT NULL REFERENCES public."user"(id) ON DELETE CASCADE,
  email text NOT NULL CHECK (char_length(email) BETWEEN 3 AND 320),
  display_name text CHECK (display_name IS NULL OR char_length(display_name) <= 200),
  token_hash text NOT NULL CHECK (token_hash ~ '^[a-f0-9]{64}$'),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'authenticated', 'declined', 'expired')),
  orcid text CHECK (orcid IS NULL OR orcid ~ '^[0-9]{4}-[0-9]{4}-[0-9]{4}-[0-9]{3}[0-9X]$'),
  expires_at timestamptz NOT NULL,
  authenticated_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT orcid_coauthor_invitations_expiry_ck CHECK (expires_at > created_at),
  CONSTRAINT orcid_coauthor_invitations_authenticated_ck CHECK (
    status <> 'authenticated' OR (orcid IS NOT NULL AND authenticated_at IS NOT NULL)
  )
);

CREATE UNIQUE INDEX IF NOT EXISTS orcid_coauthor_invitations_token_uq
  ON public.orcid_coauthor_invitations (token_hash);
CREATE INDEX IF NOT EXISTS orcid_coauthor_invitations_proposal_idx
  ON public.orcid_coauthor_invitations (proposal_id, created_at DESC);
CREATE INDEX IF NOT EXISTS orcid_coauthor_invitations_status_idx
  ON public.orcid_coauthor_invitations (status);

CREATE TABLE IF NOT EXISTS public.orcid_api_events (
  id text PRIMARY KEY CHECK (id ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'),
  user_id text NOT NULL REFERENCES public."user"(id) ON DELETE CASCADE,
  orcid text CHECK (orcid IS NULL OR orcid ~ '^[0-9]{4}-[0-9]{4}-[0-9]{4}-[0-9]{3}[0-9X]$'),
  operation text NOT NULL CHECK (operation IN (
    'work.create', 'work.update', 'work.delete', 'token.refresh', 'coauthor.invite', 'coauthor.claim'
  )),
  status text NOT NULL CHECK (status IN ('ok', 'failed', 'skipped')),
  http_status integer CHECK (http_status IS NULL OR http_status BETWEEN 100 AND 599),
  put_code text CHECK (put_code IS NULL OR put_code ~ '^[0-9]{1,20}$'),
  proposal_id text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS orcid_api_events_user_created_idx
  ON public.orcid_api_events (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS orcid_api_events_operation_created_idx
  ON public.orcid_api_events (operation, created_at DESC);

COMMENT ON TABLE public.orcid_work_syncs IS
  'One row per proposal and ORCID connection. put_code is the ORCID identifier used to update or delete the same work.';
COMMENT ON TABLE public.orcid_coauthor_invitations IS
  'Co-author consent links. Only the SHA-256 hash of the invitation token is stored.';
COMMENT ON TABLE public.orcid_api_events IS
  'Bounded audit log for ORCID API operations. Tokens, codes and full responses are never stored.';
