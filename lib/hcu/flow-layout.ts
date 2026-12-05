// Pure layout and classification for the HCU information-flow view.
// No JSX and no framework imports so that node --test can exercise it directly.
// Every value here is derived from the declared simulation inputs; nothing is observed flow.

export type FlowAtom = { id: string; domainId: string; nameEs: string; nameEn: string; descriptionEs: string; descriptionEn: string }
export type FlowDomain = { id: string; nameEs: string; nameEn: string; sortOrder: number }
export type FlowEdge = {
  id: string
  sourceAtomIds: string[]
  targetAtomIds: string[]
  weight: number
  sign: number
  delayYears: number
  evidenceStatus: string
  sourceTitle: string | null
}
export type FlowGraph = { domains: FlowDomain[]; atoms: FlowAtom[]; edges: FlowEdge[] }

export type FlowNode = { id: string; domainId: string; x: number; y: number; nameEs: string; nameEn: string }
export type FlowDomainPosition = { id: string; x: number; y: number; nameEs: string; nameEn: string }
export type FlowLink = {
  id: string
  kind: "favorable" | "conflict"
  sourceId: string
  targetId: string
  sourceDomainId: string
  targetDomainId: string
  crossDomain: boolean
  weight: number
  delayYears: number
  durationSeconds: number
  path: string
  reasonEs: string
  reasonEn: string
  evidenceStatus: string
}
export type FlowLayout = { width: number; height: number; domains: FlowDomainPosition[]; nodes: FlowNode[]; links: FlowLink[]; skippedEdgeIds: string[] }

const round = (value: number) => Math.round(value * 10) / 10

export function buildFlowLayout(graph: FlowGraph, width = 720, height = 440): FlowLayout {
  const cx = width / 2
  const cy = height / 2
  const ringRadius = Math.min(width, height) * 0.36
  const orderedDomains = [...graph.domains].sort((a, b) => a.sortOrder - b.sortOrder)
  const domains: FlowDomainPosition[] = orderedDomains.map((domain, index) => {
    const angle = -Math.PI / 2 + (index * 2 * Math.PI) / Math.max(orderedDomains.length, 1)
    return { id: domain.id, x: round(cx + ringRadius * Math.cos(angle)), y: round(cy + ringRadius * Math.sin(angle)), nameEs: domain.nameEs, nameEn: domain.nameEn }
  })

  const nodes: FlowNode[] = []
  const atomById = new Map<string, FlowNode>()
  for (const domain of domains) {
    const members = graph.atoms.filter((atom) => atom.domainId === domain.id)
    members.forEach((atom, index) => {
      const angle = (index * 2 * Math.PI) / Math.max(members.length, 1)
      const radius = members.length > 1 ? 34 : 0
      const node: FlowNode = { id: atom.id, domainId: atom.domainId, x: round(domain.x + radius * Math.cos(angle)), y: round(domain.y + radius * Math.sin(angle)), nameEs: atom.nameEs, nameEn: atom.nameEn }
      nodes.push(node)
      atomById.set(atom.id, node)
    })
  }

  const links: FlowLink[] = []
  const skippedEdgeIds: string[] = []
  for (const edge of graph.edges) {
    const source = atomById.get(edge.sourceAtomIds[0] ?? "")
    const target = atomById.get(edge.targetAtomIds[0] ?? "")
    if (!source || !target) {
      skippedEdgeIds.push(edge.id)
      continue
    }
    const midX = (source.x + target.x) / 2
    const midY = (source.y + target.y) / 2
    const controlX = round(midX + (cx - midX) * 0.35)
    const controlY = round(midY + (cy - midY) * 0.35)
    const favorable = edge.sign > 0
    links.push({
      id: edge.id,
      kind: favorable ? "favorable" : "conflict",
      sourceId: source.id,
      targetId: target.id,
      sourceDomainId: source.domainId,
      targetDomainId: target.domainId,
      crossDomain: source.domainId !== target.domainId,
      weight: edge.weight,
      delayYears: edge.delayYears,
      durationSeconds: round(Math.min(8, Math.max(2.5, 2.5 + edge.delayYears * 1.5))),
      path: `M ${source.x} ${source.y} Q ${controlX} ${controlY} ${target.x} ${target.y}`,
      reasonEs: favorable
        ? `${source.nameEs} refuerza a ${target.nameEs}. Motivo registrado: ${edge.sourceTitle ?? "sin texto de motivo en la hipótesis"}.`
        : `${source.nameEs} inhibe a ${target.nameEs}. Motivo registrado: ${edge.sourceTitle ?? "sin texto de motivo en la hipótesis"}.`,
      reasonEn: favorable
        ? `${source.nameEn} reinforces ${target.nameEn}. Recorded reason: ${edge.sourceTitle ?? "no reason text in the hypothesis"}.`
        : `${source.nameEn} inhibits ${target.nameEn}. Recorded reason: ${edge.sourceTitle ?? "no reason text in the hypothesis"}.`,
      evidenceStatus: edge.evidenceStatus,
    })
  }
  return { width, height, domains, nodes, links, skippedEdgeIds }
}

export function summarizeFlow(layout: FlowLayout) {
  const favorable = layout.links.filter((link) => link.kind === "favorable")
  const conflicts = layout.links.filter((link) => link.kind === "conflict")
  return {
    favorable: favorable.length,
    conflicts: conflicts.length,
    crossDomain: layout.links.filter((link) => link.crossDomain).length,
    skipped: layout.skippedEdgeIds.length,
  }
}

export function linksForDomain(layout: FlowLayout, domainId: string) {
  const touching = layout.links.filter((link) => link.sourceDomainId === domainId || link.targetDomainId === domainId)
  return {
    favorable: touching.filter((link) => link.kind === "favorable"),
    conflicts: touching.filter((link) => link.kind === "conflict"),
  }
}
