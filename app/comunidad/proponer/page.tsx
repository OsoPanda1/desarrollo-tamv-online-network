import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft, ArrowUpRight, ClipboardList, Github, ShieldAlert } from "lucide-react"
import { TamvAppShell } from "@/components/tamv-app-shell"
import { LanguageSwitch } from "@/components/shared/language-switch"
import { PageIntro } from "@/components/shared/page-intro"
import { resolveLocale } from "@/lib/i18n"

type SearchParams = Promise<{ lang?: string }>

export async function generateMetadata({ searchParams }: { searchParams: SearchParams }): Promise<Metadata> {
  const english = resolveLocale((await searchParams).lang) === "en"
  return english
    ? { title: "Propose a Community Devs project | TAMV Online Network", description: "Submit a structured public project proposal for review in the TAMV community catalogue." }
    : { title: "Proponer un proyecto | TAMV Online Network Community Devs", description: "Envía una propuesta pública estructurada para revisión en el catálogo comunitario TAMV." }
}

export default async function CommunityProjectProposalPage({ searchParams }: { searchParams: SearchParams }) {
  const locale = resolveLocale((await searchParams).lang)
  const english = locale === "en"
  const intakeUrl = "https://github.com/OsoPanda1/desarrollo-tamv-online-network/issues/new?template=community-project-submission.yml"

  return <TamvAppShell locale={locale} vertical="community">
    <PageIntro
      number="03"
      eyebrow="TAMV ONLINE NETWORK · COMMUNITY DEVS"
      title={english ? "Propose an open project." : "Propón un proyecto abierto."}
      accent={english ? "A transparent, reviewable intake." : "Un registro transparente y revisable."}
      description={english
        ? "Use the structured public GitHub form to propose a repository for discovery in the TAMV community catalogue. Maintainers review submissions; inclusion is not automatic."
        : "Utiliza el formulario público estructurado de GitHub para proponer un repositorio al catálogo comunitario TAMV. Las propuestas se revisan; la inclusión no es automática."}
      locale={locale}
      actions={<LanguageSwitch pathname="/comunidad/proponer" locale={locale} />}
    />
    <section className="section community-submit-section">
      <div className="container">
        <div className="community-submit-grid">
          <article className="community-submit-card">
            <div className="community-submit-icon"><ClipboardList aria-hidden="true" /></div>
            <p className="eyebrow">{english ? "PROJECT INTAKE" : "REGISTRO DE PROYECTOS"}</p>
            <h2>{english ? "Submit the project record" : "Envía la ficha del proyecto"}</h2>
            <p>{english
              ? "The form collects the public repository, purpose, maintainer, maturity, license, contribution opportunities and supporting links."
              : "El formulario reúne el repositorio público, propósito, responsable, madurez, licencia, oportunidades de contribución y enlaces de evidencia."}</p>
            <a className="community-submit-primary" href={intakeUrl} target="_blank" rel="noopener noreferrer">
              <Github aria-hidden="true" /> {english ? "Open public GitHub form" : "Abrir formulario público de GitHub"} <ArrowUpRight aria-hidden="true" />
            </a>
            <p className="community-submit-caption">{english ? "A GitHub account is required to submit the issue." : "Se requiere una cuenta de GitHub para enviar la propuesta."}</p>
          </article>
          <aside className="community-submit-note">
            <ShieldAlert aria-hidden="true" />
            <h2>{english ? "Before submitting" : "Antes de enviar"}</h2>
            <ul>
              <li>{english ? "The issue is public and visible in the repository." : "La propuesta se crea como un issue público visible en el repositorio."}</li>
              <li>{english ? "Never include credentials, access tokens, private URLs or confidential data." : "No incluyas credenciales, tokens, URL privadas ni información confidencial."}</li>
              <li>{english ? "Submission is not endorsement, funding, DOI assignment or automatic catalogue inclusion." : "El envío no implica aval, financiación, asignación de DOI ni inclusión automática en el catálogo."}</li>
              <li>{english ? "State the current maturity honestly and link evidence that supports your claims." : "Declara la madurez real del proyecto y enlaza evidencia que respalde tus afirmaciones."}</li>
            </ul>
            <Link href={english ? "/comunidad?lang=en" : "/comunidad"}><ArrowLeft aria-hidden="true" /> {english ? "Back to Community Devs" : "Volver a Community Devs"}</Link>
          </aside>
        </div>
        <div className="community-submit-editorial">
          <h2>{english ? "Research submissions use a separate workflow" : "Las propuestas de investigación usan otro flujo"}</h2>
          <p>{english
            ? "If you want to submit a research topic or editorial proposal rather than register an open-source project, use the private research portal. That workflow requires a TAMV account."
            : "Si deseas enviar un tema de investigación o una propuesta editorial, en lugar de registrar un proyecto open source, utiliza el portal privado de investigación. Ese flujo requiere una cuenta TAMV."}</p>
          <Link href={english ? "/portal/propuestas/nueva?lang=en" : "/portal/propuestas/nueva"}>{english ? "Open research proposal workflow" : "Abrir flujo de propuesta de investigación"} <ArrowUpRight aria-hidden="true" /></Link>
        </div>
      </div>
    </section>
  </TamvAppShell>
}
