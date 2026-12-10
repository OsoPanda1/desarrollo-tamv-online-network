import type { Metadata } from "next"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { TamvAppShell } from "@/components/tamv-app-shell"
import { PortalNav } from "@/components/portal/portal-nav"
import { CommunityReviewBoard, type CommunityReviewItem } from "@/components/portal/community-review-board"
import { requireModeratorPage } from "@/lib/auth-helpers"
import { listCommunityReviewQueue } from "@/lib/community/membership-queries"

export const metadata: Metadata = { title: "Revisión de incorporaciones comunitarias", robots: { index: false } }
export const dynamic = "force-dynamic"

export default async function CommunityMembershipModerationPage() {
  const { role } = await requireModeratorPage()

  let items: CommunityReviewItem[] = []
  let unavailable = false
  try {
    const queue = await listCommunityReviewQueue(100)
    items = queue.map((item) => ({
      id: item.id,
      track: item.track,
      displayName: item.displayName,
      statement: item.statement,
      contribution: item.contribution,
      links: item.links,
      publicDisplay: item.publicDisplay,
      status: item.status,
      createdAt: item.createdAt.toISOString(),
      accountName: item.accountName,
    }))
  } catch {
    unavailable = true
    console.error("Community review queue unavailable")
  }

  return <TamvAppShell><section className="portal-section container">
    <header className="portal-page-heading">
      <p className="eyebrow">CONSOLA EDITORIAL · {role.toUpperCase()}</p>
      <h1>Incorporaciones comunitarias.</h1>
      <p>Cada decisión requiere una nota verificable y queda registrada con su responsable. Aceptar no verifica credenciales académicas ni sustituye una revisión institucional.</p>
      <Link className="button button-outline-light" href="/portal/moderacion">Volver a moderación editorial <ArrowUpRight aria-hidden="true" /></Link>
    </header>
    <PortalNav active="/portal/moderacion/membresias" />
    {unavailable
      ? <div className="empty-panel"><h2>La cola no está disponible.</h2><p>Revisa que la migración 0030 esté aplicada en esta base de datos. No se registrará ninguna decisión mientras falte la tabla de incorporaciones.</p></div>
      : <CommunityReviewBoard items={items} />}
  </section></TamvAppShell>
}
