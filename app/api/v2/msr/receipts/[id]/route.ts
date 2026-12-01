import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { msrReceipts } from "@/lib/db/schema/msr-v2";
import { apiError, apiJson } from "@/lib/http";
import { and, eq } from "drizzle-orm";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  let session: Awaited<ReturnType<typeof auth.api.getSession>>;
  try {
    session = await auth.api.getSession({ headers: request.headers });
  } catch {
    return apiError("No fue posible comprobar la sesión.", 503);
  }
  if (!session?.user) return apiError("Inicia sesión para consultar el recibo.", 401);

  const { id } = await context.params;
  if (!/^MSR-RECEIPT-V2-[0-9a-f-]{36}$/iu.test(id)) {
    return apiError("El identificador del recibo no es válido.", 400);
  }

  try {
    const rows = await db.select({
      id: msrReceipts.id,
      receipt: msrReceipts.receipt,
      evidenceState: msrReceipts.evidenceState,
      createdAt: msrReceipts.createdAt,
    }).from(msrReceipts).where(and(
      eq(msrReceipts.id, id),
      eq(msrReceipts.principalId, session.user.id),
      eq(msrReceipts.tenantId, "default"),
    )).limit(1);

    const row = rows[0];
    if (!row) return apiError("No se encontró un recibo accesible para esta cuenta.", 404);
    return apiJson({
      receipt: row.receipt,
      evidence_state: row.evidenceState,
      stored_at: row.createdAt.toISOString(),
      access_model: "owner_only",
    });
  } catch {
    return apiError("No fue posible consultar el ledger MSR.", 503);
  }
}
