"use client"

import { useEffect, useState } from "react"
import { OrcidIdBadge } from "@/components/orcid/orcid-id-badge"
import { PortalField, PortalFieldGroup } from "@/components/shared/portal-form-fields"
import { Input } from "@/components/ui/input"

type SyncView = {
  proposalId: string
  status: "pending" | "synced" | "failed" | "deleted"
  putCode: string | null
  visibility: "public" | "limited" | "private" | null
  lastHttpStatus: number | null
  lastError: string | null
  lastSyncedAtUtc: string | null
}

type InvitationView = {
  id: string
  email: string
  displayName: string | null
  status: "pending" | "authenticated" | "declined" | "expired"
  orcid: string | null
  expiresAtUtc: string
  authenticatedAtUtc: string | null
  createdAtUtc: string
}

const STATUS_LABEL: Readonly<Record<InvitationView["status"], string>> = {
  pending: "Pendiente",
  authenticated: "ORCID autenticado",
  declined: "Rechazada",
  expired: "Caducada",
}

const SYNC_ERROR: Readonly<Record<string, string>> = {
  write_not_authorized: "ORCID no autorizó la escritura de obras. Vuelve a vincular la cuenta solicitando /activities/update.",
  token_expired: "El acceso a ORCID caducó. Vuelve a vincular la cuenta.",
  orcid_not_linked: "Vincula tu ORCID antes de sincronizar obras.",
  invalid_source: "La propuesta no tiene metadatos suficientes para ORCID.",
  proposal_not_published: "Solo las propuestas publicadas pueden sincronizarse.",
  orcid_not_configured: "La integración ORCID no está configurada en este entorno.",
}

async function readError(response: Response, fallback: string): Promise<string> {
  try {
    const payload = await response.json() as { error?: unknown }
    return typeof payload.error === "string" && payload.error ? payload.error : fallback
  } catch {
    return fallback
  }
}

function formatUtc(value: string | null): string {
  if (!value) return "No registrado"
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? "No registrado" : date.toISOString().replace(".000Z", "Z")
}

export function OrcidWorkPanel({ proposalId }: { proposalId: string }) {
  const [sync, setSync] = useState<SyncView | null>(null)
  const [invitations, setInvitations] = useState<InvitationView[]>([])
  const [busy, setBusy] = useState<"sync" | "invite" | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [email, setEmail] = useState("")
  const [displayName, setDisplayName] = useState("")
  const [inviteLink, setInviteLink] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        const [syncResponse, invitationResponse] = await Promise.all([
          fetch(`/api/v1/orcid/works/${encodeURIComponent(proposalId)}`, { headers: { Accept: "application/json" } }),
          fetch(`/api/v1/orcid/coauthor-invitations?proposalId=${encodeURIComponent(proposalId)}`, { headers: { Accept: "application/json" } }),
        ])
        if (cancelled) return
        if (syncResponse.ok) {
          const payload = await syncResponse.json() as { sync?: SyncView | null }
          setSync(payload.sync ?? null)
        }
        if (invitationResponse.ok) {
          const payload = await invitationResponse.json() as { invitations?: InvitationView[] }
          setInvitations(Array.isArray(payload.invitations) ? payload.invitations : [])
        }
      } catch {
        // Loading state is non-critical; the actions surface their own errors.
      }
    }
    void load()
    return () => { cancelled = true }
  }, [proposalId])

  async function synchronize() {
    if (busy) return
    setBusy("sync")
    setError(null)
    setNotice(null)
    try {
      const response = await fetch(`/api/v1/orcid/works/${encodeURIComponent(proposalId)}`, { method: "POST" })
      if (!response.ok) {
        const payload = await response.json().catch(() => ({})) as { error?: string }
        throw new Error(SYNC_ERROR[(payload.error ?? "")] ?? payload.error ?? "ORCID no confirmó la sincronización.")
      }
      const payload = await response.json() as { sync: SyncView }
      setSync(payload.sync)
      setNotice(
        payload.sync.putCode
          ? `ORCID confirmó la obra con put-code ${payload.sync.putCode}.`
          : "ORCID confirmó la escritura de la obra.",
      )
    } catch (syncError) {
      setError(syncError instanceof Error ? syncError.message : "ORCID no confirmó la sincronización.")
    } finally {
      setBusy(null)
    }
  }

  async function invite(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    setBusy("invite")
    setError(null)
    setNotice(null)
    setInviteLink(null)
    try {
      const response = await fetch("/api/v1/orcid/coauthor-invitations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ proposalId, email, displayName: displayName || null }),
      })
      if (!response.ok) throw new Error(await readError(response, "No se pudo crear la invitación."))
      const payload = await response.json() as { invitation: InvitationView; invitePath: string }
      setInvitations((current) => [payload.invitation, ...current])
      setInviteLink(`${window.location.origin}${payload.invitePath}`)
      setEmail("")
      setDisplayName("")
      setNotice("Invitación creada. El enlace se muestra una sola vez y no se envía por correo.")
    } catch (inviteError) {
      setError(inviteError instanceof Error ? inviteError.message : "No se pudo crear la invitación.")
    } finally {
      setBusy(null)
    }
  }

  return <article className="portal-content-card" id="orcid">
    <p className="eyebrow">ORCID</p>
    <h2>Depositar la obra y sumar coautores.</h2>
    <p className="form-note">
      La sincronización escribe la obra en tu propio registro ORCID usando el vínculo OAuth. No es una certificación
      de la obra ni una revisión por pares. Solo se envía cuando ORCID autorizó <code>/activities/update</code>.
    </p>

    {error && <p className="form-error" role="alert">{error}</p>}
    {notice && <p className="form-status" role="status">{notice}</p>}

    <dl className="collaboration-key-values">
      <div><dt>Estado local</dt><dd>{sync ? (sync.status === "synced" ? "Sincronizada" : sync.status === "failed" ? "Falló la última escritura" : sync.status) : "Sin sincronizar"}</dd></div>
      <div><dt>put-code</dt><dd>{sync?.putCode ?? "No asignado"}</dd></div>
      <div><dt>Última confirmación</dt><dd>{formatUtc(sync?.lastSyncedAtUtc ?? null)}</dd></div>
      <div><dt>Visibilidad enviada</dt><dd>{sync?.visibility ?? "Pendiente"}</dd></div>
    </dl>
    <button className="button button-copper" type="button" onClick={() => void synchronize()} disabled={busy !== null}>
      {busy === "sync" ? "Escribiendo en ORCID…" : sync?.putCode ? "Actualizar obra en ORCID" : "Añadir obra a ORCID"}
    </button>

    <div className="orcid-connection-panel">
      <h3>Invitaciones de coautoría</h3>
      <p className="form-note">
        El coautor confirma con su propio ORCID autenticado. TAMV no envía el correo: genera un enlace de un solo uso
        y tú lo entregas por un canal que controles. Una invitación no demuestra autoría previa.
      </p>
      <form className="portal-form" onSubmit={invite}>
        <PortalFieldGroup className="form-two-columns">
          <PortalField id="coauthor-email" label="Correo del coautor">
            <Input id="coauthor-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} maxLength={320} required />
          </PortalField>
          <PortalField id="coauthor-name" label="Nombre (opcional)">
            <Input id="coauthor-name" value={displayName} onChange={(event) => setDisplayName(event.target.value)} maxLength={200} />
          </PortalField>
        </PortalFieldGroup>
        <button className="button button-outline-light" type="submit" disabled={busy !== null}>
          {busy === "invite" ? "Generando enlace…" : "Generar enlace de invitación"}
        </button>
      </form>

      {inviteLink && <>
        <label className="portal-field" htmlFor="coauthor-invite-link">Enlace de invitación (cópialo ahora)</label>
        <input id="coauthor-invite-link" className="input" value={inviteLink} readOnly onFocus={(event) => event.currentTarget.select()} />
      </>}

      {invitations.length > 0 && <ul className="evidence-list">
        {invitations.map((invitation) => <li key={invitation.id}>
          <div>
            <strong>{invitation.displayName || invitation.email}</strong>
            <span>{invitation.email} · {STATUS_LABEL[invitation.status]} · caduca {formatUtc(invitation.expiresAtUtc)}</span>
          </div>
          {invitation.orcid && <OrcidIdBadge orcid={invitation.orcid} authenticated />}
        </li>)}
      </ul>}
    </div>
  </article>
}
