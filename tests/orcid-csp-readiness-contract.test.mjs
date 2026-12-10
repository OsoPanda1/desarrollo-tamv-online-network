import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import test from "node:test"

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8")

test("ORCID CSP readiness: all official Repository Systems criteria remain individually tracked", () => {
  const matrix = read("../docs/architecture/orcid-csp-readiness.md")
  for (let criterion = 1; criterion <= 11; criterion += 1) {
    assert.match(matrix, new RegExp("^\\| " + criterion + " \\|", "m"), "missing official criterion " + criterion)
  }
  assert.match(matrix, /TAMV is not an ORCID Certified Service Provider/)
  assert.match(matrix, /Specified ≠ implemented ≠ tested ≠ production ≠ certified/)
  assert.match(matrix, /ORCID sign-in\/sign-up/)
  assert.match(matrix, /multi-tenant credential vault/)
})

test("ORCID unauthenticated display: official asset gap remains a visible preflight blocker", () => {
  const preflight = read("../scripts/orcid-csp-preflight.mjs")
  const badge = read("../components/orcid/orcid-id-badge.tsx")
  assert.match(preflight, /unauthenticated_display_icon/)
  assert.match(preflight, /orcid-id-icon-unauthenticated\.svg/)
  assert.match(badge, /authenticated \?\? false/)
  assert.match(badge, /unauthenticated/)
})

test("ORCID profile import: route is session-bound, read-only and requires active OAuth connection", () => {
  const route = read("../app/api/v1/orcid/profile/import/route.ts")
  assert.match(route, /isSameOriginRequest/)
  assert.match(route, /getRequestSession/)
  assert.match(route, /connection\.status !== "active"/)
  assert.match(route, /loadOrcidConfig\(process\.env/)
  assert.match(route, /fetchOrcidPublicRecord\(connection\.orcid, \{ baseUrl: config\.config\.publicApiBaseUrl \}\)/)
  assert.match(route, /persisted: false/)
  assert.match(route, /verificationStatusChanged: false/)
  assert.doesNotMatch(route, /\.update\(researcherProfiles\)/)
})

test("ORCID profile import: profile UI requires a user action to apply and separately save suggestions", () => {
  const form = read("../components/portal/profile-form.tsx")
  assert.match(form, /Consultar sugerencias ORCID/)
  assert.match(form, /Aplicar sugerencias al formulario/)
  assert.match(form, /Guardar perfil/)
  assert.match(form, /Aún sin guardar|aún sin guardar/i)
})
