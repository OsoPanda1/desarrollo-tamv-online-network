import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import test from "node:test";

const SOURCES = [
  "README.md",
  "docs/README.md",
  "docs/overview/technical-reference.md",
  "docs/history/unificacion-hub-2026-11-23.md",
  "UNIFICACION-HUB.md",
];

function localMarkdownLinks(sourcePath) {
  const source = resolve(process.cwd(), sourcePath);
  const markdown = readFileSync(source, "utf8");
  const links = [];

  for (const match of markdown.matchAll(/!?\[[^\]]*\]\(([^)]+)\)/gu)) {
    let target = match[1].trim();
    if (target.startsWith("<")) {
      const close = target.indexOf(">");
      if (close >= 0) target = target.slice(1, close);
    } else {
      target = target.split(/\s+/u)[0];
    }

    if (!target || /^(?:https?:|mailto:|tel:|data:|javascript:|#)/iu.test(target)) continue;
    target = decodeURIComponent(target.split("#", 1)[0].split("?", 1)[0]);
    if (!target) continue;
    links.push({ target, resolved: resolve(dirname(source), target) });
  }

  return links;
}

test("canonical documentation navigation has no broken local Markdown links", () => {
  const failures = [];
  for (const sourcePath of SOURCES) {
    for (const link of localMarkdownLinks(sourcePath)) {
      if (!existsSync(link.resolved)) failures.push(`${sourcePath}: "${link.target}" -> ${link.resolved}`);
    }
  }
  assert.deepEqual(failures, [], `Broken documentation links:\n${failures.join("\n")}`);
});
