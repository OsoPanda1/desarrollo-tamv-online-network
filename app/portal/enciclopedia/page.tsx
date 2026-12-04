import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { TamvAppShell } from "@/components/tamv-app-shell"
import { PageIntro } from "@/components/shared/page-intro"
import { LanguageSwitch } from "@/components/shared/language-switch"
import { PrivateChapterEditor } from "@/components/encyclopedia/private-chapter-editor"
import { getAppRole, getServerSession } from "@/lib/auth-helpers"
import { resolveLocale } from "@/lib/i18n"

type SearchParams = Promise<{ lang?: string }>
export const dynamic = "force-dynamic"
export const metadata: Metadata = { title: "Edición privada de la enciclopedia TAMV", robots: { index: false, follow: false } }

export default async function PrivateEncyclopediaEditorPage({ searchParams }: { searchParams: SearchParams }) {
  const locale = resolveLocale((await searchParams).lang)
  const english = locale === "en"
  const session = await getServerSession()
  if (!session?.user) redirect("/sign-in?next=%2Fportal%2Fenciclopedia")
  const role = await getAppRole(session.user.id)
  if (role !== "admin" && role !== "editor") redirect("/portal")
  return <TamvAppShell locale={locale}>
    <PageIntro
      eyebrow={english ? "EDITORIAL GOVERNANCE · PRIVATE CONTENT" : "GOBERNANZA EDITORIAL · CONTENIDO PRIVADO"}
      title={english ? "Private encyclopedia editor" : "Editor privado de la enciclopedia"}
      accent={english ? "Draft, review, publish and withdraw member chapters." : "Redacta, revisa, publica y retira capítulos para miembros."}
      description={english
        ? "This workspace is restricted to admin/editor roles. Publishing requires an explicit license/authorization and exposes content only to eligible individual members."
        : "Este espacio está restringido a roles admin/editor. La publicación exige licencia/autorización explícita y entrega el contenido solo a miembros individuales elegibles."}
      locale={locale}
      actions={<LanguageSwitch pathname="/portal/enciclopedia" locale={locale} />}
    />
    <section className="section"><div className="container"><PrivateChapterEditor locale={locale} /></div></section>
  </TamvAppShell>
}
