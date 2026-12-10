"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Textarea } from "@/components/ui/textarea"
import {
  COMMUNITY_APPLICATION_STATUS_LABELS,
  COMMUNITY_TRACK_LABELS,
  type CommunityApplicationStatus,
  type CommunityTrack,
} from "@/lib/community/membership"

export type CommunityReviewItem = {
  id: string
  track: CommunityTrack
  displayName: string
  statement: string
  contribution: string
  links: string[]
  publicDisplay: boolean
  status: CommunityApplicationStatus
  createdAt: string
  accountName: string
}

type ReviewOutcome = "under_review" | "accepted" | "declined"

function readableDate(value: string) {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? "Fecha no disponible" : date.toLocaleDateString("es-MX", { dateStyle: "medium" })
}

const OUTCOME_LABELS: Record<ReviewOutcome, string> = {
  under_review: "Marcar en revisión",
  accepted: "Aceptar",
  declined: "No aceptar",
}

export function CommunityReviewBoard({ items }: { items: CommunityReviewItem[] }) {
  const router = useRouter()
  const [notes, setNotes] = useState<Record<string, string>>({})
  const [busyId, setBusyId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  async function decide(item: CommunityReviewItem, outcome: ReviewOutcome) {
    const note = (notes[item.id] ?? "").trim()
    if (note.length < 10) {
      setError("Escribe una nota de al menos diez caracteres antes de registrar la decisión.")
      return
    }
    setBusyId(item.id)
    setError(null)
    setNotice(null)
    try {
      const response = await fetch(`/api/v1/community/membership/${item.id}/review`, {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ outcome, note }),
      })
      const payload = await response.json().catch(() => ({})) as { error?: string }
      if (!response.ok) throw new Error(payload.error ?? "No fue posible registrar la decisión.")
      setNotice(`Decisión registrada: ${OUTCOME_LABELS[outcome].toLowerCase()} · ${item.displayName}.`)
      router.refresh()
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "No fue posible registrar la decisión.")
    } finally {
      setBusyId(null)
    }
  }

  if (items.length === 0) {
    return <div className="empty-panel">
      <h2>La cola está al día.</h2>
      <p>No hay solicitudes de incorporación comunitaria pendientes. Las nuevas aparecerán aquí para revisión humana.</p>
    </div>
  }

  return <div className="moderation-queue">
    {error && <p className="form-error" role="alert">{error}</p>}
    {notice && <p className="form-status" role="status">{notice}</p>}
    {items.map((item) => {
      const busy = busyId === item.id
      return <article className="moderation-card" key={item.id}>
        <div className="moderation-proposal">
          <div className="proposal-list-heading">
            <div>
              <span className="status-pill">{COMMUNITY_APPLICATION_STATUS_LABELS[item.status]}</span>
              <h2>{COMMUNITY_TRACK_LABELS[item.track].es}</h2>
              <p>{item.displayName} · {item.accountName} · enviada {readableDate(item.createdAt)}</p>
            </div>
          </div>
          <p><strong>Motivación.</strong> {item.statement}</p>
          <p><strong>Contribución.</strong> {item.contribution}</p>
          {item.links.length > 0 && <ul className="evidence-list">
            {item.links.map((link) => <li key={link}><div><strong>Enlace declarado</strong><span>{link}</span></div><a href={link} target="_blank" rel="noopener noreferrer">Abrir <span aria-hidden="true">↗</span></a></li>)}
          </ul>}
          <p className="form-note">{item.publicDisplay ? "Autoriza aparecer en el directorio público si se acepta. Solo se publica el nombre visible y un perfil de investigación público." : "No autoriza publicación en el directorio público."}</p>
          <p className="form-note">Contacto reservado para seguimiento interno. No se muestra aquí el correo completo.</p>
        </div>
        <div className="moderation-action">
          <label className="portal-field" htmlFor={`review-note-${item.id}`}>
            <span>Nota de revisión</span>
            <Textarea
              id={`review-note-${item.id}`}
              value={notes[item.id] ?? ""}
              onChange={(event) => setNotes((current) => ({ ...current, [item.id]: event.target.value }))}
              rows={4}
              minLength={10}
              maxLength={2000}
              disabled={busy}
              placeholder="Motivo verificable de la decisión. No incluyas datos personales innecesarios."
            />
          </label>
          <div className="moderation-controls">
            {(Object.keys(OUTCOME_LABELS) as ReviewOutcome[]).map((outcome) => <button
              className={outcome === "accepted" ? "button button-copper" : "button button-outline-light"}
              type="button"
              key={outcome}
              disabled={busy}
              onClick={() => void decide(item, outcome)}
            >{busy ? "Registrando…" : OUTCOME_LABELS[outcome]}</button>)}
          </div>
          <p className="form-note">Aceptar crea una incorporación activa. La persona solicitante y quien decide quedan registrados en el historial append-only. No puedes revisar tu propia solicitud.</p>
        </div>
      </article>
    })}
  </div>
}
