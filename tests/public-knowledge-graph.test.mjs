import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import test from "node:test";
import { buildPublicKnowledgeGraph } from "../lib/knowledge/public-graph.ts";

const root = process.cwd();
const readJson = (path) => JSON.parse(readFileSync(resolve(root, path), "utf8"));
const sources = readJson("docs/encyclopedia/evidence/source-register.json");
const claims = readJson("docs/encyclopedia/evidence/claims-register.json");
const repositoryCatalog = readJson("docs/encyclopedia/evidence/related-public-repositories.json");
const discovery = readJson("docs/encyclopedia/evidence/external-discovery-register.json");
const bibliography = readJson("data/governance/digital-sovereignty-bibliography.json");
const hcuFederation = readJson("data/seed/hcu-federation-model.json");
const legacyHcu = readJson("data/seed/hcu-graph.json");
const supplements = { repositories: repositoryCatalog, discovery, bibliography, hcuFederation, legacyHcu };
const buildGraph = () => buildPublicKnowledgeGraph(sources, claims, supplements);
const countType = (graph, type) => graph["@graph"].filter((node) => node["@type"] === type).length;

test("public knowledge graph exposes the complete allowlisted public knowledge inventory as JSON-LD", () => {
  const graph = buildGraph();
  const publicRepos = new Set([
    ...repositoryCatalog.formalFederationRepositories.map((item) => item.repository),
    ...repositoryCatalog.publicDiscoveryCandidates.filter((item) => item.visibility === "public").map((item) => item.repository),
  ]);
  const legacyDomains = legacyHcu.hcu_domains.filter((item) => item.visibility === "public");
  const legacyAtoms = legacyHcu.hcu_atoms.filter((item) => item.visibility === "public");
  const legacyEdges = legacyHcu.hcu_hyperedges.filter((item) => item.visibility === "public");
  assert.equal(graph["@type"], "tamv:PublicKnowledgeGraph");
  assert.equal(graph.schemaVersion, "tamv-public-knowledge-graph/v1");
  assert.equal(graph["@context"].nodeCount, "tamv:nodeCount");
  assert.equal(graph["@context"].relationCount, "tamv:relationCount");
  assert.equal(graph.snapshotDate, sources.snapshotDate);
  assert.equal(countType(graph, "tamv:Claim"), claims.claims.length);
  assert.equal(countType(graph, "tamv:InternalSource"), sources.internalSources.length);
  assert.equal(countType(graph, "tamv:ExternalReference"), sources.externalReferences.length);
  assert.equal(countType(graph, "tamv:RepositoryRecord"), publicRepos.size);
  assert.equal(countType(graph, "tamv:ExternalDiscoveryRecord"), discovery.sources.length);
  assert.equal(countType(graph, "tamv:BibliographicRecord"), bibliography.records.length);
  assert.equal(countType(graph, "tamv:HcuModel"), 2);
  assert.equal(countType(graph, "tamv:HcuDomain"), hcuFederation.domains.length + legacyDomains.length);
  assert.equal(countType(graph, "tamv:HcuAtom"), hcuFederation.atoms.length + legacyAtoms.length);
  assert.equal(countType(graph, "tamv:HcuHypothesisEdge"), hcuFederation.hyperedges.length + legacyEdges.length);
  assert.equal(graph["@graph"].length, graph.nodeCount + graph.relationCount);
  assert.equal(graph.nodeCount, 681, "expected node count for the 2026-12-04 source snapshot (registers added in 20d419a and c1e805b)");
  assert.equal(graph.relationCount, 694, "expected relation count for the 2026-12-04 source snapshot");
});

test("public graph has unique identifiers and every relationship endpoint resolves", () => {
  const graph = buildGraph();
  const nodes = graph["@graph"];
  const ids = new Set(nodes.map((node) => node["@id"]));
  assert.equal(ids.size, nodes.length);
  for (const relation of nodes.filter((node) => node["@type"] === "tamv:KnowledgeRelation")) {
    assert.ok(ids.has(relation.subject), "relation subject must exist");
    assert.ok(ids.has(relation.object), "relation object must exist");
    assert.match(relation.predicate, /^https:\/\/tamv\.online\/knowledge\/vocab#/);
  }
  assert.ok(graph.relationCount > claims.claims.reduce((total, claim) => total + claim.sourceIds.length, 0));
});

test("public graph preserves the separate status and scope of both HCU models", () => {
  const graph = buildGraph();
  const models = graph["@graph"].filter((node) => node["@type"] === "tamv:HcuModel");
  assert.ok(models.some((node) => node.status === "synthetic-provisional" && node.modelVersion === hcuFederation.modelVersion));
  assert.ok(models.some((node) => node.status === "historical_seed_not_applied"));
  const syntheticAtoms = graph["@graph"].filter((node) => node["@type"] === "tamv:HcuAtom" && node.modelVersion === hcuFederation.modelVersion);
  assert.equal(syntheticAtoms.length, 21);
  assert.ok(syntheticAtoms.every((node) => node.status === "synthetic_hypothesis_not_measurement"));
});

test("public graph rejects dangling source references and inconsistent claim counts", () => {
  const dangling = structuredClone(claims);
  dangling.claims[0].sourceIds = ["S-NOT-REGISTERED"];
  assert.throws(() => buildPublicKnowledgeGraph(sources, dangling, supplements), /unknown source/);
  const wrongCount = { ...claims, claimCount: claims.claimCount + 1 };
  assert.throws(() => buildPublicKnowledgeGraph(sources, wrongCount, supplements), /claimCount/);
});

test("public graph excludes private repository candidates and uses a field allowlist", () => {
  const graph = buildGraph();
  assert.equal(repositoryCatalog.privateContentIncluded, false);
  const repos = graph["@graph"].filter((node) => node["@type"] === "tamv:RepositoryRecord");
  assert.ok(repos.every((node) => node.visibility !== "private"));
  assert.ok(repos.every((node) => node.auditStatus !== undefined));
  const allowed = new Set([
    "@id", "@type", "name", "description", "url", "publisher", "authors", "journal", "year", "doi", "themes", "metadataFlags",
    "status", "limitation", "sourcePath", "kind", "role", "reviewed", "sourceCommit", "platform", "supports", "limitations",
    "visibility", "defaultBranch", "sizeKiB", "catalogStatus", "catalogRoles", "auditStatus", "licenseAudit", "runtimeIntegration",
    "modelVersion", "federationCode", "sortOrder", "influenceX", "riskY", "evidenceZ", "isProvisional", "isQuarantined", "tri",
    "roleCode", "weight", "sign", "delayYears", "tqafLevel", "evidenceStatus", "sourceTitle", "isActive", "subject", "predicate",
    "object", "belongsToDomain", "nameEn", "descriptionEn",
  ]);
  for (const node of graph["@graph"]) for (const key of Object.keys(node)) assert.ok(allowed.has(key), "unexpected field leaked: " + key);
});

test("public knowledge graph endpoint aggregates all canonical datasets with caching and safe errors", () => {
  const route = readFileSync(resolve(root, "app/api/public/knowledge-graph/route.ts"), "utf8");
  const routeSources = route + readFileSync(resolve(root, "docs/encyclopedia/evidence/public-knowledge-graph-inputs.ts"), "utf8");
  assert.match(route, /application\/ld\+json/);
  assert.match(route, /createHash\("sha256"\)/);
  assert.match(route, /if-none-match/);
  assert.match(route, /conditionalTags\.some/);
  assert.ok(route.includes("tag.replace("));
  assert.match(route, /Cache-Control/);
  assert.match(route, /public_knowledge_graph_unavailable/);
  assert.match(route, /relatedPublicRepositories/);
  assert.match(routeSources, /related-public-repositories\.json/);
  assert.match(routeSources, /external-discovery-register\.json/);
  assert.match(routeSources, /digital-sovereignty-bibliography\.json/);
  assert.match(routeSources, /hcu-federation-model\.json/);
  assert.match(routeSources, /hcu-graph\.json/);
  assert.match(route, /buildPublicKnowledgeGraph/);
  assert.match(route, /export async function OPTIONS/);
  assert.match(route, /Access-Control-Allow-Headers/);
});
