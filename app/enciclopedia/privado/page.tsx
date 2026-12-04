import type { Metadata } from "next"
import Link from "next/link"
import { FilePenLine } from "lucide-react"
import Link from "next/link"
import { ArrowLeft, BookOpen, LockKeyhole, ShieldCheck } from "lucide-react"
import { TamvAppShell } from "@/components/tamv-app-shell"
import { PageIntro } from "@/components/shared/page-intro"
import { LanguageSwitch } from "@/components/shared/language-switch"
import { resolveLocale } from "@/lib/i18n"
import { getAppRole, getServerSession } from "@/lib/auth-helpers"
import { PrivateEncyclopediaLibrary } from "@/components/encyclopedia/private-library"

type SearchParams = Promise<{ lang?: string }>
export const dynamic = "force-dynamic"

export async function generateMetadata({ searchParams }: { searchParams: SearchParams }): Promise<Metadata> {
  const english = resolveLocale((await searchParams).lang) === "en"
  return english
    ? { title: "Member research library | TAMV", robots: { index: false, follow: false }, description: "Authenticated, server-gated research materials for eligible TAMV individual members." }
    : { title: "Biblioteca privada de investigación | TAMV", robots: { index: false, follow: false }, description: "Materiales de investigación autenticados y protegidos en el servidor para miembros individuales TAMV con membresía vigente." }
}

export default async function PrivateEncyclopediaPage({ searchParams }: { searchParams: SearchParams }) {
  const locale = resolveLocale((await searchParams).lang)
  const english = locale === "en"
  const session = await getServerSession()
  const role = session?.user ? await getAppRole(session.user.id) : null
  const canEdit = role === "admin" || role === "editor"
  return <TamvAppShell locale={locale}>
    <PageIntro
      eyebrow={english ? "MEMBERS · PRIVATE RESEARCH MATERIALS" : "MEMBRESÍAS · MATERIALES PRIVADOS DE INVESTIGACIÓN"}
      title={english ? "Member research library" : "Biblioteca privada de investigación"}
      accent={english ? "Private content, checked on the server." : "Contenido privado, autorizado en el servidor."}
      description={english
        ? "The public encyclopedia stays open. Additional member materials are delivered only after the server verifies your session and an active individual subscription. No browser redirect grants access."
        : "La enciclopedia pública permanece abierta. Los materiales adicionales se entregan solo después de que el servidor verifica tu sesión y una membresía individual vigente. Ninguna redirección del navegador concede acceso."}
      locale={locale}
      actions={<><LanguageSwitch pathname="/enciclopedia/privado" locale={locale} />{canEdit && <Link className="text-link" href="/portal/enciclopedia"><FilePenLine size={15} aria-hidden="true" /> {english ? "Editorial workspace" : "Espacio editorial"}</Link>}</> }
    />
    <section className="section"><div className="container">
      <div className="membership-live-gate-notice" role="note"><ShieldCheck aria-hidden="true" /><span>{english ? "Access rule: active/trialing individual subscription with a future current-period end. Enterprise access remains disabled until organization and seat authorization is implemented. Private material is stored in the database, not in public Markdown files." : "Regla de acceso: membresía individual active/trialing con fecha de fin de periodo futura. El acceso empresarial sigue deshabilitado hasta implementar autorización de organización y asientos. El material privado se almacena en la base de datos, no en archivos Markdown públicos."}</span></div>
      <div className="knowledge-multiverse-intro">
        <div><p className="eyebrow">{english ? "PRIVATE CONTENT GATE" : "PUERTA DE CONTENIDO PRIVADO"}</p><h2>{english ? "Your membership determines access." : "Tu membresía determina el acceso."}</h2><p>{english ? "If no private chapters have been published yet, the library will say so. The gate does not relabel public chapters as premium." : "Si todavía no se han publicado capítulos privados, la biblioteca lo indicará. Esta puerta no reclasifica capítulos públicos como premium."}</p></div>
        <div className="knowledge-multiverse-intro__links"><Link className="text-link" href="/enciclopedia"><ArrowLeft size={16} aria-hidden="true" /> {english ? "Back to the public encyclopedia" : "Volver a la enciclopedia pública"}</Link><Link className="text-link" href="/membresias"><LockKeyhole size={16} aria-hidden="true" /> {english ? "Membership terms" : "Condiciones de membresía"}</Link></div>
      </div>
      <PrivateEncyclopediaLibrary locale={locale} />
    </div></section>
  </TamvAppShell>
}
