import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

import {
  classifyWebVital,
  formatWebVitalValue,
  normalizeWebVitalValue,
  parseWebVitalSample,
} from "../lib/observability/web-vitals.ts";

const read = (path) => readFile(new URL(path, import.meta.url), "utf8");

test("web vitals thresholds match the standard good/needs-improvement/poor boundaries", () => {
  assert.equal(classifyWebVital("LCP", 2_500), "good");
  assert.equal(classifyWebVital("LCP", 2_501), "needs-improvement");
  assert.equal(classifyWebVital("LCP", 4_001), "poor");
  assert.equal(classifyWebVital("INP", 200), "good");
  assert.equal(classifyWebVital("INP", 501), "poor");
  assert.equal(classifyWebVital("CLS", 0.1), "good");
  assert.equal(classifyWebVital("CLS", 0.26), "poor");
  assert.equal(classifyWebVital("TTFB", 801), "needs-improvement");
  assert.equal(formatWebVitalValue("CLS", 0.12345), "0.123");
  assert.equal(formatWebVitalValue("LCP", 2_400.4), "2400 ms");
  assert.equal(normalizeWebVitalValue("CLS", 0.12345), 0.1235);
  assert.equal(normalizeWebVitalValue("LCP", 2_400.6), 2_401);
});

test("valid samples are normalized and the rating is recomputed on the server", () => {
  const parsed = parseWebVitalSample({
    name: "LCP",
    value: 2_400.6,
    rating: "poor",
    navigationType: "navigate",
    path: "/investigacion",
    locale: "es",
  });

  assert.equal(parsed.ok, true);
  if (!parsed.ok) return;
  assert.deepEqual(parsed.sample, {
    name: "LCP",
    value: 2_401,
    rating: "good",
    navigationType: "navigate",
    path: "/investigacion",
    locale: "es",
  });

  const englishNoNavigation = parseWebVitalSample({
    name: "CLS",
    value: 0.05,
    path: "/",
    locale: "en",
  });
  assert.equal(englishNoNavigation.ok, true);
  if (!englishNoNavigation.ok) return;
  assert.equal(englishNoNavigation.sample.rating, "good");
  assert.equal(englishNoNavigation.sample.navigationType, null);
});

test("invalid payloads are rejected instead of stored", () => {
  const base = { name: "LCP", value: 1000, path: "/x", locale: "es" };
  assert.deepEqual(parseWebVitalSample({ ...base, name: "FID" }), { ok: false, reason: "invalid_metric" });
  assert.deepEqual(parseWebVitalSample({ ...base, value: -1 }), { ok: false, reason: "invalid_value" });
  assert.deepEqual(parseWebVitalSample({ ...base, value: Number.POSITIVE_INFINITY }), { ok: false, reason: "invalid_value" });
  assert.deepEqual(parseWebVitalSample({ ...base, value: 600_000 }), { ok: false, reason: "invalid_value" });
  assert.deepEqual(parseWebVitalSample({ ...base, path: "/x?email=a@b.c" }), { ok: false, reason: "invalid_path" });
  assert.deepEqual(parseWebVitalSample({ ...base, path: "/x#frag" }), { ok: false, reason: "invalid_path" });
  assert.deepEqual(parseWebVitalSample({ ...base, path: "relative" }), { ok: false, reason: "invalid_path" });
  assert.deepEqual(parseWebVitalSample({ ...base, navigationType: "teleport" }), { ok: false, reason: "invalid_navigation_type" });
  assert.deepEqual(parseWebVitalSample(null), { ok: false, reason: "invalid_payload" });
});

test("migration stores anonymous aggregate samples and exposes a 28-day p75 view", async () => {
  const migration = await read("../migrations/0022_web_vitals.sql");

  assert.match(migration, /CREATE TABLE IF NOT EXISTS public\.web_vitals_samples/u);
  assert.match(migration, /CHECK \(metric IN \('TTFB', 'FCP', 'LCP', 'INP', 'CLS'\)\)/u);
  assert.match(migration, /value double precision NOT NULL CHECK \(value >= 0 AND value < 600000\)/u);
  assert.match(migration, /CHECK \(rating IN \('good', 'needs-improvement', 'poor'\)\)/u);
  assert.match(migration, /position\('\?' in path\) = 0/u);
  assert.match(migration, /position\('#' in path\) = 0/u);
  assert.match(migration, /CREATE INDEX IF NOT EXISTS web_vitals_samples_metric_created_idx/u);
  assert.match(migration, /CREATE OR REPLACE VIEW public\.web_vitals_p75_28d/u);
  assert.match(migration, /percentile_cont\(0\.75\)/u);
  assert.match(migration, /interval '28 days'/u);
  assert.doesNotMatch(migration, /user_id|session_id|ip_address|user_agent|referrer/u);
});

test("reporter only runs after consent and uses the native endpoint", async () => {
  const consent = await read("../components/privacy/analytics-consent.tsx");
  const reporter = await read("../components/observability/web-vitals-reporter.tsx");

  const acceptedBranch = consent.slice(
    consent.indexOf('process.env.NODE_ENV === "production" && consent === "accepted"'),
    consent.indexOf("{open ? ("),
  );
  assert.match(acceptedBranch, /<WebVitalsReporter\s*\/>/u);
  assert.match(reporter, /useReportWebVitals\(report\)/u);
  assert.match(reporter, /const ENDPOINT = "\/api\/telemetry\/vitals"/u);
  assert.match(reporter, /navigator\.sendBeacon/u);
  assert.match(reporter, /keepalive: true/u);
  assert.match(reporter, /window\.location\.pathname/u);
  assert.doesNotMatch(reporter, /document\.cookie|localStorage/u);
});

test("ingestion route is bounded, same-origin and parameterized", async () => {
  const route = await read("../app/api/telemetry/vitals/route.ts");

  assert.match(route, /if \(!process\.env\.DATABASE_URL\) \{/u);
  assert.match(route, /isSameOriginRequest\(request\)/u);
  assert.match(route, /enforcePublicRateLimit\(request, \{[\s\S]*?scope: "web-vitals"/u);
  assert.match(route, /readJsonBody\(request, 2_048\)/u);
  assert.match(route, /parseWebVitalSample\(payload\)/u);
  assert.match(route, /INSERT INTO public\.web_vitals_samples[\s\S]*?VALUES \(\$1, \$2, \$3, \$4, \$5, \$6\)/u);
  assert.match(route, /status: 204/u);
  assert.match(route, /errorResponse\("storage_unavailable", 503\)/u);
  assert.doesNotMatch(route, /console\.(log|error|warn)|JSON\.stringify\(error\)|error\.message/u);
});

test("summary route reads the p75 view, degrades honestly and exposes no row data", async () => {
  const route = await read("../app/api/telemetry/vitals/summary/route.ts");
  const deck = await read("../components/visuals/web-vitals-deck.tsx");

  assert.match(route, /FROM public\.web_vitals_p75_28d/u);
  assert.match(route, /createSingleFlightTtlCache\([\s\S]*?SUMMARY_TTL_MS/u);
  assert.match(route, /status: "not_configured" as const/u);
  assert.match(route, /status: "not_ready"/u);
  assert.match(route, /s-maxage=60/u);
  assert.match(route, /classifyWebVital\(name, p75\)/u);
  assert.doesNotMatch(route, /user_id|ip_address|user_agent/u);

  assert.match(deck, /No samples yet|Todavía no hay muestras/u);
  assert.match(deck, /migración 0022_web_vitals\.sql/u);
  assert.match(deck, /formatWebVitalValue\(name, metric\.p75\)/u);
});
