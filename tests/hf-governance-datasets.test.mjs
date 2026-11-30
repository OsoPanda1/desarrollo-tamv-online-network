import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import test from "node:test";
import {
  normalizeGovernanceEntry,
  parseListingPage,
} from "../scripts/hf-governance-datasets-snapshot.mjs";

process.env.TAMV_RATE_LIMIT_ENABLED = "false";
const { GET } = await import("../app/api/v1/huggingface/route.ts");

const SNAPSHOT = "docs/evidence/huggingface-governance-datasets-snapshot.json";

test("listing parser preserves order, surface and updated label", () => {
  const html = [
    '<a href="/datasets/team/one"> team/one Viewer Updated Jul 2 • 32 • 35 </a>',
    '<a href="/datasets/team/two"> team/two Preview Updated 3 days ago • 10 </a>',
  ].join("");

  const parsed = parseListingPage(html);
  assert.equal(parsed.length, 2);
  assert.deepEqual(parsed[0], {
    id: "team/one",
    rank: 1,
    surface: "viewer",
    updated_label: "Jul 2",
  });
  assert.equal(parsed[1].surface, "preview");
});

test("normalizer keeps bounded fields and labels gated access", () => {
  const listing = {
    id: "team/governance-qa",
    rank: 1,
    page: 5,
    surface: "viewer",
    updated_label: "3 days ago",
  };
  const metadata = {
    id: "team/governance-qa",
    createdAt: "2026-01-01T00:00:00.000Z",
    lastModified: "2026-01-02T00:00:00.000Z",
    downloads: 1200,
    likes: 8,
    gated: "manual",
    sha: "a".repeat(40),
    tags: ["language:es", "license:mit", "script.py"],
    description: "must not be copied",
    hf_token: "must not be copied",
    private: false,
  };

  const entry = normalizeGovernanceEntry(listing, metadata);
  assert.equal(entry.access, "gated-manual");
  assert.equal(entry.url, "https://huggingface.co/datasets/team/governance-qa");
  assert.deepEqual(entry.tags, ["language:es", "license:mit"]);
  assert.equal(entry.sha, "a".repeat(40));
  assert.equal(JSON.stringify(entry).includes("description"), false);
  assert.equal(JSON.stringify(entry).includes("hf_token"), false);
});

test("committed snapshot contains all five requested pages and 63 ids", () => {
  const snapshot = JSON.parse(readFileSync(resolve(process.cwd(), SNAPSHOT), "utf8"));

  assert.equal(snapshot.schema, "tamv-hf-governance-datasets/v1");
  assert.deepEqual(
    snapshot.pages.map((page) => page.count),
    [30, 30, 3, 0, 0],
  );
  assert.equal(snapshot.entries.length, 63);
  assert.equal(new Set(snapshot.entries.map((entry) => entry.id)).size, 63);
  assert.equal(
    snapshot.entries.filter((entry) => entry.access === "gated-manual").length,
    1,
  );
  assert.ok(snapshot.limits.excluded.includes("dataset rows"));
  assert.doesNotMatch(
    JSON.stringify(snapshot),
    /hf_token|"description"|"private"\s*:\s*true/,
  );
});

test("public route exposes the governance snapshot with discovery semantics", async () => {
  const response = await GET(new Request("https://tamv.online/api/v1/huggingface"));
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("X-Content-Type-Options"), "nosniff");

  const body = await response.json();
  assert.equal(body.ok, true);
  assert.equal(
    body.governance_datasets.schema,
    "tamv-hf-governance-datasets/v1",
  );
  assert.equal(body.governance_datasets.entries.length, 63);
  assert.match(body.semantics, /discovery metadata only/);
});
