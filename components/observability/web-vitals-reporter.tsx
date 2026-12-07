"use client"

import { useReportWebVitals } from "next/web-vitals"

type ReportWebVitalsCallback = Parameters<typeof useReportWebVitals>[0]

const ENDPOINT = "/api/telemetry/vitals"
const REPORTED = new Set<string>()
const TRACKED = new Set(["TTFB", "FCP", "LCP", "INP", "CLS"])

/**
 * Report Core Web Vitals to TAMV's own endpoint. This component is mounted only
 * after explicit consent and only in production, so no beacon is sent before
 * the person accepts measurement. It never throws into the page.
 */
const report: ReportWebVitalsCallback = (metric) => {
  try {
    if (!TRACKED.has(metric.name)) return

    const key = `${metric.name}:${metric.id}`
    if (REPORTED.has(key)) return

    const path = window.location.pathname
    if (path.length < 1 || path.length > 200) return

    const payload = JSON.stringify({
      name: metric.name,
      value: metric.name === "CLS" ? Math.round(metric.value * 10_000) / 10_000 : Math.round(metric.value),
      navigationType: metric.navigationType ?? null,
      path,
      locale: new URLSearchParams(window.location.search).get("lang") === "en" ? "en" : "es",
    })

    REPORTED.add(key)

    if (navigator.sendBeacon) {
      const blob = new Blob([payload], { type: "application/json" })
      if (navigator.sendBeacon(ENDPOINT, blob)) return
    }

    void fetch(ENDPOINT, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: payload,
      keepalive: true,
    }).catch(() => {
      // Measurement is best-effort and never blocks or breaks the page.
    })
  } catch {
    // A blocked or unavailable browser API must not surface to the visitor.
  }
}

export function WebVitalsReporter() {
  useReportWebVitals(report)
  return null
}
