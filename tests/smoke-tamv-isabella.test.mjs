import test from 'node:test';
import assert from 'node:assert/strict';
import { validateConfig } from '../scripts/smoke-tamv-isabella.mjs';
const base = { TAMV_EVOLUTION_REGISTRY_URL: 'https://tamv.example/api/v1/governance/evolution', TAMV_EVOLUTION_API_TOKEN: 'A'.repeat(48) };
test('requires URL and token', () => { assert.equal(validateConfig({}).length, 2); });
test('rejects short or unsupported token', () => { assert.ok(validateConfig({ ...base, TAMV_EVOLUTION_API_TOKEN: 'short' }).length); assert.ok(validateConfig({ ...base, TAMV_EVOLUTION_API_TOKEN: 'A'.repeat(47) + '/' }).length); });
test('requires HTTPS and exact route', () => { assert.ok(validateConfig({ ...base, TAMV_EVOLUTION_REGISTRY_URL: 'http://tamv.example/api/v1/governance/evolution' }).length); assert.ok(validateConfig({ ...base, TAMV_EVOLUTION_REGISTRY_URL: 'https://tamv.example/wrong' }).length); });
test('rejects credentials, query and fragment', () => { for (const url of ['https://u:p@tamv.example/api/v1/governance/evolution', 'https://tamv.example/api/v1/governance/evolution?x=1', 'https://tamv.example/api/v1/governance/evolution#x']) assert.ok(validateConfig({ ...base, TAMV_EVOLUTION_REGISTRY_URL: url }).length); });
test('requires Isabella admin token for proxy test', () => { const env = { ...base, ISABELLA_EVOLUTION_PROXY_URL: 'https://isabella.example/api/v1/integrations/tamv/evolution' }; assert.ok(validateConfig(env).length); assert.deepEqual(validateConfig({ ...env, GENESIS_ADMIN_API_TOKEN: 'admin' }), []); });
