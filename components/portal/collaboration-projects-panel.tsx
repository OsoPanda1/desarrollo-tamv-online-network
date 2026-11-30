"use client"

import { useState } from "react"
import { PortalField, PortalFieldGroup } from "@/components/shared/portal-form-fields"
import type { AccessDecision, CollaborationProject } from "./collaboration-types"
import {
  accessReasonLabel,
  collaborationErrorMessage,
  collaborationFetch,
  pathMatchesProject,
  permissionLevelLabel,
} from "./collaboration-utils"
import {
  CollaborationCode,
  CollaborationEmpty,
  CollaborationError,
  CollaborationHeading,
  CollaborationNotice,
  CollaborationStatus,
} from "./collaboration-ui"

export function CollaborationProjectsPanel({
  projects,
  selectedProjectId,
  onSelectProject,
  onOpenContributions,
  userId,
}: {
  projects: CollaborationProject[]
  selectedProjectId: string | null
  onSelectProject: (projectId: string) => void
  onOpenContributions: (projectId: string) => void
  userId: string
}) {
  const [requestedPath, setRequestedPath] = useState("")
  const [requestedAction, setRequestedAction] = useState<"read" | "write" | "review">("read")
  const [decision, setDecision] = useState<AccessDecision | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const selectedProject = projects.find((project) => project.id === selectedProjectId) ?? null
  const pathInScope = Boolean(selectedProject && requestedPath.trim() && pathMatchesProject(requestedPath.trim(), selectedProject.externalContributionPaths))

  async function checkAccess(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!selectedProject || busy) return
    setBusy(true)
    setError(null)
    setDecision(null)
    try {
      const result = await collaborationFetch<AccessDecision>("/api/v1/collaboration/access-check", {
        method: "POST",
        body: JSON.stringify({
          collaboratorId: userId,
          projectId: selectedProject.id,
          requestedPath: requestedPath.trim(),
          requestedAction,
        }),
      })
      setDecision(result)
    } catch (checkError) {
      setError(collaborationErrorMessage(checkError, "No se pudo consultar el acceso."))
    } finally {
      setBusy(false)
    }
  }

  return <section className="collaboration-stack" aria-labelledby="collaboration-projects-title">
    <CollaborationHeading
      eyebrow="PROYECTOS STAGING"
      title="Alcance y política de proyectos"
      description="Los proyectos se obtienen de la API. Seleccionar uno no concede acceso: la comprobación de ruta y permisos sigue haciendo la API."
    />

    {projects.length === 0 ? <CollaborationEmpty title="No hay proyectos disponibles">La API no devolvió proyectos de colaboración para esta cuenta.</CollaborationEmpty> : (
      <div className="collaboration-project-grid">
        {projects.map((project) => {
          const selected = selectedProjectId === project.id
          return <article key={project.id} className={`portal-content-card collaboration-project-card${selected ? " is-selected" : ""}`}>
            <div className="collaboration-card-heading">
              <div><p className="eyebrow">{project.id}</p><h3>{project.nameEs}</h3></div>
              <CollaborationStatus value={project.status} />
            </div>
            <dl className="collaboration-key-values">
              <div><dt>Repositorio staging</dt><dd><CollaborationCode>{project.stagingRepo}</CollaborationCode></dd></div>
              <div><dt>Rama base</dt><dd><CollaborationCode>{project.defaultBranch}</CollaborationCode></dd></div>
              <div><dt>Alcance externo</dt><dd>{project.externalContributionPaths.length ? project.externalContributionPaths.map((path) => <CollaborationCode key={path}>{path}</CollaborationCode>) : "No declarado"}</dd></div>
              <div><dt>Revisión de seguridad</dt><dd>{project.securityReviewRequired ? "Obligatoria" : "Según política de la contribución"}</dd></div>
              <div><dt>Escaneo TGV</dt><dd>{project.tjgScanRequired ? "Obligatorio" : "Según política de la contribución"}</dd></div>
              <div><dt>Disponibilidad</dt><dd>{project.reachabilityEs}</dd></div>
            </dl>
            <div className="collaboration-button-row">
              <button className={`button ${selected ? "button-secondary" : "button-copper"}`} type="button" aria-pressed={selected} onClick={() => onSelectProject(project.id)}>
                {selected ? "Proyecto seleccionado" : "Seleccionar proyecto"}
              </button>
              <button className="button button-ghost" type="button" onClick={() => onOpenContributions(project.id)}>Ver contribuciones</button>
            </div>
          </article>
        })}
      </div>
    )}

    {selectedProject && <article className="portal-content-card" aria-labelledby="access-check-title">
      <h3 id="access-check-title">Comprobar acceso propio</h3>
      <p>Consulta la decisión de la API para tu identidad en <strong>{selectedProject.nameEs}</strong>. El resultado no sustituye las validaciones del servidor al ejecutar una acción.</p>
      {error && <CollaborationError message={error} />}
      {decision && <CollaborationNotice tone={decision.allowed ? "success" : "warning"}>
        <p><strong>{decision.allowed ? "Acceso permitido" : "Acceso denegado"}:</strong> {accessReasonLabel(decision.reason)}</p>
        <p>Nivel: {permissionLevelLabel(decision.permissionLevel)}. Ruta normalizada: {decision.normalizedPath ?? "—"}.</p>
      </CollaborationNotice>}
      <form className="portal-form" onSubmit={checkAccess}>
        <PortalFieldGroup className="form-two-columns">
          <PortalField id="access-requested-path" label="Ruta solicitada" description={pathInScope ? "La ruta coincide con el alcance externo declarado; la API aún debe autorizarla." : "La ruta debe pertenecer al alcance externo del proyecto."}>
            <input id="access-requested-path" className="input" value={requestedPath} onChange={(event) => setRequestedPath(event.target.value)} placeholder="apps/ejemplo/" required />
          </PortalField>
          <PortalField id="access-requested-action" label="Acción">
            <select id="access-requested-action" className="input" value={requestedAction} onChange={(event) => setRequestedAction(event.target.value as "read" | "write" | "review")}>
              <option value="read">Lectura</option>
              <option value="write">Escritura o contribución</option>
              <option value="review">Revisión</option>
            </select>
          </PortalField>
        </PortalFieldGroup>
        <button className="button button-copper" type="submit" disabled={busy || !requestedPath.trim() || !pathInScope}>
          {busy ? "Consultando…" : "Comprobar acceso"}
        </button>
      </form>
    </article>}

    <CollaborationNotice tone="warning">
      <p>El alta y la edición de proyectos no están expuestas por la API. Esta versión solo muestra los proyectos existentes y consulta decisiones de acceso.</p>
    </CollaborationNotice>
  </section>
}
