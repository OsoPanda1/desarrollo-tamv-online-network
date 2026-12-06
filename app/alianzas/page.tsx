import type { Metadata } from "next"
import { ArrowUpRight } from "lucide-react"
import { TamvAppShell } from "@/components/tamv-app-shell"
import { LanguageSwitch } from "@/components/shared/language-switch"
import { PageIntro } from "@/components/shared/page-intro"
import { localizedPath, resolveLocale } from "@/lib/i18n"

type SearchParams = Promise<{ lang?: string }>

export async function generateMetadata({ searchParams }: { searchParams: SearchParams }): Promise<Metadata> {
  const english = resolveLocale((await searchParams).lang) === "en"
  return english
    ? {
        title: "Alliances and institutional adhesion · TAMV",
        description: "How a university, institution or collective can review, audit or join TAMV Online Network. Only signed agreements are shown.",
      }
    : {
        title: "Alianzas y adhesión institucional · TAMV",
        description: "Cómo una universidad, institución o colectivo puede revisar, auditar o sumarse a TAMV Online Network. Solo se muestran convenios firmados.",
      }
}

const STEPS = [
  {
    href: "/estandar",
    es: "Revisar el Estándar de integridad abierta, que define cómo se clasifican y acotan las afirmaciones.",
    en: "Review the Open Integrity Standard, which defines how claims are classified and bounded.",
  },
  {
    href: "/fuentes",
    es: "Verificar fuentes, registros DOI y el nivel de madurez declarado de cada proyecto.",
    en: "Check sources, DOI records and the declared maturity level of each project.",
  },
  {
    href: "/gobernanza",
    es: "Revisar los marcos de gobernanza y las jurisdicciones declaradas, con su estado de evidencia.",
    en: "Review the governance frameworks and declared jurisdictions, with their evidence status.",
  },
] as const

export default async function AlianzasPage({ searchParams }: { searchParams: SearchParams }) {
  const locale = resolveLocale((await searchParams).lang)
  const english = locale === "en"
  return (
    <TamvAppShell locale={locale}>
      <PageIntro
        eyebrow={english ? "Adhesion and audit" : "Adhesión y auditoría"}
        title={english ? "Alliances and institutional adhesion" : "Alianzas y adhesión institucional"}
        description={
          english
            ? "How an institution or collective can review, audit or join the project. This site does not show agreements that are not signed."
            : "Cómo una institución o colectivo puede revisar, auditar o sumarse al proyecto. Este sitio no muestra convenios que no estén firmados."
        }
        locale={locale}
        actions={<LanguageSwitch pathname="/alianzas" locale={locale} />}
      />

      <main className="alianzas-page" lang={locale}>
        <section className="alianzas-section" aria-labelledby="alianzas-status">
          <h2 id="alianzas-status">{english ? "Current status" : "Estado actual"}</h2>
          <p>
            {english
              ? "TAMV Online Network is an independent initiative. No agreement, adhesion or third-party endorsement is published on this site."
              : "TAMV Online Network es una iniciativa independiente. En este sitio no se publica ningún convenio, adhesión ni respaldo de terceros."}
          </p>
        </section>

        <section className="alianzas-section" aria-labelledby="alianzas-steps">
          <h2 id="alianzas-steps">{english ? "How to review or join" : "Cómo revisar o sumarse"}</h2>
          <ol className="alianzas-steps">
            {STEPS.map((step) => (
              <li key={step.href}>
                <a href={localizedPath(step.href, locale)}>
                  {english ? step.en : step.es} <ArrowUpRight aria-hidden="true" />
                </a>
              </li>
            ))}
            <li>
              <a href="mailto:anubiscastillo@visitarealdelmonte.online">
                {english
                  ? "Propose a collaboration or an audit through the institutional contact."
                  : "Proponer una colaboración o una auditoría por el contacto institucional."}{" "}
                <ArrowUpRight aria-hidden="true" />
              </a>
            </li>
          </ol>
        </section>

        <section className="alianzas-section" aria-labelledby="alianzas-limits">
          <h2 id="alianzas-limits">{english ? "What adhesion does not mean" : "Qué no implica una adhesión"}</h2>
          <p>
            {english
              ? "Adhesion does not imply accreditation, certification or financial backing. Those terms exist only in a signed agreement with public terms."
              : "Una adhesión no implica acreditación, certificación ni respaldo financiero. Esos términos existen solo en un convenio firmado con condiciones públicas."}
          </p>
        </section>

        <section className="alianzas-section" aria-labelledby="alianzas-sustainability">
          <h2 id="alianzas-sustainability">{english ? "Sustainability" : "Sostenibilidad"}</h2>
          <p>
            {english
              ? "The sustainability ledger assigns no percentages until there is a signed agreement or verifiable evidence for them. Until then, each line stays marked as pending."
              : "El libro mayor de sostenibilidad no asigna porcentajes hasta que exista un convenio firmado o evidencia verificable que los respalde. Mientras tanto, cada línea permanece marcada como pendiente."}
          </p>
          <a className="alianzas-link" href={localizedPath("/institucionalizacion", locale)}>
            {english ? "Institutionalization roadmap" : "Hoja de ruta de institucionalización"} <ArrowUpRight aria-hidden="true" />
          </a>
        </section>
      </main>
    </TamvAppShell>
  )
}
