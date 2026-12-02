import federationSeed from "../../data/seed/hcu-federation-model.json" with { type: "json" }

export const HCU_FEDERATION_MODEL_VERSION = federationSeed.modelVersion

export type HcuFederationDomain = {
  id: string
  nameEs: string
  nameEn: string
  descriptionEs: string
  descriptionEn: string
  sortOrder: number
}

export type HcuFederationAtom = {
  id: string
  domainId: string
  nameEs: string
  nameEn: string
  descriptionEs: string
  descriptionEn: string
  influenceX: number
  riskY: number
  evidenceZ: number
  isProvisional: boolean
  isQuarantined: boolean
  tri: string | null
  roleCode: string | null
}

export type HcuFederationEdge = {
  id: string
  sourceAtomIds: string[]
  targetAtomIds: string[]
  weight: number
  sign: number
  delayYears: number
  tqafLevel: string | null
  evidenceStatus: string
  sourceTitle: string | null
  sourceUrl: string | null
}

export type HcuFederationGraph = {
  domains: HcuFederationDomain[]
  atoms: HcuFederationAtom[]
  edges: HcuFederationEdge[]
}

const canonicalDomainNames = [
  "Identidad y confianza",
  "Conocimiento e investigación",
  "Gobernanza y responsabilidad",
  "Inteligencia artificial",
  "Aprendizaje y academia",
  "Economía y participación",
  "Territorio y comunidad",
]

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

export function validateHcuFederationSeed(input: unknown): HcuFederationGraph {
  if (!isRecord(input)) throw new TypeError("HCU federation seed must be an object.")
  if (input.schema !== "tamv-hcu-federation-simulation/v1" || input.status !== "synthetic-provisional") {
    throw new TypeError("HCU federation seed schema or status is not supported.")
  }
  if (typeof input.modelVersion !== "string" || !input.modelVersion.startsWith("tamv-hcu-federation-simulation-v")) {
    throw new TypeError("HCU federation model version is missing.")
  }
  const { domains, atoms, hyperedges } = input
  if (!Array.isArray(domains) || domains.length !== 7) throw new TypeError("HCU federation seed must contain exactly seven domains.")
  if (!Array.isArray(atoms) || atoms.length !== 21) throw new TypeError("HCU federation seed must contain exactly 21 atoms.")
  if (!Array.isArray(hyperedges) || hyperedges.length !== 21) throw new TypeError("HCU federation seed must contain exactly 21 relationships.")

  const parsedDomains = domains as HcuFederationDomain[]
  const domainIds = new Set<string>()
  for (const [index, domain] of parsedDomains.entries()) {
    if (!isRecord(domain) || typeof domain.id !== "string" || typeof domain.nameEs !== "string" || typeof domain.nameEn !== "string") {
      throw new TypeError("HCU federation domain record is incomplete.")
    }
    if (domain.nameEs !== canonicalDomainNames[index] || domain.sortOrder !== index + 1) {
      throw new TypeError("HCU federation domains must preserve canonical order and names.")
    }
    if (domainIds.has(domain.id)) throw new TypeError("HCU federation domain ids must be unique.")
    domainIds.add(domain.id)
  }

  const parsedAtoms = atoms as HcuFederationAtom[]
  const atomIds = new Set<string>()
  const atomCountByDomain = new Map<string, number>()
  for (const atom of parsedAtoms) {
    if (!isRecord(atom) || typeof atom.id !== "string" || typeof atom.domainId !== "string") {
      throw new TypeError("HCU federation atom record is incomplete.")
    }
    if (atomIds.has(atom.id)) throw new TypeError("HCU federation atom ids must be unique.")
    if (!domainIds.has(atom.domainId)) throw new TypeError("HCU federation atom references an unknown domain.")
    if (![atom.influenceX, atom.riskY, atom.evidenceZ].every((value) => typeof value === "number" && Number.isFinite(value) && value >= 0 && value <= 100)) {
      throw new TypeError("HCU federation X/Y/Z values must be finite model inputs between 0 and 100.")
    }
    if (atom.isProvisional !== true) throw new TypeError("Every HCU federation atom must remain marked provisional.")
    if (typeof atom.nameEs !== "string" || typeof atom.nameEn !== "string" || typeof atom.descriptionEs !== "string" || typeof atom.descriptionEn !== "string") {
      throw new TypeError("HCU federation atom labels and descriptions must be bilingual.")
    }
    atomIds.add(atom.id)
    atomCountByDomain.set(atom.domainId, (atomCountByDomain.get(atom.domainId) ?? 0) + 1)
  }
  for (const domainId of domainIds) {
    if (atomCountByDomain.get(domainId) !== 3) throw new TypeError("Each HCU federation domain must contain exactly three model atoms.")
  }

  const parsedEdges = hyperedges as HcuFederationEdge[]
  const edgeIds = new Set<string>()
  const atomDomainById = new Map(parsedAtoms.map((atom) => [atom.id, atom.domainId]))
  const crossDomainIds = new Set<string>()
  const internalEdgeCountByDomain = new Map<string, number>()
  let crossDomainEdgeCount = 0
  for (const edge of parsedEdges) {
    if (!isRecord(edge) || typeof edge.id !== "string" || edgeIds.has(edge.id)) throw new TypeError("HCU federation relationship ids must be present and unique.")
    if (!Array.isArray(edge.sourceAtomIds) || !edge.sourceAtomIds.length || !Array.isArray(edge.targetAtomIds) || !edge.targetAtomIds.length) {
      throw new TypeError("HCU federation relationships require source and target atoms.")
    }
    if (![...edge.sourceAtomIds, ...edge.targetAtomIds].every((atomId) => typeof atomId === "string" && atomIds.has(atomId))) {
      throw new TypeError("HCU federation relationship references an unknown atom.")
    }
    if (typeof edge.weight !== "number" || !Number.isFinite(edge.weight) || edge.weight < 0 || edge.weight > 1 || ![1, -1].includes(edge.sign) || typeof edge.delayYears !== "number" || !Number.isInteger(edge.delayYears) || edge.delayYears < 1) {
      throw new TypeError("HCU federation relationship parameters are outside allowed model bounds.")
    }
    if (typeof edge.evidenceStatus !== "string" || !/synthetic|hypothesis/i.test(edge.evidenceStatus)) {
      throw new TypeError("HCU federation relationships must be explicitly labeled as synthetic hypotheses.")
    }
    const sourceDomainIds = new Set(edge.sourceAtomIds.map((atomId) => atomDomainById.get(atomId)).filter((id): id is string => typeof id === "string"))
    const targetDomainIds = new Set(edge.targetAtomIds.map((atomId) => atomDomainById.get(atomId)).filter((id): id is string => typeof id === "string"))
    const isCrossDomain = [...sourceDomainIds].some((sourceId) => [...targetDomainIds].some((targetId) => sourceId !== targetId))
    if (isCrossDomain) {
      crossDomainEdgeCount += 1
      for (const domainId of [...sourceDomainIds, ...targetDomainIds]) crossDomainIds.add(domainId)
    } else {
      const involvedDomainIds = new Set([...sourceDomainIds, ...targetDomainIds])
      if (involvedDomainIds.size !== 1) throw new TypeError("Each internal relationship must remain within one federation domain.")
      const domainId = [...involvedDomainIds][0]
      internalEdgeCountByDomain.set(domainId, (internalEdgeCountByDomain.get(domainId) ?? 0) + 1)
    }
    edgeIds.add(edge.id)
  }
  if (crossDomainEdgeCount !== 7 || crossDomainIds.size !== 7) throw new TypeError("HCU federation seed must contain seven cross-federation relationships covering all seven domains.")
  for (const domainId of domainIds) {
    if (internalEdgeCountByDomain.get(domainId) !== 2) throw new TypeError("Each HCU federation domain must contain exactly two internal relationships.")
  }
  return { domains: parsedDomains, atoms: parsedAtoms, edges: parsedEdges }
}

/** Returns the deterministic, read-only seven-federation simulation graph. */
export function getHcuFederationModel(): HcuFederationGraph {
  return validateHcuFederationSeed(federationSeed)
}
