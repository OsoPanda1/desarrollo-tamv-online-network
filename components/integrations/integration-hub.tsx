"use client"

import Link from "next/link"
import { ArrowUpRight, CheckCircle2, CircleAlert, Clock3, Database, GitBranch, Globe2, ShieldCheck, Share2 } from "lucide-react"
import type { IntegrationRecord, IntegrationState } from "@/lib/integrations/registry"

const stateIcon = {
  configured: CheckCircle2, available: CheckCircle2, partial: CircleAlert, pending: Clock3,
} satisfies Record<IntegrationState, typeof CheckCircle2>
const stateTone: Record<IntegrationState, string> = {
  configured: "is-configured", available: "is-available", partial: "is-partial", pending: "is-pending",
}
function iconFor(id: string) {
  if (id.includes("github")) return GitBranch
  if (id.includes("orcid")) return ShieldCheck
  if (id === "zenodo" || id === "figshare") return Database
  if (id === "social-relay") return Share2
  return Globe2
}

export function IntegrationHub({ integrations }: { integrations: IntegrationRecord[] }) {
  const configured = integrations.filter((item) => item.state === "configured").length
  const available = integrations.filter((item) => item.state === "available").length
  const attention = integrations.filter((item) => item.state === "partial" || item.state === "pending").length
  return (
    <main className="integration-hub">
      <header className="integration-hub-hero">
        <div className="integration-hub-hero-copy">
          <p className="integration-eyebrow">TAMV / CONTROL PLANE</p>
          <h1>Integraciones con <span>estado explícito.</span></h1>
          <p>Un punto de control para distinguir código disponible, variables configuradas y conexiones externas verificadas. No se muestran secretos ni se simula conectividad.</p>
          <div className="integration-hero-tags">
            <span><ShieldCheck aria-hidden="true" /> Evaluación conservadora</span>
            <span><GitBranch aria-hidden="true" /> Integración por etapas</span>
          </div>
        </div>
        <div className="integration-hero-visual" aria-hidden="true">
          <div className="integration-orbit integration-orbit-outer" /><div className="integration-orbit integration-orbit-inner" />
          <div className="integration-core"><Globe2 /></div>
          <span className="integration-node node-one" /><span className="integration-node node-two" />
          <span className="integration-node node-three" /><span className="integration-node node-four" />
        </div>
      </header>
      <section className="integration-summary" aria-label="Resumen del registro de integraciones">
        <article><span className="integration-summary-label">Configuración detectada</span><strong>{configured}</strong><small>Variables requeridas presentes; no prueba una respuesta del proveedor</small></article>
        <article><span className="integration-summary-label">Consultas públicas disponibles</span><strong>{available}</strong><small>Lectura de metadatos sin acceso de escritura</small></article>
        <article className={attention ? "has-attention" : ""}><span className="integration-summary-label">Pendientes o parciales</span><strong>{attention}</strong><small>Requieren configuración, pruebas o integración adicional</small></article>
      </section>
      <div className="integration-section-heading">
        <div><p className="integration-eyebrow">REGISTRO DE CONECTORES</p><h2>Estado por proveedor</h2></div>
        <p>Los estados derivan de capacidades conocidas en el código y de variables del servidor. No son resultados de pruebas remotas en tiempo real.</p>
      </div>
      <section className="integration-grid" aria-label="Integraciones disponibles">
        {integrations.map((item) => {
          const StatusIcon = stateIcon[item.state]
          const ProviderIcon = iconFor(item.id)
          const external = item.href.startsWith("https://")
          return (
            <article className={"integration-card " + stateTone[item.state]} key={item.id}>
              <div className="integration-card-topline">
                <span className="integration-provider-icon"><ProviderIcon aria-hidden="true" /></span>
                <span className="integration-state"><StatusIcon aria-hidden="true" />{item.stateLabel}</span>
              </div>
              <p className="integration-category">{item.category}</p><h3>{item.name}</h3>
              <p className="integration-summary-copy">{item.summary}</p>
              <div className="integration-detail"><strong>Alcance y límite</strong><p>{item.detail}</p></div>
              <Link className="integration-action" href={item.href} target={external ? "_blank" : undefined} rel={external ? "noopener noreferrer" : undefined}>
                {item.actionLabel}<ArrowUpRight aria-hidden="true" />
              </Link>
            </article>
          )
        })}
      </section>
      <aside className="integration-safety-note">
        <div><ShieldCheck aria-hidden="true" /></div>
        <section><h2>Regla de activación</h2>
          <p>Un conector solo pasa a estado operativo después de verificar credenciales en el servidor, permisos mínimos, firma u OAuth cuando corresponda, deduplicación, manejo de errores y una prueba real registrada. Las variables nunca se exponen al navegador.</p>
        </section>
      </aside>
    </main>
  )
}
