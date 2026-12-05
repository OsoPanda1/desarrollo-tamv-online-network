import test from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"

const page = readFileSync(new URL("../app/isabella/page.tsx", import.meta.url), "utf8")

test("gate results quoted from Genesis D2 are labelled as historical and not re-verified", () => {
  assert.match(page, /historical, not re-run for this page/)
  assert.match(page, /Reportado en el informe fuente, no reverificado aquí/)
  assert.match(page, /Reported as of the source report, not re-verified here/)
})

test("the heading no longer asserts a current PASS status", () => {
  assert.doesNotMatch(page, /Local quality gates: PASS/)
  assert.doesNotMatch(page, /Quality gates locales: PASS/)
})
