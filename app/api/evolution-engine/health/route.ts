import { pool } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Estado del motor sin revelar secretos ni detalles de infraestructura: solo
 * indica si cada pieza está presente y operativa. El error del driver nunca se
 * devuelve en la respuesta; queda como estado acotado "error".
 */
export async function GET() {
  const checks: Record<string, string> = {};
  try {
    await pool.query("select 1 from evo_flags limit 1");
    checks.database = "ok";
  } catch {
    checks.database = "error";
  }
  checks.github_read_token = process.env.GITHUB_TOKEN_READ ? "ok" : "missing";
  checks.webhook_secret = process.env.GITHUB_WEBHOOK_SECRET ? "ok" : "missing";
  checks.admin_key = process.env.EVOLUTION_ADMIN_KEY ? "ok" : "missing";
  checks.cron_secret = process.env.CRON_SECRET ? "ok" : "missing";
  const ok = Object.values(checks).every((v) => v === "ok");
  return Response.json({ ok, checks }, { status: ok ? 200 : 503, headers: { "cache-control": "no-store" } });
}
