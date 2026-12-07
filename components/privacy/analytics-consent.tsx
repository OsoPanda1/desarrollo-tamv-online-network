"use client";

import { useEffect, useRef, useState } from "react";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { WebVitalsReporter } from "@/components/observability/web-vitals-reporter";

type Consent = "unknown" | "accepted" | "rejected";
type Locale = "es" | "en";
const CONSENT_KEY = "tamv:analytics-consent:v1";

const copy = {
  es: {
    eyebrow: "Privacidad y medición",
    title: "Tú decides si se mide el uso del sitio",
    description: "Vercel Analytics, Speed Insights y la medición nativa de Web Vitals solo se activan después de tu autorización. Rechazar no limita las funciones principales de TAMV. Puedes cambiar tu decisión desde este control.",
    reject: "Rechazar medición",
    accept: "Aceptar medición",
    openPreferences: "Abrir preferencias de privacidad y medición",
  },
  en: {
    eyebrow: "Privacy and measurement",
    title: "You decide whether site usage is measured",
    description: "Vercel Analytics, Speed Insights and TAMV's native Web Vitals measurement activate only after you consent. Rejecting does not limit TAMV's core features. You can change your choice from this control.",
    reject: "Reject measurement",
    accept: "Accept measurement",
    openPreferences: "Open privacy and measurement preferences",
  },
} as const;

const panelStyle = {
  position: "fixed" as const,
  right: "max(16px, env(safe-area-inset-right))",
  bottom: "max(16px, env(safe-area-inset-bottom))",
  zIndex: 1000,
  width: "min(460px, calc(100vw - 32px))",
  padding: "22px",
  border: "1px solid #c9c3b8",
  borderRadius: "14px",
  background: "#fffefa",
  color: "#162a3c",
  boxShadow: "0 18px 60px rgba(14, 34, 52, .22)",
  fontFamily: "Arial, sans-serif",
} as const;

const buttonStyle = {
  minHeight: "42px",
  padding: "10px 14px",
  border: "1px solid #17324a",
  borderRadius: "8px",
  fontSize: "13px",
  fontWeight: 700,
  cursor: "pointer",
} as const;

/**
 * Measurement is disabled until explicit consent. Revocation triggers a hard
 * navigation so provider scripts from an earlier accepted session cannot
 * continue running in the current document. Storage events synchronize tabs.
 */
export function AnalyticsConsent() {
  const [consent, setConsent] = useState<Consent>("unknown");
  const [open, setOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [locale, setLocale] = useState<Locale>("es");
  const dialogRef = useRef<HTMLElement>(null);
  const firstActionRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let initialConsent: Consent = "unknown";
    // Prefer the session fallback when present: it represents a choice made
    // after localStorage writes were blocked, including a revocation.
    try {
      const sessionStored = window.sessionStorage.getItem(CONSENT_KEY);
      if (sessionStored === "accepted" || sessionStored === "rejected") initialConsent = sessionStored;
    } catch {
      // Continue to local storage; if both are unavailable, consent stays unknown.
    }
    try {
      const stored = window.localStorage.getItem(CONSENT_KEY);
      if (initialConsent === "unknown" && (stored === "accepted" || stored === "rejected")) {
        initialConsent = stored;
      }
    } catch {
      // Fail closed: unreadable storage never enables measurement.
    }
    const requestedLocale = new URLSearchParams(window.location.search).get("lang");
    setLocale(requestedLocale === "en" ? "en" : "es");
    setConsent(initialConsent);
    setOpen(initialConsent === "unknown");
    setHydrated(true);

    function synchronizeConsent(event: StorageEvent) {
      if (event.key !== CONSENT_KEY) return;
      const next: Consent = event.newValue === "accepted" || event.newValue === "rejected"
        ? event.newValue
        : "unknown";
      setConsent(next);
      setOpen(next === "unknown");
      if (event.oldValue === "accepted" && next !== "accepted") {
        // A full document navigation unloads any already-injected provider code.
        window.location.reload();
      }
    }
    window.addEventListener("storage", synchronizeConsent);
    return () => window.removeEventListener("storage", synchronizeConsent);
    // Consent is read once on mount; storage events handle changes from other tabs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!hydrated || !open) return;
    firstActionRef.current?.focus();
  }, [hydrated, open]);

  function choose(next: "accepted" | "rejected") {
    const previous = consent;
    setConsent(next);
    try {
      window.localStorage.setItem(CONSENT_KEY, next);
      try {
        window.sessionStorage.removeItem(CONSENT_KEY);
      } catch {
        // A stale session fallback is harmless unless local storage becomes unreadable.
      }
    } catch {
      try {
        window.sessionStorage.setItem(CONSENT_KEY, next);
      } catch {
        // Without writable storage, the page remains fail-closed after navigation.
      }
    }
    setOpen(false);
    if (previous === "accepted" && next === "rejected") {
      // Vercel's injected tracker does not guarantee cleanup on component unmount.
      // If persistence is blocked, reload still unloads the tracker; the next page fails closed and asks again.
      window.location.reload();
      return;
    }
    window.requestAnimationFrame(() => triggerRef.current?.focus());
  }

  const labels = copy[locale];
  if (!hydrated) return null;

  return (
    <>
      {process.env.NODE_ENV === "production" && consent === "accepted" && (
        <>
          <Analytics />
          <SpeedInsights />
          <WebVitalsReporter />
        </>
      )}

      {open ? (
        <section
          ref={dialogRef}
          aria-labelledby="tamv-analytics-consent-title"
          aria-describedby="tamv-analytics-consent-description"
          role="dialog"
          aria-modal="true"
          lang={locale}
          style={panelStyle}
        >
          <p style={{ margin: "0 0 7px", color: "#875638", fontSize: "10px", fontWeight: 800, letterSpacing: ".14em", textTransform: "uppercase" }}>
            {labels.eyebrow}
          </p>
          <h2 id="tamv-analytics-consent-title" style={{ margin: "0 0 8px", fontSize: "20px", lineHeight: 1.2 }}>
            {labels.title}
          </h2>
          <p id="tamv-analytics-consent-description" style={{ margin: "0 0 17px", color: "#4c5b68", fontSize: "13px", lineHeight: 1.55 }}>
            {labels.description}
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "9px" }}>
            <button ref={firstActionRef} type="button" onClick={() => choose("rejected")} style={{ ...buttonStyle, background: "#fffefa", color: "#17324a" }}>
              {labels.reject}
            </button>
            <button type="button" onClick={() => choose("accepted")} style={{ ...buttonStyle, background: "#17324a", color: "#fffefa" }}>
              {labels.accept}
            </button>
          </div>
        </section>
      ) : (
        <button
          ref={triggerRef}
          type="button"
          onClick={() => setOpen(true)}
          aria-label={labels.openPreferences}
          lang={locale}
          style={{
            position: "fixed",
            left: "max(16px, env(safe-area-inset-left))",
            bottom: "max(16px, env(safe-area-inset-bottom))",
            zIndex: 999,
            minHeight: "38px",
            padding: "9px 12px",
            border: "1px solid #c9c3b8",
            borderRadius: "999px",
            background: "#fffefa",
            color: "#17324a",
            boxShadow: "0 5px 20px rgba(14, 34, 52, .14)",
            fontSize: "12px",
            fontWeight: 700,
            cursor: "pointer",
          }}
        >
          {labels.eyebrow}
        </button>
      )}
    </>
  );
}
