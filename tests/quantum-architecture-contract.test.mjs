import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import test from "node:test"

import {
  ACCEPTANCE_GATES,
  CRYPTO_RULES,
  DEFENSE_PIPELINE,
  EVIDENCE_RULES,
  JURISDICTION_UPDATES,
  LIMITS,
  MODULE_DECISIONS,
  P0_BLOCKERS,
  PQC_ROUTE,
  QUANTUM_ASSESSMENT,
  QUANTUM_TECH,
  REFERENCES,
  TARGET_ARCHITECTURE,
  VERIFICATION_LEVELS,
} from "../lib/architecture/quantum-readiness.ts"

const read = (path) => readFileSync(path, "utf8")
const page = read("app/arquitectura/cuantica/page.tsx")
const css = read("app/arquitectura/cuantica/page.css")
const architecturePage = read("app/arquitectura/page.tsx")
const sitemap = read("app/sitemap.ts")
const navigation = read("lib/navigation.ts")

test("quantum assessment is a public draft with the five verification levels", () => {
  assert.equal(QUANTUM_ASSESSMENT.id, "TAMV-ARQ-PQC")
  assert.equal(QUANTUM_ASSESSMENT.status, "public-draft")
  assert.equal(QUANTUM_ASSESSMENT.reviewDate, "2026-11-28")
  assert.equal(VERIFICATION_LEVELS.length, 5)
  assert.deepEqual(
    VERIFICATION_LEVELS.map((level) => level.id),
    ["declared", "implemented", "tested", "deployed", "verified"],
  )
  for (const level of VERIFICATION_LEVELS) {
    assert.ok(level.evidence.es.length > 0 && level.evidence.en.length > 0)
    assert.ok(level.insufficient.es.length > 0 && level.insufficient.en.length > 0)
  }
})

test("module disposition, PQC route, blockers and gates keep their declared counts", () => {
  assert.equal(TARGET_ARCHITECTURE.length, 12)
  assert.equal(MODULE_DECISIONS.length, 11)
  assert.equal(CRYPTO_RULES.length, 6)
  assert.equal(PQC_ROUTE.length, 5)
  assert.equal(QUANTUM_TECH.length, 6)
  assert.equal(EVIDENCE_RULES.length, 4)
  assert.equal(DEFENSE_PIPELINE.length, 7)
  assert.equal(P0_BLOCKERS.length, 5)
  assert.equal(ACCEPTANCE_GATES.length, 7)
  assert.equal(JURISDICTION_UPDATES.length, 3)
  assert.equal(REFERENCES.length, 14)
})

test("PQC is separated from quantum computing and from mock implementations", () => {
  const corpus = JSON.stringify({
    QUANTUM_ASSESSMENT,
    PQC_ROUTE,
    QUANTUM_TECH,
    LIMITS,
    MODULE_DECISIONS,
  })
  assert.match(corpus, /ML-KEM/)
  assert.match(corpus, /ML-DSA/)
  assert.match(corpus, /SLH-DSA/)
  assert.match(corpus, /FIPS 203/)
  assert.match(corpus, /IR 8547/)
  assert.match(corpus, /hardware clásico|classical hardware/)
  assert.match(corpus, /MOCK/)
  assert.match(corpus, /simulador|simulator/)
  assert.doesNotMatch(corpus, /PQC implementada y certificada|production-ready PQC/i)
})

test("jurisdiction updates correct revoked or superseded sources", () => {
  const corpus = JSON.stringify(JURISDICTION_UPDATES)
  assert.match(corpus, /14110/)
  assert.match(corpus, /14148/)
  assert.match(corpus, /LFPDPPP/)
  assert.match(corpus, /2026\/1744/)
  assert.match(corpus, /27 de julio de 2026|27 July 2026/)
})

test("page renders the shell, locale switch, all sections and the report boundaries", () => {
  for (const token of [
    "TamvAppShell",
    "LanguageSwitch",
    "PageIntro",
    'id="niveles"',
    'id="destino"',
    'id="modulos"',
    'id="identidad"',
    'id="pqc"',
    'id="cuantica"',
    'id="evidencia"',
    'id="defensa"',
    'id="bloqueos"',
    'id="hoja-de-ruta"',
    'id="jurisdicciones"',
    'id="referencias"',
    'id="limites"',
    "no auditoría de código",
  ]) {
    assert.ok(page.includes(token), `missing page token: ${token}`)
  }
  assert.match(page, /href=\{localizedPath\("\/arquitectura", locale\)\}/)
  assert.ok(LIMITS.some((limit) => /No se ejecutó el código/.test(limit.es)))
  assert.ok(LIMITS.some((limit) => /MOCK/.test(limit.es)))
})

test("assessment is discoverable from the architecture register, navigation and the sitemap", () => {
  assert.match(architecturePage, /localizedPath\("\/arquitectura\/cuantica", locale\)/)
  assert.match(architecturePage, /PQC no es una computadora cuántica|PQC is not a quantum computer/)
  assert.match(navigation, /href: "\/arquitectura\/cuantica"/)
  assert.match(sitemap, /"\/arquitectura\/cuantica"/)
})

test("assessment styles cover narrow screens, focus and reduced motion", () => {
  for (const token of [
    ".quantum-status-card",
    ".quantum-levels",
    ".quantum-table",
    ".quantum-blockers",
    ":focus-visible",
    "@media (max-width: 900px)",
    "@media (max-width: 760px)",
    "@media (max-width: 520px)",
    "@media (max-width: 360px)",
    "@media (prefers-reduced-motion: reduce)",
  ]) {
    assert.ok(css.includes(token), `missing style token: ${token}`)
  }
})
