import type { Metadata } from "next"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { TamvAppShell } from "@/components/tamv-app-shell"
import { PortalNav } from "@/components/portal/portal-nav"
import { CommunityMembershipPanel } from "@/components/portal/community-membership-panel"
import { requireUser } from "@/lib/auth-helpers"
import { getUserCommunityState } from "@/lib/community/membership-queries"

export const metadata: Metadata = { title: "Comunidad y ruta de investigación", robots: { index: false } }
export const dynamic = "force-dynamic"

export default async function MembershipPage() {
  const account = await requireUser("/portal/membresia")

  let state: Awaited<ReturnType<typeof getUserCommunityState>> = { applications: [], memberships: [] }
  let unavailable = false
  try {
    state = await getUserCommunityState(account.id)
  } catch {
    unavailable = true
    console.error("Community membership state unavailable")
  }

  return <TamvAppShell><section className="portal-section container">
    <header className="portal-page-heading">
      <p className="eyebrow">PARTICIPACIÓN COMUNITARIA</p>
      <h1>Solicita tu incorporación.</h1>
      <p>La comunidad revisa cada solicitud de forma humana. Una aceptación registra una decisión y su responsable; no verifica identidad académica, no certifica calidad, no crea una entidad legal y no otorga un ROR ID.</p>
      <Link className="button button-outline-light" href="/comunidad/estado">Ver estado verificable <ArrowUpRight aria-hidden="true" /></Link>
    </header>
    <PortalNav active="/portal/membresia" />
    <CommunityMembershipPanel
      unavailable={unavailable}
      applications={state.applications.map((application) => ({
        id: application.id,
        track: application.track,
        displayName: application.displayName,
        status: application.status,
        decisionNote: application.decisionNote,
        createdAt: application.createdAt.toISOString(),
        decidedAt: application.decidedAt ? application.decidedAt.toISOString() : null,
      }))}
      memberships={state.memberships.map((membership) => ({
        id: membership.id,
        track: membership.track,
        status: membership.status,
        acceptedAt: membership.acceptedAt.toISOString(),
        revokedAt: membership.revokedAt ? membership.revokedAt.toISOString() : null,
      }))}
    />
  </section></TamvAppShell>
}
