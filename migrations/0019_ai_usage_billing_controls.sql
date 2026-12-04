-- Native AI usage accounting and budget controls.
-- Costs are estimates based on configured provider rates; this does not charge users.
CREATE TABLE IF NOT EXISTS public.ai_usage_budgets (
  id text PRIMARY KEY,
  scope_type text NOT NULL CHECK (scope_type IN ('organization', 'team', 'user')),
  scope_id text NOT NULL,
  period text NOT NULL CHECK (period IN ('daily', 'monthly')),
  limit_usd numeric(18,8) NOT NULL CHECK (limit_usd >= 0),
  hard_limit boolean NOT NULL DEFAULT true,
  active boolean NOT NULL DEFAULT true,
  created_by text REFERENCES public."user"(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (scope_type, scope_id, period)
);
CREATE INDEX IF NOT EXISTS ai_usage_budgets_active_scope_idx
  ON public.ai_usage_budgets (active, scope_type, scope_id);

CREATE TABLE IF NOT EXISTS public.ai_usage_events (
  id text PRIMARY KEY,
  reservation_id text UNIQUE,
  actor_user_id text REFERENCES public."user"(id) ON DELETE SET NULL,
  scope_type text NOT NULL DEFAULT 'organization'
    CHECK (scope_type IN ('organization', 'team', 'user')),
  scope_id text NOT NULL DEFAULT 'tamv',
  provider text NOT NULL,
  model text NOT NULL,
  prompt_tokens integer NOT NULL DEFAULT 0 CHECK (prompt_tokens >= 0),
  completion_tokens integer NOT NULL DEFAULT 0 CHECK (completion_tokens >= 0),
  total_tokens integer NOT NULL DEFAULT 0 CHECK (total_tokens >= 0),
  estimated_cost_usd numeric(18,8),
  actual_cost_usd numeric(18,8),
  estimated_credits numeric(18,6),
  actual_credits numeric(18,6),
  status text NOT NULL CHECK (status IN ('reserved', 'succeeded', 'failed', 'denied')),
  denial_code text,
  created_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz,
  CHECK (estimated_cost_usd IS NULL OR estimated_cost_usd >= 0),
  CHECK (actual_cost_usd IS NULL OR actual_cost_usd >= 0)
);
CREATE INDEX IF NOT EXISTS ai_usage_events_created_idx
  ON public.ai_usage_events (created_at DESC);
CREATE INDEX IF NOT EXISTS ai_usage_events_actor_created_idx
  ON public.ai_usage_events (actor_user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS ai_usage_events_scope_status_created_idx
  ON public.ai_usage_events (scope_type, scope_id, status, created_at DESC);

CREATE TABLE IF NOT EXISTS public.ai_credit_pools (
  id text PRIMARY KEY,
  scope_type text NOT NULL CHECK (scope_type = 'organization'),
  scope_id text NOT NULL CHECK (scope_id = 'tamv'),
  granted_credits numeric(18,6) NOT NULL CHECK (granted_credits >= 0),
  consumed_credits numeric(18,6) NOT NULL DEFAULT 0 CHECK (consumed_credits >= 0),
  updated_by text REFERENCES public."user"(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (scope_type, scope_id)
);
COMMENT ON TABLE public.ai_credit_pools IS
  'Shared organization AI credit pool. Credits are an internal normalized accounting unit, not currency or a payment instrument.';

CREATE OR REPLACE FUNCTION public.reject_ai_usage_event_mutation()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    RAISE EXCEPTION 'ai_usage_events is append-only';
  END IF;
  IF OLD.status <> 'reserved' OR NEW.id <> OLD.id OR NEW.reservation_id IS DISTINCT FROM OLD.reservation_id
     OR NEW.actor_user_id IS DISTINCT FROM OLD.actor_user_id
     OR NEW.scope_type <> OLD.scope_type OR NEW.scope_id <> OLD.scope_id
     OR NEW.provider <> OLD.provider OR NEW.model <> OLD.model
     OR NEW.created_at <> OLD.created_at THEN
    RAISE EXCEPTION 'ai_usage_events identity and completed events are immutable';
  END IF;
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS ai_usage_events_append_only ON public.ai_usage_events;
CREATE TRIGGER ai_usage_events_append_only
  BEFORE UPDATE OR DELETE ON public.ai_usage_events
  FOR EACH ROW EXECUTE FUNCTION public.reject_ai_usage_event_mutation();

COMMENT ON TABLE public.ai_usage_budgets IS
  'Budget policy configuration for AI usage; budget rows do not constitute a payment or invoice.';
COMMENT ON TABLE public.ai_usage_events IS
  'Append-only AI token usage ledger. Provider-reported tokens and configured rate estimates are recorded without prompt/response content.';
