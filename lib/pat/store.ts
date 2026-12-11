import "server-only";

import { createHash, randomUUID } from "node:crypto";
import { canonicalJson } from "@/lib/msr/v2/canonical";
import { pool } from "@/lib/db";
import { decodeFloat32LE, decodeFloat64LE } from "./codec.ts";
import { decryptPatBytes, decryptPatText, loadPatStorageEncryptionKey } from "./crypto.ts";
import type { AlignmentMap } from "./types.ts";

function sha256(value: Uint8Array): string {
  return createHash("sha256").update(value).digest("hex");
}

function parseJsonObject(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};
}

function keyOrThrow(): Buffer {
  const result = loadPatStorageEncryptionKey(process.env);
  if (!result.ok) throw new Error(result.reason === "not_configured" ? "PAT_ENCRYPTION_NOT_CONFIGURED" : "PAT_ENCRYPTION_INVALID");
  return result.key;
}

export interface PatMapRecord extends AlignmentMap {
  readonly encoderName: string;
  readonly encoderRev: string;
  readonly encoderDim: number;
  readonly anchorDim: number;
  readonly domain: string;
  readonly metadata: Record<string, unknown>;
}

export async function loadPatMap(mapId: string, allowedStatuses = ["contract_tested", "verified"] as const): Promise<PatMapRecord | null> {
  const result = await pool.query<{
    id: string; domain: string; corpus_id: string; anchor_id: string; encoder_id: string; kind: AlignmentMap["kind"];
    n_pairs: number; lambda: number | null; matrix_ciphertext: Buffer; matrix_sha256: string;
    rows: number; cols: number; pairs_sha256: string; receipt_id: string | null; status: AlignmentMap["status"];
    metadata: unknown; encoder_name: string; encoder_rev: string; encoder_dim: number; anchor_dim: number;
  }>(
    `SELECT m.id, m.domain, m.corpus_id, m.anchor_id, m.encoder_id, m.kind, m.n_pairs, m.lambda,
            m.matrix_ciphertext, m.matrix_sha256, m.rows, m.cols, m.pairs_sha256,
            m.receipt_id, m.status, m.metadata,
            e.encoder_name, e.encoder_rev, e.dim AS encoder_dim, a.dim AS anchor_dim
       FROM public.pat_map m
       JOIN public.pat_text_encoder e ON e.id = m.encoder_id
       JOIN public.pat_anchor a ON a.id = m.anchor_id
       JOIN public.pat_corpus c ON c.id = m.corpus_id
      WHERE m.id = $1
        AND m.status = ANY($2::text[])
      LIMIT 1`,
    [mapId, [...allowedStatuses]],
  );

  const row = result.rows[0];
  if (!row) return null;
  if (row.rows !== row.encoder_dim || row.cols !== row.anchor_dim) throw new Error("PAT_MAP_DIMENSIONS_UNTRUSTED");

  const key = keyOrThrow();
  const plaintext = decryptPatBytes(
    row.matrix_ciphertext,
    key,
    `map:${row.id}:matrix:${row.rows}x${row.cols}`,
  );
  if (!plaintext) throw new Error("PAT_MAP_DECRYPT_FAILED");
  if (sha256(plaintext) !== row.matrix_sha256) throw new Error("PAT_MAP_HASH_MISMATCH");

  return {
    id: row.id,
    domain: row.domain,
    corpusId: row.corpus_id,
    anchorId: row.anchor_id,
    encoderId: row.encoder_id,
    kind: row.kind,
    sourceDim: row.anchor_dim,
    targetDim: row.encoder_dim,
    nPairs: row.n_pairs,
    lambda: row.lambda,
    matrix: decodeFloat64LE(plaintext, row.rows, row.cols),
    pairsSha256: row.pairs_sha256,
    receiptId: row.receipt_id,
    status: row.status,
    encoderName: row.encoder_name,
    encoderRev: row.encoder_rev,
    encoderDim: row.encoder_dim,
    anchorDim: row.anchor_dim,
    metadata: parseJsonObject(row.metadata),
  };
}

export async function listPatMaps(domain?: string): Promise<Array<{
  id: string; domain: string; corpusId: string; kind: string; nPairs: number; status: string;
  encoderId: string; anchorId: string; createdAt: string;
}>> {
  const result = await pool.query(
    `SELECT id, domain, corpus_id, kind, n_pairs, status, encoder_id, anchor_id, created_at
       FROM public.pat_map
      WHERE ($1::text IS NULL OR domain = $1)
        AND status IN ('contracted','adapter_implemented','contract_tested','verified')
      ORDER BY created_at DESC, id ASC
      LIMIT 100`,
    [domain?.trim() || null],
  );
  return result.rows.map((row) => ({
    id: String(row.id),
    domain: String(row.domain),
    corpusId: String(row.corpus_id),
    kind: String(row.kind),
    nPairs: Number(row.n_pairs),
    status: String(row.status),
    encoderId: String(row.encoder_id),
    anchorId: String(row.anchor_id),
    createdAt: new Date(row.created_at).toISOString(),
  }));
}

export interface PatCorpusRow {
  readonly corpusId: string;
  readonly ordinal: number;
  readonly text: string;
  readonly vector: Float64Array;
  readonly provenance: Readonly<Record<string, unknown>>;
  readonly rightsRef: string;
}

export async function loadPatCorpus(
  map: PatMapRecord,
  limit = 1000,
): Promise<PatCorpusRow[]> {
  if (!Number.isSafeInteger(limit) || limit < 1 || limit > 1000) throw new RangeError("PAT_CORPUS_LIMIT_INVALID");
  const result = await pool.query<{
    corpus_id: string; ordinal: number; body_ciphertext: Buffer; text_sha256: string;
    rights_ref: string; provenance: unknown; vector_ciphertext: Buffer; vector_sha256: string;
  }>(
    `SELECT t.corpus_id, t.ordinal, t.body_ciphertext, t.text_sha256, t.rights_ref,
            t.provenance, e.vector_ciphertext, e.vector_sha256
       FROM public.pat_corpus_text t
       JOIN public.pat_corpus_embedding e
         ON e.corpus_id = t.corpus_id AND e.ordinal = t.ordinal
      WHERE t.corpus_id = $1
      ORDER BY t.ordinal ASC
      LIMIT $2`,
    [map.corpusId, limit],
  );

  const key = keyOrThrow();
  const rows: PatCorpusRow[] = [];
  for (const row of result.rows) {
    const contextText = `corpus:${row.corpus_id}:text:${row.ordinal}`;
    const text = decryptPatText(row.body_ciphertext, key, contextText);
    if (!text) throw new Error("PAT_TEXT_DECRYPT_FAILED");
    const textBytes = Buffer.from(text, "utf8");
    if (sha256(textBytes) !== row.text_sha256) throw new Error("PAT_TEXT_HASH_MISMATCH");

    const embeddingContext = `embedding:${row.corpus_id}:${row.ordinal}:${map.encoderId}:${map.encoderDim}`;
    const vectorBytes = decryptPatBytes(row.vector_ciphertext, key, embeddingContext);
    if (!vectorBytes || sha256(vectorBytes) !== row.vector_sha256) throw new Error("PAT_EMBEDDING_HASH_MISMATCH");
    const vector = Float64Array.from(decodeFloat32LE(vectorBytes, map.encoderDim));

    rows.push({
      corpusId: row.corpus_id,
      ordinal: row.ordinal,
      text,
      vector,
      provenance: parseJsonObject(row.provenance),
      rightsRef: row.rights_ref,
    });
  }
  return rows;
}

export async function loadPatProcessingPolicy(domain: string, jurisdiction: string) {
  const result = await pool.query(
    `SELECT id, domain, jurisdiction, version, purposes, data_classes, legal_basis,
            ai_external_processing, ai_transparency_required, cross_border_transfer_allowed,
            retention_days, privacy_notice_uri, rights_endpoint, licensing_ref
       FROM public.pat_processing_policy
      WHERE domain = $1 AND jurisdiction = $2 AND active = true
      ORDER BY created_at DESC, id ASC
      LIMIT 1`,
    [domain, jurisdiction],
  );
  return result.rows[0] ?? null;
}

export async function hasPatPolicyConsent(userId: string, domain: string, jurisdiction: string, policyVersion: string): Promise<boolean> {
  const key = `pat:${domain}:${jurisdiction}`;
  const result = await pool.query(
    `SELECT 1
       FROM public.account_policy_consents
      WHERE user_id = $1 AND policy_key = $2 AND policy_version = $3
      LIMIT 1`,
    [userId, key, policyVersion],
  );
  return result.rows.length > 0;
}

export async function appendPatProcessingEvent(
  actorId: string,
  policyId: string,
  action: string,
  purpose: string,
  jurisdiction: string,
  legalBasis: string,
  aiDisclosed: boolean,
  externalTransfer: boolean,
  metadata: Record<string, unknown>,
): Promise<{ sequence: string; eventHash: string }> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query("SELECT pg_advisory_xact_lock(20261209, 28)");
    const previous = await client.query("SELECT event_hash FROM public.pat_processing_event ORDER BY sequence DESC LIMIT 1");
    const previousHash = previous.rows[0]?.event_hash ?? "0".repeat(64);
    const id = "pat-processing-" + randomUUID();
    const createdAt = new Date().toISOString();
    const canonical = canonicalJson({
      id,
      policyId,
      actorId,
      action,
      purpose,
      jurisdiction,
      legalBasis,
      aiDisclosed,
      externalTransfer,
      metadata,
      previousHash,
      createdAt,
    });
    const eventHash = sha256(Buffer.from(canonical, "utf8"));
    const inserted = await client.query(
      `INSERT INTO public.pat_processing_event
        (id, policy_id, actor_id, action, purpose, jurisdiction, legal_basis,
         ai_disclosed, external_transfer, metadata, previous_hash, event_hash, created_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10::jsonb,$11,$12,$13)
       RETURNING sequence`,
      [
        id,
        policyId,
        actorId,
        action,
        purpose,
        jurisdiction,
        legalBasis,
        aiDisclosed,
        externalTransfer,
        JSON.stringify(metadata),
        previousHash,
        eventHash,
        createdAt,
      ],
    );
    await client.query("COMMIT");
    return { sequence: String(inserted.rows[0].sequence), eventHash };
  } catch (error) {
    await client.query("ROLLBACK").catch(() => undefined);
    throw error;
  } finally {
    client.release();
  }
}

export async function listPatProcessingEvents(limit = 100) {
  if (!Number.isSafeInteger(limit) || limit < 1 || limit > 500) throw new RangeError("PAT_AUDIT_LIMIT_INVALID");
  const result = await pool.query(
    `SELECT sequence, id, policy_id, actor_id, action, purpose, jurisdiction, legal_basis,
            ai_disclosed, external_transfer, metadata, previous_hash, event_hash, created_at
       FROM public.pat_processing_event
      ORDER BY sequence DESC
      LIMIT $1`,
    [limit],
  );
  return result.rows;
}

export async function appendPatAuditEvent(
  actorId: string,
  action: string,
  targetId: string | null,
  payload: Record<string, unknown>,
): Promise<{ sequence: string; recordHash: string }> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query("SELECT pg_advisory_xact_lock(20261209, 27)");
    const previous = await client.query("SELECT record_hash FROM public.pat_audit_event ORDER BY sequence DESC LIMIT 1");
    const prevHash = previous.rows[0]?.record_hash ?? "0".repeat(64);
    const id = `pat-${randomUUID()}`;
    const createdAt = new Date().toISOString();
    const canonical = canonicalJson({ id, actorId, action, targetId, payload, prevHash, createdAt });
    const recordHash = sha256(Buffer.from(canonical, "utf8"));
    const inserted = await client.query(
      `INSERT INTO public.pat_audit_event
        (id, actor_id, action, target_id, payload, prev_hash, record_hash, created_at)
       VALUES ($1,$2,$3,$4,$5::jsonb,$6,$7,$8)
       RETURNING sequence`,
      [id, actorId, action, targetId, JSON.stringify(payload), prevHash, recordHash, createdAt],
    );
    await client.query("COMMIT");
    return { sequence: String(inserted.rows[0].sequence), recordHash };
  } catch (error) {
    await client.query("ROLLBACK").catch(() => undefined);
    throw error;
  } finally {
    client.release();
  }
}


export async function createPatDataSubjectRequest(
  userId: string,
  requestType: string,
  jurisdiction: string,
) {
  const id = `pat-dsr-${randomUUID()}`;
  const result = await pool.query(
    `INSERT INTO public.pat_data_subject_request
      (id, user_id, request_type, jurisdiction)
     VALUES ($1,$2,$3,$4)
     RETURNING id, request_type, jurisdiction, status, requested_at, due_at, completed_at`,
    [id, userId, requestType, jurisdiction],
  );
  return result.rows[0];
}

export async function listPatDataSubjectRequests(userId: string) {
  const result = await pool.query(
    `SELECT id, request_type, jurisdiction, status, requested_at, due_at, resolution_note, completed_at, updated_at
       FROM public.pat_data_subject_request
      WHERE user_id = $1
      ORDER BY created_at DESC, id DESC`,
    [userId],
  );
  return result.rows;
}

export async function updatePatDataSubjectRequest(
  id: string,
  status: string,
  note?: string,
) {
  const result = await pool.query(
    `UPDATE public.pat_data_subject_request
        SET status = $2,
            resolution_note = $3,
            completed_at = CASE
              WHEN $2 IN ('fulfilled','partially_fulfilled','denied','closed') THEN now()
              ELSE NULL
            END,
            updated_at = now()
      WHERE id = $1
      RETURNING id, user_id, request_type, jurisdiction, status, requested_at, due_at, resolution_note, completed_at, updated_at`,
    [id, status, note ?? null],
  );
  return result.rows[0] ?? null;
}
