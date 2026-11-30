"use client"

import { useCallback, useEffect, useState } from "react"
import { Input } from "@/components/ui/input"
import { PortalCheckboxField, PortalField, PortalFieldGroup } from "@/components/shared/portal-form-fields"
import type { CollaborationIdentity } from "./collaboration-types"
import {
  collaborationErrorMessage,
  collaborationFetch,
  formatUtcDate,
  isAbortError,
  isGithubAuthorizationUrl,
  statusLabel,
} from "./collaboration-utils"
import {
  CollaborationCode,
  CollaborationError,
  CollaborationHeading,
  CollaborationKeyValues,
  CollaborationLoading,
  CollaborationNotice,
  CollaborationStatus,
} from "./collaboration-ui"

type BusyAction = "handle" | "cla" | "oauth" | null

export function CollaborationIdentityPanel({
  initialGithubStatus,
  onChanged,
}: {
  initialGithubStatus: string | null
  onChanged: () => void
}) {
  const [identity, setIdentity] = useState<CollaborationIdentity | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState<BusyAction>(null)
  const [githubHandle, setGithubHandle] = useState("")
  const [claAccepted, setClaAccepted] = useState(false)
  const [status, setStatus] = useState<string | null>(null)
  const [oauthNotice, setOauthNotice] = useState<{ tone: "success" | "warning"; message: string } | null>(() => {
    if (initialGithubStatus === "linked") return { tone: "success", message: "GitHub completó el retorno de OAuth. El estado verificable se consulta de nuevo desde la API." }
    if (initialGithubStatus === "failed") return { tone: "warning", message: "No se pudo completar la vinculación con GitHub. No se ha simulado ninguna verificación." }
    if (initialGithubStatus === "cancelled") return { tone: "warning", message: "La vinculación con GitHub fue cancelada." }
    return null
  })

  const load = useCallback(async (signal?: AbortSignal) => {
    setLoading(true)
    setError(null)
    try {
      const result = await collaborationFetch<CollaborationIdentity>("/api/v1/collaboration/identity", { signal })
      if (signal?.aborted) return
      setIdentity(result)
      setGithubHandle(result.collaborator.githubHandle ?? "")
    } catch (loadError) {
      if (isAbortError(loadError)) return
      setError(collaborationErrorMessage(loadError, "No se pudo consultar la identidad de colaboración."))
    } finally {
      if (!signal?.aborted) setLoading(false)
    }
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    void load(controller.signal)
    return () => controller.abort()
  }, [load])

  async function saveHandle(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!identity || busy) return
    setBusy("handle")
    setError(null)
    setStatus(null)
    try {
      await collaborationFetch("/api/v1/collaboration/identity", {
        method: "POST",
        body: JSON.stringify({ githubHandle: githubHandle.trim() }),
      })
      await load()
      setStatus("Handle de GitHub registrado como declarado. La verificación solo se obtiene mediante GitHub OAuth.")
      onChanged()
    } catch (saveError) {
      setError(collaborationErrorMessage(saveError, "No se pudo registrar el handle de GitHub."))
    } finally {
      setBusy(null)
    }
  }

  async function acceptCla(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!identity || busy || !claAccepted) return
    setBusy("cla")
    setError(null)
    setStatus(null)
    try {
      await collaborationFetch("/api/v1/collaboration/identity", {
        method: "PUT",
        body: JSON.stringify({
          version: identity.cla.version,
          sha512: identity.cla.sha512,
          accepted: true,
        }),
      })
      await load()
      setClaAccepted(false)
      setStatus("Aceptación del CLA vigente registrada.")
      onChanged()
    } catch (saveError) {
      setError(collaborationErrorMessage(saveError, "No se pudo registrar la aceptación del CLA."))
    } finally {
      setBusy(null)
    }
  }

  async function startGithubOauth() {
    if (!identity || busy) return
    setBusy("oauth")
    setError(null)
    setStatus(null)
    setOauthNotice(null)
    try {
      const result = await collaborationFetch<{ authorizationUrl: string }>("/api/v1/collaboration/github/oauth/start", { method: "POST" })
      if (!isGithubAuthorizationUrl(result.authorizationUrl)) throw new Error("invalid_authorization_url")
      window.location.assign(result.authorizationUrl)
    } catch (oauthError) {
      setError(collaborationErrorMessage(oauthError, "No se pudo iniciar la vinculación con GitHub."))
    } finally {
      setBusy(null)
    }
  }

  if (loading && !identity) return <CollaborationLoading label="Cargando identidad y CLA…" />
  if (error && !identity) return <CollaborationError message={error} onRetry={() => void load()} />
  if (!identity) return null

  const { collaborator, cla, didMethodNote } = identity
  const githubVerified = collaborator.githubVerificationStatus === "verified"
  const currentClaAccepted = Boolean(
    collaborator.claVersion === cla.version
    && collaborator.claSha512 === cla.sha512
    && collaborator.claSignedAtUtc,
  )

  return <section className="collaboration-stack" aria-labelledby="collaboration-identity-title">
    <CollaborationHeading
      eyebrow="IDENTIDAD Y CLA"
      title="Identidad de colaboración"
      description="Este registro es privado. La interfaz no concede permisos: cada API comprueba la sesión, el CLA, el proyecto, la ruta y el estado."
    />

    {oauthNotice && <CollaborationNotice tone={oauthNotice.tone}><p role={oauthNotice.tone === "success" ? "status" : "alert"}>{oauthNotice.message}</p></CollaborationNotice>}
    {error && <CollaborationError message={error} />}
    {status && <p className="form-status" role="status">{status}</p>}

    <article className="portal-content-card">
      <div className="identity-chip">
        <span>DID INTERNO TAMV</span>
        <strong>{collaborator.did}</strong>
        <small>{didMethodNote} No es un DID W3C.</small>
      </div>
      <CollaborationKeyValues items={[
        { label: "Estado de la identidad", value: <CollaborationStatus value={collaborator.status} /> },
        { label: "GitHub", value: collaborator.githubHandle ? `@${collaborator.githubHandle}` : "Sin handle registrado" },
        { label: "Verificación de GitHub", value: statusLabel(collaborator.githubVerificationStatus) },
      ]} />
    </article>

    <article className="portal-content-card">
      <h3>Handle de GitHub</h3>
      <p>Registrar un handle solo crea una declaración. No se muestra como verificado hasta que GitHub OAuth lo confirme.</p>
      {githubVerified ? (
        <CollaborationNotice tone="success"><p>La identidad de GitHub está verificada por OAuth. Para cambiarla debe seguirse el procedimiento de seguridad; esta consola no lo simula.</p></CollaborationNotice>
      ) : collaborator.githubHandle ? (
        <div className="collaboration-stack">
          <PortalField id="collaboration-github-handle-current" label="Handle declarado">
            <Input id="collaboration-github-handle-current" value={collaborator.githubHandle} readOnly />
          </PortalField>
          <p className="form-note">Para verificar o cambiar este handle, utiliza la vinculación real con GitHub OAuth.</p>
          <button className="button button-secondary" type="button" onClick={() => void startGithubOauth()} disabled={busy !== null || collaborator.status !== "active"}>
            {busy === "oauth" ? "Abriendo GitHub…" : "Vincular con GitHub"}
          </button>
        </div>
      ) : (
        <form className="portal-form" onSubmit={saveHandle}>
          <PortalFieldGroup>
            <PortalField id="collaboration-github-handle" label="Handle de GitHub" description="Entre 1 y 39 caracteres. No incluyas el símbolo @.">
              <Input
                id="collaboration-github-handle"
                value={githubHandle}
                onChange={(event) => setGithubHandle(event.target.value)}
                minLength={1}
                maxLength={39}
                pattern="[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?"
                autoComplete="off"
                required
              />
            </PortalField>
          </PortalFieldGroup>
          <div className="collaboration-button-row">
            <button className="button button-copper" type="submit" disabled={busy !== null || collaborator.status !== "active"}>
              {busy === "handle" ? "Guardando…" : "Registrar handle"}
            </button>
            <button className="button button-secondary" type="button" onClick={() => void startGithubOauth()} disabled={busy !== null || collaborator.status !== "active"}>
              {busy === "oauth" ? "Abriendo GitHub…" : "Vincular con GitHub"}
            </button>
          </div>
        </form>
      )}
    </article>

    <article className="portal-content-card">
      <h3>Acuerdo de Colaborador Externo</h3>
      <CollaborationKeyValues items={[
        { label: "Versión vigente", value: cla.version },
        { label: "Hash SHA-512 vigente", value: <CollaborationCode>{cla.sha512}</CollaborationCode> },
        { label: "Versión aceptada", value: collaborator.claVersion ?? "No registrada" },
        { label: "Hash aceptado", value: collaborator.claSha512 ? <CollaborationCode>{collaborator.claSha512}</CollaborationCode> : "No registrado" },
        { label: "Fecha de aceptación", value: formatUtcDate(collaborator.claSignedAtUtc) },
      ]} />
      <details className="collaboration-disclosure">
        <summary>Leer el texto legal completo</summary>
        <pre className="collaboration-legal-text">{cla.text}</pre>
      </details>
      {currentClaAccepted ? (
        <CollaborationNotice tone="success"><p>El CLA vigente ya consta como aceptado.</p></CollaborationNotice>
      ) : collaborator.status === "active" ? (
        <form className="portal-form" onSubmit={acceptCla}>
          <PortalCheckboxField
            id="collaboration-cla-accept"
            checked={claAccepted}
            onCheckedChange={setClaAccepted}
            label="He leído el texto legal y acepto explícitamente la versión vigente del CLA."
            description="La aceptación se registra con la versión, el hash y la fecha. No concede acceso a repositorios ni infraestructura."
            required
          />
          <button className="button button-copper" type="submit" disabled={!claAccepted || busy !== null}>
            {busy === "cla" ? "Registrando aceptación…" : "Aceptar CLA vigente"}
          </button>
        </form>
      ) : (
        <CollaborationNotice tone="warning"><p>La identidad no está activa; la API no permite registrar una nueva aceptación del CLA.</p></CollaborationNotice>
      )}
    </article>
  </section>
}
