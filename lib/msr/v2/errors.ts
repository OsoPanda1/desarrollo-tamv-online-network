/**
 * Modelo de error HTTP conforme a RFC 9457 (Problem Details).
 *
 * Los códigos internos son estables y no revelan cuerpos del proveedor,
 * credenciales, stack traces ni datos personales.
 */

export const PROBLEM_BASE = "https://tamv.online/problems";

export type MsrErrorCode =
  | "INVALID_REQUEST"
  | "UNAUTHENTICATED"
  | "FORBIDDEN"
  | "IDEMPOTENCY_CONFLICT"
  | "OPERATION_PENDING"
  | "UPSTREAM_UNAVAILABLE"
  | "RESULT_UNCERTAIN"
  | "PROOF_INVALID"
  | "CHAIN_MISMATCH"
  | "KEY_REVOKED"
  | "POLICY_REJECTED"
  | "MANUAL_REVIEW_REQUIRED"
  | "INTEGRITY_HOLD"
  | "WITNESS_DIVERGENCE"
  | "CHECKPOINT_STALE"
  | "RECEIPT_INVALID"
  | "SIGNATURE_SET_INVALID"
  | "POLICY_SUPERSEDED"
  | "GOVERNANCE_QUORUM_NOT_MET"
  | "EMERGENCY_EXPIRED"
  | "TENANT_ISOLATION_VIOLATION"
  | "PROVIDER_REFERENCE_UNKNOWN";

const TITLES: Record<MsrErrorCode, string> = {
  INVALID_REQUEST: "Solicitud inválida",
  UNAUTHENTICATED: "Autenticación requerida",
  FORBIDDEN: "Acción no autorizada",
  IDEMPOTENCY_CONFLICT: "Conflicto de idempotencia",
  OPERATION_PENDING: "Operación pendiente",
  UPSTREAM_UNAVAILABLE: "Proveedor no disponible",
  RESULT_UNCERTAIN: "Resultado incierto",
  PROOF_INVALID: "Prueba criptográfica inválida",
  CHAIN_MISMATCH: "Cadena inesperada",
  KEY_REVOKED: "Clave revocada",
  POLICY_REJECTED: "Política rechazada",
  MANUAL_REVIEW_REQUIRED: "Revisión manual requerida",
  INTEGRITY_HOLD: "Retención por integridad",
  WITNESS_DIVERGENCE: "Divergencia entre testigos",
  CHECKPOINT_STALE: "Checkpoint caducado",
  RECEIPT_INVALID: "Recibo inválido",
  SIGNATURE_SET_INVALID: "Conjunto de firmas inválido",
  POLICY_SUPERSEDED: "Política sustituida",
  GOVERNANCE_QUORUM_NOT_MET: "Quórum de gobernanza insuficiente",
  EMERGENCY_EXPIRED: "Excepción de emergencia caducada",
  TENANT_ISOLATION_VIOLATION: "Violación de aislamiento entre tenants",
  PROVIDER_REFERENCE_UNKNOWN: "Referencia de proveedor desconocida",
};

const STATUS: Partial<Record<MsrErrorCode, number>> = {
  INVALID_REQUEST: 422,
  UNAUTHENTICATED: 401,
  FORBIDDEN: 403,
  IDEMPOTENCY_CONFLICT: 409,
  OPERATION_PENDING: 202,
  UPSTREAM_UNAVAILABLE: 503,
  RESULT_UNCERTAIN: 409,
  PROOF_INVALID: 422,
  CHAIN_MISMATCH: 422,
  KEY_REVOKED: 422,
  POLICY_REJECTED: 422,
  MANUAL_REVIEW_REQUIRED: 409,
  INTEGRITY_HOLD: 423,
  WITNESS_DIVERGENCE: 409,
  CHECKPOINT_STALE: 409,
  RECEIPT_INVALID: 422,
  SIGNATURE_SET_INVALID: 422,
  POLICY_SUPERSEDED: 409,
  GOVERNANCE_QUORUM_NOT_MET: 409,
  EMERGENCY_EXPIRED: 409,
  TENANT_ISOLATION_VIOLATION: 403,
  PROVIDER_REFERENCE_UNKNOWN: 404,
};

export interface ProblemDetails {
  type: string;
  title: string;
  status: number;
  detail?: string;
  instance?: string;
  code: MsrErrorCode;
  [key: string]: unknown;
}

export class MsrProblem extends Error {
  readonly code: MsrErrorCode;
  readonly status: number;
  readonly detail?: string;
  readonly extra: Record<string, unknown>;

  constructor(code: MsrErrorCode, detail?: string, extra: Record<string, unknown> = {}) {
    super(detail ? `${TITLES[code]}: ${detail}` : TITLES[code]);
    this.name = "MsrProblem";
    this.code = code;
    this.status = STATUS[code] ?? 400;
    this.detail = detail;
    this.extra = extra;
  }
}

export function toProblemDetails(error: unknown, instance?: string): ProblemDetails {
  const problem = error instanceof MsrProblem
    ? error
    : new MsrProblem("INVALID_REQUEST", "Error no clasificado.");
  return {
    type: `${PROBLEM_BASE}/${problem.code.toLowerCase().replaceAll("_", "-")}`,
    title: TITLES[problem.code],
    status: problem.status,
    ...(problem.detail ? { detail: problem.detail } : {}),
    ...(instance ? { instance } : {}),
    code: problem.code,
    ...problem.extra,
  };
}

export function problemResponse(error: unknown, instance?: string): Response {
  const details = toProblemDetails(error, instance);
  return Response.json(details, {
    status: details.status,
    headers: {
      "content-type": "application/problem+json; charset=utf-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
    },
  });
}
