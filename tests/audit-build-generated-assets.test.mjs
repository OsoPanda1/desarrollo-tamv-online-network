import { test } from "node:test"
import assert from "node:assert/strict"
import { readFileSync, existsSync } from "node:fs"
import { resolve } from "node:path"

const root = process.cwd()
const read = (path) => readFileSync(resolve(root, path), "utf8")

test("the build-generated public asset rule points at a generator that writes that exact path", () => {
  const audit = read("scripts/audit-repository-gaps.mjs")
  assert.match(audit, /BUILD_GENERATED_PUBLIC_ASSETS/)
  assert.match(audit, /"\/build-evidence\.json"/)
  const generator = "scripts/write-build-evidence.mjs"
  assert.ok(existsSync(resolve(root, generator)), "generator must exist")
  assert.ok(read(generator).includes("public/build-evidence.json"), "generator must write public/build-evidence.json")
})

test("the build pipeline regenerates the evidence file on every build", () => {
  const pkg = JSON.parse(read("package.json"))
  assert.match(pkg.scripts.build, /write-build-evidence\.mjs/)
})
