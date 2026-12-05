"use client"

import { useEffect, useMemo, useState } from "react"
import styles from "@/components/hcu/hcu-flow-view.module.css"
import { ListenButton } from "@/components/shared/listen-button"
import { buildFlowLayout, linksForDomain, summarizeFlow, type FlowGraph, type FlowLink } from "@/lib/hcu/flow-layout"
import type { Locale } from "@/lib/i18n"

type Filter = "all" | "favorable" | "conflict"

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false)
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)")
    const update = () => setReduced(query.matches)
    update()
    query.addEventListener("change", update)
    return () => query.removeEventListener("change", update)
  }, [])
  return reduced
}

export function HcuFlowView({ graph, locale }: { graph: FlowGraph; locale: Locale }) {
  const english = locale === "en"
  const layout = useMemo(() => buildFlowLayout(graph), [graph])
  const summary = useMemo(() => summarizeFlow(layout), [layout])
  const reducedMotion = usePrefersReducedMotion()
  const [selectedDomainId, setSelectedDomainId] = useState(layout.domains[0]?.id ?? "")
  const [filter, setFilter] = useState<Filter>("all")

  const selectedDomain = layout.domains.find((domain) => domain.id === selectedDomainId) ?? layout.domains[0]
  const touching = selectedDomain ? linksForDomain(layout, selectedDomain.id) : { favorable: [], conflicts: [] }
  const visibleLinks = layout.links.filter((link) => filter === "all" || (filter === "favorable" ? link.kind === "favorable" : link.kind === "conflict"))
  const domainName = (domainId: string) => {
    const domain = layout.domains.find((item) => item.id === domainId)
    return domain ? (english ? domain.nameEn : domain.nameEs) : domainId
  }

  const narration = english
    ? `Flow view. ${summary.favorable} favorable relations and ${summary.conflicts} conflicts across seven simulation federations. These are synthetic hypotheses, not observed flows.`
    : `Vista de flujo. ${summary.favorable} relaciones favorables y ${summary.conflicts} conflictos entre siete federaciones de simulación. Son hipótesis sintéticas, no flujos observados.`

  return <section className={styles.section} aria-labelledby="hcu-flow-heading">
    <div className={styles.heading}>
      <div>
        <p className={styles.eyebrow}>{english ? "INFORMATION FLOW · SIMULATION" : "FLUJO DE INFORMACIÓN · SIMULACIÓN"}</p>
        <h2 id="hcu-flow-heading">{english ? "How contributions circulate between federations" : "Cómo circulan las aportaciones entre federaciones"}</h2>
        <p className={styles.lede}>{english
          ? "Each moving dot is a simulated unit of influence along a declared relation. Teal links reinforce; red dashed links inhibit, and the panel gives the reason recorded for each one. Speed is illustrative, not a measured time."
          : "Cada punto en movimiento es una unidad simulada de influencia a lo largo de una relación declarada. Los enlaces verde azulado refuerzan; los rojos discontinuos inhiben, y el panel muestra el motivo registrado para cada uno. La velocidad es ilustrativa, no un tiempo medido."}</p>
        <ListenButton text={narration} label={english ? "Listen to the summary" : "Escuchar el resumen"} />
      </div>
      <dl className={styles.counts}>
        <div><dt>{english ? "Favorable" : "Favorables"}</dt><dd>{summary.favorable}</dd></div>
        <div><dt>{english ? "Conflicts" : "Conflictos"}</dt><dd>{summary.conflicts}</dd></div>
        <div><dt>{english ? "Cross-federation" : "Entre federaciones"}</dt><dd>{summary.crossDomain}</dd></div>
      </dl>
    </div>

    <div className={styles.layout}>
      <figure className={styles.canvas}>
        <svg viewBox={`0 0 ${layout.width} ${layout.height}`} role="img" aria-labelledby="hcu-flow-title hcu-flow-desc" preserveAspectRatio="xMidYMid meet">
          <title id="hcu-flow-title">{english ? "Information flow between simulation federations" : "Flujo de información entre federaciones de simulación"}</title>
          <desc id="hcu-flow-desc">{narration}</desc>
          {visibleLinks.map((link: FlowLink) => <path key={`p-${link.id}`} d={link.path} className={link.kind === "conflict" ? styles.linkConflict : styles.linkFavorable} strokeWidth={Math.max(1, link.weight * 4)} fill="none" />)}
          {!reducedMotion && visibleLinks.map((link) => <circle key={`d-${link.id}`} r={3} className={link.kind === "conflict" ? styles.particleConflict : styles.particleFavorable}>
            <animateMotion dur={`${link.durationSeconds}s`} repeatCount="indefinite" path={link.path} />
          </circle>)}
          {layout.domains.map((domain) => <g key={domain.id} className={domain.id === selectedDomain?.id ? styles.domainActive : styles.domain} tabIndex={0} role="button" aria-pressed={domain.id === selectedDomain?.id} aria-label={english ? domain.nameEn : domain.nameEs} onClick={() => setSelectedDomainId(domain.id)} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); setSelectedDomainId(domain.id) } }}>
            <circle cx={domain.x} cy={domain.y} r={26} />
            <text x={domain.x} y={domain.y + 4} textAnchor="middle">{(english ? domain.nameEn : domain.nameEs).slice(0, 14)}</text>
          </g>)}
          {layout.nodes.map((node) => <circle key={node.id} cx={node.x} cy={node.y} r={3.5} className={styles.node} />)}
        </svg>
        <figcaption className={styles.legend}>
          <span className={styles.keyFavorable}>{english ? "reinforces" : "refuerza"}</span>
          <span className={styles.keyConflict}>{english ? "inhibits (conflict)" : "inhibe (conflicto)"}</span>
          <span>{english ? "Synthetic hypothesis inputs; not observed data." : "Supuestos sintéticos; no son datos observados."}</span>
        </figcaption>
      </figure>

      <aside className={styles.panel} aria-live="polite">
        <div className={styles.filters} role="group" aria-label={english ? "Show relations" : "Mostrar relaciones"}>
          {(["all", "favorable", "conflict"] as Filter[]).map((value) => <button key={value} type="button" aria-pressed={filter === value} className={filter === value ? styles.filterActive : styles.filter} onClick={() => setFilter(value)}>
            {value === "all" ? (english ? "All" : "Todas") : value === "favorable" ? (english ? "Favorable" : "Favorables") : (english ? "Conflicts" : "Conflictos")}
          </button>)}
        </div>
        {selectedDomain && <>
          <h3>{english ? selectedDomain.nameEn : selectedDomain.nameEs}</h3>
          <p className={styles.muted}>{english ? `${touching.favorable.length} favorable · ${touching.conflicts.length} conflicts touch this federation.` : `${touching.favorable.length} favorables · ${touching.conflicts.length} conflictos tocan esta federación.`}</p>
          <ReasonList title={english ? "Where it helps" : "Dónde favorece"} links={touching.favorable} english={english} domainName={domainName} variant="favorable" />
          <ReasonList title={english ? "Where it conflicts, and why" : "Dónde entra en conflicto, y por qué"} links={touching.conflicts} english={english} domainName={domainName} variant="conflict" />
        </>}
        <details className={styles.table}>
          <summary>{english ? "View all relations as a table" : "Ver todas las relaciones en tabla"}</summary>
          <table>
            <caption className="sr-only">{english ? "Information flow relations" : "Relaciones del flujo de información"}</caption>
            <thead><tr><th>{english ? "Type" : "Tipo"}</th><th>{english ? "Reason" : "Motivo"}</th><th>{english ? "Delay (years)" : "Retardo (años)"}</th></tr></thead>
            <tbody>{layout.links.map((link) => <tr key={link.id}><td>{link.kind === "conflict" ? (english ? "Conflict" : "Conflicto") : (english ? "Favorable" : "Favorable")}</td><td>{english ? link.reasonEn : link.reasonEs}</td><td>{link.delayYears}</td></tr>)}</tbody>
          </table>
        </details>
      </aside>
    </div>
  </section>
}

function ReasonList({ title, links, english, domainName, variant }: { title: string; links: FlowLink[]; english: boolean; domainName: (id: string) => string; variant: "favorable" | "conflict" }) {
  return <div className={styles.reasons}>
    <h4>{title}</h4>
    {links.length === 0 ? <p className={styles.muted}>{english ? "None declared." : "Ninguna declarada."}</p> : <ul>
      {links.map((link) => <li key={link.id} className={variant === "conflict" ? styles.reasonConflict : styles.reasonFavorable}>
        <strong>{domainName(link.sourceDomainId)} → {domainName(link.targetDomainId)}</strong>
        <span>{english ? link.reasonEn : link.reasonEs}</span>
        <small>{english ? `Weight ${link.weight} · delay ${link.delayYears} y · ${link.evidenceStatus}` : `Peso ${link.weight} · retardo ${link.delayYears} a · ${link.evidenceStatus}`}</small>
      </li>)}
    </ul>}
  </div>
}
