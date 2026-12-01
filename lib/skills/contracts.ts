/**
 * Contratos de la capa nativa de skills de TAMV.
 *
 * Una skill es una unidad de capacidad con federación, riesgo y contrato de
 * evidencia. No es un agente autónomo: recibe una entrada, declara si puede
 * ejecutarse y devuelve un resultado con eventos de auditoría. El ejecutor
 * (`runSkill`) aplica el fail-closed: sin evidencia no hay éxito, y con riesgo
 * alto o crítico el resultado exige revisión humana.
 *
 * Estos contratos se inspiran en el sistema de skills de Isabella Terminus V6 y
 * se reimplementan aquí sin dependencias, con vocabulario y reglas de TAMV.
 */

export type SkillFederation =
  | "TERRITORY"
  | "ECONOMY"
  | "EDUCATION"
  | "INFRASTRUCTURE"
  | "SOVEREIGNTY"
  | "ETHICS"
  | "ARCHIVE";

export type SkillRisk = "low" | "medium" | "high" | "critical";

export type SkillStatus = "success" | "partial" | "blocked" | "escalated" | "failed";

export type SkillAuditType =
  | "skill.invoked"
  | "skill.completed"
  | "skill.blocked"
  | "skill.escalated"
  | "skill.failed";

export interface SkillEvidence {
  id: string;
  source: string;
  uri?: string;
  excerpt?: string;
  /** `true` sólo si la fuente fue observada; `false` si es una afirmación sin comprobar. */
  verified: boolean;
}

export interface SkillAuditEvent {
  id: string;
  type: SkillAuditType;
  skillId: string;
  at: string;
  detail?: string;
}

export interface SkillContext {
  requestId: string;
  locale: string;
  federation: SkillFederation;
  intent: string;
  evidence?: SkillEvidence[];
  metadata?: Record<string, unknown>;
  /** Inyectable para pruebas deterministas. */
  clock?: () => Date;
}

export interface SkillResult<T = unknown> {
  skillId: string;
  status: SkillStatus;
  summary: string;
  data: T;
  evidence: SkillEvidence[];
  warnings: string[];
  auditEvents: SkillAuditEvent[];
  requiresHumanReview: boolean;
}

export interface TamvSkill<TInput = unknown, TOutput = unknown> {
  readonly id: string;
  readonly name: string;
  readonly version: string;
  readonly federation: SkillFederation;
  readonly risk: SkillRisk;
  readonly description: string;
  canRun(input: TInput, context: SkillContext): boolean;
  run(input: TInput, context: SkillContext): Promise<SkillResult<TOutput>>;
}

export const RISK_ORDER: Record<SkillRisk, number> = {
  low: 0,
  medium: 1,
  high: 2,
  critical: 3,
};

export function requiresReviewForRisk(risk: SkillRisk): boolean {
  return RISK_ORDER[risk] >= RISK_ORDER.high;
}

export function nowIso(clock?: () => Date): string {
  return (clock ? clock() : new Date()).toISOString();
}

export function createAuditEvent(
  type: SkillAuditType,
  skillId: string,
  at: string,
  detail?: string,
): SkillAuditEvent {
  return { id: crypto.randomUUID(), type, skillId, at, ...(detail ? { detail } : {}) };
}

export function normalizeText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

export function unique<T>(items: readonly T[]): T[] {
  return [...new Set(items)];
}

export function makeResult<T>(input: {
  skillId: string;
  status: SkillStatus;
  summary: string;
  data: T;
  evidence?: SkillEvidence[];
  warnings?: string[];
  auditEvents?: SkillAuditEvent[];
  requiresHumanReview?: boolean;
}): SkillResult<T> {
  return {
    skillId: input.skillId,
    status: input.status,
    summary: input.summary,
    data: input.data,
    evidence: input.evidence ?? [],
    warnings: input.warnings ?? [],
    auditEvents: input.auditEvents ?? [],
    requiresHumanReview: input.requiresHumanReview ?? false,
  };
}

/**
 * Verifica el contrato mínimo de un resultado. Devuelve problemas legibles.
 * Se usa en pruebas y en el ejecutor para no propagar resultados incoherentes.
 */
export function validateResult(result: SkillResult): string[] {
  const problems: string[] = [];
  if (!result.skillId.trim()) problems.push("skillId vacío.");
  if (result.status === "success" && result.evidence.length === 0) {
    problems.push("Un resultado exitoso debe declarar al menos una evidencia.");
  }
  if (result.status === "success" && result.evidence.some((item) => !item.verified)) {
    problems.push("Un resultado exitoso no puede basarse en evidencia no verificada.");
  }
  if (result.status === "blocked" && result.summary.trim().length === 0) {
    problems.push("Un resultado bloqueado debe explicar el motivo.");
  }
  if (result.status === "failed" && result.warnings.length === 0) {
    problems.push("Un resultado fallido debe declarar al menos un aviso.");
  }
  return problems;
}
