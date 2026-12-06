import assert from "node:assert/strict"
import { existsSync, readFileSync } from "node:fs"
import { test } from "node:test"

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8")

test("homepage renders the one-minute briefing, three pillars and the synthetic sandbox", () => {
  const home = read("components/tamv-institutional-site.tsx")
  assert.match(home, /import \{ TamvHomeBriefing, TamvHomePillars \} from "\.\/tamv-home-briefing"/)
  assert.match(home, /import \{ TamvTerritorialSandbox \} from "\.\/tamv-territorial-sandbox"/)
  assert.match(home, /<TamvHomeBriefing locale=\{locale\} \/>/)
  assert.match(home, /<TamvHomePillars locale=\{locale\} \/>/)
  assert.match(home, /<TamvTerritorialSandbox locale=\{locale\} \/>/)
  // The briefing must come before the study/community selector, the pillars inside it.
  assert.ok(home.indexOf("<TamvHomeBriefing") < home.indexOf('className="tamv-vertical-selector"'))
  assert.ok(home.indexOf("<TamvHomePillars") < home.indexOf('className="tamv-vertical-bridge"'))
})

test("pillars only link to routes that exist in the app", () => {
  const pillars = read("components/tamv-home-briefing.tsx")
  const hrefs = [...pillars.matchAll(/href: "(\/[^"]+)"/g)].map((match) => match[1])
  assert.ok(hrefs.length >= 9, "expected the three pillars to expose their links")
  for (const href of new Set(hrefs)) {
    const file = `app${href}/page.tsx`
    assert.ok(existsSync(new URL(`../${file}`, import.meta.url)), `pillar links to a route without a page: ${href}`)
  }
})

test("glossary tooltips are keyboard reachable and use CSS, not client state", () => {
  const briefing = read("components/tamv-home-briefing.tsx")
  assert.match(briefing, /tabIndex=\{0\}/)
  assert.match(briefing, /role="tooltip"/)
  assert.doesNotMatch(briefing, /"use client"/)
  assert.match(read("app/pearl.css"), /\.tamv-term:focus-visible \.tamv-term-tip/)
})

test("the territorial sandbox labels its values as synthetic and reads no sensors", () => {
  const sandbox = read("components/tamv-territorial-sandbox.tsx")
  assert.match(sandbox, /^"use client"/)
  assert.match(sandbox, /datos sintéticos/i)
  assert.match(sandbox, /No son mediciones de Mineral del Monte/)
  assert.match(sandbox, /no hay sensores ni cámaras conectados/)
  assert.doesNotMatch(sandbox, /fetch\(|WebSocket|EventSource|navigator\.geolocation/)
})

test("the alliances page discloses unsigned status and assigns no sustainability percentages", () => {
  const alliances = read("app/alianzas/page.tsx")
  assert.match(alliances, /Solo se muestran convenios firmados|only signed agreements|Only signed/i)
  assert.match(alliances, /no asigna porcentajes/)
  assert.match(alliances, /no publica ningún convenio|No agreement, adhesion or third-party endorsement is published/)
  assert.doesNotMatch(alliances, /\d+\s?%/, "the alliances page must not publish percentages")
  assert.match(alliances, /generateMetadata/)
})
