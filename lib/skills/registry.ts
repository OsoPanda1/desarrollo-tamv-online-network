/**
 * Registro y ejecutor de skills de TAMV.
 *
 * El ejecutor es deliberadamente conservador:
 *  - una skill que no declara `canRun` no se ejecuta;
 *  - un resultado exitoso sin evidencia verificada se degrada;
 *  - cualquier credencial detectada en la salida bloquea el resultado;
 *  - el riesgo alto o crítico exige revisión humana.
 */
import {
  createAuditEvent,
  makeResult,
  nowIso,
  requiresReviewForRisk,
  validateResult,
  type SkillContext,
  type SkillFederation,
  type SkillResult,
  type TamvSkill,
} from "./contracts.ts";
import { redactDeep, scanForSecrets } from "./output-gate.ts";

type AnySkill = TamvSkill<any, any>;

export interface RunSkillOptions {
  timeoutMs?: number;
}

export class SkillRegistry {
  private readonly skills = new Map<string, AnySkill>();

  register(skill: AnySkill): this {
    if (!skill.id.trim()) throw new Error("La skill debe declarar un id no vacío.");
    if (this.skills.has(skill.id)) throw new Error(`Skill duplicada: ${skill.id}`);
    this.skills.set(skill.id, skill);
    return this;
  }

  get(id: string): AnySkill | undefined {
    return this.skills.get(id);
  }

  has(id: string): boolean {
    return this.skills.has(id);
  }

  size(): number {
    return this.skills.size;
  }

  list(): AnySkill[] {
    return [...this.skills.values()].sort((a, b) => a.id.localeCompare(b.id));
  }

  byFederation(federation: SkillFederation): AnySkill[] {
    return this.list().filter((skill) => skill.federation === federation);
  }
}

function withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(`La skill excedió ${timeoutMs} ms.`)), timeoutMs);
  });
  return Promise.race([promise, timeout]).finally(() => {
    if (timer) clearTimeout(timer);
  }) as Promise<T>;
}

export async function runSkill<TInput, TOutput>(
  skill: TamvSkill<TInput, TOutput>,
  input: TInput,
  context: SkillContext,
  options: RunSkillOptions = {},
): Promise<SkillResult<TOutput>> {
  const clock = context.clock ?? (() => new Date());
  const startedAt = nowIso(clock);
  const invoked = createAuditEvent("skill.invoked", skill.id, startedAt, context.intent);
  const reviewRequired = requiresReviewForRisk(skill.risk);

  let allowed = false;
  try {
    allowed = skill.canRun(input, context);
  } catch (error) {
    return makeResult<TOutput>({
      skillId: skill.id,
      status: "failed",
      summary: `La comprobación previa falló: ${(error as Error).message}`,
      data: null as TOutput,
      warnings: ["canRun lanzó una excepción; la skill no se ejecutó."],
      auditEvents: [invoked, createAuditEvent("skill.failed", skill.id, nowIso(clock), "canRun-error")],
      requiresHumanReview: reviewRequired,
    });
  }

  if (!allowed) {
    return makeResult<TOutput>({
      skillId: skill.id,
      status: "blocked",
      summary: `La skill ${skill.id} declinó ejecutarse para esta entrada.`,
      data: null as TOutput,
      evidence: context.evidence ?? [],
      warnings: ["La entrada no cumple las condiciones declaradas por la skill."],
      auditEvents: [invoked, createAuditEvent("skill.blocked", skill.id, nowIso(clock), "canRun-false")],
      requiresHumanReview: reviewRequired,
    });
  }

  let result: SkillResult<TOutput>;
  try {
    const run = skill.run(input, context);
    result = options.timeoutMs && options.timeoutMs > 0 ? await withTimeout(run, options.timeoutMs) : await run;
  } catch (error) {
    return makeResult<TOutput>({
      skillId: skill.id,
      status: "failed",
      summary: `La skill ${skill.id} falló: ${(error as Error).message}`,
      data: null as TOutput,
      warnings: ["Ejecución interrumpida; no se debe interpretar como éxito."],
      auditEvents: [invoked, createAuditEvent("skill.failed", skill.id, nowIso(clock), "run-error")],
      requiresHumanReview: reviewRequired,
    });
  }

  const serialized = JSON.stringify({ summary: result.summary, data: result.data, warnings: result.warnings });
  const scan = scanForSecrets(serialized);
  const events = [invoked, ...result.auditEvents];

  if (!scan.clean) {
    const labels = [...new Set(scan.findings.map((finding) => finding.label))].join(", ");
    return makeResult<TOutput>({
      skillId: skill.id,
      status: "blocked",
      summary: `Salida bloqueada por la puerta de seguridad: ${labels}.`,
      data: redactDeep(result.data),
      evidence: result.evidence,
      warnings: [...result.warnings, "Se detectaron credenciales de alta confianza en la salida; el valor fue redactado."],
      auditEvents: [...events, createAuditEvent("skill.blocked", skill.id, nowIso(clock), "output-gate")],
      requiresHumanReview: true,
    });
  }

  const problems = validateResult(result);
  let status = result.status;
  const warnings = [...result.warnings];
  if (problems.length > 0 && status === "success") {
    status = "partial";
    warnings.push(...problems);
  }

  return makeResult<TOutput>({
    skillId: result.skillId,
    status,
    summary: redactDeep(result.summary),
    data: redactDeep(result.data),
    evidence: result.evidence,
    warnings,
    auditEvents: [
      ...events,
      createAuditEvent(
        status === "success" ? "skill.completed" : status === "blocked" ? "skill.blocked" : "skill.completed",
        skill.id,
        nowIso(clock),
        status,
      ),
    ],
    requiresHumanReview: result.requiresHumanReview || reviewRequired,
  });
}

/** Ejecuta todas las skills de una federación y devuelve un resumen agregado. */
export async function runFederation<TInput>(
  registry: SkillRegistry,
  federation: SkillFederation,
  input: TInput,
  context: SkillContext,
  options: RunSkillOptions = {},
): Promise<Array<SkillResult<unknown>>> {
  const results: Array<SkillResult<unknown>> = [];
  for (const skill of registry.byFederation(federation)) {
    results.push(await runSkill(skill, input, context, options));
  }
  return results;
}
