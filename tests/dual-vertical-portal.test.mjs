import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import test from "node:test"

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8")

test("homepage exposes two distinct entry points above the institutional console", () => {
  const source = read("../components/tamv-institutional-site.tsx")
  assert.match(source, /tamv-vertical-selector/)
  assert.match(source, /href=\{english \? "\/estudio\?lang=en" : "\/estudio"\}/)
  assert.match(source, /href=\{english \? "\/comunidad\?lang=en" : "\/comunidad"\}/)
  assert.ok(source.indexOf("tamv-vertical-selector") < source.indexOf("<TamvSovereignConsole"))
})

test("study vertical links the evidence, governance, research and ecosystem areas", () => {
  const source = read("../app/estudio/page.tsx")
  for (const path of ["/atlas", "/hcu", "/enciclopedia", "/gobernanza", "/estandar", "/investigacion", "/fuentes", "/ecosistema"]) {
    assert.ok(source.includes(path), `missing study route: ${path}`)
  }
  assert.match(source, /no demuestra por sí sola/)
  assert.match(source, /Las siete federaciones/)
  for (const domain of ["Cognición", "Identidad", "Bóveda", "Gobernanza", "Persistencia", "Territorio", "Educación y cultura"]) assert.ok(source.includes(domain), `missing federation: ${domain}`)
})

test("open-source community provides project discovery, contribution and submission paths", () => {
  const source = read("../app/comunidad/page.tsx")
  for (const path of ["/ecosistema", "/desarrolladores", "/portal/propuestas/nueva", "/foro", "/estudio"]) {
    assert.ok(source.includes(path), `missing community route: ${path}`)
  }
  assert.match(source, /TAMV ONLINE NETWORK · COMMUNITY DEVS/)
  assert.match(source, /no afirma que exista un fondo automático/)
  assert.match(source, /no implica aceptación ni asignación automática de DOI/)
})

test("primary navigation and footer identify both verticals explicitly", () => {
  const nav = read("../lib/navigation.ts")
  const shell = read("../components/tamv-app-shell.tsx")
  assert.match(nav, /Estudio e investigación/)
  assert.match(nav, /Community Devs/)\n  assert.match(nav, /labelEs: "Community Devs", labelEn: "Community Devs"/)\n  assert.match(shell, /english \? "Community Devs" : "Community Devs"/)
  assert.match(shell, /localizedPath\("\/estudio"/)
  assert.match(shell, /localizedPath\("\/comunidad"/)
})


test("shared shell exposes both spaces and active-route semantics", () => {
  const shell = read("../components/tamv-app-shell.tsx")
  const study = read("../app/estudio/page.tsx")
  const community = read("../app/comunidad/page.tsx")
  const styles = read("../app/pearl.css")
  assert.match(shell, /tamv-vertical-switch/)
  assert.match(shell, /vertical === "study"/)
  assert.match(shell, /vertical === "community"/)
  assert.match(study, /vertical="study"/)
  assert.match(community, /vertical="community"/)
  assert.match(styles, /@media \(max-width: 680px\)/)
  assert.match(styles, /prefers-reduced-motion: reduce/)
})


test("homepage selector preserves heading hierarchy and names Community Devs", () => {
  const source = read("../components/tamv-institutional-site.tsx")
  const styles = read("../app/pearl.css")
  assert.match(source, /<h2 id="tamv-vertical-title">/)
  assert.match(source, /02 \/ COMMUNITY DEVS/)\n  assert.match(source, /Investigación, evidencia y arquitectura/)\n  assert.doesNotMatch(source, /Instituto, evidencia y arquitectura/)
  assert.match(styles, /\.tamv-vertical-heading h2/)
})
