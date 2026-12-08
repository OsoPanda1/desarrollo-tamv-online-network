-- Motor de evolución (fases 1-2): descubrimiento, escaneo y selección en dry-run.
-- Todas las tablas usan prefijo evo_. Sin políticas RLS para anon: solo el servidor accede.

create table if not exists evo_repos (
  id bigint primary key,
  name text not null unique,
  default_branch text not null,
  pushed_at timestamptz,
  language text,
  last_scan_sha text,
  updated_at timestamptz not null default now()
);

create table if not exists evo_scans (
  id uuid primary key default gen_random_uuid(),
  repo_id bigint not null references evo_repos(id) on delete cascade,
  commit_sha text not null,
  signals jsonb not null,
  scores jsonb not null,
  created_at timestamptz not null default now(),
  unique (repo_id, commit_sha)
);

create table if not exists evo_capabilities (
  slot text primary key,
  description text,
  weights jsonb not null,
  min_delta numeric not null default 5,
  requires_review boolean not null default false
);

create table if not exists evo_decisions (
  id uuid primary key default gen_random_uuid(),
  cycle_id uuid not null,
  slot text not null references evo_capabilities(slot),
  candidate_repo text,
  action text not null check (action in ('absorb', 'skip', 'review')),
  reason text not null,
  score_before numeric,
  score_after numeric,
  dry_run boolean not null,
  created_at timestamptz not null default now()
);

create table if not exists evo_jobs (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('discover', 'scan')),
  payload jsonb not null default '{}'::jsonb,
  status text not null default 'queued' check (status in ('queued', 'running', 'done', 'failed')),
  attempts int not null default 0,
  run_after timestamptz not null default now(),
  last_error text,
  created_at timestamptz not null default now()
);
create index if not exists evo_jobs_queue_idx on evo_jobs (status, run_after);

create table if not exists evo_flags (
  key text primary key,
  value jsonb not null
);
insert into evo_flags (key, value) values
  ('engine_enabled', 'true'),
  ('dry_run', 'true'),
  ('max_absorb_per_cycle', '3')
on conflict (key) do nothing;

create table if not exists evo_audit_log (
  id bigserial primary key,
  at timestamptz not null default now(),
  actor text not null,
  event text not null,
  detail jsonb not null default '{}'::jsonb
);

insert into evo_capabilities (slot, description, weights, min_delta, requires_review) values
  ('render.3d', 'Motor y escenas 3D', '{"render3d":0.55,"performance":0.20,"maintainability":0.15,"security":0.10}', 5, false),
  ('ui.visual', 'Sistema visual y animaciones', '{"visual":0.55,"performance":0.20,"maintainability":0.20,"security":0.05}', 5, false),
  ('security.auth', 'Autenticación y protección', '{"security":0.70,"maintainability":0.20,"performance":0.10}', 3, true),
  ('perf.delivery', 'Carga y rendimiento', '{"performance":0.60,"maintainability":0.25,"security":0.15}', 5, true)
on conflict (slot) do nothing;

alter table evo_repos enable row level security;
alter table evo_scans enable row level security;
alter table evo_capabilities enable row level security;
alter table evo_decisions enable row level security;
alter table evo_jobs enable row level security;
alter table evo_flags enable row level security;
alter table evo_audit_log enable row level security;
