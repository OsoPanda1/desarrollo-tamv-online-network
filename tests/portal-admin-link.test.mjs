import test from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"

const portal = readFileSync(new URL("../app/portal/page.tsx", import.meta.url), "utf8")

test("AI usage admin page is reachable from the portal overview for admins only", () => {
  assert.match(portal, /role === "admin" && <article>[\s\S]*href="\/portal\/administracion\/uso-ia"/)
  assert.match(portal, /Activity aria-hidden/)
})

test("the admin page itself keeps its session and admin-role guard", () => {
  const page = readFileSync(new URL("../app/portal/administracion/uso-ia/page.tsx", import.meta.url), "utf8")
  assert.match(page, /getAppRole\(session\.user\.id\) !== "admin"/)
})
