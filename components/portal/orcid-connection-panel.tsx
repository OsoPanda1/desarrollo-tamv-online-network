"use client"

import { useState } from "react"
import { OrcidIdBadge } from "@/components/orcid/orcid-id-badge"

export type OrcidConnectionValue = {
  orcid: string
  status: "active" | "revoked"
  scope: string
  tokenType: "bearer"
  linkedAtUtc: string
  lastVerifiedAtUtc: string | null
  accessTokenExpiresAtUtc: string | null
  refreshTokenStored: boolean
  revokedAtUtc: string | null
}

function isOrcidAuthorizationUrl(value: unknown): value is string {
  if (typeof value !== "string") return false
  try {
    const url = new URL(value)
    return url.protocol === "https:"
      && (url.hostname === "orcid.org" || url.hostname === "sandbox.orcid.org")
      && url.pathname === "/oauth/authorize"
      && !url.username
      && !url.password
  } catch {
    return false
  }
}

function formatUtc(value: string | null): string {
  if (!value) return "No registrado"
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? "No registrado" : date.toISOString().replace(".000Z", "Z")
}

function outcomeMessage(outcome: string | null): { tone: "success" | "warning"; message: string } | null {
  if (outcome === "linked") {
    return {
      tone: "success",
      message: "ORCID completó el retorno de OAuth. El vínculo se consulta de nuevo desde la base de datos; el perfil de investigación conserva su estado declarado.",
    }
  }
  if (outcome === "cancelled") {
    return { tone: "warning", message: "La autorización en ORCID fue cancelada. No se guardó ningún token." }
  }
  if (outcome === "conflict") {
    return { tone: "warning", message: "Esa cuenta ORCID ya está vinculada a otro usuario. No se modificó el vínculo existente." }
  }
  if (outcome === "unavailable") {
    return { tone: "warning", message: "La vinculación con ORCID no está disponible en este entorno. No se guardó ningún token." }
  }
  if (outcome === "failed") {
    return { tone: "warning", message: "No se pudo completar la vinculación con ORCID. No se ha simulado ninguna verificación." }
  }
  return null
}

export function OrcidConnectionPanel({
  initial,
  initialOutcome,
  declaredOrcid,
}: {
  initial: OrcidConnectionValue | null
  initialOutcome: string | null
  declaredOrcid: string | null
}) {
  const [connection, setConnection] = useState<OrcidConnectionValue | null>(initial)
  const [busy, setBusy] = useState<"start" | "disconnect" | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<{ tone: "success" | "warning"; message: string } | null>(
    () => outcomeMessage(initialOutcome),
  )
  const active = connection?.status === "active"

  async function readError(response: Response, fallback: string): Promise<string> {
    try {
      const payload = await response.json() as { error?: unknown }
      return typeof payload.error === "string" && payload.error ? payload.error : fallback
    } catch {
      return fallback
    }
  }

  async function startLink() {
    if (busy) return
    setBusy("start")
    setError(null)
    setNotice(null)
    try {
      const response = await fetch("/api/v1/orcid/oauth/start", { method: "POST" })
      if (!response.ok) throw new Error(await readError(response, "No se pudo iniciar la vinculación con ORCID."))
      const payload = await response.json() as { authorizationUrl?: unknown }
      if (!isOrcidAuthorizationUrl(payload.authorizationUrl)) {
        throw new Error("ORCID devolvió una URL de autorización no reconocida.")
      }
      window.location.assign(payload.authorizationUrl)
    } catch (startError) {
      setError(startError instanceof Error ? startError.message : "No se pudo iniciar la vinculación con ORCID.")
    } finally {
      setBusy(null)
    }
  }

  async function disconnect() {
    if (busy || !active) return
    setBusy("disconnect")
    setError(null)
    setNotice(null)
    try {
      const response = await fetch("/api/v1/orcid/disconnect", { method: "POST" })
      if (!response.ok) throw new Error(await readError(response, "No se pudo revocar el vínculo con ORCID."))
      const payload = await response.json() as {
        revoked?: unknown
        remoteAttempted?: unknown
        remoteRevoked?: unknown
      }
      if (payload.revoked !== true) throw new Error("La API no confirmó la revocación local.")
      const remoteAttempted = payload.remoteAttempted === true
      const remoteRevoked = payload.remoteRevoked === true
      setConnection((current) => current ? {
        ...current,
        status: "revoked",
        accessTokenExpiresAtUtc: null,
        refreshTokenStored: false,
        revokedAtUtc: new Date().toISOString(),
      } : current)
      setNotice({
        tone: remoteRevoked ? "success" : "warning",
        message: remoteRevoked
          ? "Vínculo revocado: los tokens se borraron en local y ORCID confirmó la revocación remota."
          : remoteAttempted
            ? "Los tokens se borraron en local, pero ORCID no confirmó la revocación remota. El acceso puede seguir apareciendo como organización de confianza hasta que ORCID procese la solicitud."
            : "Los tokens se borraron en local. No se intentó la revocación remota: falta configuración de ORCID o no se pudo descifrar un token con la clave actual.",
      })
    } catch (disconnectError) {
      setError(disconnectError instanceof Error ? disconnectError.message : "No se pudo revocar el vínculo con ORCID.")
    } finally {
      setBusy(null)
    }
  }

  return <div className="orcid-connection-panel">
    <p className="eyebrow">ORCID OAUTH</p>
    <h3>Vínculo con ORCID</h3>
    <p className="form-note">La vinculación confirma que autorizaste este ORCID mediante OAuth. No verifica empleo, afiliación ni titularidad más allá de esa autorización, y no cambia el estado declarado del perfil.</p>

    {notice && <p className={notice.tone === "success" ? "form-status" : "form-note"} role="status">{notice.message}</p>}
    {error && <p className="form-error" role="alert">{error}</p>}

    {active && connection ? <>
      {declaredOrcid && declaredOrcid !== connection.orcid && (
        <p className="form-note" role="status">Aviso: el ORCID declarado en tu perfil ({declaredOrcid}) no coincide con el ORCID autenticado ({connection.orcid}). Corrige el perfil si quieres que coincidan; este vínculo no modifica el perfil automáticamente.</p>
      )}
      {!declaredOrcid && (
        <p className="form-note" role="status">Tu perfil no declara un ORCID. El vínculo OAuth no lo escribe en el perfil; puedes añadirlo en el formulario si corresponde.</p>
      )}
      <dl className="collaboration-key-values">
        <div><dt>ORCID autenticado</dt><dd><OrcidIdBadge orcid={connection.orcid} authenticated /></dd></div>
        <div><dt>Vinculado</dt><dd>{formatUtc(connection.linkedAtUtc)}</dd></div>
        <div><dt>Última confirmación OAuth</dt><dd>{formatUtc(connection.lastVerifiedAtUtc)}</dd></div>
        <div><dt>Alcance</dt><dd>{connection.scope}</dd></div>
        <div><dt>Refresh token cifrado</dt><dd>{connection.refreshTokenStored ? "Sí" : "No"}</dd></div>
      </dl>
      <button className="button button-secondary" type="button" onClick={() => void disconnect()} disabled={busy !== null}>
        {busy === "disconnect" ? "Revocando…" : "Revocar vínculo con ORCID"}
      </button>
    </> : <>
      {connection?.status === "revoked" && <p className="form-note">Último vínculo revocado el {formatUtc(connection.revokedAtUtc)}. El ORCID {connection.orcid} puede volver a vincularse con una nueva autorización.</p>}
      <button className="button button-copper" type="button" onClick={() => void startLink()} disabled={busy !== null}>
        {busy === "start" ? "Abriendo ORCID…" : "Vincular con ORCID"}
      </button>
    </>}
  </div>
}
