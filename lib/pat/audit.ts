import { createHash, randomUUID } from "node:crypto";
import type { PoolClient } from "pg";

export const PAT_AUDIT_GENESIS = "0".repeat(64);
function stable(value: unknown): string {
 if (value === null || typeof value === "string" || typeof value === "boolean") return JSON.stringify(value);
 if (typeof value === "number") { if (!Number.isFinite(value)) throw new TypeError("PAT_AUDIT_NONFINITE_NUMBER"); return JSON.stringify(value); }
 if (Array.isArray(value)) return "[" + value.map(stable).join(",") + "]";
 if (typeof value === "object") { const record = value as Record<string, unknown>; return "{" + Object.keys(record).sort().map((key) => JSON.stringify(key) + ":" + stable(record[key])).join(",") + "}"; }
 throw new TypeError("PAT_AUDIT_UNSUPPORTED_VALUE");
}
export function patSha256(value: string | Uint8Array): string { return createHash("sha256").update(value).digest("hex"); }
export interface PatAuditInput { actorId: string; action: string; targetId?: string | null; payload?: Record<string, unknown>; }
export async function appendPatAudit(client: PoolClient, input: PatAuditInput): Promise<{ sequence: string; recordHash: string; prevHash: string }> {
 if (!input.actorId.trim() || !input.action.trim()) throw new TypeError("PAT_AUDIT_ACTOR_ACTION_REQUIRED");
 // Serialize appenders so prev_hash follows the committed record order.
 await client.query("SELECT pg_advisory_xact_lock(20261209, 27)");
 const previous = await client.query("SELECT record_hash FROM public.pat_audit_event ORDER BY sequence DESC LIMIT 1");
 const prevHash = previous.rows[0]?.record_hash ?? PAT_AUDIT_GENESIS;
 const id = randomUUID(); const createdAt = new Date().toISOString(); const payload = input.payload ?? {};
 const signedFields = { id, actorId: input.actorId, action: input.action, targetId: input.targetId ?? null, payload, prevHash, createdAt };
 const recordHash = patSha256(stable(signedFields));
 const inserted = await client.query("INSERT INTO public.pat_audit_event (id, actor_id, action, target_id, payload, prev_hash, record_hash, created_at) VALUES ($1,$2,$3,$4,$5::jsonb,$6,$7,$8) RETURNING sequence", [id, input.actorId, input.action, input.targetId ?? null, JSON.stringify(payload), prevHash, recordHash, createdAt]);
 return { sequence: String(inserted.rows[0].sequence), recordHash, prevHash };
}
export interface PatAuditRow { id: string; actor_id: string; action: string; target_id: string | null; payload: Record<string, unknown>; prev_hash: string; record_hash: string; created_at: string | Date; }
export function verifyPatAuditRows(rows: readonly PatAuditRow[], initialPrevHash = PAT_AUDIT_GENESIS): { valid: boolean; checked: number; firstInvalidIndex: number | null; lastHash: string } {
 let previous = initialPrevHash;
 for (let i = 0; i < rows.length; i++) { const row = rows[i]; if (row.prev_hash !== previous) return { valid: false, checked: i, firstInvalidIndex: i, lastHash: previous };
  const createdAt = row.created_at instanceof Date ? row.created_at.toISOString() : new Date(row.created_at).toISOString();
  const expected = patSha256(stable({ id: row.id, actorId: row.actor_id, action: row.action, targetId: row.target_id, payload: row.payload, prevHash: row.prev_hash, createdAt }));
  if (expected !== row.record_hash) return { valid: false, checked: i + 1, firstInvalidIndex: i, lastHash: previous }; previous = row.record_hash;
 }
 return { valid: true, checked: rows.length, firstInvalidIndex: null, lastHash: previous };
}
