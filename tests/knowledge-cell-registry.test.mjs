import { register } from "node:module"
import assert from "node:assert/strict"
import test from "node:test"
import { getPublicKnowledgeRepo, validateKnowledgeRepo } from "../lib/knowledge/cell-registry.ts"

// The route imports "@/lib/..."; register the alias resolver before it is loaded below.
register("./alias-hooks.mjs", import.meta.url)

test("the public cell registry satisfies its schema and dependency gates", () => {
  const repo = getPublicKnowledgeRepo()
  assert.deepEqual(validateKnowledgeRepo(repo), [])
  assert.deepEqual(Object.keys(repo.cells).sort(), ["render-3d-holocube-v1", "render-4d-hypercube-v1"])
})

test("invalid cell versions, endpoints, and missing dependencies are rejected", () => {
  const invalid = {
    aiExpertiseProfile: "profile",
    relations: [],
    cells: {
      "bad-cell": {
        ...getPublicKnowledgeRepo().cells["render-3d-holocube-v1"],
        id: "bad-cell",
        version: "latest",
        apiEndpoint: "api/render",
        dependencies: ["does-not-exist"],
      },
    },
  }
  const errors = validateKnowledgeRepo(invalid)
  assert.ok(errors.some((error) => error.includes("semantic version")))
  assert.ok(errors.some((error) => error.includes("relative path")))
  assert.ok(errors.some((error) => error.includes("missing dependency")))
})

test("the catalogue is explicit that service deployment and visual samples are unverified", () => {
  const repo = getPublicKnowledgeRepo()
  for (const cell of Object.values(repo.cells)) {
    assert.equal(cell.deploymentStatus, "specification-only")
    assert.equal(cell.visualizationSample, null)
  }
})

test("the public API is read-only, cached, conditional, and does not execute microservices", async () => {
  const { GET, OPTIONS } = await import("../app/api/public/knowledge-cells/route.ts")
  const response = await GET(new Request("https://example.test/api/public/knowledge-cells"))
  assert.equal(response.status, 200)
  assert.match(response.headers.get("content-type") ?? "", /application\/json/)
  assert.equal(response.headers.get("access-control-allow-origin"), "*")
  const etag = response.headers.get("etag")
  assert.ok(etag)
  const cached = await GET(new Request("https://example.test/api/public/knowledge-cells", { headers: { "if-none-match": etag } }))
  assert.equal(cached.status, 304)
  assert.equal((await OPTIONS()).status, 204)
})
