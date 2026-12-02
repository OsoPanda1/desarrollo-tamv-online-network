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
  return <section className={styles.section} aria-labelledby="hcu-federation-model-heading">
    <div className={styles.heading}>
      <div>
        <p className={styles.eyebrow}>{english ? "CANONICAL FEDERATION MODEL · V1" : "MODELO FEDERATIVO CANÓNICO · V1"}</p>
        <h2 id="hcu-federation-model-heading">{english ? "Seven federations, seven simulation domains" : "Siete federaciones, siete dominios de simulación"}</h2>
      </div>
      <p>{english ? "This is a dedicated simulation profile. All X/Y/Z values and connections are synthetic, provisional model inputs—not observed evidence, calibrated measurements or claims of production integration." : "Este es un perfil de simulación dedicado. Todos los valores X/Y/Z y las conexiones son parámetros sintéticos y provisionales; no son evidencia observada, mediciones calibradas ni afirmaciones de integración en producción."}</p>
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
    <p className={styles.footnote}>{english ? "Model interpretation: X = relative influence input; Y = relative risk input; Z = synthetic evidence input. The values are invented for deterministic testing and must not be reported as project performance or external research results." : "Interpretación: X = parámetro relativo de influencia; Y = parámetro relativo de riesgo; Z = parámetro sintético de evidencia. Los valores se crean para probar el motor de forma reproducible y no deben reportarse como desempeño del proyecto ni como resultados de investigación externa."}</p>
  </section>
}
