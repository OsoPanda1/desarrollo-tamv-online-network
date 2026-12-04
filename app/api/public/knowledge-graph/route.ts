import { createHash } from "node:crypto"
import { readFile } from "node:fs/promises"
import { join } from "node:path"
import { buildPublicKnowledgeGraph, type ClaimsRegisterInput, type PublicGraphSupplements, type SourceRegisterInput } from "@/lib/knowledge/public-graph"

export const runtime = "nodejs"
export const revalidate = 300

async function readRegister<T>(relativePath: string): Promise<T> {
  return JSON.parse(await readFile(join(process.cwd(), relativePath), "utf8")) as T
}

/**
 * Public, read-only JSON-LD projection of curated claims, source metadata,
 * bibliography, repository catalogue, discovery records, and versioned HCU seeds.
 * Private content and full copyrighted source texts are not returned.
 */
export async function GET(request: Request) {
  try {
    const [sourceRegister, claimsRegister, repositoryCatalog, discoveryRegister, bibliographyIndex, hcuFederation, legacyHcu] = await Promise.all([
      readRegister<SourceRegisterInput>("docs/encyclopedia/evidence/source-register.json"),
      readRegister<ClaimsRegisterInput>("docs/encyclopedia/evidence/claims-register.json"),
      readRegister<NonNullable<PublicGraphSupplements["repositories"]>>("docs/encyclopedia/evidence/related-public-repositories.json"),
      readRegister<NonNullable<PublicGraphSupplements["discovery"]>>("docs/encyclopedia/evidence/external-discovery-register.json"),
      readRegister<NonNullable<PublicGraphSupplements["bibliography"]>>("data/governance/digital-sovereignty-bibliography.json"),
      readRegister<NonNullable<PublicGraphSupplements["hcuFederation"]>>("data/seed/hcu-federation-model.json"),
      readRegister<NonNullable<PublicGraphSupplements["legacyHcu"]>>("data/seed/hcu-graph.json"),
    ])
    const graph = buildPublicKnowledgeGraph(sourceRegister, claimsRegister, {
      repositories: repositoryCatalog,
      discovery: discoveryRegister,
      bibliography: bibliographyIndex,
      hcuFederation,
      legacyHcu,
    })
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
    if (conditionalTags.some((tag) => tag === "*" || tag.replace(/^W\//, "") === etag)) {
      return new Response(null, { status: 304, headers })
    }
    return new Response(body, { status: 200, headers })
  } catch {
    return Response.json(
      { error: "public_knowledge_graph_unavailable", message: "The public evidence registers could not be validated." },
      { status: 503, headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", "Access-Control-Allow-Origin": "*" } },
    )
  }
}


export async function OPTIONS() {
  return new Response(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Access-Control-Allow-Headers": "Accept, If-None-Match",
      "Access-Control-Max-Age": "86400",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  })
}
