import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import test from "node:test";

const route = readFileSync(resolve(process.cwd(), "app/api/v1/admin/bootstrap/route.ts"), "utf8");

test("administrator bootstrap is rate-limited after identity and role checks", () => {
  const session = route.indexOf("getRequestSession(request.headers)");
  const role = route.indexOf("getAppRole(session.user.id)");
  const limiter = route.indexOf('scope: "admin-bootstrap"');
  const token = route.indexOf("const configuredToken");
  const compare = route.indexOf("matchesSecret(parsed.data.token, configuredToken)");

  assert.ok(session >= 0 && role > session && limiter > role && token > limiter && compare > token);
  assert.match(route, /limit:\s*5\b/);
  assert.match(route, /windowMs:\s*10 \* 60 \* 1000/);
  assert.match(route, /if \(rateLimited\) return rateLimited/);
});

test("bootstrap retains minimum token length and atomic one-time claim", () => {
  assert.match(route, /configuredToken\.length < 32/);
  assert.match(route, /isNull\(adminBootstrapState\.claimedAt\)/);
  assert.match(route, /returning\(\{ id: adminBootstrapState\.id \}\)/);
});
