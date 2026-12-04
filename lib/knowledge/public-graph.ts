export type InternalSourceRecord = { id: string; path: string; kind: string; reviewed?: boolean; limitation?: string }
export type ExternalReferenceRecord = { id: string; title: string; publisher?: string; url?: string; role?: string; status?: string }
export type ClaimRecord = { id: string; claim: string; sourceIds: string[]; status: string; limitation?: string; sourceCommit?: string }
export type SourceRegisterInput = { schemaVersion: string; title?: string; snapshotDate?: string; internalSources: InternalSourceRecord[]; externalReferences: ExternalReferenceRecord[] }
export type ClaimsRegisterInput = { schemaVersion: string; title?: string; claimCount: number; claims: ClaimRecord[] }

export type PublicRepositoryRecord = { repository: string; url?: string; catalogStatus?: string; auditStatus?: string; visibility?: string; defaultBranch?: string; sizeKiB?: number; licenseAudit?: string; runtimeIntegration?: string }
export type RepositoryCatalogInput = { privateContentIncluded?: boolean; formalFederationRepositories: PublicRepositoryRecord[]; publicDiscoveryCandidates: PublicRepositoryRecord[] }
export type DiscoveryRecord = { id: string; kind?: string; platform?: string; url?: string; status?: string; supports?: string; limitations?: string[] }
export type DiscoveryRegisterInput = { cutoffDate?: string; sources: DiscoveryRecord[] }
export type BibliographyRecord = { key: string; type?: string; title: string; authors?: string; journal?: string; year?: number | null; doi?: string | null; url?: string | null; themes?: string[]; metadataFlags?: string[] }
export type BibliographyInput = { records: BibliographyRecord[]; coverage?: unknown; limitations?: string[] }
export type HcuDomain = { id: string; nameEs: string; nameEn?: string; descriptionEs?: string; descriptionEn?: string; sortOrder?: number; federationCode?: string }
export type HcuAtom = { id: string; domainId: string; nameEs: string; nameEn?: string; descriptionEs?: string; descriptionEn?: string; influenceX?: number; riskY?: number; evidenceZ?: number; isProvisional?: boolean; isQuarantined?: boolean; tri?: string | null; roleCode?: string | null }
export type HcuEdge = { id: string; sourceAtomIds: string[]; targetAtomIds: string[]; weight?: number; sign?: number; delayYears?: number; tqafLevel?: string | null; evidenceStatus?: string; sourceTitle?: string | null; sourceUrl?: string | null; visibility?: string; isActive?: boolean }
export type HcuFederationInput = { schema: string; modelVersion: string; status: string; noteEs?: string; noteEn?: string; domains: HcuDomain[]; atoms: HcuAtom[]; hyperedges: HcuEdge[] }
export type LegacyHcuInput = { _note?: string; hcu_domains: Array<Record<string, unknown>>; hcu_atoms: Array<Record<string, unknown>>; hcu_hyperedges: Array<Record<string, unknown>> }
export type PublicGraphSupplements = { repositories?: RepositoryCatalogInput; discovery?: DiscoveryRegisterInput; bibliography?: BibliographyInput; hcuFederation?: HcuFederationInput; legacyHcu?: LegacyHcuInput }

type JsonLdNode = Record<string, unknown> & { "@id": string; "@type": string }
const BASE = "https://tamv.online/knowledge/"
const CONTEXT = {
  schema: "https://schema.org/", xsd: "http://www.w3.org/2001/XMLSchema#", tamv: "https://tamv.online/vocab#",
  schemaVersion: "tamv:schemaVersion", nodeCount: "tamv:nodeCount", relationCount: "tamv:relationCount", name: "schema:name", nameEn: "tamv:nameEn", description: "schema:description", descriptionEn: "tamv:descriptionEn", url: { "@id": "schema:url", "@type": "@id" },
  publisher: "schema:publisher", authors: "schema:author", journal: "schema:isPartOf",
  year: { "@id": "schema:datePublished", "@type": "xsd:gYear" }, doi: "tamv:doi", themes: "schema:keywords",
  metadataFlags: "tamv:metadataFlags", status: "tamv:evidenceStatus", limitation: "tamv:limitation",
  sourcePath: "tamv:sourcePath", kind: "tamv:sourceKind", role: "tamv:sourceRole", reviewed: "tamv:reviewed",
  sourceCommit: "tamv:sourceCommit", platform: "tamv:platform", supports: "tamv:supports", limitations: "tamv:limitations",
  visibility: "tamv:visibility", defaultBranch: "tamv:defaultBranch", sizeKiB: "tamv:sizeKiB",
  catalogStatus: "tamv:catalogStatus", catalogRoles: "tamv:catalogRoles", auditStatus: "tamv:auditStatus",
  licenseAudit: "tamv:licenseAudit", runtimeIntegration: "tamv:runtimeIntegration", modelVersion: "tamv:modelVersion",
  federationCode: "tamv:federationCode", sortOrder: "tamv:sortOrder", influenceX: "tamv:influenceX", riskY: "tamv:riskY",
  evidenceZ: "tamv:evidenceZ", isProvisional: "tamv:isProvisional", isQuarantined: "tamv:isQuarantined",
  tri: "tamv:tri", roleCode: "tamv:roleCode", weight: "tamv:weight", sign: "tamv:sign", delayYears: "tamv:delayYears",
  tqafLevel: "tamv:tqafLevel", evidenceStatus: "tamv:evidenceStatus", sourceTitle: "tamv:sourceTitle", isActive: "tamv:isActive",
  snapshotDate: { "@id": "tamv:snapshotDate", "@type": "xsd:date" },
  subject: { "@id": "tamv:subject", "@type": "@id" }, predicate: { "@id": "tamv:predicate", "@type": "@id" },
  object: { "@id": "tamv:object", "@type": "@id" }, belongsToDomain: { "@id": "tamv:belongsToDomain", "@type": "@id" },
} as const

function assertRecord(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(`Invalid public knowledge register: ${message}`)
}
function safeExternalUrl(value: unknown): string | undefined {
  if (typeof value !== "string" || !value) return undefined
  try { const url = new URL(value); if (url.protocol !== "https:" && url.protocol !== "http:") return undefined; return url.toString() } catch { return undefined }
}
function slugPart(value: string): string { return encodeURIComponent(value) }

/** Projects curated public registers into JSON-LD. This is not a scientific truth score or authorization system. */
export function buildPublicKnowledgeGraph(sources: SourceRegisterInput, claims: ClaimsRegisterInput, supplements: PublicGraphSupplements = {}) {
  assertRecord(sources && Array.isArray(sources.internalSources), "internalSources must be an array")
  assertRecord(Array.isArray(sources.externalReferences), "externalReferences must be an array")
  assertRecord(claims && Array.isArray(claims.claims), "claims must be an array")
  assertRecord(claims.claimCount === claims.claims.length, "claimCount does not match claims array")

  const sourceIds = new Set<string>(), nodes: JsonLdNode[] = [], relations: JsonLdNode[] = [], uriBySourceId = new Map<string, string>()
  for (const source of sources.internalSources) {
    assertRecord(source.id && source.path && source.kind, "internal source is missing required fields")
    assertRecord(!sourceIds.has(source.id), `duplicate source id ${source.id}`)
    sourceIds.add(source.id)
    const uri = BASE + "source/" + slugPart(source.id); uriBySourceId.set(source.id, uri)
    nodes.push({ "@id": uri, "@type": "tamv:InternalSource", name: source.path, kind: source.kind, status: source.reviewed ? "catalogued_internal_source" : "uncatalogued_internal_source", ...(source.limitation ? { limitation: source.limitation } : {}) })
  }
  for (const reference of sources.externalReferences) {
    assertRecord(reference.id && reference.title, "external reference is missing required fields")
    assertRecord(!sourceIds.has(reference.id), `duplicate reference id ${reference.id}`)
    sourceIds.add(reference.id)
    const uri = BASE + "reference/" + slugPart(reference.id); uriBySourceId.set(reference.id, uri)
    const url = safeExternalUrl(reference.url)
    nodes.push({ "@id": uri, "@type": "tamv:ExternalReference", name: reference.title, ...(reference.publisher ? { publisher: reference.publisher } : {}), ...(url ? { url } : {}), ...(reference.role ? { role: reference.role } : {}), ...(reference.status ? { status: reference.status } : {}) })
  }
  const addRelation = (id: string, subject: string, predicate: string, object: string) => relations.push({ "@id": BASE + "relation/" + slugPart(id), "@type": "tamv:KnowledgeRelation", subject, predicate: BASE + "vocab#" + predicate, object })
  const registerUri = (id: string) => { const uri = uriBySourceId.get(id); assertRecord(uri, `required source record ${id} is missing`); return uri }

  for (const claim of claims.claims) {
    assertRecord(claim.id && claim.claim && claim.status, "claim is missing required fields")
    const claimUri = BASE + "claim/" + slugPart(claim.id)
    nodes.push({ "@id": claimUri, "@type": "tamv:Claim", name: claim.claim, status: claim.status, ...(claim.limitation ? { limitation: claim.limitation } : {}), ...(claim.sourceCommit ? { sourceCommit: claim.sourceCommit } : {}) })
    for (const sourceId of claim.sourceIds ?? []) {
      const sourceUri = uriBySourceId.get(sourceId)
      assertRecord(sourceUri, `claim ${claim.id} references unknown source ${sourceId}`)
      addRelation(`claim-${claim.id}-supported-by-${sourceId}`, claimUri, "supportedBy", sourceUri)
    }
  }

  const catalog = supplements.repositories
  if (catalog) {
    assertRecord(catalog.privateContentIncluded === false, "repository catalog must exclude private content")
    const merged = new Map<string, { formal?: PublicRepositoryRecord; discovered?: PublicRepositoryRecord }>()
    for (const item of catalog.formalFederationRepositories ?? []) { if (item.repository) { const entry = merged.get(item.repository) ?? {}; entry.formal = item; merged.set(item.repository, entry) } }
    for (const item of catalog.publicDiscoveryCandidates ?? []) { if (item.visibility === "public" && item.repository) { const entry = merged.get(item.repository) ?? {}; entry.discovered = item; merged.set(item.repository, entry) } }
    const catalogSource = registerUri("S-036")
    for (const [repository, entry] of merged) {
      const formal = entry.formal, discovered = entry.discovered, uri = BASE + "repository/" + slugPart(repository)
      const url = safeExternalUrl(formal?.url ?? discovered?.url)
      nodes.push({ "@id": uri, "@type": "tamv:RepositoryRecord", name: repository, ...(url ? { url } : {}),
        visibility: discovered?.visibility ?? "contract-listed-not-visibility-audited",
        catalogRoles: [...(formal ? ["formal_federation_contract"] : []), ...(discovered ? ["public_discovery_candidate"] : [])],
        catalogStatus: [formal?.catalogStatus, discovered?.catalogStatus].filter(Boolean),
        auditStatus: [formal?.auditStatus, discovered?.auditStatus].filter(Boolean),
        ...(discovered?.defaultBranch ? { defaultBranch: discovered.defaultBranch } : {}),
        ...(typeof discovered?.sizeKiB === "number" ? { sizeKiB: discovered.sizeKiB } : {}),
        ...(discovered?.licenseAudit ? { licenseAudit: discovered.licenseAudit } : {}),
        runtimeIntegration: discovered?.runtimeIntegration ?? "not_assessed" })
      addRelation(`repository-${repository}-catalogued-by`, uri, "cataloguedBy", catalogSource)
    }
  }

  if (supplements.discovery) {
    const discoverySource = registerUri("S-035")
    for (const item of supplements.discovery.sources ?? []) {
      if (!item.id || !item.kind) continue
      const uri = BASE + "discovery/" + slugPart(item.id), url = safeExternalUrl(item.url)
      nodes.push({ "@id": uri, "@type": "tamv:ExternalDiscoveryRecord", name: [item.platform, item.kind].filter(Boolean).join(" — ") || item.id,
        ...(url ? { url } : {}), ...(item.platform ? { platform: item.platform } : {}), kind: item.kind,
        ...(item.status ? { status: item.status } : {}), ...(item.supports ? { supports: item.supports } : {}),
        ...(item.limitations?.length ? { limitations: item.limitations } : {}) })
      addRelation(`discovery-${item.id}-catalogued-by`, uri, "cataloguedBy", discoverySource)
    }
  }

  if (supplements.bibliography) {
    const bibliographySource = registerUri("S-037")
    for (const item of supplements.bibliography.records ?? []) {
      if (!item.key || !item.title) continue
      const uri = BASE + "bibliography/" + slugPart(item.key)
      const doiUrl = item.doi ? safeExternalUrl("https://doi.org/" + item.doi.replace(/^https?:\/\/(dx\.)?doi\.org\//i, "")) : undefined
      const url = doiUrl ?? safeExternalUrl(item.url)
      nodes.push({ "@id": uri, "@type": "tamv:BibliographicRecord", name: item.title,
        ...(item.authors ? { authors: item.authors } : {}), ...(item.journal ? { journal: item.journal } : {}),
        ...(typeof item.year === "number" ? { year: String(item.year) } : {}), ...(item.doi ? { doi: item.doi } : {}),
        ...(url ? { url } : {}), ...(item.themes?.length ? { themes: item.themes } : {}),
        ...(item.metadataFlags?.length ? { metadataFlags: item.metadataFlags } : {}), status: "bibliography_record_not_fully_verified" })
      addRelation(`bibliography-${item.key}-catalogued-by`, uri, "cataloguedBy", bibliographySource)
    }
  }

  if (supplements.hcuFederation) {
    const model = supplements.hcuFederation, sourceUri = registerUri("S-038"), modelUri = BASE + "hcu-federation/model/" + slugPart(model.modelVersion)
    nodes.push({ "@id": modelUri, "@type": "tamv:HcuModel", name: "HCU federation simulation model", description: model.noteEs ?? "Modelo de simulación sintético y provisional.", modelVersion: model.modelVersion, status: model.status })
    addRelation("hcu-federation-model-defined-by-source", modelUri, "definedBy", sourceUri)
    const domainUris = new Map<string, string>()
    for (const domain of model.domains ?? []) {
      const uri = BASE + "hcu-federation/domain/" + slugPart(domain.id); domainUris.set(domain.id, uri)
      nodes.push({ "@id": uri, "@type": "tamv:HcuDomain", name: domain.nameEs, description: domain.descriptionEs ?? "",
        ...(domain.nameEn ? { nameEn: domain.nameEn } : {}), ...(domain.descriptionEn ? { descriptionEn: domain.descriptionEn } : {}),
        ...(typeof domain.sortOrder === "number" ? { sortOrder: domain.sortOrder } : {}), ...(domain.federationCode ? { federationCode: domain.federationCode } : {}),
        modelVersion: model.modelVersion, status: "synthetic_provisional_domain" })
      addRelation(`hcu-federation-domain-${domain.id}-part-of-model`, uri, "partOfModel", modelUri)
    }
    const atomUris = new Map<string, string>()
    for (const atom of model.atoms ?? []) {
      const uri = BASE + "hcu-federation/atom/" + slugPart(atom.id); atomUris.set(atom.id, uri)
      nodes.push({ "@id": uri, "@type": "tamv:HcuAtom", name: atom.nameEs, description: atom.descriptionEs ?? "",
        ...(atom.nameEn ? { nameEn: atom.nameEn } : {}), ...(atom.descriptionEn ? { descriptionEn: atom.descriptionEn } : {}),
        ...(typeof atom.influenceX === "number" ? { influenceX: atom.influenceX } : {}), ...(typeof atom.riskY === "number" ? { riskY: atom.riskY } : {}),
        ...(typeof atom.evidenceZ === "number" ? { evidenceZ: atom.evidenceZ } : {}), isProvisional: atom.isProvisional ?? true,
        isQuarantined: atom.isQuarantined ?? false, ...(atom.tri ? { tri: atom.tri } : {}), ...(atom.roleCode ? { roleCode: atom.roleCode } : {}),
        modelVersion: model.modelVersion, status: "synthetic_hypothesis_not_measurement" })
      const domainUri = domainUris.get(atom.domainId); assertRecord(domainUri, `HCU atom ${atom.id} references unknown domain ${atom.domainId}`)
      addRelation(`hcu-federation-atom-${atom.id}-belongs-to-domain`, uri, "belongsToDomain", domainUri)
    }
    for (const edge of model.hyperedges ?? []) {
      const uri = BASE + "hcu-federation/hyperedge/" + slugPart(edge.id)
      nodes.push({ "@id": uri, "@type": "tamv:HcuHypothesisEdge", name: edge.sourceTitle ?? edge.id,
        ...(typeof edge.weight === "number" ? { weight: edge.weight } : {}), ...(typeof edge.sign === "number" ? { sign: edge.sign } : {}),
        ...(typeof edge.delayYears === "number" ? { delayYears: edge.delayYears } : {}), ...(edge.tqafLevel ? { tqafLevel: edge.tqafLevel } : {}),
        evidenceStatus: edge.evidenceStatus ?? "synthetic-hypothesis", ...(safeExternalUrl(edge.sourceUrl) ? { url: safeExternalUrl(edge.sourceUrl) } : {}),
        modelVersion: model.modelVersion, status: "synthetic_hypothesis_not_measurement" })
      addRelation(`hcu-federation-edge-${edge.id}-part-of-model`, uri, "partOfModel", modelUri)
      for (const sourceId of edge.sourceAtomIds ?? []) { const atomUri = atomUris.get(sourceId); assertRecord(atomUri, `HCU hyperedge ${edge.id} references unknown source atom ${sourceId}`); addRelation(`hcu-federation-edge-${edge.id}-source-${sourceId}`, uri, "hasSourceAtom", atomUri) }
      for (const targetId of edge.targetAtomIds ?? []) { const atomUri = atomUris.get(targetId); assertRecord(atomUri, `HCU hyperedge ${edge.id} references unknown target atom ${targetId}`); addRelation(`hcu-federation-edge-${edge.id}-target-${targetId}`, uri, "hasTargetAtom", atomUri) }
    }
  }

  if (supplements.legacyHcu) {
    const legacy = supplements.legacyHcu, sourceUri = registerUri("S-039"), modelUri = BASE + "hcu-legacy/model/historical-seed"
    nodes.push({ "@id": modelUri, "@type": "tamv:HcuModel", name: "Legacy HCU graph seed", description: String(legacy._note ?? "Historical HCU seed; not applied to the database."),
      modelVersion: "historical-seed-6-domains-26-atoms-8-hyperedges", status: "historical_seed_not_applied" })
    addRelation("hcu-legacy-model-defined-by-source", modelUri, "definedBy", sourceUri)
    const domains = (legacy.hcu_domains ?? []).filter((item) => item.visibility === "public" && typeof item.id === "string")
    const atoms = (legacy.hcu_atoms ?? []).filter((item) => item.visibility === "public" && typeof item.id === "string")
    const edges = (legacy.hcu_hyperedges ?? []).filter((item) => item.visibility === "public" && typeof item.id === "string")
    const domainUris = new Map<string, string>(), atomUris = new Map<string, string>()
    for (const domain of domains) {
      const id = String(domain.id), uri = BASE + "hcu-legacy/domain/" + slugPart(id); domainUris.set(id, uri)
      nodes.push({ "@id": uri, "@type": "tamv:HcuDomain", name: String(domain.nameEs ?? id), ...(typeof domain.descriptionEs === "string" ? { description: domain.descriptionEs } : {}), status: "historical_seed_not_applied" })
      addRelation(`hcu-legacy-domain-${id}-part-of-model`, uri, "partOfModel", modelUri)
    }
    for (const atom of atoms) {
      const id = String(atom.id), uri = BASE + "hcu-legacy/atom/" + slugPart(id); atomUris.set(id, uri)
      nodes.push({ "@id": uri, "@type": "tamv:HcuAtom", name: String(atom.nameEs ?? id), ...(typeof atom.descriptionEs === "string" ? { description: atom.descriptionEs } : {}),
        ...(typeof atom.influenceX === "number" ? { influenceX: atom.influenceX } : {}), ...(typeof atom.riskY === "number" ? { riskY: atom.riskY } : {}),
        ...(typeof atom.evidenceZ === "number" ? { evidenceZ: atom.evidenceZ } : {}), isProvisional: Boolean(atom.isProvisional), isQuarantined: Boolean(atom.isQuarantined), status: "historical_seed_not_applied" })
      if (typeof atom.domainId === "string" && domainUris.has(atom.domainId)) addRelation(`hcu-legacy-atom-${id}-belongs-to-domain`, uri, "belongsToDomain", domainUris.get(atom.domainId)!)
    }
    for (const edge of edges) {
      const id = String(edge.id), uri = BASE + "hcu-legacy/hyperedge/" + slugPart(id)
      nodes.push({ "@id": uri, "@type": "tamv:HcuHypothesisEdge", name: String(edge.labelEs ?? id),
        ...(typeof edge.weight === "number" ? { weight: edge.weight } : {}), ...(typeof edge.sign === "number" ? { sign: edge.sign } : {}),
        ...(typeof edge.delayYears === "number" ? { delayYears: edge.delayYears } : {}),
        evidenceStatus: typeof edge.evidenceStatus === "string" ? edge.evidenceStatus : "hypothesis",
        ...(safeExternalUrl(edge.sourceUrl) ? { url: safeExternalUrl(edge.sourceUrl) } : {}), status: "historical_seed_not_applied" })
      addRelation(`hcu-legacy-edge-${id}-part-of-model`, uri, "partOfModel", modelUri)
      const sourceAtomIds = Array.isArray(edge.sourceAtomIds) ? edge.sourceAtomIds.filter((value): value is string => typeof value === "string") : []
      const targetAtomIds = Array.isArray(edge.targetAtomIds) ? edge.targetAtomIds.filter((value): value is string => typeof value === "string") : []
      for (const sourceId of sourceAtomIds) { const atomUri = atomUris.get(sourceId); if (atomUri) addRelation(`hcu-legacy-edge-${id}-source-${sourceId}`, uri, "hasSourceAtom", atomUri) }
      for (const targetId of targetAtomIds) { const atomUri = atomUris.get(targetId); if (atomUri) addRelation(`hcu-legacy-edge-${id}-target-${targetId}`, uri, "hasTargetAtom", atomUri) }
    }
  }

  const allIds = [...nodes, ...relations].map((node) => node["@id"])
  assertRecord(new Set(allIds).size === allIds.length, "duplicate JSON-LD node id")
  return { "@context": CONTEXT, "@id": BASE + "graph", "@type": "tamv:PublicKnowledgeGraph", schemaVersion: "tamv-public-knowledge-graph/v1", snapshotDate: sources.snapshotDate ?? null,
    nodeCount: nodes.length, relationCount: relations.length, "@graph": [...nodes, ...relations] }
}
