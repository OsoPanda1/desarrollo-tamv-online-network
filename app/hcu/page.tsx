import type { Metadata } from "next"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { HcuExperience } from "@/components/hcu/hcu-experience"
import { TamvAppShell } from "@/components/tamv-app-shell"
import { LanguageSwitch } from "@/components/shared/language-switch"
import { PageIntro } from "@/components/shared/page-intro"
import { getServerSession } from "@/lib/auth-helpers"
import { resolveLocale } from "@/lib/i18n"
import { getPublicHcuGraph } from "@/lib/research/queries"
import { getHcuFederationModel } from "@/lib/hcu/federation-model"

export const dynamic = "force-dynamic"
type SearchParams = Promise<{ lang?: string }>

export async function generateMetadata({ searchParams }: { searchParams: SearchParams }): Promise<Metadata> {
  const english = resolveLocale((await searchParams).lang) === "en"
  return english
    ? { title: "HCU 3D observatory and exploratory simulator", description: "Interactive perspective-projected HCU field, evidence-bounded graph analytics, documented sources, assumptions and reproducible researcher simulations." }
    : { title: "Observatorio HCU 3D y simulador exploratorio", description: "Campo HCU tridimensional interactivo, analítica descriptiva del grafo, fuentes documentadas, supuestos explícitos y simulaciones reproducibles por investigador." }
}

export default async function HcuPage({ searchParams }: { searchParams: SearchParams }) {
  const locale = resolveLocale((await searchParams).lang)
  const english = locale === "en"
  // La base de datos es opcional en esta página pública: si no está configurada
  // o no responde, se muestra el modelo federado declarado en el repositorio.
  const [publicGraphResult, session] = await Promise.all([
    getPublicHcuGraph().catch(() => null),
    getServerSession().catch(() => null),
  ])
  const federationSource = getHcuFederationModel()
  const hasPublicGraph = Boolean(publicGraphResult && publicGraphResult.domains.length > 0)
  const displaySource = hasPublicGraph && publicGraphResult ? publicGraphResult : federationSource
  const graph = {
    domains: displaySource.domains.map(({ id, nameEs, nameEn, descriptionEs, descriptionEn, sortOrder }) => ({ id, nameEs, nameEn, descriptionEs, descriptionEn, sortOrder })),
    atoms: displaySource.atoms.map(({ id, domainId, nameEs, nameEn, descriptionEs, descriptionEn, influenceX, riskY, evidenceZ, isProvisional, isQuarantined }) => ({ id, domainId, nameEs, nameEn, descriptionEs, descriptionEn, influenceX, riskY, evidenceZ, isProvisional, isQuarantined })),
    edges: displaySource.edges.map(({ id, sourceAtomIds, targetAtomIds, weight, sign, delayYears, tqafLevel, evidenceStatus, sourceTitle, sourceUrl }) => ({ id, sourceAtomIds, targetAtomIds, weight, sign, delayYears, tqafLevel, evidenceStatus, sourceTitle, sourceUrl })),
  }
  const usingDeclaredFallback = !hasPublicGraph
  const federationGraph = {
    domains: federationSource.domains.map(({ id, nameEs, nameEn, descriptionEs, descriptionEn, sortOrder }) => ({ id, nameEs, nameEn, descriptionEs, descriptionEn, sortOrder })),
    atoms: federationSource.atoms.map(({ id, domainId, nameEs, nameEn, descriptionEs, descriptionEn, influenceX, riskY, evidenceZ, isProvisional, isQuarantined }) => ({ id, domainId, nameEs, nameEn, descriptionEs, descriptionEn, influenceX, riskY, evidenceZ, isProvisional, isQuarantined })),
    edges: federationSource.edges.map(({ id, sourceAtomIds, targetAtomIds, weight, sign, delayYears, tqafLevel, evidenceStatus, sourceTitle, sourceUrl }) => ({ id, sourceAtomIds, targetAtomIds, weight, sign, delayYears, tqafLevel, evidenceStatus, sourceTitle, sourceUrl })),
  }
  return <TamvAppShell locale={locale}>
    <PageIntro number="03" eyebrow={english ? "HCU / SPATIAL KNOWLEDGE OBSERVATORY" : "HCU / OBSERVATORIO ESPACIAL DE CONOCIMIENTO"} title={english ? "A three-dimensional field of" : "Un universo tridimensional de"} accent={english ? "traceable relationships." : "relaciones trazables."} description={english ? "Explore the public graph as a perspective-projected 3D field with orbital groups, dynamic flows, selectable records, evidence-state filters and descriptive analytics. The geometry is a visual encoding of declarations, not a causal or predictive model." : "Explora el grafo público como un campo 3D en perspectiva con grupos orbitales, flujos dinámicos, registros seleccionables, filtros de evidencia y analítica descriptiva. La geometría codifica declaraciones; no constituye un modelo causal ni predictivo."} locale={locale} actions={<LanguageSwitch pathname="/hcu" locale={locale} />} />
    <section className="section hcu-overview-section"><div className="container"><div className="hcu-overview-grid">
      <article><span>{graph.domains.length.toString().padStart(2, "0")}</span><h2>{english ? "registered domains" : "dominios registrados"}</h2><p>{english ? "Current graph records." : "Registros vigentes del grafo."}</p></article>
      <article><span>{graph.atoms.length.toString().padStart(2, "0")}</span><h2>{english ? "modeled atoms" : "átomos modelados"}</h2><p>{english ? "Inputs declared for exploratory analysis." : "Entradas declaradas para el análisis exploratorio."}</p></article>
      <article><span>{graph.edges.length.toString().padStart(2, "0")}</span><h2>{english ? "declared relationships" : "relaciones declaradas"}</h2><p>{english ? "Evidence status is visible; edges are not causal findings." : "El estado de evidencia es visible; no son hallazgos causales."}</p></article>
    </div>
    {usingDeclaredFallback && <div className="detail-note hcu-gap-note" role="status"><strong>{english ? "Public database graph not available" : "Grafo público de base de datos no disponible"}</strong><span>{english ? "The page is rendering the declared federations-v1 model from the repository instead of the database-backed public graph. These are explicit synthetic hypotheses, not observations, and no data loss is implied: the database may simply not be configured in this deployment." : "La página muestra el modelo federations-v1 declarado en el repositorio en lugar del grafo público servido por la base de datos. Son hipótesis sintéticas explícitas, no observaciones, y no implica pérdida de datos: la base de datos puede no estar configurada en este despliegue."}</span></div>}<div className="detail-note hcu-gap-note"><strong>{english ? "Seven-federation coverage profile" : "Cobertura de las siete federaciones"}</strong><span>{english ? "A separate federations-v1 simulation profile now covers all seven canonical areas with 21 provisional atoms and 21 synthetic relationships. These are explicit model assumptions, not empirical observations, and are not applied to the database. The historical six-domain hub seed remains separate and is not mapped one-to-one to the seven federations." : "El perfil de simulación federations-v1 cubre los siete ámbitos canónicos con 21 átomos provisionales y 21 relaciones sintéticas. Son supuestos explícitos del modelo, no observaciones empíricas, y no están aplicados a la base de datos. La semilla histórica del hub, con seis dominios, permanece separada: no se fuerza una correspondencia uno a uno con las siete federaciones."}</span></div></div></section>
    <section className="section"><div className="container"><div className="detail-note hcu-gap-note"><strong>{english ? "Hub seed, declared as hypothesis" : "Semilla del hub, declarada como hipótesis"}</strong><span>{english ? "The legacy hub seed is a separate historical profile (6 domains, 26 atoms, 8 hyperedges). Its values are declared hypotheses, not independent measurements. It has not been applied to the database and is not the seven-federation simulation profile. " : "La semilla histórica del hub es un perfil separado (6 dominios, 26 átomos y 8 hiperaristas). Sus valores son hipótesis declaradas, no mediciones independientes. No se ha aplicado a la base de datos y no es el perfil de simulación de siete federaciones. "}<Link className="text-link" href="https://github.com/OsoPanda1/desarrollo-tamv-online-network/blob/main/docs/architecture/hcu-reconciliation.md" target="_blank" rel="noopener noreferrer">{english ? "Read the reconciliation note" : "Leer la nota de reconciliación"} <ArrowUpRight aria-hidden="true" /></Link></span></div></div></section>
    <HcuExperience graph={graph} federationGraph={federationGraph} loggedIn={Boolean(session?.user)} locale={locale} />
    <section className="section hcu-spec-section"><div className="container hcu-spec-card"><div><p className="eyebrow eyebrow-light">{english ? "METHOD REFERENCE" : "REFERENCIA METODOLÓGICA"}</p><h2>{english ? "The instrument is not the full architecture." : "El instrumento no es toda la arquitectura."}</h2><p>{english ? "This version serves the public graph and authenticated simulation only. It does not execute the complete L01–L14 governed pipeline, external actions, digital signatures, or external anchoring described as future requirements." : "Esta versión sirve el grafo público y la simulación autenticada. No ejecuta el pipeline gobernado L01–L14 completo, efectos externos, firmas digitales ni anclajes externos descritos como requisitos futuros."}</p><p>{english ? "The result hash is a local integrity check. It cannot detect a full rewrite without an external anchor and is not a cryptographic certificate." : "El hash de resultado es un control local de integridad. Sin ancla externa no detecta una reescritura completa ni es un certificado criptográfico."}</p></div><div className="hcu-spec-actions"><Link className="button button-copper" href="https://doi.org/10.5281/zenodo.19436662" target="_blank" rel="noopener noreferrer">{english ? "Open master reference" : "Consultar referencia maestra"} <ArrowUpRight aria-hidden="true" /></Link><Link className="text-link" href="/desarrolladores">{english ? "Read API documentation" : "Ver documentación API"} <ArrowUpRight aria-hidden="true" /></Link><Link className="text-link" href="/enciclopedia/04-modulos-tecnicos">{english ? "Read the encyclopedia technical chapter" : "Consultar el capítulo técnico de la enciclopedia"} <ArrowUpRight aria-hidden="true" /></Link><Link className="text-link" href="/api/public/knowledge-graph" target="_blank" rel="noopener noreferrer">{english ? "Explore the public knowledge graph (JSON-LD)" : "Explorar el grafo público de conocimiento (JSON-LD)"} <ArrowUpRight aria-hidden="true" /></Link></div><div className="detail-note hcu-gap-note"><strong>{english ? "Note on the DOI" : "Nota sobre el DOI"}</strong><span>{english ? "DOI 10.5281/zenodo.19436662 carries a triple attribution in the documents: the Atlas (Atlas V4, header), the Conceptual Consistency Evaluation of Isabella V1.0 (Atlas V4, §XV), and the OSF project “TAMV Paradigm & RDM Digital Hub” (OSF, §V); the Master Manual assigns that same Evaluation to DOI 10.5281/zenodo.20606361." : "El DOI 10.5281/zenodo.19436662 tiene triple atribución en los documentos: el Atlas (Atlas V4, encabezado), la Evaluación de Consistencia Conceptual de Isabella V1.0 (Atlas V4, §XV) y el proyecto OSF «TAMV Paradigm & RDM Digital Hub» (OSF, §V); el Manual Maestro asigna esa misma Evaluación al DOI 10.5281/zenodo.20606361."}</span></div></div></section>
      </TamvAppShell>
}
