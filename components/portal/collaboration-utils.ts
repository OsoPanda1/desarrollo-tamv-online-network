import {
  canTransitionContribution,
  CONTRIBUTION_TRANSITIONS,
  type ContributionState,
  type WorkflowReview,
} from "../../lib/collaboration/workflow.ts"
import { matchesAllowedPath } from "../../lib/collaboration/policy.ts"
import type {
  AccessDecision,
  Contribution,
  ContributionReview,
  ContributionState as ContributionStateName,
  MigrationAction,
  MigrationRecord,
  PromotionAction,
  PromotionRecord,
  ReviewKind,
} from "./collaboration-types"

export class CollaborationApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = "CollaborationApiError"
    this.status = status
  }
}

export function isAbortError(error: unknown) {
  return error instanceof Error && error.name === "AbortError"
}

export function apiErrorMessage(status: number) {
  if (status === 0) return "No se pudo conectar con la API. Inténtalo de nuevo."
  if (status === 400) return "Revisa los datos enviados."
  if (status === 401) return "Tu sesión no es válida. Vuelve a iniciar sesión."
  if (status === 403) return "No tienes permiso para esta acción."
  if (status === 404) return "No se encontró el recurso solicitado."
  if (status === 409) return "El estado actual no permite esta acción."
  if (status === 413) return "El contenido supera el tamaño permitido."
  if (status === 429) return "La API está recibiendo demasiadas solicitudes. Inténtalo más tarde."
  return "El servicio no está disponible. Inténtalo de nuevo."
}

export async function collaborationFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers)
  headers.set("Accept", "application/json")
  if (init.body && !headers.has("Content-Type")) headers.set("Content-Type", "application/json")

  let response: Response
  try {
    response = await fetch(path, {
      ...init,
      credentials: "same-origin",
      cache: "no-store",
      headers,
    })
  } catch (error) {
    if (isAbortError(error)) throw error
    throw new CollaborationApiError(0, apiErrorMessage(0))
  }

  if (!response.ok) throw new CollaborationApiError(response.status, apiErrorMessage(response.status))

  try {
    return await response.json() as T
  } catch (error) {
    if (isAbortError(error)) throw error
    throw new CollaborationApiError(response.status, "La API devolvió una respuesta no válida.")
  }
}

export function collaborationErrorMessage(error: unknown, fallback: string) {
  return error instanceof CollaborationApiError ? error.message : fallback
}

export function formatUtcDate(value: string | null) {
  if (!value) return "—"
  const date = new Date(value)
  if (!Number.isFinite(date.getTime())) return "—"
  return `${new Intl.DateTimeFormat("es-MX", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  }).format(date)} UTC`
}

export function parseLineList(value: string) {
  return [...new Set(value.split(/[\n,]+/).map((item) => item.trim()).filter(Boolean))]
}

export function utcDateTimeLocalToIso(value: string) {
  if (!value) return null
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?$/.test(value)) return null
  const normalized = value.length === 16 ? `${value}:00` : value
  const date = new Date(`${normalized}Z`)
  return Number.isFinite(date.getTime()) ? date.toISOString() : null
}

export function safeExternalUrl(value: string | null | undefined) {
  if (!value) return null
  try {
    const url = new URL(value)
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : null
  } catch {
    return null
  }
}

export function isGithubAuthorizationUrl(value: string) {
  try {
    const url = new URL(value)
    return url.protocol === "https:" && url.hostname === "github.com" && url.pathname === "/login/oauth/authorize"
  } catch {
    return false
  }
}

export function statusLabel(value: string) {
  const labels: Record<string, string> = {
    active: "Activo",
    paused: "En pausa",
    pilot: "Piloto",
    staging: "Staging",
    production: "Producción",
    submitted: "Enviada",
    analysis: "Análisis",
    development: "Desarrollo",
    review: "En revisión",
    authorization: "Autorización",
    migration: "Migración",
    closed: "Cerrada",
    rejected: "Rechazada",
    pending: "Pendiente",
    passed: "Aprobado",
    failed: "Fallido",
    planned: "Planificado",
    authorized: "Autorizado",
    applied: "Aplicado",
    verified: "Verificado",
    rolled_back: "Revertido",
    promoted: "Promocionado",
    revoked: "Revocado",
    unlinked: "Sin vincular",
    declared: "Declarado",
    suspended: "Suspendido",
    alumni: "Egresado",
  }
  return labels[value] ?? value
}

export function reviewKindLabel(value: ReviewKind) {
  const labels: Record<ReviewKind, string> = {
    security: "Seguridad",
    license: "Licencia",
    interface: "Interfaz",
    general: "General",
  }
  return labels[value]
}

export function reviewOutcomeLabel(value: string) {
  const labels: Record<string, string> = {
    approved: "Aprobada",
    changes_requested: "Cambios solicitados",
    rejected: "Rechazada",
    recused: "Abstención",
  }
  return labels[value] ?? value
}

export function contributionTypeLabel(value: string) {
  const labels: Record<string, string> = {
    feature: "Funcionalidad",
    fix: "Corrección",
    documentation: "Documentación",
    dataset: "Conjunto de datos",
    other: "Otro",
  }
  return labels[value] ?? value
}

export function roleLabel(value: string) {
  const labels: Record<string, string> = {
    admin: "Administración",
    project_owner: "Propiedad del proyecto",
    developer: "Desarrollo",
    reviewer: "Revisión",
    read_only: "Solo lectura",
    external_cocreator: "Cocreación externa",
  }
  return labels[value] ?? value
}

export function permissionLevelLabel(value: AccessDecision["permissionLevel"]) {
  const labels: Record<NonNullable<AccessDecision["permissionLevel"]>, string> = {
    read: "Lectura",
    contribute: "Contribución",
    review: "Revisión",
  }
  return value ? labels[value] : "—"
}

export function migrationActionLabel(value: MigrationAction) {
  const labels: Record<MigrationAction, string> = {
    authorize: "Autorizar",
    applied: "Registrar aplicación",
    verified: "Registrar verificación",
    rolled_back: "Registrar reversión",
    failed: "Registrar fallo",
  }
  return labels[value]
}

export function promotionActionLabel(value: PromotionAction) {
  const labels: Record<PromotionAction, string> = {
    authorize: "Autorizar",
    promoted: "Registrar promoción",
    verified: "Registrar verificación",
    rolled_back: "Registrar reversión",
    failed: "Registrar fallo",
  }
  return labels[value]
}

export function transitionReasonLabel(value: string) {
  const labels: Record<string, string> = {
    escaneo_requerido: "Requiere un escaneo aprobado.",
    evidencia_git_requerida: "Requiere evidencia Git y hash de escaneo vinculados.",
    revisiones_incompletas: "Faltan revisiones obligatorias de la revisión actual.",
    revision_independiente_requerida: "Se requieren al menos dos revisores independientes.",
    revisiones_completas: "Revisiones completas.",
    transicion_no_permitida: "El flujo no permite esta transición.",
    pull_request_requerido: "Requiere un pull request de staging vinculado.",
    promocion_produccion_verificada_requerida: "Requiere una promoción de producción verificada.",
    transicion_permitida: "Disponible según el flujo local.",
  }
  return labels[value] ?? "La API debe confirmar esta transición."
}

export function accessReasonLabel(value: string) {
  const labels: Record<string, string> = {
    acceso_permitido: "Acceso permitido",
    momento_invalido: "El momento de evaluación no es válido.",
    colaborador_inactivo: "La identidad no está activa.",
    cla_requerido: "Se requiere el CLA vigente.",
    concesion_inactiva: "No existe una concesión activa aplicable.",
    proyecto_invalido: "El proyecto no es válido.",
    inicio_invalido: "La fecha de inicio no es válida.",
    concesion_aun_no_vigente: "La concesión aún no está vigente.",
    vencimiento_invalido: "La fecha de vencimiento no es válida.",
    concesion_vencida: "La concesión está vencida.",
    ruta_invalida: "La ruta no es válida.",
    fuera_de_alcance: "La ruta queda fuera del alcance concedido.",
    accion_no_permitida: "El rol no permite la acción solicitada.",
    colaborador_no_encontrado: "No se encontró la identidad de colaborador.",
  }
  return labels[value] ?? "La política actual no autorizó la solicitud."
}

export function eventReasonLabel(value: string | null) {
  if (!value) return "Cadena verificada."
  const labels: Record<string, string> = {
    "ventana_de_verificacion_excedida": "La cadena supera la ventana máxima de verificación.",
    "invalid-event-fields": "Se encontraron campos de evento no válidos.",
    "sequence-mismatch": "La secuencia de eventos no es continua.",
    "previous-hash-mismatch": "Un enlace de hash anterior no coincide.",
    "event-hash-mismatch": "El hash de un evento no coincide con su contenido.",
  }
  return labels[value] ?? "No fue posible verificar la cadena consultada."
}

export function getReviewAvailability(contribution: Contribution, reviews: ContributionReview[], userId: string) {
  if (contribution.state !== "review") {
    return { available: false, kinds: [] as ReviewKind[], reason: "Las revisiones solo se habilitan cuando la contribución está en revisión." }
  }
  if (contribution.scanStatus !== "passed") {
    return { available: false, kinds: [] as ReviewKind[], reason: "Se requiere un escaneo aprobado antes de registrar revisiones." }
  }
  if (contribution.proposerId === userId) {
    return { available: false, kinds: [] as ReviewKind[], reason: "No puedes revisar tu propia contribución." }
  }
  const reviewedKinds = new Set(reviews
    .filter((review) => review.revision === contribution.revision && review.reviewerId === userId)
    .map((review) => review.kind))
  const kinds = (["security", "license", "interface", "general"] as ReviewKind[])
    .filter((kind) => !reviewedKinds.has(kind))
  if (!kinds.length) {
    return { available: false, kinds, reason: "Ya registraste todas las categorías disponibles para esta revisión." }
  }
  return { available: true, kinds, reason: null }
}

export function getTransitionOptions(contribution: Contribution, reviews: ContributionReview[], productionVerified: boolean) {
  const workflowContribution = {
    state: contribution.state,
    revision: contribution.revision,
    scanStatus: contribution.scanStatus,
    scanEvidenceSha256: contribution.scanEvidenceSha256,
    externalCode: contribution.externalCode,
    proposerId: contribution.proposerId,
    stagingPrNumber: contribution.stagingPrNumber,
    headSha: contribution.headSha,
    baseSha: contribution.baseSha,
  }
  const workflowReviews: WorkflowReview[] = reviews.map((review) => ({
    kind: review.kind,
    outcome: review.outcome,
    reviewerId: review.reviewerId,
    revision: review.revision,
    conflictOfInterest: review.conflictOfInterest,
  }))
  return CONTRIBUTION_TRANSITIONS[contribution.state as ContributionStateName].map((toState) => {
    const decision = canTransitionContribution({
      contribution: workflowContribution,
      toState: toState as ContributionState,
      reviews: workflowReviews,
      productionVerified,
    })
    return { toState, allowed: decision.allowed, reason: decision.reason }
  })
}

export function getMigrationActions(status: MigrationRecord["status"]): MigrationAction[] {
  if (status === "planned") return ["authorize", "failed"]
  if (status === "authorized") return ["applied", "rolled_back", "failed"]
  if (status === "applied") return ["verified", "rolled_back", "failed"]
  if (status === "verified") return ["rolled_back"]
  return []
}

export function getPromotionActions(status: PromotionRecord["status"]): PromotionAction[] {
  if (status === "planned") return ["authorize", "failed"]
  if (status === "authorized") return ["promoted", "rolled_back", "failed"]
  if (status === "promoted") return ["verified", "rolled_back", "failed"]
  if (status === "verified") return ["rolled_back"]
  return []
}

export function pathMatchesProject(path: string, patterns: string[]) {
  return patterns.some((pattern) => matchesAllowedPath(path, pattern))
}
