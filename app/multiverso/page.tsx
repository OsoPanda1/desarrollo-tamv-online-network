import type { Metadata } from "next"
import Link from "next/link"
import { ArrowUpRight, BookOpen, Network } from "lucide-react"
import { TamvAppShell } from "@/components/tamv-app-shell"
import { PageIntro } from "@/components/shared/page-intro"
import { LanguageSwitch } from "@/components/shared/language-switch"
import { PublicKnowledgeExplorer } from "@/components/knowledge/public-knowledge-explorer"
import { resolveLocale } from "@/lib/i18n"

type SearchParams = Promise<{ lang?: string }>
export const dynamic = "force-dynamic"

export async function generateMetadata({ searchParams }: { searchParams: SearchParams }): Promise<Metadata> {
  const english = resolveLocale((await searchParams).lang) === "en"
  return english
    ? { title: "TAMV Knowledge Multiverse", description: "Explore TAMV's public evidence graph, research metadata, repository catalogue, and explicitly versioned HCU models." }
    : { title: "Multiuniverso de conocimiento TAMV", description: "Explora el grafo público de evidencia, los metadatos de investigación, el catálogo de repositorios y los modelos HCU versionados de TAMV." }
}

export default async function KnowledgeMultiversePage({ searchParams }: { searchParams: SearchParams }) {
  const locale = resolveLocale((await searchParams).lang)
  const english = locale === "en"
  return <TamvAppShell locale={locale}>
    <PageIntro
      eyebrow={english ? "OPEN KNOWLEDGE · GRAPH · PROVENANCE" : "CONOCIMIENTO ABIERTO · GRAFO · PROCEDENCIA"}
      title={english ? "TAMV Knowledge Multiverse" : "Multiuniverso de conocimiento TAMV"}
      accent={english ? "One public index. Explicit links. Visible limits." : "Un índice público. Relaciones explícitas. Límites visibles."}
      description={english
        ? "A machine-readable, read-only map of versioned knowledge records. Browse claims, citations, public repositories and distinct HCU model seeds without confusing cataloguing with validation."
        : "Un mapa de solo lectura y legible por máquinas de registros versionados. Explora afirmaciones, citas, repositorios públicos y semillas HCU distintas sin confundir catalogación con validación."}
      locale={locale}
      actions={<LanguageSwitch pathname="/multiverso" locale={locale} />}
    />
    <section className="section knowledge-multiverse-section">
      <div className="container">
        <div className="knowledge-multiverse-intro">
          <div><p className="eyebrow">{english ? "A PUBLIC RESEARCH SURFACE" : "UNA SUPERFICIE PÚBLICA DE INVESTIGACIÓN"}</p><h2>{english ? "Explore the relationships, not just the files." : "Explora las relaciones, no solo los archivos."}</h2><p>{english ? "The index links project claims to their registered sources and makes the research corpus, repository discovery and HCU model boundaries inspectable." : "El índice enlaza las afirmaciones del proyecto con sus fuentes registradas y permite inspeccionar el corpus bibliográfico, el descubrimiento de repositorios y los límites de los modelos HCU."}</p></div>
          <div className="knowledge-multiverse-intro__links">
            <Link className="text-link" href="/enciclopedia"><BookOpen size={16} aria-hidden="true" /> {english ? "Open the encyclopedia" : "Abrir la enciclopedia"} <ArrowUpRight size={14} aria-hidden="true" /></Link>
            <Link className="text-link" href="/api/public/knowledge-graph" target="_blank" rel="noopener noreferrer"><Network size={16} aria-hidden="true" /> {english ? "Open JSON-LD API" : "Abrir API JSON-LD"} <ArrowUpRight size={14} aria-hidden="true" /></Link>
          </div>
        </div>
        <PublicKnowledgeExplorer locale={locale} />
      </div>
    </section>
  </TamvAppShell>
}
