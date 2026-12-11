import { NextResponse } from "next/server";
import { authorizePatRequest } from "@/lib/pat/http";
import { listPatMaps } from "@/lib/pat/store";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const auth = await authorizePatRequest(request, ["pat", "maps"], ["member", "reviewer", "editor", "admin"]);
  if (!auth.ok) return auth.response;
  const domain = new URL(request.url).searchParams.get("domain")?.trim() || undefined;
  try {
    const maps = await listPatMaps(domain);
    return NextResponse.json({ ok: true, maps, governed: true, governanceRevision: auth.actor.governanceRevision,
      semantics: "CATALOG metadata only; lifecycle state is not external certification." },
      { headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } });
  } catch {
    return NextResponse.json({ ok: false, error: "PAT_SCHEMA_NOT_APPLIED" }, { status: 503, headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } });
  }
}
