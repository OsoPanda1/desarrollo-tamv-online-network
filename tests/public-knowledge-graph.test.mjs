import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import test from "node:test";
import { buildPublicKnowledgeGraph } from "../lib/knowledge/public-graph.ts";

const root = process.cwd();
const sources = JSON.parse(readFileSync(resolve(root, "docs/encyclopedia/evidence/source-register.json"), "utf8"));
const claims = JSON.parse(readFileSync(resolve(root, "docs/encyclopedia/evidence/claims-register.json"), "utf8"));

test("public knowledge graph exports every curated claim and source as JSON-LD", () => {
  const graph = buildPublicKnowledgeGraph(sources, claims);
  assert.equal(graph["@type"], "tamv:PublicKnowledgeGraph");
  assert.equal(graph.snapshotDate, sources.snapshotDate);
  assert.equal(graph.nodeCount, sources.internalSources.length + sources.externalReferences.length + claims.claims.length);
  assert.equal(graph["@graph"].length, graph.nodeCount + graph.relationCount);
  assert.equal(graph["@graph"].filter((node) => node["@type"] === "tamv:Claim").length, claims.claims.length);
  assert.equal(graph["@graph"].filter((node) => node["@type"] === "tamv:InternalSource").length, sources.internalSources.length);
  assert.equal(graph["@graph"].filter((node) => node["@type"] === "tamv:ExternalReference").length, sources.externalReferences.length);
});

test("public graph has unique identifiers and every evidence relation resolves", () => {
  const graph = buildPublicKnowledgeGraph(sources, claims);
  const nodes = graph["@graph"];
  const ids = new Set(nodes.map((node) => node["@id"]));
  assert.equal(ids.size, nodes.length);
  for (const relation of nodes.filter((node) => node["@type"] === "tamv:EvidenceRelation")) {
    assert.ok(ids.has(relation.subject), "relation subject must exist");
    assert.ok(ids.has(relation.object), "relation object must exist");
    assert.equal(relation.predicate, "https://tamv.online/knowledge/vocab#supportedBy");
  }
  assert.equal(graph.relationCount, claims.claims.reduce((total, claim) => total + claim.sourceIds.length, 0));
});

test("public graph rejects dangling source references and inconsistent claim counts", () => {
  const dangling = structuredClone(claims);
  dangling.claims[0].sourceIds = ["S-NOT-REGISTERED"];
  assert.throws(() => buildPublicKnowledgeGraph(sources, dangling), /unknown source/);
  const wrongCount = { ...claims, claimCount: claims.claimCount + 1 };
  assert.throws(() => buildPublicKnowledgeGraph(sources, wrongCount), /claimCount/);
});

test("public graph publishes only an allowlisted projection of source metadata", () => {
  const graph = buildPublicKnowledgeGraph(sources, claims);
  const allowed = new Set(["@id", "@type", "name", "description", "url", "publisher", "status", "limitation", "sourcePath", "kind", "role", "reviewed", "sourceCommit", "subject", "predicate", "object"]);
  for (const node of graph["@graph"]) {
    for (const key of Object.keys(node)) assert.ok(allowed.has(key), "unexpected field leaked: " + key);
  }
});

test("public knowledge graph endpoint declares caching, JSON-LD and safe error handling", () => {
  const route = readFileSync(resolve(root, "app/api/public/knowledge-graph/route.ts"), "utf8");
  assert.match(route, /application\/ld\+json/);
  assert.match(route, /createHash\("sha256"\)/);
  assert.match(route, /if-none-match/);
  assert.match(route, /conditionalTags\.some/);
  assert.match(route, /tag === "\*"\|\| tag\.replace/);
  assert.match(route, /Cache-Control/);
  assert.match(route, /public_knowledge_graph_unavailable/);
  assert.match(route, /buildPublicKnowledgeGraph/);
});
