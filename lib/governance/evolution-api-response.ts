import { createHash } from "node:crypto";
import { authorizeEvolutionApi } from "./evolution-api-auth.ts";

export interface EvolutionRegistryResponsePayload {
  schema_version: string;
  policy: Record<string, unknown>;
  systems: unknown[];
}

/** Pure HTTP contract used by the Next.js route and executable in Node tests. */
export function buildEvolutionRegistryResponse(
  request: Request,
  registry: EvolutionRegistryResponsePayload,
  configuredToken: string | undefined,
): Response {
  const auth = authorizeEvolutionApi(request.headers.get("authorization"), configuredToken);

  if (!auth.ok && auth.reason === "not_configured") {
    return new Response(JSON.stringify({ error: "evolution_api_not_configured" }), {
      status: 503,
      headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
    });
  }

  if (!auth.ok) {
    return new Response(JSON.stringify({ error: "unauthorized" }), {
      status: 401,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store",
        "WWW-Authenticate": 'Bearer realm="TAMV evolution registry"',
      },
    });
  }

  const payload = {
    schema_version: registry.schema_version,
    policy: registry.policy,
    systems: registry.systems,
  };
  const body = JSON.stringify(payload);
  const etag = `"${createHash("sha256").update(body).digest("hex")}"`;
  const headers = {
    ETag: etag,
    "Cache-Control": "private, no-store",
    Vary: "Authorization",
    "X-Content-Type-Options": "nosniff",
  };

  if (request.headers.get("if-none-match") === etag) {
    return new Response(null, { status: 304, headers });
  }

  return new Response(body, {
    status: 200,
    headers: { ...headers, "Content-Type": "application/json; charset=utf-8" },
  });
}
