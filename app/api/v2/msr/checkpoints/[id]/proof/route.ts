import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { requireModeratorRequest } from "@/lib/auth-helpers";
import { pool } from "@/lib/db";
import { buildMerkleProof, verifyMerkleProof, type CheckpointLeaf } from "@/lib/msr/v2/checkpoints";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

const NO_STORE = { "Cache-Control": "no-store, max-age=0", "X-Content-Type-Options": "nosniff" };

function problem(status: number, code: string, detail: string) {
  return NextResponse.json({ type: "about:blank", title: code, status, detail, code }, {
    status,
    headers: { ...NO_STORE, "Content-Type": "application/problem+json" },
  });
}

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> },
): Promise<Response> {
  let session: Awaited<ReturnType<typeof auth.api.getSession>>;
  try {
    session = await auth.api.getSession({ headers: request.headers });
  } catch {
    return problem(503, "AUTH_UNAVAILABLE", "No fue posible comprobar la sesión.");
  }
  if (!session?.user) return problem(401, "AUTH_REQUIRED", "Inicia sesión para consultar pruebas MSR.");
  const moderator = await requireModeratorRequest(request.headers).catch(() => null);
  if (!moderator) return problem(403, "MODERATOR_REQUIRED", "Se requiere rol de moderación.");

  const { id } = await context.params;
  const receiptId = new URL(request.url).searchParams.get("receiptId");
  if (!id || id.length > 96 || !receiptId || receiptId.length > 128) {
    return problem(400, "PROOF_QUERY_INVALID", "Se requieren un id de checkpoint y receiptId válidos.");
  }

  try {
    const result = await pool.query<{
      id: string;
      merkle_root: string;
      hash_algorithm: string;
      tree_version: string;
      leaf_count: number;
      leaves: CheckpointLeaf[];
      status: string;
    }>(
      `SELECT id, merkle_root, hash_algorithm, tree_version, leaf_count, leaves, status
       FROM public.msr_checkpoint_batches
       WHERE id = $1 AND tenant_id = $2
       LIMIT 1`,
      [id, "default"],
    );
    const batch = result.rows[0];
    if (!batch) return problem(404, "CHECKPOINT_NOT_FOUND", "No existe ese checkpoint.");
    if (!Array.isArray(batch.leaves) || batch.leaves.length !== Number(batch.leaf_count)) {
      return problem(500, "CHECKPOINT_LEAVES_CORRUPT", "Las hojas almacenadas no coinciden con el tamaño del checkpoint.");
    }

    const index = batch.leaves.findIndex((leaf) => leaf.receiptId === receiptId);
    if (index < 0) return problem(404, "RECEIPT_NOT_IN_CHECKPOINT", "El recibo no pertenece a ese checkpoint.");
    const leaf = batch.leaves[index];
    const proof = buildMerkleProof(batch.leaves.map((entry) => entry.leafHash), index);
    if (!verifyMerkleProof(leaf.leafHash, proof, batch.merkle_root)) {
      return problem(500, "CHECKPOINT_PROOF_INVALID", "La prueba no coincide con la raíz almacenada.");
    }

    return NextResponse.json({
      success: true,
      checkpoint: {
        id: batch.id,
        root: batch.merkle_root,
        algorithm: batch.hash_algorithm,
        treeVersion: batch.tree_version,
        status: batch.status,
      },
      inclusionProof: {
        receiptId: leaf.receiptId,
        receiptDigest: leaf.receiptDigest,
        leafHash: leaf.leafHash,
        leafIndex: leaf.index,
        siblings: proof,
        locallyVerified: true,
      },
      note: "La prueba demuestra inclusión e integridad relativa a la raíz local; no demuestra autorización ni anclaje on-chain.",
    }, { headers: NO_STORE });
  } catch {
    return problem(503, "CHECKPOINT_PROOF_UNAVAILABLE", "No fue posible recuperar y verificar la prueba.");
  }
}
