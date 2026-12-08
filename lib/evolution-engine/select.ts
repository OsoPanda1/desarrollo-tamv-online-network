// Selección de candidatos por slot. Función pura: recibe datos y devuelve decisiones.
import { gatesOf, type Scores, type Signals, type SlotId } from "./signals.ts";

export const MIN_ABSOLUTE_SCORE = 60;
export const STALE_REPO_DAYS = 548; // ~18 meses
export const STALE_PENALTY = 5;
export const NO_LOCKFILE_PENALTY = 3;

export interface SlotDefinition {
  slot: SlotId;
  weights: Record<string, number>;
  min_delta: number;
  requires_review: boolean;
}

export interface RepoScan {
  repo: string;
  pushed_at: string | null;
  scores: Scores;
  signals: Signals;
}

export interface Candidate {
  repo: string;
  score: number;
  paths: string[];
  gates: ReturnType<typeof gatesOf>;
}

export type Action = "absorb" | "review" | "skip";

export interface Decision {
  slot: SlotId;
  candidate_repo: string | null;
  action: Action;
  reason: string;
  score_before: number;
  score_after: number | null;
}

export function slotScore(
  weights: Record<string, number>,
  scores: Scores,
  signals: Signals,
  pushedAt: string | null,
  now: number,
): number {
  let total = 0;
  for (const [dim, w] of Object.entries(weights)) {
    total += w * (scores as unknown as Record<string, number>)[dim] || 0;
  }
  if (pushedAt && now - new Date(pushedAt).getTime() > STALE_REPO_DAYS * 864e5) {
    total -= STALE_PENALTY;
  }
  if (!signals.hasLockfile) total -= NO_LOCKFILE_PENALTY;
  return Math.round(total * 10) / 10;
}

/** Candidatos de un slot a partir de los escaneos más recientes de cada repo. */
export function candidatesForSlot(
  slot: SlotDefinition,
  scans: RepoScan[],
  masterRepo: string,
  now: number,
): { incumbent: Candidate | null; candidates: Candidate[] } {
  const candidates: Candidate[] = [];
  let incumbent: Candidate | null = null;
  for (const scan of scans) {
    const paths = scan.signals.slotPaths?.[slot.slot] ?? [];
    if (paths.length === 0) continue;
    const candidate: Candidate = {
      repo: scan.repo,
      paths,
      gates: gatesOf(scan.signals, scan.scores),
      score: slotScore(slot.weights, scan.scores, scan.signals, scan.pushed_at, now),
    };
    if (scan.repo === masterRepo) incumbent = candidate;
    else candidates.push(candidate);
  }
  return { incumbent, candidates };
}

/**
 * Regla de decisión por slot. Un candidato solo gana si pasa las puertas duras,
 * supera el mínimo absoluto y supera al incumbente por el margen del slot.
 * Después se aplica el tope de absorciones por ciclo sobre los ganadores.
 */
export function planSelection(
  slots: SlotDefinition[],
  byslot: Map<SlotId, { incumbent: Candidate | null; candidates: Candidate[] }>,
  maxAbsorbPerCycle: number,
): Decision[] {
  const decisions: Decision[] = [];
  for (const slot of slots) {
    const entry = byslot.get(slot.slot) ?? { incumbent: null, candidates: [] };
    const before = entry.incumbent?.score ?? 0;
    const valid = entry.candidates.filter((c) => c.gates.ok).sort((a, b) => b.score - a.score);
    const best = valid[0] ?? null;
    const needed = Math.max(
      MIN_ABSOLUTE_SCORE,
      entry.incumbent ? before + Number(slot.min_delta) : 0,
    );
    let action: Action = "skip";
    let reason = "Sin candidatos válidos para este slot";
    if (best && best.score >= needed) {
      action = slot.requires_review ? "review" : "absorb";
      reason = `${best.repo} puntúa ${best.score} frente a ${before} (mínimo requerido ${needed})`;
    } else if (best) {
      reason = `Mejor candidato ${best.repo} (${best.score}) no alcanza el mínimo ${needed}`;
    }
    decisions.push({
      slot: slot.slot,
      candidate_repo: best?.repo ?? null,
      action,
      reason,
      score_before: before,
      score_after: best?.score ?? null,
    });
  }

  const winners = decisions
    .filter((d) => d.action !== "skip")
    .sort((a, b) => (b.score_after! - b.score_before) - (a.score_after! - a.score_before));
  winners.slice(Math.max(0, maxAbsorbPerCycle)).forEach((d) => {
    d.action = "skip";
    d.reason = "Límite de absorciones por ciclo";
  });
  return decisions;
}
