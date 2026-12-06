import assert from "node:assert/strict"
import { existsSync, readFileSync, statSync } from "node:fs"
import { test } from "node:test"

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8")

test("the TAMV emblem ships as an optimised public asset", () => {
  const path = new URL("../public/brand/tamv-emblem.jpg", import.meta.url)
  assert.ok(existsSync(path), "public/brand/tamv-emblem.jpg must exist")
  assert.ok(statSync(path).size < 500_000, "emblem must stay under 500 KB for the homepage")
})

test("the emblem sits in the first-screen briefing with bilingual alt text", () => {
  const briefing = read("components/tamv-home-briefing.tsx")
  assert.match(briefing, /src="\/brand\/tamv-emblem\.jpg"/)
  assert.match(briefing, /width=\{1600\}/)
  assert.match(briefing, /height=\{900\}/)
  assert.match(briefing, /alt=\{english/)
  assert.match(briefing, /loading="lazy"/)
  assert.match(briefing, /className="container tamv-briefing-grid"/)
})

test("the homepage visibility rule keeps the explicit entry sections visible", () => {
  const css = read("app/globals.css")
  for (const selector of [".tamv-briefing", ".tamv-vertical-selector", ".hcu-launch-section", ".tamv-sandbox", '[aria-labelledby="tamv-visual-systems-title"]']) {
    assert.ok(css.includes(`:not(${selector})`), `visibility rule must exclude ${selector}`)
  }
})

test("the emblem layout collapses to one column on small screens", () => {
  const css = read("app/pearl.css")
  assert.match(css, /\.tamv-briefing-grid \{[\s\S]*grid-template-columns: minmax\(0, 1fr\) minmax\(0, 1\.05fr\)/)
  assert.match(css, /@media \(max-width: 900px\) \{\s*\.tamv-briefing-grid \{ grid-template-columns: minmax\(0, 1fr\); \}/)
})
