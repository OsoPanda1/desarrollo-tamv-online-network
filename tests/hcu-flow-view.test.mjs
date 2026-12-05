import test from "node:test"
import assert from "node:assert/strict"
import { readFileSync, existsSync } from "node:fs"

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8")

test("flow view component exists and is wired into the HCU experience", () => {
  assert.ok(existsSync(new URL("../components/hcu/hcu-flow-view.tsx", import.meta.url)))
  assert.match(read("components/hcu/hcu-experience.tsx"), /HcuFlowView graph=\{federationGraph\}/)
})

test("motion respects reduced-motion preferences in JS and CSS", () => {
  const view = read("components/hcu/hcu-flow-view.tsx")
  assert.match(view, /prefers-reduced-motion: reduce/)
  assert.match(view, /!reducedMotion && visibleLinks/)
  assert.match(read("components/hcu/hcu-flow-view.module.css"), /prefers-reduced-motion: reduce/)
})

test("conflicts and favorable links are distinguished by more than color", () => {
  const css = read("components/hcu/hcu-flow-view.module.css")
  assert.match(css, /linkConflict[^}]*stroke-dasharray/)
  const view = read("components/hcu/hcu-flow-view.tsx")
  assert.match(view, /inhibe \(conflicto\)/)
  assert.match(view, /inhibits \(conflict\)/)
})

test("view states that the data are synthetic hypotheses, not observations", () => {
  const view = read("components/hcu/hcu-flow-view.tsx")
  assert.match(view, /Supuestos sintéticos; no son datos observados/)
  assert.match(view, /Synthetic hypothesis inputs; not observed data/)
})

test("listen control is only offered where speech synthesis exists and never ships audio files", () => {
  const button = read("components/shared/listen-button.tsx")
  assert.match(button, /"speechSynthesis" in window/)
  assert.match(button, /if \(!supported\) return null/)
  assert.doesNotMatch(button, /\.mp3|\.wav|\.ogg/)
})

test("svg has accessible name and text alternative", () => {
  const view = read("components/hcu/hcu-flow-view.tsx")
  assert.match(view, /aria-labelledby="hcu-flow-title hcu-flow-desc"/)
  assert.match(view, /<details className=\{styles.table\}>/)
})
