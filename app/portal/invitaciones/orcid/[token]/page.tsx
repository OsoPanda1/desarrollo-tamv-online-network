import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowUpRight } from "lucide-react"
import { CoauthorClaim } from "@/components/orcid/coauthor-claim"
import { TamvAppShell } from "@/components/tamv-app-shell"
import { getServerSession } from "@/lib/auth-helpers"
import { getCoauthorInvitationByToken } from "@/lib/orcid/coauthors"

export const metadata: Metadata = { title: "Invitación de coautoría ORCID", robots: { index: false } }
export const dynamic = "force-dynamic"
type Params = Promise<{ token: string }>

function formatUtc(value: string): string {
  return value.replace(".000Z", "Z")
}

export default async function CoauthorInvitationPage({ params }: { params: Params }) {
  const { token } = await params
  const invitation = await getCoauthorInvitationByToken(token)
  if (!invitation) notFound()

  const session = await getServerSession()
  const { invitation: record, proposalTitle, maskedEmail } = invitation
  const nextPath = `/portal/invitaciones/orcid/${encodeURIComponent(token)}`
  const claimed = record.status === "authenticated"
  const expired = invitation.expired || record.status === "expired"

  return <TamvAppShell><section className="portal-section container">
    <header className="portal-page-heading">
      <p className="eyebrow">INVITACIÓN DE COAUTORÍA · ORCID</p>
      <h1>Confirma tu participación con tu ORCID.</h1>
      <p>Esta invitación pertenece a <strong>{proposalTitle}</strong>. Fue dirigida a {maskedEmail} y caduca el {formatUtc(record.expiresAtUtc)}.</p>
    </header>

    <article className="portal-content-card">
      <h2>Qué confirma esta invitación</h2>
      <p>
        Solo registra que una persona con un ORCID autenticado por OAuth consintió aparecer como coautora de esta obra.
        No demuestra autoría previa, empleo, afiliación ni revisión por pares, y no modifica el estado del perfil de
        investigación.
      </p>

      {claimed && <div className="detail-note" role="status">
        <strong>Invitación ya confirmada</strong>
        <span>Este ORCID ya quedó asociado a la obra. Si no fuiste tú, contacta con el equipo editorial.</span>
      </div>}

      {!claimed && expired && <div className="detail-note" role="status">
        <strong>Invitación caducada</strong>
        <span>Pide al propietario de la obra que genere una nueva invitación.</span>
      </div>}

      {!claimed && !expired && (session?.user
        ? <CoauthorClaim token={token} />
        : <div className="orcid-connection-panel">
            <p className="form-note">Inicia sesión con la cuenta que vincula tu ORCID para confirmar la coautoría.</p>
            <Link className="button button-copper" href={`/sign-in?next=${encodeURIComponent(nextPath)}`}>
              Iniciar sesión <ArrowUpRight aria-hidden="true" />
            </Link>
          </div>)}
    </article>
  </section></TamvAppShell>
}
