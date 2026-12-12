import { ArrowUpRight } from "lucide-react"
import type { Locale } from "@/lib/i18n"

const PRINCIPLES = [
  {
    id: "evidence",
    principleEs: "Evidencia antes que afirmación",
    principleEn: "Evidence before assertion",
    whyEs: "Una idea no se vuelve verdadera por tener un DOI, una firma o una interfaz convincente. La evidencia debe poder inspeccionarse y cada límite debe permanecer visible.",
    whyEn: "An idea does not become true because it has a DOI, a signature, or a convincing interface. Evidence must be inspectable, and every limit must remain visible.",
    implementationEs: "MSR V2.0 separa la canonicalización del contenido, su huella criptográfica, la firma de recibos y checkpoints, y las pruebas de inclusión Merkle. El verificador comprueba integridad y consistencia; no convierte una afirmación en verdad científica.",
    implementationEn: "MSR V2.0 separates content canonicalization, its cryptographic digest, signed receipts and checkpoints, and Merkle inclusion proofs. The verifier checks integrity and consistency; it does not turn a claim into scientific truth.",
    limitEs: "El núcleo está implementado y probado. Persistencia transaccional, testigos reales, anclaje externo, consenso distribuido y verificación de firmas de testigos aún no están implementados en este módulo.",
    limitEn: "The core is implemented and tested. Transactional persistence, real witnesses, external anchoring, distributed consensus, and witness-signature verification are not implemented in this module yet.",
  },
  {
    id: "autonomy",
    principleEs: "La tecnología fortalece la autonomía de los territorios",
    principleEn: "Technology strengthens territorial autonomy",
    whyEs: "La memoria y las preguntas de una comunidad no deberían convertirse en materia prima opaca de proveedores externos. La arquitectura debe poder explicar qué procesa, dónde y con qué límites.",
    whyEn: "A community's memory and questions should not become opaque raw material for outside providers. The architecture should explain what it processes, where, and within what limits.",
    implementationEs: "La búsqueda pública de Isabella consulta un corpus versionado de TAMV mediante recuperación léxica determinista. Devuelve fragmentos con su fuente y declara vacíos: no invoca un modelo generativo ni envía la consulta a un proveedor externo de IA.",
    implementationEn: "Isabella's public search queries a versioned TAMV corpus through deterministic lexical retrieval. It returns excerpts with their sources and declares gaps: it does not invoke a generative model or send the query to an external AI provider.",
    limitEs: "La consulta sí llega al endpoint del propio sitio TAMV para ejecutar la búsqueda; no es procesamiento que permanezca en el dispositivo. Por eso no afirmamos privacidad local absoluta ni que toda Isabella funcione sin servidores.",
    limitEn: "The query does reach TAMV's own site endpoint to run the search; processing does not stay on the device. We therefore do not claim absolute local privacy or that all of Isabella runs without servers.",
  },
  {
    id: "human-authority",
    principleEs: "La capacidad técnica no sustituye el criterio humano",
    principleEn: "Technical capability does not replace human judgment",
    whyEs: "Automatizar una verificación no equivale a delegar autoridad ética o editorial. Un sistema debe mostrar qué comprobó y qué decisión sigue correspondiendo a las personas.",
    whyEn: "Automating a verification is not the same as delegating ethical or editorial authority. A system should show what it checked and which decisions still belong to people.",
    implementationEs: "MSR V2.0 aplica políticas y estados explícitos, y su verificador reporta comprobaciones separadas. Isabella conserva procedencia por fragmento, declara los términos no cubiertos y advierte que la búsqueda no sustituye revisión humana ni certificación externa.",
    implementationEn: "MSR V2.0 applies explicit policies and states, and its verifier reports separate checks. Isabella preserves provenance per excerpt, declares uncovered terms, and notes that search does not replace human review or external certification.",
    limitEs: "Las firmas y reglas prueban propiedades definidas del registro; no certifican la calidad de una decisión ni constituyen una auditoría independiente.",
    limitEn: "Signatures and rules prove defined properties of a record; they do not certify the quality of a decision or constitute an independent audit.",
  },
] as const

export function TamvPrinciplesBridge({ locale = "es" }: { locale?: Locale }) {
  const english = locale === "en"
  return (
    <section className="tamv-principles" aria-labelledby="tamv-principles-title" lang={locale}>
      <div className="container">
        <header className="tamv-principles__intro">
          <p className="tamv-principles__eyebrow">{english ? "FROM BELIEF TO IMPLEMENTATION" : "DE LA CONVICCIÓN A LA IMPLEMENTACIÓN"}</p>
          <h2 id="tamv-principles-title">{english ? "Why TAMV is built this way." : "Por qué TAMV está construido así."}</h2>
          <p>{english
            ? "Technical complexity makes more sense when the principle, the design choice, and its real limits are explained together. This is the bridge between what we believe and what the code actually does."
            : "La complejidad técnica cobra sentido cuando explicamos juntos el principio, la decisión de diseño y sus límites reales. Este es el puente entre lo que creemos y lo que el código sí hace."}</p>
        </header>
        <div className="tamv-principles__table-wrap" role="region" aria-label={english ? "Principles mapped to implementation" : "Principios vinculados con su implementación"} tabIndex={0}>
          <table className="tamv-principles__table">
            <thead>
              <tr>
                <th scope="col">{english ? "We believe" : "Creemos"}</th>
                <th scope="col">{english ? "Why it matters" : "Por qué importa"}</th>
                <th scope="col">{english ? "So we built" : "Por eso construimos"}</th>
                <th scope="col">{english ? "What this does not prove" : "Lo que esto no demuestra"}</th>
              </tr>
            </thead>
            <tbody>
              {PRINCIPLES.map((item) => (
                <tr key={item.id}>
                  <th scope="row"><span className="tamv-principles__marker" aria-hidden="true" />{english ? item.principleEn : item.principleEs}</th>
                  <td>{english ? item.whyEn : item.whyEs}</td>
                  <td>{english ? item.implementationEn : item.implementationEs}</td>
                  <td>{english ? item.limitEn : item.limitEs}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <footer className="tamv-principles__footer">
          <p>{english
            ? "In short: a principle is useful only when it changes a technical decision—and remains open to inspection."
            : "En síntesis: un principio solo es útil si cambia una decisión técnica y esa decisión puede inspeccionarse."}</p>
          <div>
            <a href={english ? "/isabella?lang=en" : "/isabella"}>{english ? "Explore Isabella's documented limits" : "Conoce los límites documentados de Isabella"} <ArrowUpRight aria-hidden="true" /></a>
            <a href={english ? "/desarrolladores?lang=en" : "/desarrolladores"}>{english ? "Explore technical documentation" : "Explora la documentación técnica"} <ArrowUpRight aria-hidden="true" /></a>
          </div>
        </footer>
      </div>
    </section>
  )
}
