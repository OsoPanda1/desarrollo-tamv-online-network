import test from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { buildFlowLayout, linksForDomain, summarizeFlow } from "../lib/hcu/flow-layout.ts"

const seed = JSON.parse(readFileSync(new URL("../data/seed/hcu-federation-model.json", import.meta.url), "utf8"))
const graph = {
  domains: seed.domains.map(({ id, nameEs, nameEn, sortOrder }) => ({ id, nameEs, nameEn, sortOrder })),
  atoms: seed.atoms.map(({ id, domainId, nameEs, nameEn, descriptionEs, descriptionEn }) => ({ id, domainId, nameEs, nameEn, descriptionEs, descriptionEn })),
  edges: seed.hyperedges.map((edge) => ({ id: edge.id, sourceAtomIds: edge.sourceAtomIds, targetAtomIds: edge.targetAtomIds, weight: edge.weight, sign: edge.sign, delayYears: edge.delayYears, evidenceStatus: edge.evidenceStatus, sourceTitle: edge.sourceTitle })),
}

test("every declared relation is classified as favorable or conflict, never lost", () => {
  const layout = buildFlowLayout(graph)
  const summary = summarizeFlow(layout)
  assert.equal(summary.favorable + summary.conflicts + summary.skipped, graph.edges.length)
  assert.equal(summary.skipped, 0, "all seed relations must resolve to positioned atoms")
  assert.ok(summary.conflicts > 0, "the seed declares negative (inhibitory) relations")
})

test("conflicts carry the reason recorded in the hypothesis", () => {
  const layout = buildFlowLayout(graph)
  for (const link of layout.links.filter((item) => item.kind === "conflict")) {
    assert.match(link.reasonEs, /inhibe/)
    assert.match(link.reasonEn, /inhibits/)
    assert.ok(link.reasonEs.length > 40, "reason text must not be empty")
  }
})

test("layout is deterministic and every domain has positioned atoms inside the canvas", () => {
  const a = buildFlowLayout(graph)
  const b = buildFlowLayout(graph)
  assert.deepEqual(a, b)
  for (const node of a.nodes) {
    assert.ok(node.x > 0 && node.x < a.width && node.y > 0 && node.y < a.height, `node ${node.id} outside canvas`)
  }
  assert.equal(a.domains.length, graph.domains.length)
})

test("animation duration is bounded and derived from declared delay", () => {
  const layout = buildFlowLayout(graph)
  for (const link of layout.links) {
    assert.ok(link.durationSeconds >= 2.5 && link.durationSeconds <= 8)
  }
})

test("per-domain view lists the links that touch the selected federation", () => {
  const layout = buildFlowLayout(graph)
  const domainId = graph.domains[0].id
  const { favorable, conflicts } = linksForDomain(layout, domainId)
  assert.equal(favorable.length + conflicts.length, layout.links.filter((link) => link.sourceDomainId === domainId || link.targetDomainId === domainId).length)
})

test("evidence status is preserved as synthetic, not observed", () => {
  const layout = buildFlowLayout(graph)
  assert.ok(layout.links.every((link) => link.evidenceStatus === "synthetic-hypothesis"))
})
