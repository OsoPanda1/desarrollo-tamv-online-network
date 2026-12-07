/**
 * Shared contract for real-user Core Web Vitals.
 *
 * These helpers are deliberately pure so the ingestion route, the aggregate
 * route, and the tests classify and validate samples the same way. The server
 * never trusts a client-sent rating: it recomputes it from the numeric value.
 */

export const WEB_VITAL_NAMES = ["TTFB", "FCP", "LCP", "INP", "CLS"] as const

export type WebVitalName = (typeof WEB_VITAL_NAMES)[number]

export type WebVitalRating = "good" | "needs-improvement" | "poor"

/** Standard web.dev thresholds, in milliseconds except CLS (unitless). */
export const WEB_VITAL_THRESHOLDS: Record<
  WebVitalName,
  { good: number; poor: number; unit: "ms" | "score" }
> = {
  TTFB: { good: 800, poor: 1_800, unit: "ms" },
  FCP: { good: 1_800, poor: 3_000, unit: "ms" },
  LCP: { good: 2_500, poor: 4_000, unit: "ms" },
  INP: { good: 200, poor: 500, unit: "ms" },
  CLS: { good: 0.1, poor: 0.25, unit: "score" },
}

export const NAVIGATION_TYPES = [
  "navigate",
  "reload",
  "prerender",
  "back-forward",
  "back-forward-cache",
  "restore",
  "soft-navigation",
] as const

export type NavigationType = (typeof NAVIGATION_TYPES)[number]

const NAVIGATION_TYPE_SET = new Set<string>(NAVIGATION_TYPES)
const NAME_SET = new Set<string>(WEB_VITAL_NAMES)

/** Hard upper bound accepted from a browser; rejects nonsense without hiding real slow pages. */
export const MAX_WEB_VITAL_VALUE = 600_000

export function isWebVitalName(value: unknown): value is WebVitalName {
  return typeof value === "string" && NAME_SET.has(value)
}

export function classifyWebVital(name: WebVitalName, value: number): WebVitalRating {
  const { good, poor } = WEB_VITAL_THRESHOLDS[name]
  if (value <= good) return "good"
  if (value <= poor) return "needs-improvement"
  return "poor"
}

/** Round at the storage boundary so the database does not keep false precision. */
export function normalizeWebVitalValue(name: WebVitalName, value: number): number {
  return name === "CLS" ? Math.round(value * 10_000) / 10_000 : Math.round(value)
}

export function formatWebVitalValue(name: WebVitalName, value: number): string {
  return WEB_VITAL_THRESHOLDS[name].unit === "score"
    ? value.toFixed(3)
    : `${Math.round(value)} ms`
}

export type WebVitalSample = {
  name: WebVitalName
  value: number
  rating: WebVitalRating
  navigationType: NavigationType | null
  path: string
  locale: "es" | "en"
}

export type ParsedWebVitalSample =
  | { ok: true; sample: WebVitalSample }
  | { ok: false; reason: string }

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

/**
 * Validate an untrusted beacon payload. Only the pathname is accepted: query
 * strings and fragments could carry personal data, so they are rejected rather
 * than silently stored.
 */
export function parseWebVitalSample(payload: unknown): ParsedWebVitalSample {
  if (!isPlainObject(payload)) return { ok: false, reason: "invalid_payload" }

  if (!isWebVitalName(payload.name)) return { ok: false, reason: "invalid_metric" }

  const rawValue = payload.value
  if (
    typeof rawValue !== "number" ||
    !Number.isFinite(rawValue) ||
    rawValue < 0 ||
    rawValue >= MAX_WEB_VITAL_VALUE
  ) {
    return { ok: false, reason: "invalid_value" }
  }

  const path = payload.path
  if (
    typeof path !== "string" ||
    path.length < 1 ||
    path.length > 200 ||
    !path.startsWith("/") ||
    /[?#]/.test(path) ||
    /[\u0000-\u001f\u007f]/.test(path)
  ) {
    return { ok: false, reason: "invalid_path" }
  }

  let navigationType: NavigationType | null = null
  if (payload.navigationType !== undefined && payload.navigationType !== null) {
    if (typeof payload.navigationType !== "string" || !NAVIGATION_TYPE_SET.has(payload.navigationType)) {
      return { ok: false, reason: "invalid_navigation_type" }
    }
    navigationType = payload.navigationType as NavigationType
  }

  const locale = payload.locale === "en" ? "en" : "es"
  const value = normalizeWebVitalValue(payload.name, rawValue)

  return {
    ok: true,
    sample: {
      name: payload.name,
      value,
      rating: classifyWebVital(payload.name, rawValue),
      navigationType,
      path,
      locale,
    },
  }
}
