import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { test } from "node:test"

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8")

test("header groups links, actions and secondary tools so the desktop grid can place them", () => {
  const header = read("components/tamv-site-header.tsx")
  assert.match(header, /<div className="nav-links">/)
  assert.match(header, /<div className="nav-actions">/)
  assert.match(header, /<div className="nav-secondary">/)
  assert.ok(header.indexOf('className="nav-links"') < header.indexOf('className="nav-actions"'))
  assert.ok(header.indexOf('className="nav-actions"') < header.indexOf('className="nav-secondary"'))
  assert.match(header, /nav-portal nav-portal-primary/)
})

test("desktop header uses a symmetric three-column grid with the search centred", () => {
  const css = read("app/navigation.css")
  assert.match(css, /@media \(min-width: 1181px\)[\s\S]*grid-template-columns: minmax\(0, 1fr\) auto minmax\(0, 1fr\)/)
  assert.match(css, /"brand search actions"/)
  assert.match(css, /"links links links"/)
  assert.match(css, /"secondary secondary secondary"/)
  assert.match(css, /\.site-header \.header-search \{ grid-area: search; flex: none; width: 420px; justify-self: center; \}/)
})

test("both side tabs share width and height on desktop so they read as a pair", () => {
  const css = read("app/navigation.css")
  assert.match(css, /@media \(min-width: 761px\)\s*\{\s*\.navigation-rail-toggle \{ width: 52px; height: 250px; min-height: 250px;/)
  // The left tab reads bottom-to-top; the right reads top-to-bottom; both are vertically centred.
  assert.match(css, /\.navigation-rail-toggle-left \{[^}]*rotate\(180deg\)/)
  assert.match(css, /\.navigation-rail-toggle \{[^}]*top: 50%;/)
})

test("mobile keeps the existing dropdown: grouping wrappers are flattened there", () => {
  const css = read("app/navigation.css")
  assert.match(css, /\.nav-links,\s*\.nav-secondary \{ display: contents; \}/)
})
