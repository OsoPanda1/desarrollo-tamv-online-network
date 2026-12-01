-- Durable, versioned evidence that an authenticated account accepted the
-- privacy/participation notice during registration. Acceptance timestamps are
-- server-generated; the client cannot supply a timestamp or user ID.

CREATE TABLE IF NOT EXISTS public.account_policy_consents (
  id text PRIMARY KEY,
  user_id text NOT NULL REFERENCES public."user"(id) ON DELETE CASCADE,
  policy_key text NOT NULL CHECK (policy_key = 'privacy_participation'),
  policy_version text NOT NULL CHECK (length(trim(policy_version)) BETWEEN 1 AND 120),
  policy_path text NOT NULL CHECK (policy_path = '/privacidad'),
  source text NOT NULL DEFAULT 'signup' CHECK (source = 'signup'),
  accepted_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS account_policy_consents_user_policy_version_uq
  ON public.account_policy_consents (user_id, policy_key, policy_version);

CREATE INDEX IF NOT EXISTS account_policy_consents_user_accepted_idx
  ON public.account_policy_consents (user_id, accepted_at DESC);
