"use client"

import { useCallback, useEffect, useState } from "react"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { PortalField, PortalFieldGroup } from "@/components/shared/portal-form-fields"
import type { CollaborationProject, Contribution, MigrationAction, MigrationRecord, PromotionAction, PromotionRecord } from "./collaboration-types"
import {
  CollaborationApiError,
  collaborationErrorMessage,
  collaborationFetch,
  formatUtcDate,
  getMigrationActions,
  getPromotionActions,
  isAbortError,
  migrationActionLabel,
  promotionActionLabel,
  statusLabel,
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

type Mode = "migrations" | "promotions"
type RecordItem = MigrationRecord | PromotionRecord

export function CollaborationGovernancePanel({
  mode,
  projects,
  selectedProjectId,
  onSelectProject,
}: {
  mode: Mode
  projects: CollaborationProject[]
  selectedProjectId: string | null
  onSelectProject: (projectId: string) => void
}) {
  const [records, setRecords] = useState<RecordItem[]>([])
  const [contributions, setContributions] = useState<Contribution[]>([])
  const [loading, setLoading] = useState(true)
  const [readOnly, setReadOnly] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [status, setStatus] = useState<string | null>(null)
  const [busy, setBusy] = useState<string | null>(null)
  const [contributionId, setContributionId] = useState("")
  const [environment, setEnvironment] = useState<"staging" | "production">("staging")
  const [migrationName, setMigrationName] = useState("")
  const [sha256, setSha256] = useState("")
  const [planDigest, setPlanDigest] = useState("")
  const [sourceSha256, setSourceSha256] = useState("")
  const [stagingMergeSha, setStagingMergeSha] = useState("")
  const [rollbackPlan, setRollbackPlan] = useState("")
  const [actionSelections, setActionSelections] = useState<Record<string, string>>({})
  const [actionNotes, setActionNotes] = useState<Record<string, string>>({})
  const [actionShas, setActionShas] = useState<Record<string, string>>({})

  const selectedProject = projects.find((project) => project.id === selectedProjectId) ?? null
  const title = mode === "migrations" ? "Migraciones" : "Promociones"
  const endpoint = mode === "migrations" ? "migrations" : "promotions"

  const load = useCallback(async (signal?: AbortSignal) => {
    if (!selectedProjectId) {
      setRecords([])
      setContributions([])
      setLoading(false)
      return
    }
    setLoading(true)
    setError(null)
    setReadOnly(false)
    const query = `projectId=${encodeURIComponent(selectedProjectId)}`
    try {
      const [recordResult, contributionResult] = await Promise.all([
        collaborationFetch<Record<"migrations" | "promotions", RecordItem[]>>(`/api/v1/collaboration/${endpoint}?${query}`, { signal }),
        collaborationFetch<{ contributions: Contribution[] }>(`/api/v1/collaboration/contributions?${query}`, { signal }),
      ])
      if (signal?.aborted) return
      setRecords(mode === "migrations" ? recordResult.migrations : recordResult.promotions)
      setContributions(contributionResult.contributions)
    } catch (loadError) {
      if (isAbortError(loadError)) return
      if (loadError instanceof CollaborationApiError && loadError.status === 403) {
        setRecords([])
        setContributions([])
        setReadOnly(true)
      } else {
        setError(collaborationErrorMessage(loadError, `No se pudieron consultar ${title.toLowerCase()}.`))
      }
    } finally {
      if (!signal?.aborted) setLoading(false)
    }
  }, [endpoint, mode, selectedProjectId, title])

  useEffect(() => {
    const controller = new AbortController()
    void load(controller.signal)
    return () => controller.abort()
  }, [load])

  async function createPlan(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!selectedProject || busy || readOnly) return
    setError(null)
    setStatus(null)
    setBusy("create")
    try {
      if (mode === "migrations") {
        await collaborationFetch("/api/v1/collaboration/migrations", {
          method: "POST",
          body: JSON.stringify({
            projectId: selectedProject.id,
            contributionId,
            environment,
            migrationName: migrationName.trim(),
            sha256: sha256.trim(),
            planDigest: planDigest.trim() || null,
            rollbackPlan: rollbackPlan.trim(),
          }),
        })
      } else {
        await collaborationFetch("/api/v1/collaboration/promotions", {
          method: "POST",
          body: JSON.stringify({
            contributionId,
            sourceSha256: sourceSha256.trim(),
            stagingMergeSha: stagingMergeSha.trim(),
            rollbackPlan: rollbackPlan.trim(),
          }),
        })
      }
      setContributionId("")
      setEnvironment("staging")
      setMigrationName("")
      setSha256("")
      setPlanDigest("")
      setSourceSha256("")
      setStagingMergeSha("")
      setRollbackPlan("")
      setStatus(mode === "migrations" ? "Plan de migración registrado." : "Plan de promoción registrado.")
      await load()
    } catch (createError) {
      setError(collaborationErrorMessage(createError, "No se pudo registrar el plan."))
    } finally {
      setBusy(null)
    }
  }

  async function registerAction(event: React.FormEvent<HTMLFormElement>, record: RecordItem) {
    event.preventDefault()
    const selection = actionSelections[record.id] ?? ""
    const note = (actionNotes[record.id] ?? "").trim()
    const sha = (actionShas[record.id] ?? "").trim()
    if (!selection || !note || busy || readOnly) return
    setError(null)
    setStatus(null)
    setBusy(record.id)
    try {
      const body: Record<string, string> = { action: selection, note }
      if (mode === "migrations") {
        if (selection === "applied") {
          if ("environment" in record && record.environment === "staging") body.stagingMergeSha = sha
          else body.productionPromotionSha = sha
        }
      } else if (selection === "promoted") {
        body.productionSha = sha
      }
      await collaborationFetch(`/api/v1/collaboration/${endpoint}/${encodeURIComponent(record.id)}/actions`, {
        method: "POST",
        body: JSON.stringify(body),
      })
      setActionSelections((current) => ({ ...current, [record.id]: "" }))
      setActionNotes((current) => ({ ...current, [record.id]: "" }))
      setActionShas((current) => ({ ...current, [record.id]: "" }))
      setStatus("Evidencia operativa registrada. No se ejecutó SQL ni se modificó infraestructura.")
      await load()
    } catch (actionError) {
      setError(collaborationErrorMessage(actionError, "No se pudo registrar la evidencia operativa."))
    } finally {
      setBusy(null)
    }
  }

  if (!selectedProject) {
    return <section className="collaboration-stack" aria-labelledby="governance-title">
      <CollaborationHeading eyebrow="GOBERNANZA" title={title} description="Selecciona un proyecto para consultar planes y evidencia operativa." />
      <CollaborationEmpty title="Ningún proyecto seleccionado">Selecciona un proyecto en la pestaña Proyectos.</CollaborationEmpty>
    </section>
  }

  return <section className="collaboration-stack" aria-labelledby="governance-title">
    <CollaborationHeading
      eyebrow="GOBERNANZA"
      title={title}
      description="Estas acciones registran evidencia operativa. No ejecutan SQL, no despliegan código y no modifican infraestructura."
      actions={<select className="input collaboration-project-select" aria-label={`Proyecto de ${title.toLowerCase()}`} value={selectedProject.id} onChange={(event) => onSelectProject(event.target.value)}>
        {projects.map((project) => <option key={project.id} value={project.id}>{project.nameEs}</option>)}
      </select>}
    />

    {error && <CollaborationError message={error} onRetry={() => void load()} />}
    {status && <p className="form-status" role="status">{status}</p>}
    {readOnly ? <CollaborationNotice tone="warning"><p>La API devolvió 403 para este proyecto. La sección queda en solo lectura: no se muestran planes ni se habilitan acciones de gobernanza.</p></CollaborationNotice> : null}

    {!readOnly && <article className="portal-content-card">
      <h3>{mode === "migrations" ? "Nuevo plan de migración" : "Nuevo plan de promoción"}</h3>
      <form className="portal-form" onSubmit={createPlan}>
        <PortalField id="governance-contribution" label="Contribución" description="La API exige una contribución válida del proyecto.">
          <select id="governance-contribution" className="input" value={contributionId} onChange={(event) => setContributionId(event.target.value)} required>
            <option value="">Selecciona una contribución</option>
            {contributions.map((contribution) => <option key={contribution.id} value={contribution.id}>{contribution.title} · {statusLabel(contribution.state)} · {contribution.id}</option>)}
          </select>
        </PortalField>
        {mode === "migrations" ? <>
          <PortalFieldGroup className="form-two-columns">
            <PortalField id="migration-environment" label="Entorno">
              <select id="migration-environment" className="input" value={environment} onChange={(event) => setEnvironment(event.target.value as "staging" | "production")}>
                <option value="staging">Staging</option>
                <option value="production">Producción</option>
              </select>
            </PortalField>
            <PortalField id="migration-name" label="Nombre de migración" description="Formato: 0000_nombre.sql">
              <Input id="migration-name" value={migrationName} onChange={(event) => setMigrationName(event.target.value)} pattern={"\d{4}_[a-z0-9_-]+\\.sql"} placeholder="0001_evidencia.sql" required />
            </PortalField>
          </PortalFieldGroup>
          <PortalFieldGroup className="form-two-columns">
            <PortalField id="migration-sha256" label="SHA-256 del SQL" description="Hash hexadecimal de 64 caracteres.">
              <Input id="migration-sha256" value={sha256} onChange={(event) => setSha256(event.target.value)} pattern="[a-fA-F0-9]{64}" required />
            </PortalField>
            <PortalField id="migration-plan-digest" label="Digest del plan" description="Opcional.">
              <Input id="migration-plan-digest" value={planDigest} onChange={(event) => setPlanDigest(event.target.value)} />
            </PortalField>
          </PortalFieldGroup>
        </> : <PortalFieldGroup className="form-two-columns">
          <PortalField id="promotion-source-sha" label="SHA-256 de origen" description="Hash hexadecimal de 64 caracteres.">
            <Input id="promotion-source-sha" value={sourceSha256} onChange={(event) => setSourceSha256(event.target.value)} pattern="[a-fA-F0-9]{64}" required />
          </PortalField>
          <PortalField id="promotion-staging-merge-sha" label="SHA del merge en staging" description="Debe coincidir con la evidencia del webhook.">
            <Input id="promotion-staging-merge-sha" value={stagingMergeSha} onChange={(event) => setStagingMergeSha(event.target.value)} pattern="[a-fA-F0-9]{7,40}" required />
          </PortalField>
        </PortalFieldGroup>}
        <PortalField id="governance-rollback-plan" label="Plan de reversión" description="Entre 20 y 3000 caracteres.">
          <Textarea id="governance-rollback-plan" value={rollbackPlan} onChange={(event) => setRollbackPlan(event.target.value)} minLength={20} maxLength={3000} rows={4} required />
        </PortalField>
        <button className="button button-copper" type="submit" disabled={busy !== null || !contributionId}>{busy === "create" ? "Registrando…" : "Registrar plan"}</button>
      </form>
    </article>}

    <article className="portal-content-card">
      <h3>{title} registrados</h3>
      {loading ? <CollaborationLoading label={`Cargando ${title.toLowerCase()}…`} /> : records.length === 0 ? (
        <CollaborationEmpty title={`Sin ${title.toLowerCase()}`}>{readOnly ? "No hay datos disponibles para esta identidad." : "Todavía no hay planes registrados para este proyecto."}</CollaborationEmpty>
      ) : <div className="collaboration-record-list">{records.map((record) => {
        const actions = mode === "migrations" ? getMigrationActions((record as MigrationRecord).status) : getPromotionActions((record as PromotionRecord).status)
        const selectedAction = actionSelections[record.id] ?? actions[0] ?? ""
        const requiresSha = mode === "migrations" ? selectedAction === "applied" : selectedAction === "promoted"
        return <article className="collaboration-record" key={record.id}>
          <div className="collaboration-card-heading">
            <div><p className="eyebrow">{record.id}</p><h4>{mode === "migrations" ? (record as MigrationRecord).migrationName : "Promoción de producción"}</h4></div>
            <CollaborationStatus value={record.status} />
          </div>
          <dl className="collaboration-key-values">
            <div><dt>Contribución</dt><dd><CollaborationCode>{record.contributionId ?? "—"}</CollaborationCode></dd></div>
            <div><dt>Solicitado por</dt><dd><CollaborationCode>{record.requestedBy}</CollaborationCode></dd></div>
            <div><dt>Creado</dt><dd>{formatUtcDate(record.createdAtUtc)}</dd></div>
            {mode === "migrations" ? <>
              <div><dt>Entorno</dt><dd>{statusLabel((record as MigrationRecord).environment)}</dd></div>
              <div><dt>SHA-256</dt><dd><CollaborationCode>{(record as MigrationRecord).sha256}</CollaborationCode></dd></div>
            </> : <>
              <div><dt>SHA de origen</dt><dd><CollaborationCode>{(record as PromotionRecord).sourceSha256}</CollaborationCode></dd></div>
              <div><dt>Merge staging</dt><dd><CollaborationCode>{(record as PromotionRecord).stagingMergeSha}</CollaborationCode></dd></div>
            </>}
          </dl>
          {actions.length > 0 && !readOnly ? <form className="portal-form collaboration-subform" onSubmit={(event) => void registerAction(event, record)}>
            <h5>Registrar evidencia</h5>
            <PortalFieldGroup className="form-two-columns">
              <PortalField id={`action-${record.id}`} label="Acción">
                <select id={`action-${record.id}`} className="input" value={selectedAction} onChange={(event) => setActionSelections((current) => ({ ...current, [record.id]: event.target.value }))}>
                  {actions.map((action) => <option key={action} value={action}>{mode === "migrations" ? migrationActionLabel(action as MigrationAction) : promotionActionLabel(action as PromotionAction)}</option>)}
                </select>
              </PortalField>
              {requiresSha && <PortalField id={`sha-${record.id}`} label={mode === "migrations" ? ((record as MigrationRecord).environment === "staging" ? "SHA del merge staging" : "SHA de promoción producción") : "SHA de producción"} description="Debe coincidir con la evidencia aceptada por la API.">
                <Input id={`sha-${record.id}`} value={actionShas[record.id] ?? ""} onChange={(event) => setActionShas((current) => ({ ...current, [record.id]: event.target.value }))} pattern="[a-fA-F0-9]{7,40}" required />
              </PortalField>}
            </PortalFieldGroup>
            <PortalField id={`note-${record.id}`} label="Nota de evidencia" description="Entre 10 y 3000 caracteres.">
              <Textarea id={`note-${record.id}`} value={actionNotes[record.id] ?? ""} onChange={(event) => setActionNotes((current) => ({ ...current, [record.id]: event.target.value }))} minLength={10} maxLength={3000} rows={3} required />
            </PortalField>
            <button className="button button-secondary" type="submit" disabled={busy !== null || (requiresSha && !(actionShas[record.id] ?? "").trim())}>{busy === record.id ? "Registrando…" : "Registrar evidencia"}</button>
          </form> : <p className="form-note">{readOnly ? "Solo lectura." : "No hay más acciones disponibles para el estado actual."}</p>}
        </article>
      })}</div>}
    </article>
  </section>
}
