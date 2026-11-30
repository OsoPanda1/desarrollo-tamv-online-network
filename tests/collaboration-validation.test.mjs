import test from "node:test";
import assert from "node:assert/strict";
import {
  contributionScanSchema,
  githubPullRequestSyncSchema,
} from "../lib/validation.ts";

test("el escaneo acepta una contribución sin red y sin manifiesto", () => {
  assert.deepEqual(contributionScanSchema.parse({ contributionId: "contribution-1" }), {
    contributionId: "contribution-1",
  });
  assert.deepEqual(contributionScanSchema.parse({
    contributionId: "contribution-1",
    connectorManifest: { allowedDomains: [] },
  }), {
    contributionId: "contribution-1",
    connectorManifest: { allowedDomains: [] },
  });
});

test("el escaneo rechaza archivos enviados por el cliente y campos desconocidos", () => {
  assert.equal(contributionScanSchema.safeParse({
    contributionId: "contribution-1",
    files: [{ path: "src/index.ts", content: "export {}" }],
  }).success, false);
  assert.equal(contributionScanSchema.safeParse({
    contributionId: "contribution-1",
    evidenceSha256: "a".repeat(64),
  }).success, false);
});

test("la sincronización GitHub acepta la URL del pull request y rechaza campos desconocidos", () => {
  const input = { pullRequestUrl: "https://github.com/tamv/staging/pull/42" };
  assert.deepEqual(githubPullRequestSyncSchema.parse(input), input);
  assert.equal(githubPullRequestSyncSchema.safeParse({
    ...input,
    headSha: "a".repeat(40),
  }).success, false);
});
