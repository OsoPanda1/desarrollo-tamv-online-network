import assert from "node:assert/strict"
import test from "node:test"
import { toOrcidProfileSuggestions } from "../lib/orcid/profile-import.ts"

test("ORCID profile import: produces bounded suggestions without asserting verification", () => {
  const suggestions = toOrcidProfileSuggestions({
    orcid: "0000-0002-1825-0097",
    name: "Ada Lovelace",
    keywords: ["AI", "  AI ", "", "Open science"],
    employments: [
      { organization: "Research Lab", role: "Researcher", department: null, startYear: 2024, endYear: null },
      { organization: "Second Lab", role: null, department: null, startYear: null, endYear: null },
    ],
    works: [],
    fetchedAt: "2026-12-10T00:00:00.000Z",
  })
  assert.deepEqual(suggestions, {
    publicName: "Ada Lovelace",
    affiliation: "Research Lab",
    researchLines: ["AI", "Open science"],
    sourceOrcid: "0000-0002-1825-0097",
    fetchedAt: "2026-12-10T00:00:00.000Z",
  })
  assert.equal("verificationStatus" in suggestions, false)
})

test("ORCID profile import: empty public fields stay null/empty and do not invent data", () => {
  assert.deepEqual(toOrcidProfileSuggestions({
    orcid: "0000-0002-1825-0097",
    name: null,
    keywords: [],
    employments: [],
    works: [],
    fetchedAt: "2026-12-10T00:00:00.000Z",
  }), {
    publicName: null,
    affiliation: null,
    researchLines: [],
    sourceOrcid: "0000-0002-1825-0097",
    fetchedAt: "2026-12-10T00:00:00.000Z",
  })
})
