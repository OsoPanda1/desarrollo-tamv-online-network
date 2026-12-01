/**
 * MNEMOS — memoria civilizatoria verificable.
 *
 * Construye una entrada canónica con hash y grafo de trazabilidad. No acepta
 * eventos sin evidencia. El almacenamiento en proceso es explícitamente
 * efímero; la durabilidad fuerte pertenece al nodo MSR/BookPI.
 */
import { createHash } from "node:crypto";

import type {
  CanonicalMemoryEntry,
  MemoryEvent,
  MnemosOutput,
  TraceGraph,
} from "./types.ts";

const CATEGORIES = new Set<MemoryEvent["category"]>([
  "patrimonio",
  "politica_publica",
  "innovacion",
  "memoria_comunitaria",
]);
const RETENTION = new Set<MemoryEvent["retention"]>(["permanent", "long", "rotating"]);

export function canonicalJson(value: unknown): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(",")}]`;
  const entries = Object.entries(value as Record<string, unknown>)
    .filter(([, item]) => item !== undefined)
    .sort(([left], [right]) => left.localeCompare(right));
  return `{${entries.map(([key, item]) => `${JSON.stringify(key)}:${canonicalJson(item)}`).join(",")}}`;
}

export function sha256Hex(value: string): string {
  return createHash("sha256").update(value, "utf8").digest("hex");
}

export function validateMemoryEvent(event: MemoryEvent): string[] {
  const problems: string[] = [];
  if (event.title.trim().length < 3) problems.push("El título es demasiado corto.");
  if (event.description.trim().length < 10) problems.push("La descripción es demasiado corta.");
  if (!CATEGORIES.has(event.category)) problems.push("Categoría de memoria no permitida.");
  if (!RETENTION.has(event.retention)) problems.push("Política de retención no permitida.");
  if (!Number.isFinite(Date.parse(event.occurredAt))) problems.push("occurredAt no es una fecha válida.");
  if (event.actor.trim().length === 0) problems.push("Falta el actor responsable.");
  if (event.evidence.length === 0) problems.push("No se registra memoria sin evidencia mínima.");
  for (const item of event.evidence) {
    if (!item.id || !item.source) problems.push("Cada evidencia necesita id y source.");
  }
  if (event.consent?.required && !event.consent.granted) {
    problems.push("El consentimiento es obligatorio y no consta como otorgado.");
  }
  return problems;
}

function buildTraceGraph(entry: CanonicalMemoryEntry): TraceGraph {
  const nodes: TraceGraph["nodes"] = [
    { id: entry.recordId, kind: "record" },
    ...entry.evidence.map((item) => ({ id: item.id, kind: "evidence" as const })),
    ...entry.relatedIds.map((id) => ({ id, kind: "related" as const })),
  ];
  const edges: TraceGraph["edges"] = [
    ...entry.evidence.map((item) => ({ from: entry.recordId, to: item.id, relation: "supported_by" })),
    ...entry.relatedIds.map((id) => ({ from: entry.recordId, to: id, relation: "related_to" })),
  ];
  return { nodes, edges };
}

export function buildMemoryEntry(event: MemoryEvent, now = new Date()): MnemosOutput {
  const problems = validateMemoryEvent(event);
  if (problems.length > 0) throw new Error(problems.join(" "));

  const payload = {
    category: event.category,
    who: event.actor,
    what: event.title,
    why: event.description,
    when: event.occurredAt,
    where: event.place ?? "Real del Monte, Hidalgo, México",
    retention: event.retention,
    evidence: event.evidence.map((item) => ({
      id: item.id,
      source: item.source,
      uri: item.uri,
      verified: item.verified,
    })),
    relatedIds: [...(event.relatedIds ?? [])].sort(),
  };
  const hash = sha256Hex(canonicalJson(payload));
  const entry: CanonicalMemoryEntry = {
    recordId: `mnemos:${hash.slice(0, 16)}`,
    category: payload.category,
    who: payload.who,
    what: payload.what,
    when: payload.when,
    where: payload.where,
    why: payload.why,
    retention: payload.retention,
    evidence: payload.evidence,
    relatedIds: payload.relatedIds,
    hash,
    createdAt: now.toISOString(),
    reversible: true,
  };

  return {
    recordId: entry.recordId,
    canonicalEntry: entry,
    traceGraph: buildTraceGraph(entry),
    durability: "process",
  };
}

export function verifyMemoryEntry(entry: CanonicalMemoryEntry): { ok: boolean; problems: string[] } {
  const problems: string[] = [];
  const recomputed = sha256Hex(
    canonicalJson({
      category: entry.category,
      who: entry.who,
      what: entry.what,
      why: entry.why,
      when: entry.when,
      where: entry.where,
      retention: entry.retention,
      evidence: entry.evidence.map((item) => ({
        id: item.id,
        source: item.source,
        uri: item.uri,
        verified: item.verified,
      })),
      relatedIds: [...entry.relatedIds].sort(),
    }),
  );
  if (recomputed !== entry.hash) problems.push("El hash no corresponde al contenido canónico.");
  if (entry.recordId !== `mnemos:${recomputed.slice(0, 16)}`) {
    problems.push("El recordId no deriva del hash del contenido.");
  }
  if (entry.evidence.length === 0) problems.push("La entrada no tiene evidencia.");
  return { ok: problems.length === 0, problems };
}

export class MemoryStore {
  private readonly records = new Map<string, MnemosOutput>();
  private readonly capacity: number;

  constructor(capacity = 500) {
    this.capacity = capacity;
  }

  put(record: MnemosOutput): void {
    if (this.records.size >= this.capacity) {
      const oldest = this.records.keys().next().value;
      if (oldest) this.records.delete(oldest);
    }
    this.records.set(record.recordId, record);
  }

  get(recordId: string): MnemosOutput | null {
    return this.records.get(recordId) ?? null;
  }

  size(): number {
    return this.records.size;
  }
}
