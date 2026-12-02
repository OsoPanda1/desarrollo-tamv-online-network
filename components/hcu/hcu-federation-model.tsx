"use client"

import styles from "@/components/hcu/hcu-federation-model.module.css"
import type { HcuGraphData } from "@/components/hcu/hcu-graph"
import type { Locale } from "@/lib/i18n"

type ModelProfile = "federations-v1" | "public-graph-v1"
type Atom = HcuGraphData["atoms"][number]

export function HcuFederationModel({ graph, locale, onUseAtom, selectedProfile }: {
  graph: HcuGraphData
  locale: Locale
  onUseAtom: (atomId: string) => void
  selectedProfile: ModelProfile
}) {
  const english = locale === "en"
  const atomById = new Map(graph.atoms.map((atom) => [atom.id, atom]))
  const domainById = new Map(graph.domains.map((domain) => [domain.id, domain]))
  const crossFederationEdges = graph.edges.filter((edge) => edge.sourceAtomIds.some((sourceId) => edge.targetAtomIds.some((targetId) => {
    const sourceDomainId = atomById.get(sourceId)?.domainId
    const targetDomainId = atomById.get(targetId)?.domainId
    return sourceDomainId !== undefined && targetDomainId !== undefined && sourceDomainId !== targetDomainId
  })))
  return <section className={styles.section} aria-labelledby="hcu-federation-model-heading">
    <div className={styles.heading}>
      <div>
        <p className={styles.eyebrow}>{english ? "CANONICAL FEDERATION MODEL · V1" : "MODELO FEDERATIVO CANÓNICO · V1"}</p>
        <h2 id="hcu-federation-model-heading">{english ? "Seven federations, seven simulation domains" : "Siete federaciones, siete dominios de simulación"}</h2>
      </div>
      <p>{english ? "This is a dedicated simulation profile. All X/Y/Z values and connections are synthetic, provisional model inputs—not observed evidence, calibrated measurements or claims of production integration." : "Este es un perfil de simulación dedicado. Todos los valores X/Y/Z y las conexiones son parámetros sintéticos y provisionales; no son evidencia observada, mediciones calibradas ni afirmaciones de integración en producción."}</p>
      <p className={styles.apiLink}><a href="/api/v1/hcu/graph?profile=federations-v1" target="_blank" rel="noopener noreferrer">{english ? "Open versioned federation graph JSON" : "Abrir JSON versionado del grafo federativo"} <span aria-hidden="true">↗</span></a></p>
    </div>
    <div className={styles.meta}>
      <span><strong>7</strong> {english ? "domains" : "dominios"}</span>
      <span><strong>21</strong> {english ? "provisional atoms" : "átomos provisionales"}</span>
      <span><strong>21</strong> {english ? "synthetic relationships" : "relaciones sintéticas"}</span>
      <span className={styles.status}>{english ? "Not applied to the database" : "No aplicado a la base de datos"}</span>
    </div>
    <div className={styles.grid}>
      {graph.domains.map((domain) => {
        const atoms = graph.atoms.filter((atom) => atom.domainId === domain.id)
        return <article className={styles.card} key={domain.id}>
          <div className={styles.cardHead}>
            <span className={styles.code}>{"F" + domain.sortOrder}</span>
            <div><h3>{english ? domain.nameEn : domain.nameEs}</h3><p>{english ? domain.descriptionEn : domain.descriptionEs}</p></div>
          </div>
          <ul className={styles.atoms}>
            {atoms.map((atom: Atom) => <li key={atom.id}>
              <div className={styles.atomTitle}><strong>{english ? atom.nameEn : atom.nameEs}</strong><span>Provisional</span></div>
              <p>{english ? atom.descriptionEn : atom.descriptionEs}</p>
              <div className={styles.metrics} aria-label={english ? "Synthetic model parameters" : "Parámetros sintéticos del modelo"}>
                <span>X {atom.influenceX}</span><span>Y {atom.riskY}</span><span>Z {atom.evidenceZ}</span>
              </div>
              <button type="button" className={styles.useAtom} onClick={() => onUseAtom(atom.id)}>
                {selectedProfile === "federations-v1" ? (english ? "Use as scenario input" : "Usar como entrada del escenario") : (english ? "Switch to federation model and use" : "Cambiar al modelo federativo y usar")}
              </button>
            </li>)}
          </ul>
        </article>
      })}
    </div>
    <div className={styles.relationshipSection}>
      <div className={styles.relationshipHeading}><h3>{english ? "Cross-federation propagation links" : "Relaciones de propagación entre federaciones"}</h3><p>{english ? "Seven synthetic links exercise cross-domain propagation. A link is a model assumption, not evidence that the corresponding integration exists." : "Siete relaciones sintéticas ejercitan la propagación entre dominios. Cada vínculo es un supuesto del modelo, no evidencia de que la integración correspondiente exista."}</p></div>
      <ul className={styles.relationships}>
        {crossFederationEdges.map((edge) => {
          const sourceAtom = atomById.get(edge.sourceAtomIds[0])
          const targetAtom = atomById.get(edge.targetAtomIds[0])
          const sourceDomain = sourceAtom ? domainById.get(sourceAtom.domainId) : undefined
          const targetDomain = targetAtom ? domainById.get(targetAtom.domainId) : undefined
          if (!sourceAtom || !targetAtom || !sourceDomain || !targetDomain) return null
          return <li className={styles.relationship} key={edge.id}>
            <div className={styles.relationshipRoute}>
              <span className={styles.relationshipFederation}>{"F" + sourceDomain.sortOrder}</span>
              <strong>{english ? sourceDomain.nameEn : sourceDomain.nameEs}</strong>
              <span aria-hidden="true" className={styles.relationshipArrow}>→</span>
              <span className={styles.relationshipFederation}>{"F" + targetDomain.sortOrder}</span>
              <strong>{english ? targetDomain.nameEn : targetDomain.nameEs}</strong>
            </div>
            <p>{english ? "Synthetic hypothesis" : "Hipótesis sintética"} · {english ? sourceAtom.nameEn : sourceAtom.nameEs} → {english ? targetAtom.nameEn : targetAtom.nameEs}</p>
            <div className={styles.relationshipMetrics}><span>{english ? "Weight" : "Peso"}: {edge.weight.toFixed(2)}</span><span>{english ? "Lag" : "Rezago"}: {edge.delayYears} {english ? "year(s)" : "año(s)"}</span></div>
          </li>
        })}
      </ul>
    </div>
    <p className={styles.footnote}>{english ? "Model interpretation: X = relative influence input; Y = relative risk input; Z = synthetic evidence input. The values are invented for deterministic testing and must not be reported as project performance or external research results." : "Interpretación: X = parámetro relativo de influencia; Y = parámetro relativo de riesgo; Z = parámetro sintético de evidencia. Los valores se crean para probar el motor de forma reproducible y no deben reportarse como desempeño del proyecto ni como resultados de investigación externa."}</p>
  </section>
}
