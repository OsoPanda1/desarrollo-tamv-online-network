import test from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"

const source = readFileSync(new URL("../components/visuals/video-capsule.tsx", import.meta.url), "utf8")

test("looping autoplay respects prefers-reduced-motion (WCAG 2.2.2)", () => {
  assert.match(source, /prefers-reduced-motion: reduce/)
  assert.match(source, /autoPlay=\{!reducedMotion\}/)
  assert.match(source, /loop=\{!reducedMotion\}/)
  assert.doesNotMatch(source, /^\s+autoPlay\s*$/m)
})

test("videos stay muted and offer native controls", () => {
  assert.match(source, /muted/)
  assert.match(source, /controls/)
})

test("each capsule offers a browser-speech summary control", () => {
  assert.match(source, /ListenButton text=\{`\$\{title\}\. \$\{summary\}`\}/)
})
