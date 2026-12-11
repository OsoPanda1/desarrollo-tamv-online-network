import type { Metadata } from "next"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { TamvAppShell } from "@/components/tamv-app-shell"
import { LanguageSwitch } from "@/components/shared/language-switch"
import { PageIntro } from "@/components/shared/page-intro"
import { resolveLocale } from "@/lib/i18n"

export const dynamic = "force-dynamic"
type SearchParams = Promise<{ lang?: string }>

export async function generateMetadata({ searchParams }: { searchParams: SearchParams }): Promise<Metadata> {
  const english = resolveLocale((await searchParams).lang) === "en"
  return english
    ? { title: "ORCID integration", description: "How TAMV links ORCID iDs, deposits works, invites co-authors and flags authenticated identifiers." }
    : { title: "Integración con ORCID", description: "Cómo TAMV vincula ORCID, deposita obras, invita coautores y distingue identificadores autenticados." }
}

export default async function OrcidIntegrationPage({ searchParams }: { searchParams: SearchParams }) {
  const locale = resolveLocale((await searchParams).lang)
  const english = locale === "en"

  const sections = english ? [
    {
      title: "What the integration does",
      items: [
        "Links an ORCID iD through OAuth with a single-use state, PKCE and an encrypted token.",
        "Distinguishes an authenticated iD from one merely declared in a profile.",
        "Reads a bounded public record from pub.orcid.org; does not label the profile as verified.",
        "On the research profile page, the owner can preview public ORCID name, keywords and employment data, apply suggestions to the form, review them and save manually.",
        "Writes a published work to the author's ORCID record on request, storing the put-code so it is updated instead of duplicated.",
        "Lets an author generate a one-use invitation so a co-author confirms with their own authenticated ORCID.",
        "Exports authenticated ORCID iDs with an explicit tamv:authenticated flag.",
      ],
    },
    {
      title: "What it does not do",
      items: [
        "TAMV is not an ORCID Certified Service Provider. Nothing here is a certification.",
        "An OAuth link does not prove employment, affiliation or authorship beyond the authorization.",
        "A co-author invitation does not prove prior authorship or peer review.",
        "The integration does not send email: the invitation link is generated for the owner to deliver.",
        "Works are deposited on request, not automatically by default.",
        "Public-record import is a preview; TAMV does not save suggestions automatically and does not verify imported affiliations.",
      ],
    },
    {
      title: "How to use it",
      items: [
        "Sign in and open Tu identidad de investigación to link or revoke your ORCID.",
        "Request /activities/update from ORCID before using work deposit; without that scope the server refuses to write.",
        "To reuse public profile data, open Tu identidad de investigación, select Consultar sugerencias ORCID, review the preview, apply only the fields you want and then save the profile.",
        "Open a published proposal and use the ORCID panel to deposit the work or generate a co-author invitation.",
        "Confirm a co-author invitation from the link the owner sends you, signing in with the account that links your ORCID.",
      ],
    },
  ] : [
    {
      title: "Qué hace la integración",
      items: [
        "Vincula un ORCID mediante OAuth con state de un solo uso, PKCE y token cifrado.",
        "Distingue un ORCID autenticado de uno solo declarado en el perfil.",
        "Lee un registro público acotado de pub.orcid.org; no marca el perfil como verificado.",
        "En la ficha de investigación, la persona puede consultar nombre, palabras clave y empleo públicos de ORCID, aplicar sugerencias al formulario, revisarlas y guardar manualmente.",
        "Escribe una obra publicada en el registro ORCID de la autoría cuando se solicita, guardando el put-code para actualizarla en lugar de duplicarla.",
        "Permite generar una invitación de un solo uso para que un coautor confirme con su propio ORCID autenticado.",
        "Exporta ORCID autenticados con una bandera explícita tamv:authenticated.",
      ],
    },
    {
      title: "Qué no hace",
      items: [
        "TAMV no es un ORCID Certified Service Provider. Nada de esto constituye una certificación.",
        "Un vínculo OAuth no prueba empleo, afiliación ni autoría más allá de la autorización.",
        "Una invitación de coautoría no prueba autoría previa ni revisión por pares.",
        "La integración no envía correo: el enlace de invitación se genera para que el propietario lo entregue.",
        "Las obras se depositan a solicitud, no automáticamente por defecto.",
        "La importación pública es una vista previa: TAMV no guarda sugerencias automáticamente ni verifica afiliaciones importadas.",
      ],
    },
    {
      title: "Cómo usarla",
      items: [
        "Inicia sesión y abre Tu identidad de investigación para vincular o revocar tu ORCID.",
        "Solicita /activities/update a ORCID antes de usar el depósito de obras; sin ese alcance el servidor se niega a escribir.",
        "Para reutilizar datos públicos, abre Tu identidad de investigación, pulsa Consultar sugerencias ORCID, revisa la vista previa, aplica solo los campos que quieras y guarda el perfil después.",
        "Abre una propuesta publicada y usa el panel ORCID para depositar la obra o generar una invitación de coautoría.",
        "Confirma una invitación desde el enlace que te entregue el propietario, iniciando sesión con la cuenta que vincula tu ORCID.",
      ],
    },
  ]

  return <TamvAppShell locale={locale}>
    <PageIntro
      number="ORCID"
      eyebrow="IDENTIDAD DE INVESTIGACIÓN"
      title={english ? "ORCID, with" : "ORCID, con"}
      accent={english ? "explicit boundaries." : "límites explícitos."}
      description={english
        ? "TAMV links authenticated ORCID iDs, displays them per ORCID's guidelines and can deposit works on request. It does not certify identity, affiliation or authorship."
        : "TAMV vincula ORCID autenticados, los muestra según las guías de ORCID y puede depositar obras a solicitud. No certifica identidad, afiliación ni autoría."}
      locale={locale}
      actions={<LanguageSwitch pathname="/docs/orcid-integration" locale={locale} />}
    />
    <section className="section"><div className="container">
      {sections.map((section) => <article className="portal-content-card" key={section.title}>
        <p className="eyebrow">ORCID</p>
        <h2>{section.title}</h2>
        <ul className="research-lines">
          {section.items.map((item) => <li key={item}>{item}</li>)}
        </ul>
      </article>)}
      <article className="portal-content-card">
        <p className="eyebrow">{english ? "TECHNICAL REFERENCES" : "REFERENCIAS TÉCNICAS"}</p>
        <h2>{english ? "Configuration and evidence" : "Configuración y evidencia"}</h2>
        <p>{english
          ? "The configuration guide documents environment variables, scopes, storage and security boundaries. The CSP readiness matrix records what is verified, partial, absent and blocked."
          : "La guía de configuración documenta variables, alcances, almacenamiento y fronteras de seguridad. La matriz de preparación CSP registra lo verificado, lo parcial, lo ausente y lo bloqueado."}</p>
        <p>
          <Link className="text-link" href="/desarrolladores">{english ? "Public API quickstart" : "Inicio de la API pública"} <ArrowUpRight aria-hidden="true" /></Link>
        </p>
        <p>
          <Link className="text-link" href="/api/v1/exports/research">{english ? "Research metadata export" : "Exporte de metadatos de investigación"} <ArrowUpRight aria-hidden="true" /></Link>
        </p>
        <p className="form-note">{english
          ? "Source documents: docs/architecture/orcid-oauth-config.md and docs/architecture/orcid-csp-readiness.md in the repository."
          : "Documentos fuente: docs/architecture/orcid-oauth-config.md y docs/architecture/orcid-csp-readiness.md en el repositorio."}</p>
      </article>
    </div></section>
  </TamvAppShell>
}
