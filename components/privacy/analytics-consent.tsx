"use client";

import { useEffect, useState } from "react";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";

type Consent = "unknown" | "accepted" | "rejected";
const CONSENT_KEY = "tamv:analytics-consent:v1";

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
 * Vercel Analytics and Speed Insights remain unmounted until explicit consent.
 * Consent can be revoked at any time through the persistent privacy control.
 */
export function AnalyticsConsent() {
  const [consent, setConsent] = useState<Consent>("unknown");
  const [open, setOpen] = useState(true);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(CONSENT_KEY);
      if (stored === "accepted" || stored === "rejected") {
        setConsent(stored);
        setOpen(false);
      }
    } catch {
      // Fail closed: without a readable choice, measurement stays disabled.
      setConsent("unknown");
      setOpen(true);
    }
  }, []);

  function choose(next: "accepted" | "rejected") {
    setConsent(next);
    try {
      window.localStorage.setItem(CONSENT_KEY, next);
    } catch {
      // The choice still applies to this page lifetime; it will be asked again
      // after navigation/reload if the browser refuses local storage.
    }
    setOpen(false);
  }

  return (
    <>
      {process.env.NODE_ENV === "production" && consent === "accepted" && (
        <>
          <Analytics />
          <SpeedInsights />
        </>
      )}

      {open ? (
        <section
          aria-labelledby="tamv-analytics-consent-title"
          aria-describedby="tamv-analytics-consent-description"
          role="dialog"
          style={panelStyle}
        >
          <p style={{ margin: "0 0 7px", color: "#875638", fontSize: "10px", fontWeight: 800, letterSpacing: ".14em", textTransform: "uppercase" }}>
            Privacidad y medición
          </p>
          <h2 id="tamv-analytics-consent-title" style={{ margin: "0 0 8px", fontSize: "20px", lineHeight: 1.2 }}>
            Tú decides si se mide el uso del sitio
          </h2>
          <p id="tamv-analytics-consent-description" style={{ margin: "0 0 17px", color: "#4c5b68", fontSize: "13px", lineHeight: 1.55 }}>
            Vercel Analytics y Speed Insights solo se activan después de tu autorización. Rechazar no limita las funciones principales de TAMV. Puedes cambiar tu decisión desde este control.
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "9px" }}>
            <button type="button" onClick={() => choose("rejected")} style={{ ...buttonStyle, background: "#fffefa", color: "#17324a" }}>
              Rechazar medición
            </button>
            <button type="button" onClick={() => choose("accepted")} style={{ ...buttonStyle, background: "#17324a", color: "#fffefa" }}>
              Aceptar medición
            </button>
          </div>
        </section>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Abrir preferencias de privacidad y medición"
          style={{
            position: "fixed",
            right: "max(16px, env(safe-area-inset-right))",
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
          Privacidad y medición
        </button>
      )}
    </>
  );
}
