export type InternalSourceRecord = {
  id: string
  path: string
  kind: string
  reviewed?: boolean
  limitation?: string
}

export type ExternalReferenceRecord = {
  id: string
  title: string
  publisher?: string
  url?: string
  role?: string
  status?: string
}

export type ClaimRecord = {
  id: string
  claim: string
  sourceIds: string[]
  status: string
  limitation?: string
  sourceCommit?: string
}

export type SourceRegisterInput = {
  schemaVersion: string
  title?: string
  snapshotDate?: string
  internalSources: InternalSourceRecord[]
  externalReferences: ExternalReferenceRecord[]
}

export type ClaimsRegisterInput = {
  schemaVersion: string
  title?: string
  claimCount: number
  claims: ClaimRecord[]
}

type JsonLdNode = Record<string, unknown> & { "@id": string; "@type": string }

const BASE = "https://tamv.online/knowledge/"
const CONTEXT = {
  schema: "https://schema.org/",
  tamv: "https://tamv.online/vocab#",
  name: "schema:name",
  description: "schema:description",
  url: { "@id": "schema:url", "@type": "@id" },
  publisher: "schema:publisher",
  status: "tamv:evidenceStatus",
  limitation: "tamv:limitation",
  sourcePath: "tamv:sourcePath",
  kind: "tamv:sourceKind",
  role: "tamv:sourceRole",
  reviewed: "tamv:reviewed",
  sourceCommit: "tamv:sourceCommit",
  snapshotDate: { "@id": "tamv:snapshotDate", "@type": "schema:Date" },
  subject: { "@id": "tamv:subject", "@type": "@id" },
  predicate: { "@id": "tamv:predicate", "@type": "@id" },
  object: { "@id": "tamv:object", "@type": "@id" },
} as const

function assertRecord(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(`Invalid public knowledge register: ${message}`)
}

function safeExternalUrl(value: string | undefined): string | undefined {
  if (!value) return undefined
  try {
    const url = new URL(value)
    if (url.protocol !== "https:" && url.protocol !== "http:") return undefined
    return url.toString()
  } catch {
    return undefined
  }
}

/**
 * Projects the reviewed public source/claim registers into a small JSON-LD graph.
 * This is a read-only publication view, not a scientific truth score or authorization system.
 */
export function buildPublicKnowledgeGraph(
  sources: SourceRegisterInput,
  claims: ClaimsRegisterInput,
) {
  assertRecord(sources && Array.isArray(sources.internalSources), "internalSources must be an array")
  assertRecord(Array.isArray(sources.externalReferences), "externalReferences must be an array")
  assertRecord(claims && Array.isArray(claims.claims), "claims must be an array")
  assertRecord(claims.claimCount === claims.claims.length, "claimCount does not match claims array")

  const sourceIds = new Set<string>()
  const nodes: JsonLdNode[] = []
  const uriBySourceId = new Map<string, string>()

  for (const source of sources.internalSources) {
    assertRecord(source.id && source.path && source.kind, "internal source is missing required fields")
    assertRecord(!sourceIds.has(source.id), `duplicate source id ${source.id}`)
    sourceIds.add(source.id)
    const uri = BASE + "source/" + encodeURIComponent(source.id)
    uriBySourceId.set(source.id, uri)
    nodes.push({
      "@id": uri,
      "@type": "tamv:InternalSource",
      name: source.path,
      kind: source.kind,
      status: source.reviewed ? "catalogued_internal_source" : "uncatalogued_internal_source",
      ...(source.limitation ? { limitation: source.limitation } : {}),
    })
  }

  for (const reference of sources.externalReferences) {
    assertRecord(reference.id && reference.title, "external reference is missing required fields")
    assertRecord(!sourceIds.has(reference.id), `duplicate reference id ${reference.id}`)
    sourceIds.add(reference.id)
    const uri = BASE + "reference/" + encodeURIComponent(reference.id)
    uriBySourceId.set(reference.id, uri)
    const url = safeExternalUrl(reference.url)
    nodes.push({
      "@id": uri,
      "@type": "tamv:ExternalReference",
      name: reference.title,
      ...(reference.publisher ? { publisher: reference.publisher } : {}),
      ...(url ? { url } : {}),
      ...(reference.role ? { role: reference.role } : {}),
      ...(reference.status ? { status: reference.status } : {}),
    })
  }

  const claimIds = new Set<string>()
  const relations: JsonLdNode[] = []
  for (const claim of claims.claims) {
    assertRecord(claim.id && claim.claim && claim.status, "claim is missing required fields")
    assertRecord(!claimIds.has(claim.id), `duplicate claim id ${claim.id}`)
    claimIds.add(claim.id)
    const claimUri = BASE + "claim/" + encodeURIComponent(claim.id)
    nodes.push({
      "@id": claimUri,
      "@type": "tamv:Claim",
      name: claim.claim,
      status: claim.status,
      ...(claim.limitation ? { limitation: claim.limitation } : {}),
      ...(claim.sourceCommit ? { sourceCommit: claim.sourceCommit } : {}),
    })
    for (const sourceId of claim.sourceIds ?? []) {
      const sourceUri = uriBySourceId.get(sourceId)
      assertRecord(sourceUri, `claim ${claim.id} references unknown source ${sourceId}`)
      relations.push({
        "@id": BASE + "relation/" + encodeURIComponent(claim.id + "-supported-by-" + sourceId),
        "@type": "tamv:EvidenceRelation",
        subject: claimUri,
        predicate: BASE + "vocab#supportedBy",
        object: sourceUri,
      })
    }
  }

  const allIds = [...nodes, ...relations].map((node) => node["@id"])
  assertRecord(new Set(allIds).size === allIds.length, "duplicate JSON-LD node id")

  return {
    "@context": CONTEXT,
    "@id": BASE + "graph",
    "@type": "tamv:PublicKnowledgeGraph",
    snapshotDate: sources.snapshotDate ?? null,
    nodeCount: nodes.length,
    relationCount: relations.length,
    "@graph": [...nodes, ...relations],
  }
}
