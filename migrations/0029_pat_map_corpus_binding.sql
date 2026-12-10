-- TAMV PAT 0029: bind every map to exactly one immutable corpus version.
-- Additive and non-destructive. Must be planned/applied with the repository migrator.

ALTER TABLE public.pat_map
  ADD COLUMN IF NOT EXISTS corpus_id text;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1
      FROM public.pat_map
     WHERE corpus_id IS NULL
  ) THEN
    RAISE EXCEPTION 'pat: existing maps require an explicit corpus_id before 0029 can complete';
  END IF;
END;
$$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
      FROM pg_constraint
     WHERE conrelid = 'public.pat_map'::regclass
       AND conname = 'pat_map_corpus_fk'
  ) THEN
    ALTER TABLE public.pat_map
      ADD CONSTRAINT pat_map_corpus_fk
      FOREIGN KEY (corpus_id)
      REFERENCES public.pat_corpus(id)
      ON DELETE RESTRICT;
  END IF;
END;
$$;

ALTER TABLE public.pat_map
  ALTER COLUMN corpus_id SET NOT NULL;

CREATE INDEX IF NOT EXISTS pat_map_corpus_status_idx
  ON public.pat_map(corpus_id, status, created_at DESC);

CREATE OR REPLACE FUNCTION public.pat_map_corpus_immutable() RETURNS trigger AS $$
BEGIN
  IF NEW.corpus_id IS DISTINCT FROM OLD.corpus_id THEN
    RAISE EXCEPTION 'pat: map corpus binding is immutable; create a new map version';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS pat_map_corpus_immutable ON public.pat_map;
CREATE TRIGGER pat_map_corpus_immutable
BEFORE UPDATE OF corpus_id ON public.pat_map
FOR EACH ROW EXECUTE FUNCTION public.pat_map_corpus_immutable();
