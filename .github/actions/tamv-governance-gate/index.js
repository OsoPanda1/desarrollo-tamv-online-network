'use strict';

const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

function parseBoolean(value) {
  return String(value ?? '').trim().toLowerCase() === 'true';
}

function canonicalJson(value) {
  if (Array.isArray(value)) return '[' + value.map(canonicalJson).join(',') + ']';
  if (value && typeof value === 'object') {
    return '{' + Object.keys(value).sort().map((key) =>
      JSON.stringify(key) + ':' + canonicalJson(value[key])
    ).join(',') + '}';
  }
  return JSON.stringify(value);
}

function evaluatePolicy({ capability, policy, approvalGranted, mode }) {
  if (!capability || typeof capability !== 'string' || capability.trim() !== capability) {
    return { decision: 'deny', reason: 'INVALID_CAPABILITY' };
  }
  if (!policy || typeof policy !== 'object' || Array.isArray(policy)) {
    return { decision: 'deny', reason: 'INVALID_POLICY' };
  }
  if (!Array.isArray(policy.allowedCapabilities) ||
      policy.allowedCapabilities.some((item) => typeof item !== 'string')) {
    return { decision: 'deny', reason: 'INVALID_ALLOWED_CAPABILITIES' };
  }
  const approvals = policy.requireApprovalFor ?? [];
  if (!Array.isArray(approvals) || approvals.some((item) => typeof item !== 'string')) {
    return { decision: 'deny', reason: 'INVALID_APPROVAL_POLICY' };
  }
  if (mode !== 'enforce' && mode !== 'dry-run') {
    return { decision: 'deny', reason: 'INVALID_MODE' };
  }
  if (!policy.allowedCapabilities.includes(capability)) {
    return { decision: mode === 'dry-run' ? 'would_deny' : 'deny', reason: 'CAPABILITY_NOT_ALLOWED' };
  }
  if (approvals.includes(capability) && !approvalGranted) {
    return { decision: mode === 'dry-run' ? 'would_deny' : 'deny', reason: 'HUMAN_APPROVAL_REQUIRED' };
  }
  return {
    decision: mode === 'dry-run' ? 'would_allow' : 'allow',
    reason: mode === 'dry-run' ? 'POLICY_MATCH_DRY_RUN' : 'POLICY_MATCH'
  };
}

function writeOutput(name, value) {
  if (process.env.GITHUB_OUTPUT) {
    fs.appendFileSync(process.env.GITHUB_OUTPUT, name + '=' + String(value) + '\n', { mode: 0o600 });
  }
}

function run() {
  const capability = process.env.INPUT_CAPABILITY ?? '';
  const mode = process.env.INPUT_MODE ?? 'enforce';
  let policy;
  try {
    policy = JSON.parse(process.env.INPUT_POLICY_JSON ?? '');
  } catch {
    policy = null;
  }

  const workspace = path.resolve(process.env.GITHUB_WORKSPACE || process.cwd());
  const auditDirectory = path.resolve(workspace, process.env.INPUT_AUDIT_DIRECTORY || '.tamv/audit');
  if (auditDirectory !== workspace && !auditDirectory.startsWith(workspace + path.sep)) {
    throw new Error('audit-directory must remain inside GITHUB_WORKSPACE');
  }

  const result = policy === null
    ? { decision: 'deny', reason: 'POLICY_JSON_PARSE_ERROR' }
    : evaluatePolicy({
        capability,
        policy,
        approvalGranted: parseBoolean(process.env.INPUT_APPROVAL_GRANTED),
        mode
      });

  const safe = (value) => String(value || 'unknown').replace(/[^a-zA-Z0-9_-]/g, '_');
  const receipt = {
    schema: 'tamv.governance-decision.v1',
    timestamp: new Date().toISOString(),
    repository: process.env.GITHUB_REPOSITORY || 'local',
    workflow: process.env.GITHUB_WORKFLOW || 'local',
    runId: safe(process.env.GITHUB_RUN_ID || 'local'),
    runAttempt: safe(process.env.GITHUB_RUN_ATTEMPT || '1'),
    actor: process.env.GITHUB_ACTOR || 'unknown',
    commit: process.env.GITHUB_SHA || 'unknown',
    ref: process.env.GITHUB_REF || 'unknown',
    capability,
    mode,
    approvalGranted: parseBoolean(process.env.INPUT_APPROVAL_GRANTED),
    decision: result.decision,
    reason: result.reason,
    policyDigest: policy === null ? null : crypto.createHash('sha256').update(canonicalJson(policy)).digest('hex')
  };
  const serialized = canonicalJson(receipt) + '\n';
  const digest = crypto.createHash('sha256').update(serialized).digest('hex');
  fs.mkdirSync(auditDirectory, { recursive: true, mode: 0o700 });
  const receiptName = 'decision-' + receipt.runId + '-' + receipt.runAttempt + '.json';
  const receiptPath = path.join(auditDirectory, receiptName);
  fs.writeFileSync(receiptPath, serialized, { encoding: 'utf8', mode: 0o600 });
  const relativePath = path.relative(workspace, receiptPath).split(path.sep).join('/');

  writeOutput('decision', result.decision);
  writeOutput('allowed', result.decision === 'allow');
  writeOutput('receipt-path', relativePath);
  writeOutput('receipt-sha256', digest);

  if (process.env.GITHUB_STEP_SUMMARY) {
    const clean = (value) => String(value).replace(/[`\r\n]/g, '');
    fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY,
      '### TAMV Governance Gate\n\n' +
      '- Capability: ' + clean(capability) + '\n' +
      '- Decision: **' + result.decision + '**\n' +
      '- Reason: ' + result.reason + '\n' +
      '- Receipt: ' + relativePath + '\n' +
      '- Receipt SHA-256: ' + digest + '\n',
      { mode: 0o600 });
  }

  console.log('[TAMV Governance Gate] ' + result.decision + ' (' + result.reason + ')');
  console.log('[TAMV Governance Gate] receipt=' + relativePath + ' sha256=' + digest);
  if (result.decision === 'deny' || result.decision === 'would_deny') process.exitCode = 1;
}

if (require.main === module) {
  try {
    run();
  } catch (error) {
    console.error('[TAMV Governance Gate] fatal:', error instanceof Error ? error.message : 'unknown error');
    process.exitCode = 1;
  }
}

module.exports = { canonicalJson, evaluatePolicy };
