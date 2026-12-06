#!/usr/bin/env node
// Historical credential scan over every commit reachable from the remote branches.
// Scans only ADDED lines and reports rule id, commit, path and line. It never prints
// the matched value, so a finding cannot re-expose a credential in logs or evidence.
// Exit 1 when any live-shaped credential appears in history. Placeholders are ignored.
import { spawn } from "node:child_process";
import { resolve } from "node:path";

const PATTERNS = [
  { id: "private-key", pattern: /-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----/u },
  { id: "github-token", pattern: /gh[pousr]_[A-Za-z0-9]{36,}/u },
  { id: "aws-access-key", pattern: /AKIA[0-9A-Z]{16}/u },
  { id: "stripe-live-secret", pattern: /sk_live_[0-9A-Za-z]{20,}/u },
  { id: "google-api-key", pattern: /AIza[0-9A-Za-z_-]{35}/u },
  { id: "slack-token", pattern: /xox[baprs]-[0-9A-Za-z-]{10,}/u },
];
// Same placeholder markers as scripts/check-secret-boundary.mjs.
const PLACEHOLDER = {
  "aws-access-key": /(?:EXAMPLE|1234567890)/u,
  "stripe-live-secret": /(?:xxxx|abcdefghijklmnop)/u,
};

// Reviewed historical findings. Each entry matches one rule, one path and one commit
// prefix. Reviewed 2026-12-06: .sops.yaml shows a "..." placeholder inside a comment;
// SOPS_AGE_GUIDE.md shows a 24-character fragment that decodes to 15 bytes, which is
// not a usable key (Ed25519 PKCS8 is 48 bytes). Neither is live material. A new
// finding, or any change to these entries, must be reviewed again. The aws entry is
// the first version of tests/secret-history-scan.test.mjs; it was rewritten to build
// the fixture at runtime, so the current file no longer contains it.
export const REVIEWED_FINDINGS = [
  { id: "private-key", file: "services/isabella/.sops.yaml", commit: "3e34bf68490d", reason: "placeholder '...' in comment" },
  { id: "private-key", file: "services/isabella/SOPS_AGE_GUIDE.md", commit: "3e34bf68490d", reason: "24-char fragment, not a key" },
  { id: "aws-access-key", file: "tests/secret-history-scan.test.mjs", commit: "3ccac03cf5a4", reason: "synthetic test fixture, not a credential" },
];

export function isReviewed(hit) {
  return REVIEWED_FINDINGS.some((entry) => entry.id === hit.id && entry.file === hit.file && hit.commit.startsWith(entry.commit));
}

export function scanAddedLine(line, meta) {
  const hits = [];
  for (const { id, pattern } of PATTERNS) {
    const match = line.match(pattern);
    if (!match) continue;
    if (PLACEHOLDER[id]?.test(match[0])) continue;
    hits.push({ id, ...meta });
  }
  return hits;
}

export function scanHistory(repoRoot) {
  return new Promise((resolvePromise, reject) => {
    const git = spawn("git", ["log", "--remotes", "-p", "-U0", "--no-color", "--format=@@C %H", "--diff-filter=AM"], { cwd: repoRoot });
    const stats = { commits: 0, addedLines: 0 };
    const hits = [];
    let carry = "";
    let commit = "";
    let file = "";
    let line = 0;
    let stderr = "";
    git.stdout.setEncoding("utf8");
    git.stderr.setEncoding("utf8");
    git.stderr.on("data", (chunk) => { stderr += chunk; });
    git.stdout.on("data", (chunk) => {
      const parts = (carry + chunk).split("\n");
      carry = parts.pop();
      for (const text of parts) {
        if (text.startsWith("@@C ")) { commit = text.slice(4); stats.commits += 1; continue; }
        if (text.startsWith("+++ ")) { file = text.slice(4).replace(/^b\//u, ""); continue; }
        const header = text.match(/^@@ -\S+ \+(\d+)/u);
        if (header) { line = Number(header[1]); continue; }
        if (text.startsWith("+") && !text.startsWith("+++")) {
          stats.addedLines += 1;
          hits.push(...scanAddedLine(text.slice(1), { commit: commit.slice(0, 12), file, line }));
          line += 1;
        }
      }
    });
    git.on("error", reject);
    git.on("close", (code) => {
      if (code !== 0) return reject(new Error(`git log failed (${code}): ${stderr.trim()}`));
      resolvePromise({ stats, hits });
    });
  });
}

if (import.meta.url === new URL(`file://${process.argv[1]}`).href || process.argv[1]?.endsWith("scan-secret-history.mjs")) {
  const root = resolve(process.argv[2] ?? process.cwd());
  try {
    const { stats, all } = await scanHistory(root).then((r) => ({ stats: r.stats, all: r.hits }));
    const hits = all.filter((hit) => !isReviewed(hit));
    const reviewed = all.length - hits.length;
    const byRule = {};
    for (const hit of hits) byRule[hit.id] = (byRule[hit.id] ?? 0) + 1;
    console.log(`History scan: ${stats.commits} commits, ${stats.addedLines} added lines, ${all.length} credential-shaped hits (${reviewed} reviewed, ${hits.length} open).`);
    if (Object.keys(byRule).length) console.log("Open by rule: " + JSON.stringify(byRule));
    for (const hit of hits) console.log(`  [${hit.id}] ${hit.commit} ${hit.file}:${hit.line}`);
    if (hits.length) { console.error("Open credential-shaped findings in history. Review, then rotate if live. Do not rewrite history without explicit approval."); process.exit(1); }
    console.log("History scan OK: no open credential-shaped findings in any remote branch.");
  } catch (error) {
    console.error(error.message);
    process.exit(2);
  }
}
