import { pgQuery } from "@/lib/evolution-engine/pg";
import { verifyGitHubSignature } from "@/lib/evolution-engine/auth";
import { enqueueWebhookScan } from "@/lib/evolution-engine/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Recibe pushes de GitHub firmados (HMAC SHA-256) y encola un escaneo del repo. */
export async function POST(request: Request) {
  const rawBody = await request.text();
  if (!verifyGitHubSignature(rawBody, request.headers.get("x-hub-signature-256"), process.env.GITHUB_WEBHOOK_SECRET)) {
    return Response.json({ error: "invalid signature" }, { status: 401 });
  }
  const event = request.headers.get("x-github-event");
  if (event === "ping") return Response.json({ ok: true });
  if (event !== "push") return Response.json({ ignored: event }, { status: 202 });

  const payload = JSON.parse(rawBody) as {
    ref?: string;
    after?: string;
    repository?: { name?: string; default_branch?: string };
  };
  const repo = payload.repository?.name;
  const branch = String(payload.ref ?? "").replace("refs/heads/", "");
  const master = process.env.EVOLUTION_MASTER_REPO ?? "desarrollo-tamv-online-network";
  if (!repo) return Response.json({ error: "repository ausente" }, { status: 400 });
  if (repo === master) return Response.json({ ignored: "master repo" }, { status: 202 });
  if (branch !== payload.repository?.default_branch) {
    return Response.json({ ignored: "non-default branch" }, { status: 202 });
  }
  await enqueueWebhookScan(
    pgQuery,
    repo,
    payload.after ?? "",
  );
  return Response.json({ queued: true }, { status: 202 });
}
