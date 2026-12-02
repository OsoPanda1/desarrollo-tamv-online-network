import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import type { PoolClient } from "pg";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { pool } from "@/lib/db";
import { requireModeratorRequest } from "@/lib/auth-helpers";
import { isSameOriginRequest, readJsonBody, RequestBodyError } from "@/lib/http";
import { enforcePublicRateLimit } from "@/lib/rate-limit/server";
import { buildReceiptCheckpoint } from "@/lib/msr/v2/checkpoints";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

const NO_STORE = {
  "Cache-Control": "no-store, max-age=0",
  "X-Content-Type-Options": "nosniff",
};

const prepareSchema = z.object({
  batchSize: z.number().int().min(1).max(500).default(100),
}).strict();

function problem(status: number, code: string, detail: string) {
  return NextResponse.json(
    { type: "about:blank", title: code, status, detail, code },
    { status, headers: { ...NO_STORE, "Content-Type": "application/problem+json" } },
  );
}

/**
 * Builds a durable local Merkle checkpoint from receipts that have not yet
 * been assigned to a checkpoint. No blockchain transaction is sent here.
 * External anchoring must be a separate, explicitly configured operation.
 */
export async function POST(request: Request): Promise<Response> {
  if (!isSameOriginRequest(request)) return problem(403, "ORIGIN_NOT_ALLOWED", "Origen no autorizado.");

  let moderator: Awaited<ReturnType<typeof requireModeratorRequest>>;
  try {
    moderator = await requireModeratorRequest(request.headers);
  } catch {
    return problem(503, "AUTH_UNAVAILABLE", "No fue posible comprobar la sesión y el rol.");
  }
  if (!moderator) return problem(403, "MODERATOR_REQUIRED", "Se requiere rol de moderación para preparar checkpoints.");

  const rateLimited = await enforcePublicRateLimit(request, {
    scope: "msr-checkpoint-prepare",
    limit: 10,
    windowMs: 10 * 60 * 1000,
  });
  if (rateLimited) return rateLimited;

  let body: unknown;
  try {
    body = await readJsonBody(request, 8 * 1024);
  } catch (error) {
    const status = error instanceof RequestBodyError
      ? error.code === "payload_too_large" ? 413 : error.code === "unsupported_media_type" ? 415 : 400
      : 400;
    return problem(status, "INVALID_REQUEST_BODY", "La solicitud debe contener JSON válido y menor de 8 KiB.");
  }
  const parsed = prepareSchema.safeParse(body);
  if (!parsed.success) return problem(400, "VALIDATION_FAILED", "batchSize debe ser un entero entre 1 y 500.");

  let client: PoolClient;
  try {
    client = await pool.connect();
  } catch {
    return problem(503, "CHECKPOINT_DATABASE_UNAVAILABLE", "No fue posible obtener una conexión a PostgreSQL.");
  }

  try {
    await client.query("BEGIN");
    await client.query("SET LOCAL statement_timeout = '15000ms'");
    await client.query("SET LOCAL lock_timeout = '5000ms'");

    const selected = await client.query<{
      id: string;
      receipt: unknown;
    }>(
      `SELECT id, receipt
       FROM public.msr_receipts
       WHERE tenant_id = $1 AND checkpoint_root IS NULL
       ORDER BY created_at ASC, id ASC
       LIMIT $2
       FOR UPDATE SKIP LOCKED`,
      ["default", parsed.data.batchSize],
    );

    if (selected.rows.length === 0) {
      await client.query("COMMIT");
      return NextResponse.json({
        success: true,
        status: "EMPTY",
        checkpoint: null,
        message: "No hay recibos elegibles sin checkpoint.",
        gasUsed: "0",
      }, { headers: NO_STORE });
    }

    const checkpoint = buildReceiptCheckpoint(
      selected.rows.map((row) => ({ receiptId: row.id, receipt: row.receipt })),
    );
    const checkpointId = `MSR-CP-V1-${randomUUID()}`;
    const receiptIds = checkpoint.leaves.map((leaf) => leaf.receiptId);

    const insertedCheckpoint = await client.query<{ created_at: Date | string }>(
      "INSERT INTO public.msr_checkpoint_batches\n" +
      "       (id, tenant_id, merkle_root, hash_algorithm, tree_version, leaf_count, receipt_ids, leaves, status, created_by)\n" +
      "       VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, $8::jsonb, 'PREPARED', $9)\n" +
      "       RETURNING created_at",
      [
        checkpointId,
        "default",
        checkpoint.root,
        checkpoint.algorithm,
        checkpoint.treeVersion,
        checkpoint.leafCount,
        JSON.stringify(receiptIds),
        JSON.stringify(checkpoint.leaves),
        moderator.user.id,
      ],
    );
    const databaseCreatedAt = insertedCheckpoint.rows[0]?.created_at;
    if (!databaseCreatedAt) throw new Error("CHECKPOINT_CREATED_AT_MISSING");
    const createdAt = new Date(
      databaseCreatedAt instanceof Date ? databaseCreatedAt.getTime() : databaseCreatedAt,
    ).toISOString();

    // One set-based update replaces up to 500 sequential database round trips.
    const updatedReceipts = await client.query(
      "WITH requested AS (\n" +
      "  SELECT receipt_id, leaf_index\n" +
      "  FROM jsonb_to_recordset($1::jsonb) AS item(receipt_id text, leaf_index integer)\n" +
      "), updated AS (\n" +
      "  UPDATE public.msr_receipts AS receipt\n" +
      "  SET checkpoint_root = $2, merkle_leaf_index = requested.leaf_index\n" +
      "  FROM requested\n" +
      "  WHERE receipt.id = requested.receipt_id\n" +
      "    AND receipt.tenant_id = $3\n" +
      "    AND receipt.checkpoint_root IS NULL\n" +
      "  RETURNING receipt.id\n" +
      ")\n" +
      "SELECT id FROM updated",
      [
        JSON.stringify(checkpoint.leaves.map((leaf) => ({
          receipt_id: leaf.receiptId,
          leaf_index: leaf.index,
        }))),
        "sha256:" + checkpoint.root,
        "default",
      ],
    );
    if (updatedReceipts.rowCount !== checkpoint.leafCount) {
      throw new Error("CHECKPOINT_RECEIPT_CONCURRENCY_CONFLICT");
    }

    await client.query("COMMIT");
    return NextResponse.json({
      success: true,
      status: "PREPARED",
      checkpoint: {
        id: checkpointId,
        root: checkpoint.root,
        rootWithAlgorithm: `sha256:${checkpoint.root}`,
        algorithm: checkpoint.algorithm,
        treeVersion: checkpoint.treeVersion,
        leafCount: checkpoint.leafCount,
        receiptIds,
        leaves: checkpoint.leaves,
        createdAt,
        anchorStatus: "NOT_ANCHORED",
      },
      gasUsed: "0",
      note: "Checkpoint local durable. No se envió una transacción blockchain y no se afirma finalización on-chain.",
    }, { status: 201, headers: NO_STORE });
  } catch (error) {
    await client.query("ROLLBACK").catch(() => undefined);
    const code = error instanceof Error ? error.message : "CHECKPOINT_PREPARATION_FAILED";
    if (code === "CHECKPOINT_RECEIPT_CONCURRENCY_CONFLICT") {
      return problem(409, code, "Cambió el conjunto de recibos durante la preparación; no se confirmó el lote.");
    }
    return problem(503, "CHECKPOINT_PREPARATION_FAILED", "No se pudo preparar el checkpoint; la transacción local fue revertida.");
  } finally {
    client.release();
  }
}

export async function GET(request: Request): Promise<Response> {
  let session: Awaited<ReturnType<typeof auth.api.getSession>>;
  try {
    session = await auth.api.getSession({ headers: request.headers });
  } catch {
    return problem(503, "AUTH_UNAVAILABLE", "No fue posible comprobar la sesión.");
  }
  if (!session?.user) return problem(401, "AUTH_REQUIRED", "Inicia sesión para consultar checkpoints.");

  let moderator: Awaited<ReturnType<typeof requireModeratorRequest>>;
  try {
    moderator = await requireModeratorRequest(request.headers, session);
  } catch {
    return problem(503, "AUTHZ_UNAVAILABLE", "No fue posible comprobar el rol de moderación.");
  }
  if (!moderator) return problem(403, "MODERATOR_REQUIRED", "Se requiere rol de moderación.");

  try {
    const result = await pool.query(
      `SELECT id, merkle_root, hash_algorithm, tree_version, leaf_count, status,
              anchor_chain_id, anchor_tx_hash, anchor_error_code, created_at, anchored_at
       FROM public.msr_checkpoint_batches
       WHERE tenant_id = $1
       ORDER BY created_at DESC
       LIMIT 100`,
      ["default"],
    );
    return NextResponse.json({
      success: true,
      checkpoints: result.rows.map((row) => ({
        id: row.id,
        root: row.merkle_root,
        algorithm: row.hash_algorithm,
        treeVersion: row.tree_version,
        leafCount: row.leaf_count,
        status: row.status,
        anchorChainId: row.anchor_chain_id,
        anchorTransactionHash: row.anchor_tx_hash,
        anchorErrorCode: row.anchor_error_code,
        createdAt: row.created_at,
        anchoredAt: row.anchored_at,
      })),
      note: "PREPARED significa persistido localmente; ANCHORED solo debe asignarse tras verificar la transacción en la red declarada.",
    }, { headers: NO_STORE });
  } catch {
    return problem(503, "CHECKPOINTS_UNAVAILABLE", "La tabla de checkpoints no está disponible. Verifica la migración de base de datos.");
  }
}
