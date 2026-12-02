-- ORCID OAuth states and encrypted account links.
-- An active link proves the user completed ORCID OAuth for that iD. It does not
-- prove employment, affiliation, or ownership beyond the OAuth authorization.

CREATE TABLE IF NOT EXISTS public.orcid_oauth_states (
  state_hash text PRIMARY KEY CHECK (state_hash ~ '^[a-f0-9]{64}$'),
  user_id text NOT NULL REFERENCES public."user"(id) ON DELETE CASCADE,
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT orcid_oauth_states_expiry_ck CHECK (expires_at > created_at)
);

CREATE INDEX IF NOT EXISTS orcid_oauth_states_expiry_idx
  ON public.orcid_oauth_states (expires_at);

CREATE TABLE IF NOT EXISTS public.orcid_connections (
  id text PRIMARY KEY CHECK (id ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'),
  user_id text NOT NULL REFERENCES public."user"(id) ON DELETE CASCADE,
  orcid text NOT NULL CHECK (orcid ~ '^[0-9]{4}-[0-9]{4}-[0-9]{4}-[0-9]{3}[0-9X]$'),
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'revoked')),
  token_type text NOT NULL DEFAULT 'bearer' CHECK (token_type = 'bearer'),
  scope text NOT NULL CHECK (char_length(scope) BETWEEN 1 AND 1000),
  access_token_ciphertext text,
  refresh_token_ciphertext text,
  access_token_expires_at timestamptz,
  encryption_key_version integer NOT NULL DEFAULT 1 CHECK (encryption_key_version = 1),
  linked_at timestamptz NOT NULL DEFAULT now(),
  last_verified_at timestamptz,
  revoked_at timestamptz,
  revocation_reason text CHECK (
    revocation_reason IS NULL
    OR revocation_reason IN ('user_request', 'relinked', 'admin')
  ),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT orcid_connections_active_tokens_ck CHECK (
    status <> 'active'
    OR (access_token_ciphertext IS NOT NULL AND access_token_expires_at IS NOT NULL)
  ),
  CONSTRAINT orcid_connections_revoked_tokens_ck CHECK (
    status <> 'revoked'
    OR (access_token_ciphertext IS NULL AND refresh_token_ciphertext IS NULL)
  ),
  CONSTRAINT orcid_connections_revoked_at_ck CHECK (
    (status = 'revoked') = (revoked_at IS NOT NULL)
  )
);

-- Every authorization creates a row and revocation keeps it without tokens, so
-- the prior link remains as provenance. Only one row per user and per ORCID can
-- be active, which is what the unique partial indexes enforce.
CREATE UNIQUE INDEX IF NOT EXISTS orcid_connections_active_user_uq
  ON public.orcid_connections (user_id)
  WHERE status = 'active';

CREATE UNIQUE INDEX IF NOT EXISTS orcid_connections_active_orcid_uq
  ON public.orcid_connections (orcid)
  WHERE status = 'active';

CREATE INDEX IF NOT EXISTS orcid_connections_user_created_idx
  ON public.orcid_connections (user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS orcid_connections_status_idx
  ON public.orcid_connections (status);

COMMENT ON TABLE public.orcid_connections IS
  'ORCID OAuth link history. active means the user authorized OAuth; it is not an affiliation or employment verification. Revoked rows keep the public iD and dates but no tokens.';
COMMENT ON COLUMN public.orcid_connections.access_token_ciphertext IS
  'AES-256-GCM envelope bound to user_id and orcid through AAD. Never store plaintext tokens.';
COMMENT ON TABLE public.orcid_oauth_states IS
  'One-time ORCID OAuth state hashes with a short TTL; the PKCE verifier lives only in an HttpOnly cookie.';
