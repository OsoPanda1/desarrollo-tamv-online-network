"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { PortalField, PortalFieldGroup } from "@/components/shared/portal-form-fields"
import type { CollaborationProject, GrantRecord, GrantRole } from "./collaboration-types"
import {
  CollaborationApiError,
  collaborationErrorMessage,
  collaborationFetch,
  formatUtcDate,
  isAbortError,
  parseLineList,
  permissionLevelLabel,
  roleLabel,
  statusLabel,
  utcDateTimeLocalToIso,
} from "./collaboration-utils"
import {
  CollaborationCode,
  CollaborationEmpty,
  CollaborationError,
  CollaborationHeading,
  CollaborationLoading,
  CollaborationNotice,
  CollaborationStatus,
} from "./collaboration-ui"

export function CollaborationGrantsPanel({
  isAdmin,
  projects,
  selectedProjectId,
  onSelectProject,
}: {
  isAdmin: boolean
  projects: CollaborationProject[]
  selectedProjectId: string | null
  onSelectProject: (projectId: string) => void
}) {
  const [grants, setGrants] = useState<GrantRecord[]>([])
  const [loading, setLoading] = useState(isAdmin)
  const [readOnly, setReadOnly] = useState(!isAdmin)
  const [error, setError] = useState<string | null>(null)
  const [status, setStatus] = useState<string | null>(null)
  const [busy, setBusy] = useState<string | null>(null)
  const [formProjectId, setFormProjectId] = useState(selectedProjectId ?? "")
  const [collaboratorId, setCollaboratorId] = useState("")
  const [role, setRole] = useState<GrantRole>("developer")
  const [allowedPaths, setAllowedPaths] = useState("")
  const [startsAtLocal, setStartsAtLocal] = useState("")
  const [expiresAtLocal, setExpiresAtLocal] = useState("")
  const [revokingId, setRevokingId] = useState<string | null>(null)
  const [revocationReason, setRevocationReason] = useState("")

  const load = useCallback(async (signal?: AbortSignal) => {
    if (!isAdmin) return
    setLoading(true)
    setError(null)
    try {
      const result = await collaborationFetch<{ grants: GrantRecord[] }>("/api/v1/collaboration/grants", { signal })
      if (!signal?.aborted) setGrants(result.grants)
    } catch (loadError) {
      if (isAbortError(loadError)) return
      if (loadError instanceof CollaborationApiError && loadError.status === 403) setReadOnly(true)
      setError(collaborationErrorMessage(loadError, "No se pudieron consultar las concesiones."))
    } finally {
      if (!signal?.aborted) setLoading(false)
    }
  }, [isAdmin])

  useEffect(() => {
    const controller = new AbortController()
    void load(controller.signal)
    return () => controller.abort()
  }, [load])

  useEffect(() => {
    if (selectedProjectId) setFormProjectId(selectedProjectId)
  }, [selectedProjectId])

  const formProject = projects.find((project) => project.id === formProjectId) ?? null
  const filteredGrants = useMemo(
    () => selectedProjectId ? grants.filter((grant) => grant.projectId === selectedProjectId) : grants,
    [grants, selectedProjectId],
  )
  const parsedPaths = parseLineList(allowedPaths)
  const pathsInScope = Boolean(formProject && parsedPaths.length > 0 && parsedPaths.every((path) => formProject.externalContributionPaths.includes(path)))

  async function createGrant(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!formProject || !isAdmin || readOnly || busy) return
    setError(null)
    setStatus(null)
    if (!pathsInScope) {
      setError("Todas las rutas deben pertenecer al alcance externo declarado para el proyecto.")
      return
    }
    const startsAtUtc = utcDateTimeLocalToIso(startsAtLocal)
    const expiresAtUtc = utcDateTimeLocalToIso(expiresAtLocal)
    if (startsAtLocal && !startsAtUtc) {
      setError("La fecha de inicio no es válida.")
      return
    }
    if (expiresAtLocal && !expiresAtUtc) {
      setError("La fecha de vencimiento no es válida.")
      return
    }
    setBusy("create")
    try {
      await collaborationFetch("/api/v1/collaboration/grants", {
        method: "POST",
        body: JSON.stringify({
          collaboratorId: collaboratorId.trim(),
          projectId: formProject.id,
          role,
          allowedPaths: parsedPaths,
          ...(startsAtUtc ? { startsAtUtc } : {}),
          expiresAtUtc,
        }),
      })
      setCollaboratorId("")
      setAllowedPaths("")
      setStartsAtLocal("")
      setExpiresAtLocal("")
      setStatus("Concesión registrada. La API validó identidad, rol, vigencia y alcance de rutas.")
      await load()
    } catch (createError) {
      setError(collaborationErrorMessage(createError, "No se pudo registrar la concesión."))
    } finally {
      setBusy(null)
    }
  }

  async function revokeGrant(event: React.FormEvent<HTMLFormElement>, grantId: string) {
    event.preventDefault()
    if (!revokingId || busy) return
    setBusy(grantId)
    setError(null)
    setStatus(null)
    try {
      await collaborationFetch(`/api/v1/collaboration/grants/${encodeURIComponent(grantId)}/revoke`, {
        method: "POST",
        body: JSON.stringify({ reason: revocationReason.trim() }),
      })
      setRevokingId(null)
      setRevocationReason("")
      setStatus("Concesión revocada.")
      await load()
    } catch (revokeError) {
      setError(collaborationErrorMessage(revokeError, "No se pudo revocar la concesión."))
    } finally {
      setBusy(null)
    }
  }

  if (!isAdmin || readOnly) {
    return <section className="collaboration-stack" aria-labelledby="collaboration-grants-title">
      <CollaborationHeading eyebrow="CONCESIONES" title="Grants y permisos" description="La administración de concesiones requiere permisos globales o de propiedad del proyecto que vuelve a validar la API." />
      <CollaborationNotice tone="warning"><p>{isAdmin ? "La API devolvió 403 para el listado de concesiones." : "Tu identidad no tiene administración global. Esta sección queda en solo lectura y no realiza peticiones ni muestra acciones de concesión."}</p></CollaborationNotice>
    </section>
  }

  return <section className="collaboration-stack" aria-labelledby="collaboration-grants-title">
    <CollaborationHeading
      eyebrow="CONCESIONES"
      title="Grants y permisos"
      description="La API devuelve hasta 200 concesiones. El filtro por proyecto es local; cada acción vuelve a comprobar autorización en el servidor."
      actions={<select className="input collaboration-project-select" aria-label="Filtrar concesiones por proyecto" value={selectedProjectId ?? ""} onChange={(event) => onSelectProject(event.target.value)}>
        <option value="">Todos los proyectos</option>
        {projects.map((project) => <option key={project.id} value={project.id}>{project.nameEs}</option>)}
      </select>}
    />

    {error && <CollaborationError message={error} onRetry={() => void load()} />}
    {status && <p className="form-status" role="status">{status}</p>}

    <article className="portal-content-card">
      <h3>Nueva concesión</h3>
      <p>No existe un endpoint público de directorio de colaboradores. Introduce el identificador interno que devolvió la identidad; esta consola no busca ni expone datos personales.</p>
      <form className="portal-form" onSubmit={createGrant}>
        <PortalFieldGroup className="form-two-columns">
          <PortalField id="grant-collaborator" label="ID interno del colaborador" description="Identificador colaborador, no un handle de GitHub.">
            <Input id="grant-collaborator" value={collaboratorId} onChange={(event) => setCollaboratorId(event.target.value)} required />
          </PortalField>
          <PortalField id="grant-project" label="Proyecto">
            <select id="grant-project" className="input" value={formProjectId} onChange={(event) => setFormProjectId(event.target.value)} required>
              <option value="">Selecciona un proyecto</option>
              {projects.map((project) => <option key={project.id} value={project.id}>{project.nameEs}</option>)}
            </select>
          </PortalField>
        </PortalFieldGroup>
        <PortalFieldGroup className="form-two-columns">
          <PortalField id="grant-role" label="Rol" description="admin y project_owner requieren administración global.">
            <select id="grant-role" className="input" value={role} onChange={(event) => setRole(event.target.value as GrantRole)}>
              <option value="developer">Desarrollo</option>
              <option value="reviewer">Revisión</option>
              <option value="read_only">Solo lectura</option>
              <option value="external_cocreator">Cocreación externa</option>
              <option value="project_owner">Propiedad del proyecto</option>
              <option value="admin">Administración</option>
            </select>
          </PortalField>
          <PortalField id="grant-paths" label="Rutas permitidas" description="Una ruta o patrón por línea. Deben pertenecer al alcance externo del proyecto.">
            <Textarea id="grant-paths" value={allowedPaths} onChange={(event) => setAllowedPaths(event.target.value)} rows={3} required />
          </PortalField>
        </PortalFieldGroup>
        <PortalFieldGroup className="form-two-columns">
          <PortalField id="grant-starts-at" label="Inicio UTC" description="Opcional. La hora introducida se interpreta como UTC.">
            <Input id="grant-starts-at" type="datetime-local" value={startsAtLocal} onChange={(event) => setStartsAtLocal(event.target.value)} />
          </PortalField>
          <PortalField id="grant-expires-at" label="Vencimiento UTC" description="Opcional. Debe ser posterior al inicio.">
            <Input id="grant-expires-at" type="datetime-local" value={expiresAtLocal} onChange={(event) => setExpiresAtLocal(event.target.value)} />
          </PortalField>
        </PortalFieldGroup>
        <button className="button button-copper" type="submit" disabled={busy !== null || !formProject || !pathsInScope}>{busy === "create" ? "Registrando…" : "Registrar concesión"}</button>
      </form>
    </article>

    <article className="portal-content-card">
      <h3>Concesiones{selectedProjectId ? " del proyecto" : ""}</h3>
      {loading ? <CollaborationLoading label="Cargando concesiones…" /> : filteredGrants.length === 0 ? (
        <CollaborationEmpty title="Sin concesiones">No hay concesiones que coincidan con el filtro actual.</CollaborationEmpty>
      ) : <div className="collaboration-table-wrap">
        <table className="collaboration-table">
          <caption className="sr-only">Concesiones de colaboración</caption>
          <thead><tr><th scope="col">Colaborador</th><th scope="col">Proyecto</th><th scope="col">Rol</th><th scope="col">Rutas</th><th scope="col">Vigencia</th><th scope="col">Estado</th><th scope="col">Acción</th></tr></thead>
          <tbody>{filteredGrants.map((grant) => <tr key={grant.id}>
            <td data-label="Colaborador"><CollaborationCode>{grant.collaboratorId}</CollaborationCode><span className="collaboration-table-secondary">{statusLabel(grant.collaboratorStatus)}</span></td>
            <td data-label="Proyecto">{projects.find((project) => project.id === grant.projectId)?.nameEs ?? grant.projectId}</td>
            <td data-label="Rol">{roleLabel(grant.role)}<span className="collaboration-table-secondary">{permissionLevelLabel(grant.permissionLevel)}</span></td>
            <td data-label="Rutas">{grant.allowedPaths.map((path) => <CollaborationCode key={path}>{path}</CollaborationCode>)}</td>
            <td data-label="Vigencia">{formatUtcDate(grant.startsAtUtc)}<span className="collaboration-table-secondary">hasta {formatUtcDate(grant.expiresAtUtc)}</span></td>
            <td data-label="Estado"><CollaborationStatus value={grant.status} /></td>
            <td data-label="Acción">{grant.status === "active" ? <button className="button button-secondary button-small" type="button" onClick={() => { setRevokingId(grant.id); setRevocationReason("") }}>Revocar</button> : <span>No disponible</span>}</td>
          </tr>)}</tbody>
        </table>
      </div>}
      {revokingId && <form className="portal-form collaboration-subform" onSubmit={(event) => void revokeGrant(event, revokingId)}>
        <h4>Confirmar revocación</h4>
        <p>Esta acción impide el uso de la concesión. No revoca sesiones ni modifica infraestructura.</p>
        <PortalField id="grant-revocation-reason" label="Motivo de revocación" description="Entre 10 y 1000 caracteres.">
          <Textarea id="grant-revocation-reason" value={revocationReason} onChange={(event) => setRevocationReason(event.target.value)} minLength={10} maxLength={1000} rows={3} required />
        </PortalField>
        <div className="collaboration-button-row">
          <button className="button button-copper" type="submit" disabled={busy !== null || revocationReason.trim().length < 10}>{busy === revokingId ? "Revocando…" : "Confirmar revocación"}</button>
          <button className="button button-secondary" type="button" onClick={() => { setRevokingId(null); setRevocationReason("") }} disabled={busy !== null}>Cancelar</button>
        </div>
      </form>}
    </article>
  </section>
}
