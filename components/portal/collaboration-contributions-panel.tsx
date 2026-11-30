"use client"

import { useCallback, useEffect, useState } from "react"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { PortalCheckboxField, PortalField, PortalFieldGroup } from "@/components/shared/portal-form-fields"
import type { CollaborationProject, Contribution, ContributionType } from "./collaboration-types"
import {
  collaborationErrorMessage,
  collaborationFetch,
  contributionTypeLabel,
  formatUtcDate,
  isAbortError,
  parseLineList,
  pathMatchesProject,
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
import { CollaborationContributionDetail } from "./collaboration-contribution-detail"

export function CollaborationContributionsPanel({
  projects,
  selectedProjectId,
  onSelectProject,
  isAdmin,
  userId,
}: {
  projects: CollaborationProject[]
  selectedProjectId: string | null
  onSelectProject: (projectId: string) => void
  isAdmin: boolean
  userId: string
}) {
  const [contributions, setContributions] = useState<Contribution[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState<string | null>(null)
  const [onlyMine, setOnlyMine] = useState(false)
  const [detailId, setDetailId] = useState<string | null>(null)
  const [title, setTitle] = useState("")
  const [summary, setSummary] = useState("")
  const [requestedPath, setRequestedPath] = useState("")
  const [contributionType, setContributionType] = useState<ContributionType>("feature")
  const [sourceUrl, setSourceUrl] = useState("")
  const [allowedDomains, setAllowedDomains] = useState("")
  const [allowedEnvVars, setAllowedEnvVars] = useState("")
  const [formError, setFormError] = useState<string | null>(null)

  const selectedProject = projects.find((project) => project.id === selectedProjectId) ?? null
  const pathInScope = Boolean(selectedProject && requestedPath.trim() && pathMatchesProject(requestedPath.trim(), selectedProject.externalContributionPaths))

  const load = useCallback(async (signal?: AbortSignal) => {
    if (!selectedProjectId) {
      setContributions([])
      setLoading(false)
      return
    }
    setLoading(true)
    setError(null)
    try {
      const query = new URLSearchParams({ projectId: selectedProjectId })
      if (onlyMine) query.set("mine", "true")
      const result = await collaborationFetch<{ contributions: Contribution[] }>(`/api/v1/collaboration/contributions?${query.toString()}`, { signal })
      if (!signal?.aborted) setContributions(result.contributions)
    } catch (loadError) {
      if (isAbortError(loadError)) return
      setError(collaborationErrorMessage(loadError, "No se pudieron consultar las contribuciones."))
    } finally {
      if (!signal?.aborted) setLoading(false)
    }
  }, [onlyMine, selectedProjectId])

  useEffect(() => {
    setDetailId(null)
    const controller = new AbortController()
    void load(controller.signal)
    return () => controller.abort()
  }, [load])

  async function createContribution(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!selectedProject || busy) return
    setFormError(null)
    setStatus(null)
    if (!pathMatchesProject(requestedPath.trim(), selectedProject.externalContributionPaths)) {
      setFormError("La ruta solicitada queda fuera del alcance externo declarado para este proyecto.")
      return
    }
    const domains = parseLineList(allowedDomains)
    const envVars = parseLineList(allowedEnvVars)
    setBusy(true)
    try {
      await collaborationFetch("/api/v1/collaboration/contributions", {
        method: "POST",
        body: JSON.stringify({
          projectId: selectedProject.id,
          title: title.trim(),
          summary: summary.trim(),
          requestedPath: requestedPath.trim(),
          contributionType,
          sourceUrl: sourceUrl.trim() || null,
          connectorManifest: domains.length > 0 || envVars.length > 0 ? { allowedDomains: domains, ...(envVars.length > 0 ? { allowedEnvVars: envVars } : {}) } : null,
        }),
      })
      setTitle("")
      setSummary("")
      setRequestedPath("")
      setContributionType("feature")
      setSourceUrl("")
      setAllowedDomains("")
      setAllowedEnvVars("")
      setStatus("Contribución creada. La API la registra como código externo y revisión de seguridad requerida.")
      await load()
    } catch (createError) {
      setFormError(collaborationErrorMessage(createError, "No se pudo crear la contribución."))
    } finally {
      setBusy(false)
    }
  }

  if (!selectedProject) {
    return <section className="collaboration-stack" aria-labelledby="collaboration-contributions-title">
      <CollaborationHeading eyebrow="CONTRIBUCIONES" title="Contribuciones externas" description="Selecciona un proyecto para consultar y crear contribuciones dentro de su alcance autorizado." />
      <CollaborationEmpty title="Ningún proyecto seleccionado">Selecciona un proyecto en la pestaña Proyectos.</CollaborationEmpty>
    </section>
  }

  if (detailId) {
    return <CollaborationContributionDetail
      contributionId={detailId}
      project={selectedProject}
      userId={userId}
      onBack={() => setDetailId(null)}
      onChanged={() => void load()}
    />
  }

  return <section className="collaboration-stack" aria-labelledby="collaboration-contributions-title">
    <CollaborationHeading
      eyebrow="CONTRIBUCIONES"
      title="Contribuciones externas"
      description="Las rutas se validan contra el alcance del proyecto y cada transición vuelve a comprobar política, permisos y evidencia en la API."
      actions={<select className="input collaboration-project-select" aria-label="Proyecto de contribuciones" value={selectedProject.id} onChange={(event) => onSelectProject(event.target.value)}>
        {projects.map((project) => <option key={project.id} value={project.id}>{project.nameEs}</option>)}
      </select>}
    />

    {error && <CollaborationError message={error} onRetry={() => void load()} />}
    {status && <p className="form-status" role="status">{status}</p>}

    <article className="portal-content-card">
      <h3>Nueva contribución</h3>
      <CollaborationNotice tone="info"><p>El esquema de la API no acepta un campo <code>externalCode</code>: el servidor lo fija en <strong>true</strong> y exige revisión de seguridad. Esta consola no permite alterar esa política.</p></CollaborationNotice>
      {formError && <CollaborationError message={formError} />}
      <form className="portal-form" onSubmit={createContribution}>
        <PortalFieldGroup className="form-two-columns">
          <PortalField id="contribution-title" label="Título" description="Entre 8 y 160 caracteres.">
            <Input id="contribution-title" value={title} onChange={(event) => setTitle(event.target.value)} minLength={8} maxLength={160} required />
          </PortalField>
          <PortalField id="contribution-type" label="Tipo de contribución">
            <select id="contribution-type" className="input" value={contributionType} onChange={(event) => setContributionType(event.target.value as ContributionType)}>
              <option value="feature">Funcionalidad</option>
              <option value="fix">Corrección</option>
              <option value="documentation">Documentación</option>
              <option value="dataset">Conjunto de datos</option>
              <option value="other">Otro</option>
            </select>
          </PortalField>
        </PortalFieldGroup>
        <PortalField id="contribution-summary" label="Resumen" description="Explica alcance, origen y riesgos. Entre 40 y 5000 caracteres.">
          <Textarea id="contribution-summary" value={summary} onChange={(event) => setSummary(event.target.value)} minLength={40} maxLength={5000} rows={5} required />
        </PortalField>
        <PortalField id="contribution-requested-path" label="Ruta solicitada" description={pathInScope ? "Dentro del alcance declarado; la API confirmará el permiso de escritura." : `Alcance declarado: ${selectedProject.externalContributionPaths.join(", ") || "sin rutas externas"}.`}>
          <Input id="contribution-requested-path" value={requestedPath} onChange={(event) => setRequestedPath(event.target.value)} required />
        </PortalField>
        <PortalField id="contribution-source-url" label="URL de origen o PR de staging" description="Opcional. Puedes usar una URL canónica de pull request de GitHub y sincronizarla después.">
          <Input id="contribution-source-url" type="url" value={sourceUrl} onChange={(event) => setSourceUrl(event.target.value)} placeholder="https://github.com/owner/repo/pull/123" />
        </PortalField>
        <details className="collaboration-disclosure">
          <summary>Manifiesto de conector opcional</summary>
          <p>Un valor por línea. Déjalo vacío para contribuciones sin red. La API y el escáster validan los dominios declarados.</p>
          <PortalFieldGroup className="form-two-columns">
            <PortalField id="connector-allowed-domains" label="Dominios permitidos">
              <Textarea id="connector-allowed-domains" value={allowedDomains} onChange={(event) => setAllowedDomains(event.target.value)} rows={3} placeholder={"api.ejemplo.com\ncdn.ejemplo.com"} />
            </PortalField>
            <PortalField id="connector-allowed-env-vars" label="Variables de entorno permitidas">
              <Textarea id="connector-allowed-env-vars" value={allowedEnvVars} onChange={(event) => setAllowedEnvVars(event.target.value)} rows={3} placeholder={"SERVICE_TOKEN\nPUBLIC_API_URL"} />
            </PortalField>
          </PortalFieldGroup>
        </details>
        <button className="button button-copper" type="submit" disabled={busy || !pathInScope}>
          {busy ? "Creando contribución…" : "Crear contribución"}
        </button>
      </form>
    </article>

    <article className="portal-content-card">
      <div className="collaboration-card-heading">
        <div><h3>Contribuciones del proyecto</h3><p>{contributions.length} resultado(s).</p></div>
        {isAdmin && <PortalCheckboxField id="contributions-only-mine" checked={onlyMine} onCheckedChange={setOnlyMine} label="Solo las mías" />}
      </div>
      {loading ? <CollaborationLoading label="Cargando contribuciones…" /> : contributions.length === 0 ? (
        <CollaborationEmpty title="Sin contribuciones">Este proyecto aún no tiene contribuciones que puedas consultar.</CollaborationEmpty>
      ) : (
        <div className="collaboration-table-wrap">
          <table className="collaboration-table">
            <caption className="sr-only">Contribuciones de {selectedProject.nameEs}</caption>
            <thead><tr><th scope="col">Contribución</th><th scope="col">Estado</th><th scope="col">Escaneo</th><th scope="col">Revisión</th><th scope="col">Actualizada</th><th scope="col">Acción</th></tr></thead>
            <tbody>{contributions.map((contribution) => <tr key={contribution.id}>
              <td data-label="Contribución"><strong>{contribution.title}</strong><span className="collaboration-table-secondary"><CollaborationCode>{contribution.requestedPath}</CollaborationCode> · {contributionTypeLabel(contribution.contributionType)}</span></td>
              <td data-label="Estado"><CollaborationStatus value={contribution.state} /></td>
              <td data-label="Escaneo"><CollaborationStatus value={contribution.scanStatus} /></td>
              <td data-label="Revisión">r{contribution.revision}</td>
              <td data-label="Actualizada">{formatUtcDate(contribution.updatedAtUtc)}</td>
              <td data-label="Acción"><button className="button button-secondary button-small" type="button" onClick={() => setDetailId(contribution.id)}>Abrir detalle</button></td>
            </tr>)}</tbody>
          </table>
        </div>
      )}
    </article>
  </section>
}
