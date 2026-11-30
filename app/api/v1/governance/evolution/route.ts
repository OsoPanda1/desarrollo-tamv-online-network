import { createHash } from "node:crypto";
import { NextResponse } from "next/server.js";
import registry from "@/docs/governance/evolution-registry.json";
import { authorizeEvolutionApi } from "@/lib/governance/evolution-api-auth";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export function GET(request: Request) {
  const auth = authorizeEvolutionApi(
    request.headers.get("authorization"),
    process.env.TAMV_EVOLUTION_API_TOKEN,
  );

  if (!auth.ok && auth.reason === "not_configured") {
    return NextResponse.json(
      { error: "evolution_api_not_configured" },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }

  if (!auth.ok) {
    return NextResponse.json(
      { error: "unauthorized" },
      {
        status: 401,
        headers: {
          "Cache-Control": "no-store",
          "WWW-Authenticate": "Bearer realm=\"TAMV evolution registry\"",
        },
      },
    );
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
