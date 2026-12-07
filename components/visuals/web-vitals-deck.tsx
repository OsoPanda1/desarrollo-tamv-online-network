"use client"

import { useEffect, useState } from "react"
import type { Locale } from "@/lib/i18n"
import {
  formatWebVitalValue,
  WEB_VITAL_NAMES,
  type WebVitalName,
  type WebVitalRating,
} from "@/lib/observability/web-vitals"

type MetricSummary = {
  metric: WebVitalName
  samples: number
  p75: number | null
  rating: WebVitalRating | null
  good: number
  needsImprovement: number
  poor: number
}

type Summary = {
  status: "measured" | "not_ready" | "not_configured"
  windowDays: number
  metrics: MetricSummary[]
  measuredAt: string
}

const REFRESH_MS = 60_000

function ratingLabel(rating: WebVitalRating | null, es: boolean) {
  if (rating === "good") return es ? "bueno" : "good"
  if (rating === "needs-improvement") return es ? "mejorable" : "needs improvement"
  if (rating === "poor") return es ? "deficiente" : "poor"
  return es ? "sin datos" : "no data"
}

/**
 * Public, aggregate-only view of the 28-day p75 for Core Web Vitals reported by
 * visitors who accepted measurement. It states when storage or the migration is
 * missing instead of showing substitute numbers.
 */
export function WebVitalsDeck({ locale = "es" }: { locale?: Locale }) {
  const es = locale === "es"
  const [summary, setSummary] = useState<Summary | null>(null)
  const [error, setError] = useState(false)
  const [loading, setLoading] = useState(true)
  const [nonce, setNonce] = useState(0)

  useEffect(() => {
    let cancelled = false
    let inFlight = false
    let timer: ReturnType<typeof setTimeout> | undefined
    const controller = new AbortController()

    async function load() {
      if (cancelled || inFlight || document.visibilityState === "hidden") return
      inFlight = true
      try {
        const response = await fetch("/api/telemetry/vitals/summary", {
          cache: "no-store",
          signal: controller.signal,
        })
        if (!response.ok) throw new Error("bad status")
        const data = (await response.json()) as Summary
        if (cancelled) return
        setSummary(data)
        setError(false)
      } catch {
        if (!cancelled) setError(true)
      } finally {
        inFlight = false
        if (!cancelled) {
          setLoading(false)
          timer = setTimeout(load, REFRESH_MS)
        }
      }
    }

    function visibilityChanged() {
      if (document.visibilityState === "hidden") {
        if (timer) clearTimeout(timer)
      } else if (!inFlight) {
        void load()
      }
    }

    document.addEventListener("visibilitychange", visibilityChanged)
    void load()
    return () => {
      cancelled = true
      controller.abort()
      if (timer) clearTimeout(timer)
      document.removeEventListener("visibilitychange", visibilityChanged)
    }
  }, [nonce])

  const state = error && !summary ? "down" : loading ? "waiting" : summary?.status === "measured" ? "live" : "waiting"
  const byName = new Map((summary?.metrics ?? []).map((metric) => [metric.metric, metric]))

  return (
    <div className="telemetry-deck" lang={locale}>
      <header className="telemetry-head">
        <div>
          <p className="eyebrow">{es ? "WEB VITALS · USUARIOS REALES" : "WEB VITALS · REAL USERS"}</p>
          <h2>{es ? "Rendimiento medido por el navegador" : "Performance measured by the browser"}</h2>
          <p className="telemetry-lede">
            {es
              ? "Percentil 75 de los últimos 28 días, solo de visitas que aceptaron la medición. Se guarda el nombre de la métrica, el valor, la ruta sin parámetros y el idioma; nunca la IP, el agente de usuario ni una URL completa."
              : "28-day 75th percentile, only from visits that accepted measurement. We store the metric name, value, path without query parameters, and locale; never the IP, user agent, or full URL."}
          </p>
        </div>
        <div className="telemetry-status" data-state={state}>
          <span className="telemetry-dot" aria-hidden="true" />
          {error && !summary
            ? es ? "Sin conexión" : "Offline"
            : loading
              ? es ? "Midiendo" : "Measuring"
              : summary?.status === "measured"
                ? es ? "Actualizado" : "Updated"
                : es ? "Sin muestras" : "No samples"}
        </div>
      </header>

      {error && (
        <p className="telemetry-alert" role="status">
          {es
            ? "No se pudo leer el resumen de Web Vitals. No mostramos cifras sustitutas."
            : "The Web Vitals summary could not be read. We do not show substitute figures."}
        </p>
      )}

      {!error && summary?.status === "not_configured" && (
        <p className="telemetry-alert" role="status">
          {es
            ? "La base de datos no está configurada en este entorno. La medición nativa queda desactivada y no se inventan valores."
            : "No database is configured in this environment. Native measurement is disabled and no values are invented."}
        </p>
      )}

      {!error && summary?.status === "not_ready" && (
        <p className="telemetry-alert" role="status">
          {es
            ? "La tabla de Web Vitals todavía no existe. Aplica la migración 0022_web_vitals.sql para habilitar el resumen."
            : "The Web Vitals table does not exist yet. Apply migration 0022_web_vitals.sql to enable the summary."}
        </p>
      )}

      {!error && summary?.status === "measured" && summary.metrics.length === 0 && (
        <p className="telemetry-alert" role="status">
          {es
            ? "Todavía no hay muestras. El navegador solo envía datos después de un consentimiento explícito."
            : "No samples yet. The browser only sends data after explicit consent."}
        </p>
      )}

      {!error && summary?.status === "measured" && summary.metrics.length > 0 && (
        <div className="telemetry-grid">
          {WEB_VITAL_NAMES.map((name) => {
            const metric = byName.get(name)
            return (
              <div className="telemetry-metric" key={name}>
                <span className="telemetry-label">{name}</span>
                <strong>
                  {metric?.p75 != null ? formatWebVitalValue(name, metric.p75) : "—"}
                </strong>
                <span className="telemetry-detail">
                  {metric
                    ? `${ratingLabel(metric.rating, es)} · ${metric.samples} ${es ? "muestras" : "samples"} · ${metric.good}/${metric.needsImprovement}/${metric.poor} ${es ? "bueno/mejorable/deficiente" : "good/needs/poor"}`
                    : es ? "Sin muestras en la ventana" : "No samples in window"}
                </span>
              </div>
            )
          })}
        </div>
      )}

      <footer className="telemetry-foot">
        <span>
          {summary
            ? `${es ? "Ventana" : "Window"} ${summary.windowDays} ${es ? "días" : "days"} · ${es ? "Resumen" : "Summary"} ${new Date(summary.measuredAt).toLocaleTimeString(es ? "es-MX" : "en-US")}`
            : es
              ? "Esperando la primera lectura"
              : "Waiting for the first reading"}
        </span>
        <button type="button" className="telemetry-refresh" onClick={() => setNonce((value) => value + 1)}>
          {es ? "Actualizar" : "Refresh"}
        </button>
      </footer>
    </div>
  )
}
