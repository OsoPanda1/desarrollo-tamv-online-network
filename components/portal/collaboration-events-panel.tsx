"use client"

import { useEffect, useState } from "react"
import { PortalField, PortalFieldGroup } from "@/components/shared/portal-form-fields"
import type { CollaborationEvent, CollaborationEventsResponse, CollaborationProject, EventVerification } from "./collaboration-types"
import { collaborationErrorMessage, collaborationFetch, eventReasonLabel, formatUtcDate } from "./collaboration-utils"
import {
  CollaborationCode,
  CollaborationEmpty,
  CollaborationError,
  CollaborationHeading,
  CollaborationKeyValues,
  CollaborationLoading,
  CollaborationNotice,
} from "./collaboration-ui"

type StreamChoice = "global:collaborators" | "global:github" | "project"
type BusyAction = "events" | "more" | "verify" | null

export function CollaborationEventsPanel({
  projects,
  selectedProjectId,
  onSelectProject,
  isAdmin,
}: {
  projects: CollaborationProject[]
  selectedProjectId: string | null
  onSelectProject: (projectId: string) => void
  isAdmin: boolean
}) {
  const [stream, setStream] = useState<StreamChoice>("project")
  const [contributionFilter, setContributionFilter] = useState("")
  const [limit, setLimit] = useState(50)
  const [events, setEvents] = useState<CollaborationEvent[]>([])
  const [nextBeforeSequence, setNextBeforeSequence] = useState<number | null>(null)
  const [verification, setVerification] = useState<EventVerification | null>(null)
  const [busy, setBusy] = useState<BusyAction>(null)
  const [error, setError] = useState<string | null>(null)
  const selectedProject = projects.find((project) => project.id === selectedProjectId) ?? null
  const streamKey = stream === "project" ? selectedProject ? `project:${selectedProject.id}` : null : stream

  useEffect(() => {
    setEvents([])
    setNextBeforeSequence(null)
    setVerification(null)
    setError(null)
  }, [streamKey])

  async function loadEvents(append = false) {
    if (!streamKey || busy || (append && nextBeforeSequence === null)) return
    setBusy(append ? "more" : "events")
    setError(null)
    try {
      const query = new URLSearchParams({ stream: streamKey, limit: String(limit) })
      if (contributionFilter.trim()) query.set("contribution", contributionFilter.trim())
      if (append && nextBeforeSequence !== null) query.set("before", String(nextBeforeSequence))
      const result = await collaborationFetch<CollaborationEventsResponse>(`/api/v1/collaboration/events?${query.toString()}`)
      setEvents((current) => append ? [...current, ...result.events] : result.events)
      setNextBeforeSequence(result.nextBeforeSequence)
    } catch (loadError) {
      setError(collaborationErrorMessage(loadError, "No se pudieron consultar los eventos."))
    } finally {
      setBusy(null)
    }
  }

  async function submitEvents(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    await loadEvents(false)
  }

  async function verifyChain() {
    if (!streamKey || busy) return
    setBusy("verify")
    setError(null)
    try {
      const result = await collaborationFetch<EventVerification>(`/api/v1/collaboration/events/verify?stream=${encodeURIComponent(streamKey)}`)
      setVerification(result)
    } catch (verifyError) {
      setError(collaborationErrorMessage(verifyError, "No se pudo verificar la cadena de eventos."))
    } finally {
      setBusy(null)
    }
  }

  return <section className="collaboration-stack" aria-labelledby="collaboration-events-title">
    <CollaborationHeading
      eyebrow="EVENTOS"
      title="Eventos y verificación de cadena"
      description="El listado está paginado y la verificación comprueba integridad dentro de la secuencia consultada. Ninguna de las dos funciones prueba autoría, veracidad, firma ni ausencia de truncamiento externo."
    />

    <CollaborationNotice tone="warning">
      <p>El listado devuelve como máximo 200 eventos por página. La verificación consulta como máximo 5,000 eventos; una cadena que supera esa ventana se informa como no verificada.</p>
      <p>La secuencia completa de un proyecto requiere administrar ese proyecto. Las consultas filtradas por contribución pueden usar acceso de lectura autorizado a su ruta; la verificación de una secuencia de proyecto también requiere administración.</p>
    </CollaborationNotice>

    <article className="portal-content-card">
      <h3>Consultar eventos</h3>
      {error && <CollaborationError message={error} />}
      {!isAdmin && !selectedProject ? <CollaborationEmpty title="Selecciona un proyecto">Las secuencias globales requieren administración global. Selecciona un proyecto para consultar sus eventos.</CollaborationEmpty> : <form className="portal-form" onSubmit={submitEvents}>
        <PortalFieldGroup className="form-two-columns">
          <PortalField id="event-stream-project" label="Proyecto" description="Se usa para la secuencia project:&lt;id&gt;.">
            <select id="event-stream-project" className="input" value={selectedProjectId ?? ""} onChange={(event) => onSelectProject(event.target.value)} required={stream === "project"}>
              <option value="">Selecciona un proyecto</option>
              {projects.map((project) => <option key={project.id} value={project.id}>{project.nameEs}</option>)}
            </select>
          </PortalField>
          <PortalField id="event-stream" label="Secuencia">
            <select id="event-stream" className="input" value={stream} onChange={(event) => setStream(event.target.value as StreamChoice)}>
              {isAdmin && <option value="global:collaborators">Global de colaboradores</option>}
              {isAdmin && <option value="global:github">Global de GitHub</option>}
              <option value="project">Proyecto seleccionado</option>
            </select>
          </PortalField>
        </PortalFieldGroup>
        <PortalFieldGroup className="form-two-columns">
          <PortalField id="event-contribution-filter" label="ID de contribución" description="Opcional. La API comprueba que puedas leer esa contribución.">
            <input id="event-contribution-filter" className="input" value={contributionFilter} onChange={(event) => { setContributionFilter(event.target.value); setNextBeforeSequence(null) }} pattern="[A-Za-z0-9_-]{1,120}" />
          </PortalField>
          <PortalField id="event-limit" label="Eventos por página">
            <select id="event-limit" className="input" value={limit} onChange={(event) => { setLimit(Number(event.target.value)); setNextBeforeSequence(null) }}>
              <option value={20}>20</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
              <option value={200}>200</option>
            </select>
          </PortalField>
        </PortalFieldGroup>
        {streamKey && <p className="form-note">Secuencia: <CollaborationCode>{streamKey}</CollaborationCode></p>}
        <div className="collaboration-button-row">
          <button className="button button-copper" type="submit" disabled={busy !== null || !streamKey}>{busy === "events" ? "Cargando…" : "Cargar eventos"}</button>
          <button className="button button-secondary" type="button" onClick={() => void verifyChain()} disabled={busy !== null || !streamKey}>{busy === "verify" ? "Verificando…" : "Verificar cadena"}</button>
        </div>
      </form>}

      {busy === "events" && <CollaborationLoading label="Cargando eventos…" />}
      {busy === "verify" && <CollaborationLoading label="Verificando hashes y secuencia…" />}

      {verification && <div className="collaboration-verification-result" aria-live="polite">
        <CollaborationNotice tone={verification.verified ? "success" : "warning"}>
          <p><strong>{verification.verified ? "Cadena verificada" : "Cadena no verificada"}:</strong> {eventReasonLabel(verification.reason)}</p>
        </CollaborationNotice>
        <CollaborationKeyValues items={[
          { label: "Secuencia", value: <CollaborationCode>{verification.streamKey}</CollaborationCode> },
          { label: "Eventos consultados", value: verification.eventCount },
          { label: "Última secuencia", value: verification.headSequence ?? "—" },
          { label: "Hash cabecera", value: verification.headHash ? <CollaborationCode>{verification.headHash}</CollaborationCode> : "—" },
        ]} />
        <p>{verification.note}</p>
      </div>}
    </article>

    <article className="portal-content-card">
      <h3>Eventos consultados</h3>
      {events.length === 0 ? <CollaborationEmpty title="Sin eventos cargados">Selecciona una secuencia y utiliza “Cargar eventos”.</CollaborationEmpty> : <>
        <div className="collaboration-table-wrap">
          <table className="collaboration-table">
            <caption className="sr-only">Eventos de gobernanza</caption>
            <thead><tr><th scope="col">Secuencia</th><th scope="col">Fecha</th><th scope="col">Acción</th><th scope="col">Actor y sujeto</th><th scope="col">Contribución</th><th scope="col">Hash</th></tr></thead>
            <tbody>{events.map((event) => <tr key={event.id}>
              <td data-label="Secuencia">#{event.sequence}<span className="collaboration-table-secondary">{event.policyVersion}</span></td>
              <td data-label="Fecha">{formatUtcDate(event.occurredAt)}</td>
              <td data-label="Acción"><strong>{event.action}</strong><span className="collaboration-table-secondary">{event.outcome}</span></td>
              <td data-label="Actor y sujeto"><CollaborationCode>{event.actorRef}</CollaborationCode><span className="collaboration-table-secondary"><CollaborationCode>{event.subjectRef}</CollaborationCode></span></td>
              <td data-label="Contribución">{event.contributionId ? <CollaborationCode>{event.contributionId}</CollaborationCode> : "—"}</td>
              <td data-label="Hash"><details className="collaboration-disclosure"><summary>Ver hashes</summary><p>Anterior: <CollaborationCode>{event.previousHash}</CollaborationCode></p><p>Evento: <CollaborationCode>{event.eventHash}</CollaborationCode></p><p>Metadatos:</p><pre className="collaboration-legal-text">{JSON.stringify(event.metadata, null, 2)}</pre></details></td>
            </tr>)}</tbody>
          </table>
        </div>
        {nextBeforeSequence !== null && <button className="button button-secondary" type="button" onClick={() => void loadEvents(true)} disabled={busy !== null}>{busy === "more" ? "Cargando…" : "Cargar eventos anteriores"}</button>}
      </>}
    </article>
  </section>
}
