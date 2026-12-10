'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { canonicalJson, evaluatePolicy } = require('../index.js');

const policy = { allowedCapabilities: ['test', 'publish'], requireApprovalFor: ['publish'] };

test('allows explicitly permitted capability', () => {
  assert.equal(evaluatePolicy({ capability: 'test', policy, approvalGranted: false, mode: 'enforce' }).decision, 'allow');
});
test('denies unlisted capability', () => {
  assert.equal(evaluatePolicy({ capability: 'deploy', policy, approvalGranted: true, mode: 'enforce' }).decision, 'deny');
});
test('requires human approval for protected capability', () => {
  assert.equal(evaluatePolicy({ capability: 'publish', policy, approvalGranted: false, mode: 'enforce' }).reason, 'HUMAN_APPROVAL_REQUIRED');
});
test('allows protected capability only with approval', () => {
  assert.equal(evaluatePolicy({ capability: 'publish', policy, approvalGranted: true, mode: 'enforce' }).decision, 'allow');
});
test('dry-run never grants permission', () => {
  assert.equal(evaluatePolicy({ capability: 'test', policy, approvalGranted: false, mode: 'dry-run' }).decision, 'would_allow');
});
test('rejects malformed policy and mode', () => {
  assert.equal(evaluatePolicy({ capability: 'test', policy: {}, approvalGranted: true, mode: 'enforce' }).decision, 'deny');
  assert.equal(evaluatePolicy({ capability: 'test', policy, approvalGranted: true, mode: 'execute' }).reason, 'INVALID_MODE');
});
test('canonical JSON is stable across key order', () => {
  assert.equal(canonicalJson({ z: 1, a: { d: 2, b: 3 } }), '{"a":{"b":3,"d":2},"z":1}');
});
