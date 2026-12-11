import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import process from "node:process";
import pg from "pg";
import { encodeFloat32LE, encodeFloat64LE } from "../lib/pat/codec.ts";
import { encryptPatBytes, encryptPatText, loadPatStorageEncryptionKey } from "../lib/pat/crypto.ts";

const { Pool } = pg;

function sha256(bytes) {
  return createHash("sha256").update(bytes).digest("hex");
}
function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}
function requireString(value, name) {
  if (typeof value !== "string" || value.trim() === "") throw new Error(name + " is required");
  return value.trim();
}
function matrixFromRows(rows) {
  if (!Array.isArray(rows) || rows.length === 0 || !Array.isArray(rows[0]) || rows[0].length === 0) throw new Error("map.matrix must be non-empty");
  const cols = rows[0].length;
  if (!rows.every((row) => Array.isArray(row) && row.length === cols && row.every((item) => typeof item === "number" && Number.isFinite(item)))) {
    throw new Error("map.matrix must be a finite rectangular numeric matrix");
  }
  const flat = rows.flat();
  return { rows: rows.length, cols, bytes: encodeFloat64LE({ rows: rows.length, cols, data: Float64Array.from(flat) }), };
}
function exitWith(message) {
  throw new Error("PAT_IMPORT_ERROR: " + message);
}

const input = process.argv[2];
if (!input) exitWith("Usage: pnpm pat:import <bundle.json>");
const raw = await readFile(input, "utf8");
const bundle = JSON.parse(raw);
if (!isRecord(bundle)) exitWith("Bundle must be a JSON object");

const domain = requireString(bundle.domain, "domain");
const anchor = bundle.anchor;
const corpus = bundle.corpus;
const encoder = bundle.textEncoder;
const map = bundle.map;
if (!isRecord(anchor) || !isRecord(corpus) || !isRecord(encoder) || !isRecord(map)) exitWith("anchor, corpus, textEncoder and map are required");

const keyResult = loadPatStorageEncryptionKey(process.env);
if (!keyResult.ok) exitWith(keyResult.reason === "not_configured" ? "PAT_STORAGE_ENCRYPTION_KEY is not configured" : "PAT_STORAGE_ENCRYPTION_KEY is invalid");
if (!process.env.DATABASE_URL) exitWith("DATABASE_URL is not configured");

const anchorId = requireString(anchor.id, "anchor.id");
const corpusId = requireString(corpus.id, "corpus.id");
const encoderId = requireString(encoder.id, "textEncoder.id");
const mapId = requireString(map.id, "map.id");
const matrix = matrixFromRows(map.matrix);
if (matrix.rows <= 0 || matrix.cols <= 0) exitWith("map matrix dimensions invalid");
if (Number(anchor.dim) !== matrix.cols || Number(encoder.dim) !== matrix.rows) exitWith("map dimensions must match anchor.dim and textEncoder.dim");

const mapStatus = requireString(map.status ?? "catalogued", "map.status");
if (["contract_tested", "verified"].includes(mapStatus) && (!Array.isArray(bundle.evaluations) || bundle.evaluations.length === 0 || !bundle.evaluations.every((evaluation) => isRecord(evaluation) && evaluation.passedGate === true))) {
  exitWith("contract_tested/verified maps require at least one evaluation and every imported evaluation must passGate=true");
}

const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 1, connectionTimeoutMillis: 10000 });
const client = await pool.connect();
try {
  await client.query("BEGIN");
  await client.query("SELECT pg_advisory_xact_lock(20261209, 27)");

  await client.query(
    "INSERT INTO public.pat_anchor (id, modality, encoder_name, encoder_rev, weights_sha256, dim, saw_text, status) VALUES ($1,$2,$3,$4,$5,$6,false,$7)",
    [anchorId, requireString(anchor.modality, "anchor.modality"), requireString(anchor.encoderName, "anchor.encoderName"), requireString(anchor.encoderRev, "anchor.encoderRev"), requireString(anchor.weightsSha256, "anchor.weightsSha256"), Number(anchor.dim), requireString(anchor.status ?? "catalogued", "anchor.status")],
  );

  await client.query(
    "INSERT INTO public.pat_corpus (id, domain, version, source_ref, license, manifest_sha256) VALUES ($1,$2,$3,$4,$5,$6)",
    [corpusId, domain, requireString(corpus.version, "corpus.version"), requireString(corpus.sourceRef, "corpus.sourceRef"), requireString(corpus.license, "corpus.license"), requireString(corpus.manifestSha256, "corpus.manifestSha256")],
  );

  await client.query(
    "INSERT INTO public.pat_text_encoder (id, kind, revision, artifact_sha256, dim, view_prompt, pvs_run_id, status) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)",
    [encoderId, requireString(encoder.kind, "textEncoder.kind"), requireString(encoder.revision, "textEncoder.revision"), requireString(encoder.artifactSha256, "textEncoder.artifactSha256"), Number(encoder.dim), typeof encoder.viewPrompt === "string" ? encoder.viewPrompt : null, typeof encoder.pvsRunId === "string" ? encoder.pvsRunId : null, requireString(encoder.status ?? "catalogued", "textEncoder.status")],
  );

  if (!Array.isArray(corpus.texts) || corpus.texts.length === 0) exitWith("corpus.texts must be non-empty");

  for (const item of corpus.texts) {
    if (!isRecord(item)) exitWith("corpus.texts contains a non-object");
    const ordinal = Number(item.ordinal);
    const text = requireString(item.text, "corpus.texts[].text");
    const embedding = item.embedding;
    if (!Number.isSafeInteger(ordinal) || ordinal < 0) exitWith("corpus.texts[].ordinal invalid");
    if (!Array.isArray(embedding) || embedding.length !== Number(encoder.dim) || !embedding.every((v) => typeof v === "number" && Number.isFinite(v))) exitWith("embedding dimension/value invalid for ordinal " + ordinal);

    const textBytes = Buffer.from(text, "utf8");
    const textHash = sha256(textBytes);
    const declaredTextHash = requireString(item.textSha256 ?? textHash, "corpus.texts[].textSha256");
    if (declaredTextHash !== textHash) exitWith("textSha256 mismatch at ordinal " + ordinal);

    const vectorBytes = Buffer.from(encodeFloat32LE(embedding));
    const vectorHash = sha256(vectorBytes);
    const declaredVectorHash = requireString(item.vectorSha256 ?? vectorHash, "corpus.texts[].vectorSha256");
    if (declaredVectorHash !== vectorHash) exitWith("vectorSha256 mismatch at ordinal " + ordinal);

    await client.query(
      "INSERT INTO public.pat_corpus_text (corpus_id, ordinal, text_sha256, rights_ref, body_ciphertext, provenance) VALUES ($1,$2,$3,$4,$5,$6)",
      [corpusId, ordinal, textHash, requireString(item.rightsRef, "corpus.texts[].rightsRef"), encryptPatText(text, keyResult.key, "corpus:" + corpusId + ":text:" + ordinal), item.provenance && typeof item.provenance === "object" && !Array.isArray(item.provenance) ? item.provenance : {}],
    );

    await client.query(
      "INSERT INTO public.pat_corpus_embedding (corpus_id, ordinal, encoder_id, vector_ciphertext, vector_sha256) VALUES ($1,$2,$3,$4,$5)",
      [corpusId, ordinal, encoderId, encryptPatBytes(vectorBytes, keyResult.key, "embedding:" + corpusId + ":" + ordinal + ":" + encoderId + ":" + encoder.dim), vectorHash],
    );
  }

  const pairsSha256 = requireString(map.pairsSha256, "map.pairsSha256");
  if (map.corpusId !== corpusId) exitWith("map.corpusId must equal corpus.id");
  const matrixHash = sha256(matrix.bytes);
  await client.query(
    "INSERT INTO public.pat_map (id, domain, corpus_id, anchor_id, encoder_id, kind, n_pairs, lambda, matrix_ciphertext, matrix_sha256, matrix_dtype, rows, cols, pairs_sha256, receipt_id, status, metadata) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,'float64-le',$11,$12,$13,$14,$15,$16)",
    [mapId, domain, corpusId, anchorId, encoderId, requireString(map.kind, "map.kind"), Number(map.nPairs), map.lambda == null ? null : Number(map.lambda), encryptPatBytes(matrix.bytes, keyResult.key, "map:" + mapId + ":matrix:" + matrix.rows + "x" + matrix.cols), matrixHash, matrix.rows, matrix.cols, pairsSha256, typeof map.receiptId === "string" ? map.receiptId : null, mapStatus, map.metadata && typeof map.metadata === "object" && !Array.isArray(map.metadata) ? map.metadata : {}],
  );

  if (Array.isArray(bundle.evaluations)) {
    for (const evaluation of bundle.evaluations) {
      if (!isRecord(evaluation)) exitWith("evaluation must be an object");
      await client.query(
        "INSERT INTO public.pat_eval_run (id, map_id, receipt_id, metric, score, control_no_input, control_random_hyp, n_test, protocol_version, report, passed_gate) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)",
        [requireString(evaluation.id, "evaluation.id"), mapId, typeof evaluation.receiptId === "string" ? evaluation.receiptId : null, requireString(evaluation.metric, "evaluation.metric"), Number(evaluation.score), Number(evaluation.controlNoInput), Number(evaluation.controlRandomHyp), Number(evaluation.nTest), requireString(evaluation.protocolVersion, "evaluation.protocolVersion"), evaluation.report && typeof evaluation.report === "object" && !Array.isArray(evaluation.report) ? evaluation.report : {}, Boolean(evaluation.passedGate)],
      );
    }
  }

  await client.query("COMMIT");
  console.log(JSON.stringify({ ok: true, mapId, corpusId, anchorId, encoderId, status: mapStatus, matrixSha256: matrixHash }));
} catch (error) {
  await client.query("ROLLBACK").catch(() => undefined);
  exitWith(error instanceof Error ? error.message : String(error));
} finally {
  client.release();
  await pool.end();
}
