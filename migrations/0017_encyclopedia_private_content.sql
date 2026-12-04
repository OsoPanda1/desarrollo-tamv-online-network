-- Private encyclopedia content must never be stored in the public Git Markdown corpus.
CREATE TABLE IF NOT EXISTS encyclopedia_private_content (
  slug text PRIMARY KEY,
  title text NOT NULL,
  summary text NOT NULL,
  content_markdown text NOT NULL,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'withdrawn')),
  access_tier text NOT NULL DEFAULT 'individual' CHECK (access_tier IN ('individual', 'enterprise')),
  version integer NOT NULL DEFAULT 1 CHECK (version > 0),
  source_url text,
  license text NOT NULL DEFAULT 'TAMV-PRIVATE-CONTENT-DRAFT',
  rights_confirmed boolean NOT NULL DEFAULT false,
  rights_confirmed_by text REFERENCES "user"(id) ON DELETE SET NULL,
  rights_confirmed_at timestamptz,
  published_at timestamptz,
  created_by text REFERENCES "user"(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  CHECK (status <> 'published' OR (published_at IS NOT NULL AND rights_confirmed = true AND rights_confirmed_at IS NOT NULL))
);
CREATE INDEX IF NOT EXISTS encyclopedia_private_status_tier_idx
  ON encyclopedia_private_content (status, access_tier, published_at);
CREATE INDEX IF NOT EXISTS encyclopedia_private_updated_idx
  ON encyclopedia_private_content (updated_at);
