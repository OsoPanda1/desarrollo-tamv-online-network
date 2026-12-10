"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { PortalCheckboxField, PortalField, PortalFieldGroup } from "@/components/shared/portal-form-fields"
import {
  COMMUNITY_APPLICATION_STATUS_LABELS,
  COMMUNITY_MEMBERSHIP_LIMITS,
  COMMUNITY_MEMBERSHIP_STATUS_LABELS,
  COMMUNITY_TRACK_LABELS,
  canWithdrawApplication,
  type CommunityApplicationStatus,
  type CommunityMembershipStatus,
  type CommunityTrack,
} from "@/lib/community/membership"

export type MembershipApplicationRow = {
  id: string
  track: CommunityTrack
  displayName: string
  status: CommunityApplicationStatus
  decisionNote: string | null
  createdAt: string
  decidedAt: string | null
}

export type MembershipRow = {
  id: string
  track: CommunityTrack
  status: CommunityMembershipStatus
  acceptedAt: string
  revokedAt: string | null
}

function readableDate(value: string) {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? "Fecha no disponible" : date.toLocaleDateString("es-MX", { dateStyle: "medium" })
}

export function CommunityMembershipPanel({
  applications,
  memberships,
  unavailable = false,
}: {
  applications: MembershipApplicationRow[]
  memberships: MembershipRow[]
  unavailable?: boolean
}) {
  const router = useRouter()
  const [track, setTrack] = useState<CommunityTrack>("member")
  const [displayName, setDisplayName] = useState("")
  const [statement, setStatement] = useState("")
  const [contribution, setContribution] = useState("")
  const [links, setLinks] = useState("")
  const [publicDisplay, setPublicDisplay] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  const liveTracks = new Set(memberships.filter((membership) => membership.status === "active" || membership.status === "suspended").map((membership) => membership.track))
  const openTracks = new Set(applications.filter((application) => application.status === "submitted" || application.status === "under_review").map((application) => application.track))
  const canApply = !unavailable && !liveTracks.has(track) && !openTracks.has(track)

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError(null)
    setNotice(null)
    try {
      const parsedLinks = links
        .split(/\r?\n/)
        .map((value) => value.trim())
        .filter(Boolean)
        .slice(0, COMMUNITY_MEMBERSHIP_LIMITS.linksMax)
      const response = await fetch("/api/v1/community/membership", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          track,
          displayName,
          statement,
          contribution,
          links: parsedLinks,
          publicDisplay,
        }),
      })
      const payload = await response.json().catch(() => ({})) as { error?: string }
      if (!response.ok) throw new Error(payload.error ?? "No fue posible enviar la solicitud.")
      setDisplayName("")
      setStatement("")
      setContribution("")
      setLinks("")
      setPublicDisplay(false)
      setNotice("Solicitud enviada. La revisión es humana y no automática.")
      router.refresh()
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "No fue posible enviar la solicitud.")
    } finally {
      setBusy(false)
    }
  }

  async function withdraw(applicationId: string) {
    setBusy(true)
    setError(null)
    setNotice(null)
    try {
      const response = await fetch(`/api/v1/community/membership/${applicationId}/withdraw`, {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      })
      const payload = await response.json().catch(() => ({})) as { error?: string }
      if (!response.ok) throw new Error(payload.error ?? "No fue posible retirar la solicitud.")
      setNotice("Solicitud retirada.")
      router.refresh()
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "No fue posible retirar la solicitud.")
    } finally {
      setBusy(false)
    }
  }

  return <div className="portal-content-card">
    <p className="eyebrow">SOLICITUD DE INCORPORACIÓN</p>
    <h2>Comunidad y ruta de investigación.</h2>
    <p>Una aceptación registra una decisión humana. No verifica identidad académica, no certifica calidad y no crea una entidad legal ni un ROR ID. Puedes solicitar una ruta a la vez y retirar una solicitud abierta.</p>

    {unavailable && <p className="form-error" role="alert">La tabla de incorporaciones no está disponible. Revisa que la migración 0026 esté aplicada; no se enviará ninguna solicitud mientras falte.</p>}
    {error && <p className="form-error" role="alert">{error}</p>}
    {notice && <p className="form-status" role="status">{notice}</p>}

    <div className="doc-grid">
      {(Object.keys(COMMUNITY_TRACK_LABELS) as CommunityTrack[]).map((value) => {
        const membership = memberships.find((row) => row.track === value && (row.status === "active" || row.status === "suspended"))
        const open = applications.find((row) => row.track === value && (row.status === "submitted" || row.status === "under_review"))
        return <article className="doc-card" key={value}>
          <p className="eyebrow">{value === "member" ? "RUTA · MIEMBRO" : "RUTA · INVESTIGACIÓN"}</p>
          <h3>{COMMUNITY_TRACK_LABELS[value].es}</h3>
          <p>{COMMUNITY_TRACK_LABELS[value].descriptionEs}</p>
          {membership ? <p><span className="status-pill">{COMMUNITY_MEMBERSHIP_STATUS_LABELS[membership.status]}</span> · desde {readableDate(membership.acceptedAt)}</p>
            : open ? <p><span className="status-pill">{COMMUNITY_APPLICATION_STATUS_LABELS[open.status]}</span> · enviada {readableDate(open.createdAt)}</p>
              : <p className="form-note">Sin solicitud abierta ni incorporación activa.</p>}
        </article>
      })}
    </div>

    {applications.length > 0 && <section aria-labelledby="membership-history-title" style={{ marginTop: 24 }}>
      <h3 id="membership-history-title">Historial de solicitudes</h3>
      <div className="moderation-queue">
        {applications.map((application) => <article className="moderation-card" key={application.id}>
          <div className="moderation-proposal">
            <div className="proposal-list-heading"><div><span className="status-pill">{COMMUNITY_APPLICATION_STATUS_LABELS[application.status]}</span><h4>{COMMUNITY_TRACK_LABELS[application.track].es}</h4><p>{application.displayName} · enviada {readableDate(application.createdAt)}</p></div></div>
            {application.decisionNote && <p className="form-note">Nota de revisión: {application.decisionNote}</p>}
          </div>
          <div className="moderation-action">
            {canWithdrawApplication(application.status) && <button className="button button-outline-light" type="button" disabled={busy} onClick={() => void withdraw(application.id)}>Retirar solicitud</button>}
          </div>
        </article>)}
      </div>
    </section>}

    <form className="portal-form" onSubmit={submit} style={{ marginTop: 24 }}>
      <PortalFieldGroup>
        <PortalField id="community-track" label="Ruta solicitada" description={COMMUNITY_TRACK_LABELS[track].descriptionEs}>
          <select id="community-track" value={track} onChange={(event) => setTrack(event.target.value as CommunityTrack)} disabled={busy}>
            {(Object.keys(COMMUNITY_TRACK_LABELS) as CommunityTrack[]).map((value) => <option key={value} value={value}>{COMMUNITY_TRACK_LABELS[value].es}</option>)}
          </select>
        </PortalField>
        <PortalField id="community-display-name" label="Nombre visible" description="Se mostrará en el directorio solo si autorizas la publicación.">
          <Input id="community-display-name" value={displayName} onChange={(event) => setDisplayName(event.target.value)} minLength={COMMUNITY_MEMBERSHIP_LIMITS.displayNameMin} maxLength={COMMUNITY_MEMBERSHIP_LIMITS.displayNameMax} required disabled={busy} />
        </PortalField>
        <PortalField id="community-statement" label="Motivación" description={`${COMMUNITY_MEMBERSHIP_LIMITS.statementMin}–${COMMUNITY_MEMBERSHIP_LIMITS.statementMax} caracteres. Explica qué quieres aportar y por qué esta ruta.`}>
          <Textarea id="community-statement" value={statement} onChange={(event) => setStatement(event.target.value)} minLength={COMMUNITY_MEMBERSHIP_LIMITS.statementMin} maxLength={COMMUNITY_MEMBERSHIP_LIMITS.statementMax} rows={6} required disabled={busy} />
        </PortalField>
        <PortalField id="community-contribution" label="Contribución concreta" description={`${COMMUNITY_MEMBERSHIP_LIMITS.contributionMin}–${COMMUNITY_MEMBERSHIP_LIMITS.contributionMax} caracteres. Un entregable, una línea de trabajo o una tarea verificable.`}>
          <Textarea id="community-contribution" value={contribution} onChange={(event) => setContribution(event.target.value)} minLength={COMMUNITY_MEMBERSHIP_LIMITS.contributionMin} maxLength={COMMUNITY_MEMBERSHIP_LIMITS.contributionMax} rows={3} required disabled={busy} />
        </PortalField>
        <PortalField id="community-links" label="Enlaces públicos (opcional)" description="Un enlace por línea, hasta cinco. Solo HTTP/HTTPS públicos; no incluyas credenciales ni enlaces privados.">
          <Textarea id="community-links" value={links} onChange={(event) => setLinks(event.target.value)} rows={3} maxLength={2048 * COMMUNITY_MEMBERSHIP_LIMITS.linksMax} disabled={busy} />
        </PortalField>
      </PortalFieldGroup>
      <PortalCheckboxField id="community-public-display" checked={publicDisplay} onCheckedChange={setPublicDisplay} label="Autorizo que mi nombre visible aparezca en el directorio público de incorporaciones aceptadas." description="Los correos y perfiles privados nunca se publican." />
      <p className="form-note">La solicitud no garantiza aceptación. Si se acepta, la decisión queda registrada con la persona revisora y su nota.</p>
      <button className="button button-copper" type="submit" disabled={busy || !canApply}>{busy ? "Enviando…" : !canApply ? "Ya existe una solicitud o incorporación en esta ruta" : "Enviar solicitud"}</button>
    </form>
  </div>
}
