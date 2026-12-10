-- Community participation and research-track acceptance.
--
-- An accepted application records a human decision. It is not academic
-- verification, peer review, certification, a legal-entity registration or a
-- ROR identifier. Applications and decisions are audited in an append-only
-- event table, and a public display name is shown only with explicit consent.

CREATE TABLE IF NOT EXISTS public.community_applications (
  id text PRIMARY KEY,
  user_id text NOT NULL REFERENCES public."user"(id) ON DELETE CASCADE,
  track text NOT NULL CHECK (track IN ('member', 'research')),
  display_name text NOT NULL CHECK (length(btrim(display_name)) BETWEEN 2 AND 100),
  statement text NOT NULL CHECK (length(btrim(statement)) BETWEEN 80 AND 4000),
  contribution text NOT NULL CHECK (length(btrim(contribution)) BETWEEN 20 AND 2000),
  links text[] NOT NULL DEFAULT ARRAY[]::text[] CHECK (cardinality(links) BETWEEN 0 AND 5),
  public_display boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'submitted'
    CHECK (status IN ('submitted', 'under_review', 'accepted', 'declined', 'withdrawn')),
  decision_note text CHECK (decision_note IS NULL OR length(btrim(decision_note)) BETWEEN 10 AND 2000),
  decided_by text REFERENCES public."user"(id) ON DELETE SET NULL,
  decided_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK ((status IN ('accepted', 'declined')) = (decided_at IS NOT NULL)),
  CHECK (decided_by IS NULL OR decided_at IS NOT NULL)
);

-- A person can keep at most one open application per track. Declined or
-- withdrawn applications remain as history and allow a later application.
CREATE UNIQUE INDEX IF NOT EXISTS community_applications_open_track_uq
  ON public.community_applications (user_id, track)
  WHERE status IN ('submitted', 'under_review');

CREATE INDEX IF NOT EXISTS community_applications_user_created_idx
  ON public.community_applications (user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS community_applications_queue_idx
  ON public.community_applications (status, created_at ASC, id ASC);

CREATE TABLE IF NOT EXISTS public.community_memberships (
  id text PRIMARY KEY,
  user_id text NOT NULL REFERENCES public."user"(id) ON DELETE CASCADE,
  application_id text NOT NULL REFERENCES public.community_applications(id) ON DELETE RESTRICT,
  track text NOT NULL CHECK (track IN ('member', 'research')),
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended', 'revoked')),
  accepted_at timestamptz NOT NULL DEFAULT now(),
  accepted_by text REFERENCES public."user"(id) ON DELETE SET NULL,
  revocation_reason text CHECK (revocation_reason IS NULL OR length(btrim(revocation_reason)) BETWEEN 10 AND 2000),
  revoked_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK ((status = 'revoked') = (revoked_at IS NOT NULL))
);

-- One membership per accepted application and at most one live membership per
-- user and track. A revoked membership does not erase history and does not
-- block a future, separately reviewed acceptance.
CREATE UNIQUE INDEX IF NOT EXISTS community_memberships_application_uq
  ON public.community_memberships (application_id);

CREATE UNIQUE INDEX IF NOT EXISTS community_memberships_live_track_uq
  ON public.community_memberships (user_id, track)
  WHERE status IN ('active', 'suspended');

CREATE INDEX IF NOT EXISTS community_memberships_status_accepted_idx
  ON public.community_memberships (status, accepted_at DESC, id DESC);

CREATE TABLE IF NOT EXISTS public.community_membership_events (
  id text PRIMARY KEY,
  application_id text NOT NULL REFERENCES public.community_applications(id) ON DELETE RESTRICT,
  membership_id text REFERENCES public.community_memberships(id) ON DELETE SET NULL,
  actor_user_id text REFERENCES public."user"(id) ON DELETE SET NULL,
  action text NOT NULL CHECK (action IN (
    'submitted', 'withdrawn', 'under_review', 'accepted', 'declined',
    'suspended', 'reactivated', 'revoked'
  )),
  from_status text,
  to_status text NOT NULL,
  note text CHECK (note IS NULL OR length(btrim(note)) BETWEEN 3 AND 2000),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS community_membership_events_application_idx
  ON public.community_membership_events (application_id, created_at ASC, id ASC);

CREATE INDEX IF NOT EXISTS community_membership_events_actor_idx
  ON public.community_membership_events (actor_user_id, created_at DESC);

CREATE OR REPLACE FUNCTION public.reject_community_membership_event_mutation()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'community_membership_events is append-only';
END;
$$;

DROP TRIGGER IF EXISTS community_membership_events_no_update ON public.community_membership_events;
CREATE TRIGGER community_membership_events_no_update
  BEFORE UPDATE OR DELETE ON public.community_membership_events
  FOR EACH ROW EXECUTE FUNCTION public.reject_community_membership_event_mutation();

DROP TRIGGER IF EXISTS community_membership_events_no_truncate ON public.community_membership_events;
CREATE TRIGGER community_membership_events_no_truncate
  BEFORE TRUNCATE ON public.community_membership_events
  FOR EACH STATEMENT EXECUTE FUNCTION public.reject_community_membership_event_mutation();

COMMENT ON TABLE public.community_applications IS
  'Human-reviewed applications for community participation or research-track incorporation. Acceptance is not academic verification, certification or a ROR registration.';

COMMENT ON TABLE public.community_memberships IS
  'Live and historical community memberships. A membership records a decision, not verified credentials or legal affiliation.';

COMMENT ON TABLE public.community_membership_events IS
  'Append-only audit trail of community membership decisions. It records decisions and reasons, not credentials or private application bodies.';
