import { createHash } from "node:crypto"
import { readFile } from "node:fs/promises"
import { join } from "node:path"
import { buildPublicKnowledgeGraph } from "@/lib/knowledge/public-graph"

export const runtime = "nodejs"
export const revalidate = 300

async function readRegister<T>(filename: string): Promise<T> {
  const filePath = join(process.cwd(), "docs", "encyclopedia", "evidence", filename)
  return JSON.parse(await readFile(filePath, "utf8")) as T
}

/**
 * Public, read-only JSON-LD projection of the curated claim and source registers.
 * The projection intentionally omits raw source files and arbitrary register fields.
 */
export async function GET(request: Request) {
  try {
    const [sourceRegister, claimsRegister] = await Promise.all([
      readRegister("source-register.json"),
      readRegister("claims-register.json"),
    ])
    const graph = buildPublicKnowledgeGraph(sourceRegister, claimsRegister)
    const body = JSON.stringify(graph)
    const etag = `"${createHash("sha256").update(body).digest("hex")}"`
    const headers = new Headers({
      "Content-Type": "application/ld+json; charset=utf-8",
      "Cache-Control": "public, max-age=300, s-maxage=900, stale-while-revalidate=3600",
      ETag: etag,
      "X-Content-Type-Options": "nosniff",
      "Access-Control-Allow-Origin": "*",
    })
    const conditionalTags = request.headers.get("if-none-match")?.split(",").map((tag) => tag.trim()) ?? []
    if (conditionalTags.some((tag) => tag === "*" || tag.replace(/^W\\//, "") === etag)) {
      return new Response(null, { status: 304, headers })
    }
    return new Response(body, { status: 200, headers })
  } catch {
    return Response.json(
      { error: "public_knowledge_graph_unavailable", message: "The public evidence registers could not be validated." },
      { status: 503, headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } },
    )
  }
}
