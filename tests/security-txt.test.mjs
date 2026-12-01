import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const text = readFileSync(new URL("../public/.well-known/security.txt", import.meta.url), "utf8");

function fields(content) {
  const map = new Map();
  for (const line of content.split(/\r?\n/u)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const separator = trimmed.indexOf(":");
    if (separator < 0) continue;
    const key = trimmed.slice(0, separator).trim().toLowerCase();
    const value = trimmed.slice(separator + 1).trim();
    map.set(key, [...(map.get(key) ?? []), value]);
  }
  return map;
}

test("security.txt declara los campos obligatorios de RFC 9116", () => {
  const parsed = fields(text);
  assert.ok(parsed.has("contact"), "falta Contact");
  assert.ok(parsed.has("expires"), "falta Expires");
  assert.ok(parsed.has("canonical"), "falta Canonical");
  assert.ok(parsed.has("policy"), "falta Policy");
});

test("security.txt sólo publica canales HTTPS y una caducidad futura", () => {
  const parsed = fields(text);
  for (const value of [...(parsed.get("contact") ?? []), ...(parsed.get("canonical") ?? []), ...(parsed.get("policy") ?? [])]) {
    assert.match(value, /^https:\/\//u, `${value} no usa HTTPS`);
  }
  const expires = parsed.get("expires")?.[0] ?? "";
  const timestamp = Date.parse(expires);
  assert.ok(Number.isFinite(timestamp), "Expires no es una fecha válida");
  assert.ok(timestamp > Date.now(), "Expires debe estar en el futuro");
  assert.ok(timestamp - Date.now() < 366 * 24 * 60 * 60 * 1000, "Expires no debe superar un año");
});

test("security.txt no contiene marcadores de plantilla ni credenciales", () => {
  assert.doesNotMatch(text, /replace-with|example\.com|TODO|FIXME/iu);
  assert.doesNotMatch(text, /(?:ghp|gho|ghs)_[A-Za-z0-9]{20,}|sk_live_[A-Za-z0-9]{20,}/u);
});
