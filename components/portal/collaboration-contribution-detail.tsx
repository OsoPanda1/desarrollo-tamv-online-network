"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { PortalCheckboxField, PortalField, PortalFieldGroup } from "@/components/shared/portal-form-fields"
import type {
  CollaborationProject,
  ContributionDetailResponse,
  ContributionReview,
  ContributionState,
  ReviewKind,
  ReviewOutcome,
} from "./collaboration-types"
import {
  collaborationErrorMessage,
  collaborationFetch,
  contributionTypeLabel,
  formatUtcDate,
  getReviewAvailability,
  getTransitionOptions,
  isAbortError,
  parseLineList,
  reviewKindLabel,
  reviewOutcomeLabel,
  statusLabel,
  transitionReasonLabel,
} from "./collaboration-utils"
import {
  CollaborationCode,
  CollaborationEmpty,
  CollaborationError,
  CollaborationExternalLink,
  CollaborationHeading,
  CollaborationKeyValues,
  CollaborationLoading,
  CollaborationNotice,
  CollaborationStatus,
} from "./collaboration-ui"

type BusyAction = "sync" | "scan" | "review" | "transition" | null

export function CollaborationContributionDetail({
  contributionId,
  project,
  userId,
  onBack,
  onChanged,
}: {
  contributionId: string
  project: CollaborationProject
  userId: string
  onBack: () => void
  onChanged: () => void
}) {
  const [detail, setDetail] = useState<ContributionDetailResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState<BusyAction>(null)
  const [status, setStatus] = useState<string | null>(null)
  const [syncPrUrl, setSyncPrUrl] = useState("")
  const [scanDomains, setScanDomains] = useState("")
  const [scanEnvVars, setScanEnvVars] = useState("")
  const [reviewKind, setReviewKind] = useState<ReviewKind>("security")
  const [reviewOutcome, setReviewOutcome] = useState<ReviewOutcome>("approved")
  const [reviewFeedback, setReviewFeedback] = useState("")
  const [evidenceUrl, setEvidenceUrl] = useState("")
  const [evidenceSha256, setEvidenceSha256] = useState("")
  const [conflictOfInterest, setConflictOfInterest] = useState(false)
  const [transitionTarget, setTransitionTarget] = useState<ContributionState | "">("")
  const [transitionFeedback, setTransitionFeedback] = useState("")

  const load = useCallback(async (signal?: AbortSignal) => {
    setLoading(true)
    setError(null)
    try {
      const result = await collaborationFetch<ContributionDetailResponse>(`/api/v1/collaboration/contributions/${encodeURIComponent(contributionId)}`, { signal })
      if (!signal?.aborted) setDetail(result)
    } catch (loadError) {
      if (isAbortError(loadError)) return
      setError(collaborationErrorMessage(loadError, "No se pudo consultar el detalle de la contribución."))
    } finally {
      if (!signal?.aborted) setLoading(false)
    }
  }, [contributionId])

  useEffect(() => {
    const controller = new AbortController()
    void load(controller.signal)
    return () => controller.abort()
  }, [load])

  useEffect(() => {
    if (!detail) return
    setSyncPrUrl(detail.contribution.stagingPrUrl ?? detail.contribution.sourceUrl ?? "")
  }, [detail?.contribution.stagingPrUrl, detail?.contribution.sourceUrl])

  const reviewAvailability = useMemo(
    () => detail ? getReviewAvailability(detail.contribution, detail.reviews, userId) : { available: false, kinds: [] as ReviewKind[], reason: null },
    [detail, userId],
  )
  const transitionOptions = useMemo(
    () => detail ? getTransitionOptions(detail.contribution, detail.reviews, detail.productionVerified) : [],
    [detail],
  )
  const selectedReviewKind = reviewAvailability.kinds.includes(reviewKind) ? reviewKind : reviewAvailability.kinds[0] ?? "security"
  const selectedTransition = transitionOptions.find((option) => option.toState === transitionTarget) ?? transitionOptions[0] ?? null
  const scanEnabled = detail?.contribution.state === "development"
    && Boolean(detail.contribution.stagingPrNumber && detail.contribution.headSha && detail.contribution.baseSha)
  const syncEnabled = detail ? ["submitted", "analysis", "development", "review", "authorization"].includes(detail.contribution.state) : false

  async function syncPullRequest(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!detail || busy || !syncEnabled || !syncPrUrl.trim()) return
    setError(null)
    setStatus(null)
    setBusy("sync")
    try {
      const result = await collaborationFetch<{ firstGitLink: boolean; changed: boolean }>(`/api/v1/collaboration/contributions/${encodeURIComponent(contributionId)}/github/sync`, {
        method: "POST",
        body: JSON.stringify({ pullRequestUrl: syncPrUrl.trim() }),
      })
      setStatus(result.changed
        ? "Pull request actualizado. La revisión avanzó y la evidencia anterior se invalidó."
        : result.firstGitLink
          ? "Pull request vinculado. Ya puedes ejecutar el escaneo sobre los archivos de GitHub."
          : "Pull request sincronizado. La evidencia Git vigente se mantuvo.")
      await load()
      onChanged()
    } catch (syncError) {
      setError(collaborationErrorMessage(syncError, "No se pudo sincronizar el pull request."))
    } finally {
      setBusy(null)
    }
  }

  async function runScan(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!detail || busy || !scanEnabled) return
    setError(null)
    setStatus(null)
    const allowedDomains = parseLineList(scanDomains)
    const allowedEnvVars = parseLineList(scanEnvVars)
    setBusy("scan")
    try {
      await collaborationFetch(`/api/v1/collaboration/contributions/${encodeURIComponent(contributionId)}/scan`, {
        method: "POST",
        body: JSON.stringify({
          contributionId,
          connectorManifest: {
            allowedDomains,
            ...(allowedEnvVars.length > 0 ? { allowedEnvVars } : {}),
          },
        }),
      })
      setStatus("Escaneo registrado sobre el snapshot de GitHub. El resultado es heurístico y no constituye una certificación de seguridad.")
      await load()
      onChanged()
    } catch (scanError) {
      setError(collaborationErrorMessage(scanError, "No se pudo ejecutar el escaneo."))
    } finally {
      setBusy(null)
    }
  }

  async function submitReview(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!detail || busy || !reviewAvailability.available) return
    setError(null)
    setStatus(null)
    setBusy("review")
    try {
      await collaborationFetch(`/api/v1/collaboration/contributions/${encodeURIComponent(contributionId)}/reviews`, {
        method: "POST",
        body: JSON.stringify({
          kind: selectedReviewKind,
          outcome: conflictOfInterest ? "recused" : reviewOutcome,
          feedback: reviewFeedback.trim(),
          evidenceUrl: evidenceUrl.trim() || null,
          evidenceSha256: evidenceSha256.trim() || null,
          conflictOfInterest,
        }),
      })
      setReviewFeedback("")
      setEvidenceUrl("")
      setEvidenceSha256("")
      setConflictOfInterest(false)
      setReviewOutcome("approved")
      setStatus("Revisión registrada. La API validó independencia, revisión vigente y escaneo.")
      await load()
      onChanged()
    } catch (submitError) {
      setError(collaborationErrorMessage(submitError, "No se pudo registrar la revisión."))
    } finally {
      setBusy(null)
    }
  }

  async function submitTransition(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!detail || busy || !selectedTransition?.allowed) return
    setError(null)
    setStatus(null)
    setBusy("transition")
    try {
      await collaborationFetch(`/api/v1/collaboration/contributions/${encodeURIComponent(contributionId)}/transitions`, {
        method: "POST",
        body: JSON.stringify({
          toState: selectedTransition.toState,
          ...(transitionFeedback.trim() ? { feedback: transitionFeedback.trim() } : {}),
        }),
      })
      setTransitionFeedback("")
      setTransitionTarget("")
      setStatus("Transición registrada. La API confirmó política, permisos y evidencia requerida.")
      await load()
      onChanged()
    } catch (transitionError) {
      setError(collaborationErrorMessage(transitionError, "No se pudo registrar la transición."))
    } finally {
      setBusy(null)
    }
  }

  if (loading && !detail) return <CollaborationLoading label="Cargando detalle de la contribución…" />
  if (error && !detail) return <div className="collaboration-stack"><button className="button button-secondary" type="button" onClick={onBack}>Volver</button><CollaborationError message={error} onRetry={() => void load()} /></div>
  if (!detail) return null

  const { contribution, reviews, migrations, promotions, productionVerified } = detail
  const migrationEvidence = contribution.scanResult?.databaseMigration
  const migrationClassification = migrationEvidence?.classification ?? (contribution.requiresDatabaseMigration ? "required" : "not_required")

  return <section className="collaboration-stack" aria-labelledby="collaboration-detail-title">
    <button className="button button-secondary collaboration-back-button" type="button" onClick={onBack}>Volver a contribuciones</button>
    <CollaborationHeading
      eyebrow={`${project.nameEs} · ${contribution.id}`}
      title={contribution.title}
      description={<span className="collaboration-heading-meta"><CollaborationStatus value={contribution.state} /> <CollaborationStatus value={contribution.scanStatus} /> Revisión r{contribution.revision}</span>}
    />

    {error && <CollaborationError message={error} />}
    {status && <p className="form-status" role="status">{status}</p>}

    <article className="portal-content-card">
      <h3>Alcance y evidencia</h3>
      <p>{contribution.summary}</p>
      <CollaborationKeyValues items={[
        { label: "Ruta solicitada", value: <CollaborationCode>{contribution.requestedPath}</CollaborationCode> },
        { label: "Tipo", value: contributionTypeLabel(contribution.contributionType) },
        { label: "Código externo", value: contribution.externalCode ? "Sí, registrado por la API" : "No" },
        { label: "Revisión de seguridad", value: contribution.securityReviewRequired ? "Obligatoria" : "No requerida" },
        { label: "Migración de base de datos", value: migrationClassification === "required" ? "Requerida por el diff" : migrationClassification === "unknown" ? "Requiere revisión (clasificación desconocida)" : "No detectada en el diff" },
        { label: "Origen", value: <CollaborationExternalLink href={contribution.sourceUrl}>Abrir origen</CollaborationExternalLink> },
        { label: "Creada", value: formatUtcDate(contribution.createdAtUtc) },
        { label: "Actualizada", value: formatUtcDate(contribution.updatedAtUtc) },
        { label: "Pull request staging", value: contribution.stagingPrUrl ? <CollaborationExternalLink href={contribution.stagingPrUrl}>PR #{contribution.stagingPrNumber}</CollaborationExternalLink> : "No vinculado" },
        { label: "SHA base / head", value: <>{contribution.baseSha ?? "—"} / {contribution.headSha ?? "—"}</> },
        { label: "Hash de evidencia del escaneo", value: contribution.scanEvidenceSha256 ? <CollaborationCode>{contribution.scanEvidenceSha256}</CollaborationCode> : "Sin evidencia" },
        { label: "Producción verificada", value: productionVerified ? "Sí" : "No" },
      ]} />
      <details className="collaboration-disclosure">
        <summary>Manifiesto de conector</summary>
        {contribution.connectorManifest ? <CollaborationKeyValues items={[
          { label: "Dominios", value: contribution.connectorManifest.allowedDomains.join(", ") || "—" },
          { label: "Variables de entorno", value: contribution.connectorManifest.allowedEnvVars?.join(", ") || "—" },
        ]} /> : <p>No se registró un manifiesto de conector.</p>}
      </details>
    </article>

    <article className="portal-content-card">
      <h3>Pull request de staging</h3>
      <p>La sincronización obtiene metadatos, archivos y blobs directamente desde GitHub. Si cambia el pull request vinculado, su head o su base SHA, se incrementa la revisión y se invalida el escaneo anterior.</p>
      {syncEnabled ? <form className="portal-form collaboration-subform" onSubmit={syncPullRequest}>
        <PortalField id="contribution-pr-url" label="URL canónica del pull request" description="Debe pertenecer al repositorio de staging del proyecto y estar abierto.">
          <Input id="contribution-pr-url" type="url" value={syncPrUrl} onChange={(event) => setSyncPrUrl(event.target.value)} placeholder="https://github.com/owner/repo/pull/123" required />
        </PortalField>
        <button className="button button-copper" type="submit" disabled={busy !== null || !syncPrUrl.trim()}>{busy === "sync" ? "Sincronizando…" : contribution.stagingPrUrl ? "Actualizar pull request" : "Vincular pull request"}</button>
      </form> : <p className="form-note">El estado actual no permite sincronizar el pull request.</p>}
    </article>

    <article className="portal-content-card">
      <h3>Escaneo estático</h3>
      <CollaborationNotice tone="warning"><p>El escaneo es heurístico. No constituye una certificación de seguridad ni sustituye una revisión independiente.</p></CollaborationNotice>
      {contribution.scanResult ? <>
        <CollaborationKeyValues items={[
          { label: "Resultado", value: <CollaborationStatus value={contribution.scanStatus} /> },
          { label: "Archivos escaneados", value: contribution.scanResult.scannedFiles },
          { label: "Versión del escáner", value: contribution.scanResult.scannerVersion },
          { label: "Repositorio", value: contribution.scanResult.repository ?? "—" },
          { label: "Pull request", value: contribution.scanResult.pullRequestNumber ?? "—" },
          { label: "Hash del diff", value: contribution.scanResult.diffSha256 ? <CollaborationCode>{contribution.scanResult.diffSha256}</CollaborationCode> : "—" },
          { label: "Migración", value: migrationClassification === "required" ? "Requerida" : migrationClassification === "unknown" ? "Desconocida" : "No detectada" },
          { label: "Hallazgos", value: contribution.scanResult.findings.length },
        ]} />
        {contribution.scanResult.findings.length > 0 ? <div className="collaboration-table-wrap">
          <table className="collaboration-table">
            <caption className="sr-only">Hallazgos del escaneo estático</caption>
            <thead><tr><th scope="col">Severidad</th><th scope="col">Archivo</th><th scope="col">Línea</th><th scope="col">Hallazgo</th></tr></thead>
            <tbody>{contribution.scanResult.findings.map((finding, index) => <tr key={`${finding.code}-${index}`}>
              <td data-label="Severidad">{finding.severity === "blocker" ? "Bloqueante" : "Advertencia"}</td>
              <td data-label="Archivo"><CollaborationCode>{finding.file ?? "—"}</CollaborationCode></td>
              <td data-label="Línea">{finding.line ?? "—"}</td>
              <td data-label="Hallazgo"><strong>{finding.code}</strong><span className="collaboration-table-secondary">{finding.messageEs}</span></td>
            </tr>)}</tbody>
          </table>
        </div> : <p>No se registraron hallazgos.</p>}
      </> : <CollaborationEmpty title="Sin escaneo registrado">La contribución aún no tiene un resultado de escaneo.</CollaborationEmpty>}

      {scanEnabled ? <details className="collaboration-disclosure">
        <summary>Ejecutar un nuevo escaneo</summary>
        <form className="portal-form" onSubmit={runScan}>
          <PortalFieldGroup className="form-two-columns">
            <PortalField id="scan-allowed-domains" label="Dominios permitidos" description="Opcional. Déjalo vacío si la contribución no realiza solicitudes de red. Un valor por línea.">
              <Textarea id="scan-allowed-domains" value={scanDomains} onChange={(event) => setScanDomains(event.target.value)} rows={3} />
            </PortalField>
            <PortalField id="scan-allowed-env-vars" label="Variables de entorno permitidas" description="Opcional. Una variable por línea.">
              <Textarea id="scan-allowed-env-vars" value={scanEnvVars} onChange={(event) => setScanEnvVars(event.target.value)} rows={3} />
            </PortalField>
          </PortalFieldGroup>
          <button className="button button-copper" type="submit" disabled={busy !== null}>{busy === "scan" ? "Escaneando…" : "Ejecutar escaneo"}</button>
        </form>
      </details> : <p className="form-note">El estado actual no permite ejecutar otro escaneo.</p>}
    </article>

    <article className="portal-content-card">
      <h3>Revisiones</h3>
      {reviews.length === 0 ? <CollaborationEmpty title="Sin revisiones">Todavía no hay revisiones registradas para esta contribución.</CollaborationEmpty> : (
        <div className="collaboration-table-wrap">
          <table className="collaboration-table">
            <caption className="sr-only">Revisiones de la contribución</caption>
            <thead><tr><th scope="col">Categoría</th><th scope="col">Resultado</th><th scope="col">Revisión</th><th scope="col">Conflicto</th><th scope="col">Feedback</th><th scope="col">Fecha</th></tr></thead>
            <tbody>{reviews.map((review) => <ReviewRow key={review.id} review={review} />)}</tbody>
          </table>
        </div>
      )}

      {reviewAvailability.available ? <form className="portal-form collaboration-subform" onSubmit={submitReview}>
        <h4>Registrar revisión</h4>
        <PortalFieldGroup className="form-two-columns">
          <PortalField id="review-kind" label="Categoría">
            <select id="review-kind" className="input" value={selectedReviewKind} onChange={(event) => setReviewKind(event.target.value as ReviewKind)}>
              {reviewAvailability.kinds.map((kind) => <option key={kind} value={kind}>{reviewKindLabel(kind)}</option>)}
            </select>
          </PortalField>
          <PortalField id="review-outcome" label="Resultado">
            <select id="review-outcome" className="input" value={conflictOfInterest ? "recused" : reviewOutcome} onChange={(event) => setReviewOutcome(event.target.value as ReviewOutcome)} disabled={conflictOfInterest}>
              <option value="approved">Aprobada</option>
              <option value="changes_requested">Cambios solicitados</option>
              <option value="rejected">Rechazada</option>
              <option value="recused">Abstención</option>
            </select>
          </PortalField>
        </PortalFieldGroup>
        <PortalField id="review-feedback" label="Feedback" description="Entre 10 y 3000 caracteres.">
          <Textarea id="review-feedback" value={reviewFeedback} onChange={(event) => setReviewFeedback(event.target.value)} minLength={10} maxLength={3000} rows={4} required />
        </PortalField>
        <PortalFieldGroup className="form-two-columns">
          <PortalField id="review-evidence-url" label="URL de evidencia" description="Opcional.">
            <Input id="review-evidence-url" type="url" value={evidenceUrl} onChange={(event) => setEvidenceUrl(event.target.value)} />
          </PortalField>
          <PortalField id="review-evidence-sha" label="SHA-256 de evidencia" description="Opcional. Cadena hexadecimal.">
            <Input id="review-evidence-sha" value={evidenceSha256} onChange={(event) => setEvidenceSha256(event.target.value)} pattern="[a-fA-F0-9]{64}" />
          </PortalField>
        </PortalFieldGroup>
        <PortalCheckboxField
          id="review-conflict"
          checked={conflictOfInterest}
          onCheckedChange={(checked) => {
            setConflictOfInterest(checked)
            if (checked) setReviewOutcome("recused")
            else if (reviewOutcome === "recused") setReviewOutcome("changes_requested")
          }}
          label="Existe conflicto de interés."
          description="Una abstención exige conflicto; una aprobación con conflicto está prohibida."
        />
        <button className="button button-copper" type="submit" disabled={busy !== null}>{busy === "review" ? "Registrando…" : "Registrar revisión"}</button>
      </form> : <CollaborationNotice tone="info"><p>{reviewAvailability.reason ?? "No hay una revisión habilitada para esta identidad en este momento."}</p></CollaborationNotice>}
    </article>

    {transitionOptions.length > 0 && <article className="portal-content-card">
      <h3>Transición de estado</h3>
      <p>La API vuelve a validar permisos, proyecto, política, revisiones y evidencia de staging o producción. Las opciones deshabilitadas son una ayuda local, no una autorización.</p>
      <form className="portal-form" onSubmit={submitTransition}>
        <PortalField id="transition-target" label="Estado destino">
          <select id="transition-target" className="input" value={selectedTransition?.toState ?? ""} onChange={(event) => setTransitionTarget(event.target.value as ContributionState)} required>
            {transitionOptions.map((option) => <option key={option.toState} value={option.toState} disabled={!option.allowed}>{statusLabel(option.toState)}{option.allowed ? "" : ` — ${transitionReasonLabel(option.reason)}`}</option>)}
          </select>
        </PortalField>
        {selectedTransition && !selectedTransition.allowed && <p className="form-note">{transitionReasonLabel(selectedTransition.reason)}</p>}
        <PortalField id="transition-feedback" label="Feedback de transición" description="Opcional. Máximo 2000 caracteres.">
          <Textarea id="transition-feedback" value={transitionFeedback} onChange={(event) => setTransitionFeedback(event.target.value)} maxLength={2000} rows={3} />
        </PortalField>
        <button className="button button-copper" type="submit" disabled={busy !== null || !selectedTransition?.allowed}>{busy === "transition" ? "Registrando…" : "Registrar transición"}</button>
      </form>
    </article>}

    <article className="portal-content-card">
      <h3>Migraciones y promociones vinculadas</h3>
      <p>Migraciones: {migrations.length}. Promociones: {promotions.length}. Los planes y acciones se administran en sus pestañas correspondientes.</p>
    </article>
  </section>
}

function ReviewRow({ review }: { review: ContributionReview }) {
  return <tr>
    <td data-label="Categoría">{reviewKindLabel(review.kind)}</td>
    <td data-label="Resultado">{reviewOutcomeLabel(review.outcome)}</td>
    <td data-label="Revisión">r{review.revision}</td>
    <td data-label="Conflicto">{review.conflictOfInterest ? "Sí" : "No"}</td>
    <td data-label="Feedback"><p>{review.feedback}</p>{review.evidenceUrl && <CollaborationExternalLink href={review.evidenceUrl}>Evidencia</CollaborationExternalLink>}</td>
    <td data-label="Fecha">{formatUtcDate(review.createdAtUtc)}</td>
  </tr>
}
