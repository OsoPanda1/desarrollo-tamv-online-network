-- Real-user Core Web Vitals reported by browsers after explicit consent.
-- Samples are anonymous and aggregate-only: no user id, session id, IP address,
-- user agent, or full URL is stored. `path` is a pathname with no query string.
CREATE TABLE IF NOT EXISTS public.web_vitals_samples (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  metric text NOT NULL CHECK (metric IN ('TTFB', 'FCP', 'LCP', 'INP', 'CLS')),
  value double precision NOT NULL CHECK (value >= 0 AND value < 600000),
  rating text NOT NULL CHECK (rating IN ('good', 'needs-improvement', 'poor')),
  navigation_type text CHECK (
    navigation_type IS NULL OR navigation_type IN (
      'navigate',
      'reload',
      'prerender',
      'back-forward',
      'back-forward-cache',
      'restore',
      'soft-navigation'
    )
  ),
  path text NOT NULL CHECK (
    path LIKE '/%'
    AND length(path) BETWEEN 1 AND 200
    AND position('?' in path) = 0
    AND position('#' in path) = 0
  ),
  locale text NOT NULL CHECK (locale IN ('es', 'en')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS web_vitals_samples_metric_created_idx
  ON public.web_vitals_samples (metric, created_at DESC);

-- Operator-facing 28-day p75. The sample count travels with the percentile so a
-- single visit is never presented as a reliable aggregate.
CREATE OR REPLACE VIEW public.web_vitals_p75_28d AS
SELECT
  metric,
  count(*)::bigint AS samples,
  percentile_cont(0.75) WITHIN GROUP (ORDER BY value) AS p75,
  count(*) FILTER (WHERE rating = 'good')::bigint AS good,
  count(*) FILTER (WHERE rating = 'needs-improvement')::bigint AS needs_improvement,
  count(*) FILTER (WHERE rating = 'poor')::bigint AS poor,
  max(created_at) AS measured_at
FROM public.web_vitals_samples
WHERE created_at >= now() - interval '28 days'
GROUP BY metric;
