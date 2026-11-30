#!/usr/bin/env node
import { pathToFileURL } from 'node:url';
const MAX_BODY = 1_048_576;
const TOKEN_RE = /^[A-Za-z0-9._~+-]+=*$/;
export function validateConfig(env) {
  const errors = [];
  for (const key of ['TAMV_EVOLUTION_REGISTRY_URL', 'TAMV_EVOLUTION_API_TOKEN']) if (!env[key]?.trim()) errors.push('Missing required environment variable: ' + key);
  if (env.TAMV_EVOLUTION_API_TOKEN && env.TAMV_EVOLUTION_API_TOKEN.length < 32) errors.push('TAMV_EVOLUTION_API_TOKEN must be at least 32 characters');
  if (env.TAMV_EVOLUTION_API_TOKEN && !TOKEN_RE.test(env.TAMV_EVOLUTION_API_TOKEN)) errors.push('TAMV_EVOLUTION_API_TOKEN contains unsupported characters');
  for (const [key, path] of [['TAMV_EVOLUTION_REGISTRY_URL', '/api/v1/governance/evolution'], ['ISABELLA_EVOLUTION_PROXY_URL', '/api/v1/integrations/tamv/evolution']]) {
    if (!env[key]) continue;
    try { const u = new URL(env[key]); if (u.protocol !== 'https:') errors.push(key + ' must use HTTPS'); if (u.username || u.password || u.search || u.hash) errors.push(key + ' must not contain credentials, query, or fragment'); if (u.pathname !== path) errors.push(key + ' must use path ' + path); }
    catch { errors.push(key + ' must be an absolute URL'); }
  }
  if (env.ISABELLA_EVOLUTION_PROXY_URL && !env.GENESIS_ADMIN_API_TOKEN) errors.push('GENESIS_ADMIN_API_TOKEN is required when testing the Isabella proxy');
  return errors;
}
async function fetchRegistry(url, headers, label) {
  const controller = new AbortController(); const timer = setTimeout(() => controller.abort(), 7000);
  try {
    const response = await fetch(url, { headers: { accept: 'application/json', ...headers }, redirect: 'error', signal: controller.signal });
    if (!response.ok) throw new Error(label + ': unexpected HTTP ' + response.status);
    if (!(response.headers.get('content-type') || '').toLowerCase().includes('application/json')) throw new Error(label + ': response is not JSON');
    const length = Number(response.headers.get('content-length') || 0); if (length > MAX_BODY) throw new Error(label + ': response exceeds 1 MiB');
    const body = await response.text(); if (Buffer.byteLength(body, 'utf8') > MAX_BODY) throw new Error(label + ': response exceeds 1 MiB');
    let payload; try { payload = JSON.parse(body); } catch { throw new Error(label + ': invalid JSON'); }
    const registry = payload?.registry ?? payload;
    if (!registry || typeof registry.schema_version !== 'string' || !Array.isArray(registry.systems)) throw new Error(label + ': expected schema_version and systems[]');
    const ids = registry.systems.map((x) => x?.id); if (ids.some((x) => typeof x !== 'string' || !x.trim())) throw new Error(label + ': empty or invalid system id');
    if (new Set(ids).size !== ids.length) throw new Error(label + ': duplicate system ids');
    return { status: response.status, schema: registry.schema_version, count: ids.length };
  } catch (e) { if (e?.name === 'AbortError') throw new Error(label + ': timed out after 7 seconds'); if (e instanceof TypeError) throw new Error(label + ': network, TLS, or redirect failure'); throw e; }
  finally { clearTimeout(timer); }
}
export async function run(env = process.env) {
  const errors = validateConfig(env); if (errors.length) { errors.forEach((e) => console.error('CONFIG ERROR: ' + e)); return 2; }
  try {
    const token = env.TAMV_EVOLUTION_API_TOKEN;
    const tamv = await fetchRegistry(env.TAMV_EVOLUTION_REGISTRY_URL, { authorization: 'Bearer ' + token }, 'TAMV');
    console.log('PASS TAMV: HTTP ' + tamv.status + '; schema=' + tamv.schema + '; systems=' + tamv.count);
    if (env.ISABELLA_EVOLUTION_PROXY_URL) {
      const isa = await fetchRegistry(env.ISABELLA_EVOLUTION_PROXY_URL, { authorization: 'Bearer ' + env.GENESIS_ADMIN_API_TOKEN }, 'Isabella');
      if (isa.schema !== tamv.schema || isa.count !== tamv.count) throw new Error('Isabella response does not match TAMV schema/system count');
      console.log('PASS Isabella: HTTP ' + isa.status + '; schema=' + isa.schema + '; systems=' + isa.count);
    } else console.log('SKIP Isabella: ISABELLA_EVOLUTION_PROXY_URL not configured');
    return 0;
  } catch (e) { console.error('FAIL smoke test: ' + (e instanceof Error ? e.message : 'unknown error')); return 1; }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) process.exitCode = await run();
