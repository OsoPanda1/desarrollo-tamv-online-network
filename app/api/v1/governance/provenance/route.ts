import { verifyRuntimeProvenance } from "@/lib/governance/runtime-provenance.ts"
import { apiJson } from "@/lib/http"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"
export const revalidate = 0

/** Offline, fail-closed status for the documented runtime provenance contract. */
export async function GET() {
  return apiJson(verifyRuntimeProvenance({ evaluatedAt: new Date().toISOString() }), 200)
}
