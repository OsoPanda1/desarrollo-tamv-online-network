import test from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8")

test("homepage states the three institutional principles above the two entry cards", () => {
  const source = read("components/tamv-institutional-site.tsx")
  assert.match(source, /Rigor epistemológico/)
  assert.match(source, /Conocimiento rastreable/)
  assert.match(source, /Cocreación con personas e inteligencias artificiales/)
  assert.ok(source.indexOf('className="tamv-posture"') < source.indexOf('className="tamv-vertical-grid"'))
})

test("entry card destinations are unchanged", () => {
  const source = read("components/tamv-institutional-site.tsx")
  assert.match(source, /href=\{english \? "\/estudio\?lang=en" : "\/estudio"\}/)
  assert.match(source, /href=\{english \? "\/comunidad\?lang=en" : "\/comunidad"\}/)
})

test("posture band has a responsive single-column rule", () => {
  assert.match(read("app/pearl.css"), /\.tamv-posture[\s\S]*max-width: 760px/)
})
