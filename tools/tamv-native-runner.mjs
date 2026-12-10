#!/usr/bin/env node
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const crypto = require('node:crypto');
const { spawn, execFileSync } = require('node:child_process');
const root = process.cwd();
const outputRoot = path.resolve(root, process.env.TAMV_EVIDENCE_DIR || '.tamv/evidence');
if (outputRoot !== root && !outputRoot.startsWith(root + path.sep)) { console.error('Evidence path must remain inside repository root'); process.exit(2); }
const profiles = { quick: ['test'], validation: ['test','typecheck','standard:check','security:secrets'], full: ['test','typecheck','standard:check','security:secrets','build'] };
const profile = process.argv[2] || 'quick';
if (!Object.hasOwn(profiles, profile)) { console.error('Usage: node tools/tamv-native-runner.mjs [quick|validation|full]'); process.exit(2); }
const pm = process.env.TAMV_PACKAGE_MANAGER || 'pnpm';
const startedAt = new Date().toISOString();
const runId = startedAt.replace(/[:.]/g, '-') + '-' + process.pid;
const dir = path.join(outputRoot, runId);
fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
const hash = value => crypto.createHash('sha256').update(value).digest('hex');
function execute(script, index) {
 return new Promise(resolve => {
  const logPath = path.join(dir, String(index + 1).padStart(2, '0') + '-' + script.replace(/[^a-z0-9_-]/gi, '_') + '.log');
  const log = fs.createWriteStream(logPath, { flags: 'wx', mode: 0o600 });
  const child = spawn(pm, ['run', script], { cwd: root, env: { ...process.env, CI: '1', FORCE_COLOR: '0' }, shell: process.platform === 'win32', windowsHide: true, stdio: ['ignore','pipe','pipe'] });
  let launchError = null;
  const copy = chunk => { log.write(chunk); process.stdout.write(chunk); };
  child.stdout.on('data', copy); child.stderr.on('data', copy);
  child.on('error', error => { launchError = error.message; log.write('Launch error: ' + error.message + '\n'); });
  child.on('close', (code, signal) => log.end(() => {
   const bytes = fs.readFileSync(logPath);
   resolve({ script, exitCode: Number.isInteger(code) ? code : null, signal: signal || null, status: code === 0 ? 'passed' : 'failed', launchError, log: path.relative(root, logPath).split(path.sep).join('/'), logSha256: hash(bytes), logBytes: bytes.length });
  }));
 });
}
(async () => {
 const results = [];
 for (const [i, script] of profiles[profile].entries()) {
  console.log('\n[TAMV Native Runner] ' + script);
  const result = await execute(script, i); results.push(result);
  if (result.status !== 'passed') { console.error('Stopping after failed check: ' + script); break; }
 }
 let commit = process.env.GITHUB_SHA || null;
 if (!commit) { try { commit = execFileSync('git', ['rev-parse','HEAD'], { cwd: root, encoding: 'utf8', stdio: ['ignore','pipe','ignore'] }).trim(); } catch { commit = null; } }
 const finishedAt = new Date().toISOString();
 const report = { schema: 'tamv.native-test-evidence.v1', runId, profile, status: results.length === profiles[profile].length && results.every(r => r.status === 'passed') ? 'passed' : 'failed', startedAt, finishedAt, commit, platform: process.platform, architecture: process.arch, node: process.version, packageManager: pm, hostname: os.hostname(), plannedChecks: profiles[profile], completedChecks: results.length, results, note: 'Local execution evidence only; not a GitHub-hosted check or production-readiness certification.' };
 const bytes = Buffer.from(JSON.stringify(report, null, 2) + '\n');
 fs.writeFileSync(path.join(dir, 'report.json'), bytes, { flag: 'wx', mode: 0o600 });
 const digest = hash(bytes);
 const rows = results.map(r => '| ' + r.script + ' | ' + r.status + ' | ' + (r.exitCode === null ? 'launch error' : r.exitCode) + ' | ' + r.log + ' | ' + r.logSha256 + ' |');
 const md = ['# TAMV Native Test Evidence','','- Status: ' + report.status.toUpperCase(),'- Profile: ' + profile,'- Commit: ' + (commit || 'unknown'),'- Started: ' + startedAt,'- Finished: ' + finishedAt,'- Runtime: ' + process.version + ' / ' + process.platform + '-' + process.arch,'- Report SHA-256: ' + digest,'','| Check | Status | Exit | Log | Log SHA-256 |','|---|---|---:|---|---|',...rows,'','Local execution evidence only; only the listed checks are covered.',''].join('\n');
 fs.writeFileSync(path.join(dir, 'report.md'), md, { flag: 'wx', mode: 0o600 });
 fs.writeFileSync(path.join(dir, 'report.sha256'), digest + '  report.json\n', { flag: 'wx', mode: 0o600 });
 console.log('\n[TAMV Native Runner] ' + report.status.toUpperCase() + ' — ' + path.relative(root, dir));
 console.log('report.json SHA-256: ' + digest);
 process.exitCode = report.status === 'passed' ? 0 : 1;
})().catch(error => { console.error('TAMV runner fatal:', error); process.exitCode = 1; });
