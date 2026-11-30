#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

export const LEDGER_SCHEMA = "tamv-ledger-integrity/v1";
const SHA256 = /^[a-f0-9]{64}$/u;
const STATES = new Set(["PENDING", "IN_PROGRESS", "RECONCILING", "COMMITTED", "REJECTED", "MANUAL_REVIEW"]);
const EVENT_TYPES = new Set(["CREATED", "STARTED", "COMMITTED", "REJECTED", "RECONCILIATION_REQUIRED", "MANUAL_REVIEW"]);

function iso(value) {
  const date = value instanceof Date ? value : new Date(value);
  return Number.isFinite(date.getTime()) ? date.toISOString() : null;
}

function checkOperation(operation, events, errors) {
  const id = operation.operation_id;
  const prefix = `operation ${id}`;
  if (!STATES.has(operation.state)) errors.push(`${prefix}: invalid state`);
  if (!Number.isSafeInteger(operation.version) || operation.version < 1) errors.push(`${prefix}: invalid version`);
  if (!SHA256.test(operation.request_digest ?? "")) errors.push(`${prefix}: invalid request_digest`);
  const committed = operation.state === "COMMITTED";
  if (committed !== (typeof operation.result_digest === "string" && SHA256.test(operation.result_digest))) {
    errors.push(`${prefix}: result_digest does not match state`);
  }
  if (committed !== (iso(operation.committed_at) !== null)) errors.push(`${prefix}: committed_at does not match state`);
  if (!iso(operation.created_at)) errors.push(`${prefix}: invalid created_at`);
  if (!iso(operation.updated_at)) errors.push(`${prefix}: invalid updated_at`);
  if (!Array.isArray(events) || events.length === 0) {
    errors.push(`${prefix}: no events`);
    return;
  }
  let previous = null;
  for (const [index, event] of events.entries()) {
    const eventPrefix = `${prefix} event ${index + 1}`;
    if (event.operation_version !== index + 1) errors.push(`${eventPrefix}: version is not sequential`);
    if (!EVENT_TYPES.has(event.event_type)) errors.push(`${eventPrefix}: invalid event_type`);
    if (!STATES.has(event.to_state)) errors.push(`${eventPrefix}: invalid to_state`);
    if (index === 0) {
      if (event.from_state !== null) errors.push(`${eventPrefix}: first event must not have from_state`);
      if (event.previous_event_hash !== null) errors.push(`${eventPrefix}: first event must not have previous_event_hash`);
      if (event.to_state !== "PENDING" || event.event_type !== "CREATED") errors.push(`${eventPrefix}: first event must create PENDING`);
    } else {
      if (event.from_state !== previous.to_state) errors.push(`${eventPrefix}: from_state does not match predecessor`);
      if (event.previous_event_hash !== previous.event_hash) errors.push(`${eventPrefix}: previous_event_hash does not match predecessor`);
    }
    if (!SHA256.test(event.event_hash ?? "")) errors.push(`${eventPrefix}: invalid event_hash`);
    if (event.to_state === "COMMITTED" && !SHA256.test(event.result_digest ?? "")) errors.push(`${eventPrefix}: COMMITTED event lacks result_digest`);
    if (event.to_state !== "COMMITTED" && event.result_digest !== null && event.result_digest !== undefined) errors.push(`${eventPrefix}: non-COMMITTED event carries result_digest`);
    if (!iso(event.observed_at)) errors.push(`${eventPrefix}: invalid observed_at`);
    previous = event;
  }
  const latest = events[events.length - 1];
  if (latest.operation_version !== operation.version) errors.push(`${prefix}: latest event version does not match operation`);
  if (latest.to_state !== operation.state) errors.push(`${prefix}: latest event state does not match operation`);
  if (latest.event_hash !== operation.last_event_hash && operation.last_event_hash !== undefined) {
    errors.push(`${prefix}: latest event hash does not match recorded head`);
  }
}

export function verifyLedgerSnapshot(snapshot, manifest = null) {
  const errors = [];
  if (!snapshot || typeof snapshot !== "object" || !Array.isArray(snapshot.operations) || !Array.isArray(snapshot.events)) {
    return { schemaVersion: LEDGER_SCHEMA, ok: false, operations: 0, events: 0, errors: ["snapshot must include operations and events arrays"] };
  }
  const ids = new Set();
  for (const operation of snapshot.operations) {
    if (!operation || typeof operation !== "object" || typeof operation.operation_id !== "string") {
      errors.push("operation without operation_id");
      continue;
    }
    if (ids.has(operation.operation_id)) errors.push(`duplicate operation ${operation.operation_id}`);
    ids.add(operation.operation_id);
  }
  const eventsByOperation = new Map();
  for (const event of snapshot.events) {
    if (!event || typeof event !== "object" || typeof event.operation_id !== "string") {
      errors.push("event without operation_id");
      continue;
    }
    if (!ids.has(event.operation_id)) errors.push(`event references unknown operation ${event.operation_id}`);
    if (!eventsByOperation.has(event.operation_id)) eventsByOperation.set(event.operation_id, []);
    eventsByOperation.get(event.operation_id).push(event);
  }
  for (const operation of snapshot.operations) {
    if (operation && typeof operation.operation_id === "string") {
      const events = (eventsByOperation.get(operation.operation_id) ?? []).sort((a, b) => a.operation_version - b.operation_version);
      checkOperation(operation, events, errors);
    }
  }

  if (manifest && typeof manifest === "object") {
    if (Number.isSafeInteger(manifest.operations) && manifest.operations !== snapshot.operations.length) {
      errors.push(`manifest operations ${manifest.operations} != snapshot ${snapshot.operations.length}`);
    }
    if (Number.isSafeInteger(manifest.events) && manifest.events !== snapshot.events.length) {
      errors.push(`manifest events ${manifest.events} != snapshot ${snapshot.events.length}`);
    }
    if (manifest.lastEventHashByOperation && typeof manifest.lastEventHashByOperation === "object") {
      for (const [operationId, expected] of Object.entries(manifest.lastEventHashByOperation)) {
        const events = (eventsByOperation.get(operationId) ?? []).sort((a, b) => a.operation_version - b.operation_version);
        const actual = events.at(-1)?.event_hash ?? null;
        if (actual !== expected) errors.push(`manifest head mismatch for ${operationId}`);
      }
    }
  }

  return {
    schemaVersion: LEDGER_SCHEMA,
    ok: errors.length === 0,
    operations: snapshot.operations.length,
    events: snapshot.events.length,
    errors,
  };
}

export function selfTest() {
  const digest = (letter) => letter.repeat(64);
  const valid = {
    operations: [{
      operation_id: "op-demo-001",
      state: "COMMITTED",
      version: 3,
      request_digest: digest("a"),
      result_digest: digest("b"),
      created_at: "2026-11-30T12:00:00.000Z",
      updated_at: "2026-11-30T12:00:01.000Z",
      committed_at: "2026-11-30T12:00:01.000Z",
    }],
    events: [
      { operation_id: "op-demo-001", operation_version: 1, event_type: "CREATED", from_state: null, to_state: "PENDING", result_digest: null, previous_event_hash: null, event_hash: digest("c"), observed_at: "2026-11-30T12:00:00.000Z" },
      { operation_id: "op-demo-001", operation_version: 2, event_type: "STARTED", from_state: "PENDING", to_state: "IN_PROGRESS", result_digest: null, previous_event_hash: digest("c"), event_hash: digest("d"), observed_at: "2026-11-30T12:00:00.500Z" },
      { operation_id: "op-demo-001", operation_version: 3, event_type: "COMMITTED", from_state: "IN_PROGRESS", to_state: "COMMITTED", result_digest: digest("b"), previous_event_hash: digest("d"), event_hash: digest("e"), observed_at: "2026-11-30T12:00:01.000Z" },
    ],
  };
  const broken = structuredClone(valid);
  broken.events[2].previous_event_hash = digest("f");
  broken.operations[0].result_digest = null;
  return {
    valid: verifyLedgerSnapshot(valid, { operations: 1, events: 3, lastEventHashByOperation: { "op-demo-001": digest("e") } }),
    broken: verifyLedgerSnapshot(broken),
  };
}

async function readSnapshot() {
  const { Client } = await import("pg");
  const client = new Client({ connectionString: process.env.DATABASE_URL, connectionTimeoutMillis: 10_000 });
  await client.connect();
  try {
    const operations = await client.query({
      text: `SELECT operation_id, state, version, request_digest, result_digest, created_at, updated_at, committed_at
             FROM public.governance_operations ORDER BY operation_id`,
      query_timeout: 15_000,
    });
    const events = await client.query({
      text: `SELECT operation_id, operation_version, event_type, from_state, to_state, result_digest,
                    previous_event_hash, event_hash, observed_at
             FROM public.governance_operation_events ORDER BY operation_id, operation_version`,
      query_timeout: 15_000,
    });
    return { operations: operations.rows, events: events.rows };
  } finally {
    await client.end();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const manifestIndex = process.argv.indexOf("--manifest");
  const manifestPath = manifestIndex >= 0 ? process.argv[manifestIndex + 1] : null;
  if (process.argv.includes("--self-test")) {
    const result = selfTest();
    const ok = result.valid.ok && !result.broken.ok && result.broken.errors.length >= 2;
    console.log(JSON.stringify({ ok, valid: result.valid, brokenErrors: result.broken.errors }, null, 2));
    if (!ok) process.exitCode = 1;
  } else if (!process.env.DATABASE_URL) {
    console.error("DATABASE_URL is required. This check is read-only and never fabricates a ledger snapshot.");
    process.exitCode = 1;
  } else {
    try {
      const manifest = manifestPath ? JSON.parse(readFileSync(resolve(process.cwd(), manifestPath), "utf8")) : null;
      const report = verifyLedgerSnapshot(await readSnapshot(), manifest);
      console.log(JSON.stringify(report, null, 2));
      if (!report.ok) process.exitCode = 1;
    } catch (error) {
      console.error(`Ledger integrity check failed: ${error.message}`);
      process.exitCode = 1;
    }
  }
}
