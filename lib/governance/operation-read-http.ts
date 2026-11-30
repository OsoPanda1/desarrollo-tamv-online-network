import { pool } from "@/lib/db";
import { withPooledClientWithinBudget, type ReadinessPool } from "@/lib/db/readiness";
import { apiError, apiJson } from "@/lib/http";
import { authorizeEvolutionApi } from "./evolution-api-auth.ts";
import type { OperationQueryClient, OperationReadRecord } from "./operation-read.ts";

export const OPERATION_READ_TIMEOUT_MS = 5_000;

type Loader = (client: OperationQueryClient) => Promise<OperationReadRecord | null>;

/**
 * Internal, fail-closed reader for the durable operation ledger.
 * The deployment token is required; a missing database, a timeout or an invalid
 * ledger row returns 503 rather than a partial or invented result.
 */
export async function respondWithOperation(request: Request, load: Loader): Promise<Response> {
  const auth = authorizeEvolutionApi(request.headers.get("authorization"), process.env.TAMV_EVOLUTION_API_TOKEN);
  if (!auth.ok) {
    return auth.reason === "not_configured"
      ? apiError("El lector interno de operaciones no está configurado.", 503)
      : apiError("No autorizado.", 401);
  }
  if (!process.env.DATABASE_URL) {
    return apiError("La base de datos de operaciones no está configurada.", 503);
  }

  try {
    const record = await withPooledClientWithinBudget(
      pool as unknown as ReadinessPool,
      OPERATION_READ_TIMEOUT_MS,
      async (client, remainingMs) => load({
        query: (text, values) => client.query({ text, query_timeout: remainingMs() }, values),
      }),
    );
    if (!record) return apiError("No se encontró la operación.", 404);
    return apiJson(record);
  } catch {
    return apiError("El ledger de operaciones no está disponible o contiene un registro inválido.", 503);
  }
}
