import "server-only";
import { getAppRole, getRequestSession, type AppRole } from "@/lib/auth-helpers";
import { isSameOriginRequest } from "@/lib/http";
import { authorizeIsabellaCapability } from "@/lib/governance/isabella-policy-gate";

export const PAT_HEADERS = { "Cache-Control": "no-store, max-age=0", "X-Content-Type-Options": "nosniff" };
export function patJson(status: number, body: Record<string, unknown>): Response { return Response.json(body, { status, headers: PAT_HEADERS }); }
export function patError(status: number, code: string, detail?: string): Response { return patJson(status, { success: false, error: code, ...(detail ? { detail } : {}) }); }
export interface PatActor { id: string; role: AppRole; governanceRevision: number; }
export type PatAuthorization = { ok: true; actor: PatActor } | { ok: false; response: Response };
export async function authorizePatRequest(request: Request, governancePath: readonly string[], allowedRoles: readonly AppRole[]): Promise<PatAuthorization> {
 if (request.method !== "GET" && !isSameOriginRequest(request)) return { ok: false, response: patError(403, "PAT_ORIGIN_DENIED") };
 const session = await getRequestSession(request.headers); const userId = session?.user?.id;
 if (typeof userId !== "string" || userId.length === 0) return { ok: false, response: patError(401, "PAT_AUTH_REQUIRED") };
 const role = await getAppRole(userId); if (!allowedRoles.includes(role)) return { ok: false, response: patError(403, "PAT_ROLE_DENIED") };
 const decision = authorizeIsabellaCapability(request.method, governancePath, process.env, new Date(), {
  principalId: userId, tenantId: process.env.TAMV_TENANT_ID?.trim() || "tamv", mfaVerified: false,
 });
 if (decision === null) return { ok: false, response: patError(503, "PAT_GOVERNANCE_CAPABILITY_NOT_MAPPED") };
 if (!decision.ok || !decision.allowed) return { ok: false, response: patError(decision.status, decision.code, decision.reason) };
 return { ok: true, actor: { id: userId, role, governanceRevision: decision.revision } };
}
export type JsonBodyResult = { ok: true; value: unknown } | { ok: false; response: Response };
export async function readPatJson(request: Request, maxBytes = 262144): Promise<JsonBodyResult> {
 const media = request.headers.get("content-type")?.split(";", 1)[0]?.trim().toLowerCase(); if (media !== "application/json") return { ok: false, response: patError(415, "PAT_JSON_REQUIRED") };
 const contentLength = Number(request.headers.get("content-length") || 0); if (Number.isFinite(contentLength) && contentLength > maxBytes) return { ok: false, response: patError(413, "PAT_BODY_TOO_LARGE") };
 let text: string; try { text = await request.text(); } catch { return { ok: false, response: patError(400, "PAT_BODY_UNREADABLE") }; }
 if (new TextEncoder().encode(text).byteLength > maxBytes) return { ok: false, response: patError(413, "PAT_BODY_TOO_LARGE") };
 try { return { ok: true, value: JSON.parse(text) as unknown }; } catch { return { ok: false, response: patError(400, "PAT_INVALID_JSON") }; }
}
export function isRecord(value: unknown): value is Record<string, unknown> { return value !== null && typeof value === "object" && !Array.isArray(value); }
export function isHexSha256(value: unknown): value is string { return typeof value === "string" && /^[a-f0-9]{64}$/.test(value); }
export function isIdentifier(value: unknown, max = 180): value is string { return typeof value === "string" && /^[A-Za-z0-9][A-Za-z0-9._:-]{0,179}$/.test(value) && value.length <= max; }
export function isFiniteVector(value: unknown, maxDimension = 65536): value is number[] { return Array.isArray(value) && value.length > 0 && value.length <= maxDimension && value.every((item) => typeof item === "number" && Number.isFinite(item)); }
