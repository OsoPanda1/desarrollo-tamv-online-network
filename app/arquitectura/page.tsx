import type { Metadata } from "next"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { TamvAppShell } from "@/components/tamv-app-shell"
import { TamvSectionMedia } from "@/components/tamv-section-media"
import { TamvArchitectureReference } from "@/components/tamv-architecture-reference"
import { LanguageSwitch } from "@/components/shared/language-switch"
import { PageIntro } from "@/components/shared/page-intro"
import { localizedPath, resolveLocale } from "@/lib/i18n"

type SearchParams = Promise<{ lang?: string }>

export async function generateMetadata({ searchParams }: { searchParams: SearchParams }): Promise<Metadata> {
  const english = resolveLocale((await searchParams).lang) === "en"
  return english
    ? { title: "Architecture and maturity", description: "A transparent register separating the supplied Isabella Cero blueprint from implemented TAMV website capabilities." }
    : { title: "Arquitectura y madurez", description: "Registro transparente que separa el plano Isabella Cero proporcionado de las capacidades implementadas en el sitio TAMV." }
}

export default async function ArchitecturePage({ searchParams }: { searchParams: SearchParams }) {
  const locale = resolveLocale((await searchParams).lang)
  const english = locale === "en"
  return <TamvAppShell locale={locale}>
    <PageIntro number="07" eyebrow={english ? "ARCHITECTURE & MATURITY" : "ARQUITECTURA Y MADUREZ"} title={english ? "Specify clearly." : "Especificar con claridad."} accent={english ? "Implement transparently." : "Implementar con transparencia."} description={english ? "A traceable reading of the supplied Isabella Cero documents, with current runtime boundaries made explicit." : "Una lectura trazable de los documentos Isabella Cero proporcionados, con límites del runtime actual explícitos."} locale={locale} actions={<LanguageSwitch pathname="/arquitectura" locale={locale} />} />
    <section className="section architecture-page-section"><div className="container"><TamvArchitectureReference locale={locale} /></div></section>
    <section className="section architecture-quantum-cta-section"><div className="container architecture-quantum-cta">
      <div>
        <p className="eyebrow">{english ? "POST-QUANTUM READINESS" : "PREPARACIÓN POST-CUÁNTICA"}</p>
        <h2>{english ? "PQC is not a quantum computer." : "La PQC no es una computadora cuántica."}</h2>
        <p>{english ? "Read the static assessment of the supplied architecture: verification levels, module consolidation, PQC migration, and the P0 blockers that must be fixed before integrating the bridge." : "Lee la evaluación estática de la arquitectura entregada: niveles de verificación, consolidación de módulos, migración PQC y los bloqueos P0 que deben corregirse antes de integrar el bridge."}</p>
      </div>
      <Link className="button button-outline-dark" href={localizedPath("/arquitectura/cuantica", locale)}>{english ? "Open the assessment" : "Abrir la evaluación"} <ArrowUpRight aria-hidden="true" /></Link>
    </div></section>
  <TamvSectionMedia area="architecture" locale={locale} />
      </TamvAppShell>
}
