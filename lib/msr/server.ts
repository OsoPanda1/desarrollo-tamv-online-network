/**
 * Nodo HTTP del piloto MSR.
 *
 * Expone el registro, BookPI, guardia y explorador. No usa frameworks ni
 * dependencias: sólo `node:http`. Con token configurado, toda petición exige
 * `Authorization: Bearer …`; sin token, el proceso debe escuchar en loopback.
 */
import { createServer, type IncomingMessage, type Server, type ServerResponse } from "node:http";
import { timingSafeEqual } from "node:crypto";

import { MSR_NETWORK, MSR_VERSION, type MsrLedger } from "./ledger.ts";

export interface MsrServerOptions {
  token?: string;
  maxBodyBytes?: number;
}

const JSON_HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store",
  "x-content-type-options": "nosniff",
};

function sendJson(response: ServerResponse, status: number, body: unknown): void {
  response.writeHead(status, JSON_HEADERS);
  response.end(`${JSON.stringify(body)}\n`);
}

function sendText(response: ServerResponse, status: number, body: string, type = "text/plain; charset=utf-8"): void {
  response.writeHead(status, { "content-type": type, "cache-control": "no-store", "x-content-type-options": "nosniff" });
  response.end(body);
}

function authorized(request: IncomingMessage, token: string | undefined): boolean {
  if (!token) return true;
  const header = request.headers.authorization;
  if (!header) return false;
  const match = /^Bearer ([A-Za-z0-9._~+-]+=*)$/u.exec(header);
  if (!match) return false;
  const supplied = Buffer.from(match[1], "utf8");
  const expected = Buffer.from(token, "utf8");
  return supplied.length === expected.length && timingSafeEqual(supplied, expected);
}

async function readJson(request: IncomingMessage, maxBytes: number): Promise<{ ok: true; value: unknown } | { ok: false; status: number; error: string }> {
  const type = (request.headers["content-type"] ?? "").split(";", 1)[0]?.trim().toLowerCase();
  if (type !== "application/json") return { ok: false, status: 415, error: "UNSUPPORTED_MEDIA_TYPE" };
  const declared = Number(request.headers["content-length"] ?? 0);
  if (Number.isFinite(declared) && declared > maxBytes) return { ok: false, status: 413, error: "REQUEST_TOO_LARGE" };
  const chunks: Buffer[] = [];
  let total = 0;
  for await (const chunk of request) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    total += buffer.length;
    if (total > maxBytes) return { ok: false, status: 413, error: "REQUEST_TOO_LARGE" };
    chunks.push(buffer);
  }
  try {
    return { ok: true, value: JSON.parse(Buffer.concat(chunks).toString("utf8")) as unknown };
  } catch {
    return { ok: false, status: 400, error: "INVALID_JSON" };
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function statusFor(error: string): number {
  if (error === "INVALID_SIGNATURE" || error === "INVALID_GUARDIAN_SIGNATURE") return 401;
  if (error === "CELL_NOT_FOUND" || error === "INTENT_NOT_FOUND") return 404;
  if (error === "CELL_FROZEN" || error === "INSUFFICIENT_BALANCE" || error === "DAILY_LIMIT" ||
      error === "NOT_WHITELISTED" || error === "REPLAYED_NONCE" || error === "INTENT_NOT_REPAIRABLE") return 409;
  return 422;
}

export function createMsrServer(ledger: MsrLedger, options: MsrServerOptions = {}): Server {
  const token = options.token;
  const maxBody = options.maxBodyBytes ?? 65_536;
  const metrics = { requests: 0, errors: 0, blocked: 0, settled: 0 };

  return createServer(async (request, response) => {
    metrics.requests += 1;
    if (!authorized(request, token)) {
      metrics.errors += 1;
      sendJson(response, 401, { success: false, error: "UNAUTHORIZED" });
      return;
    }

    const url = new URL(request.url ?? "/", "http://127.0.0.1");
    const path = url.pathname.split("/").filter(Boolean);
    const method = (request.method ?? "GET").toUpperCase();

    try {
      if (method === "GET" && path.length === 1 && path[0] === "health") {
        sendJson(response, 200, { status: "ok", network: MSR_NETWORK, version: MSR_VERSION, events: ledger.stats().events });
        return;
      }
      if (method === "GET" && path.length === 1 && path[0] === "version") {
        sendJson(response, 200, ledger.info());
        return;
      }
      if (method === "GET" && path.length === 1 && path[0] === "metrics") {
        const stats = ledger.stats();
        const lines = [
          "# HELP msr_events_total Eventos del ledger.",
          "# TYPE msr_events_total counter",
          `msr_events_total ${stats.events}`,
          "# HELP msr_intents_total Intenciones procesadas.",
          "# TYPE msr_intents_total counter",
          `msr_intents_total ${stats.intents}`,
          "# HELP msr_blocked_total Intenciones bloqueadas.",
          "# TYPE msr_blocked_total counter",
          `msr_blocked_total ${stats.blocked}`,
          "# HELP msr_cells Células registradas.",
          "# TYPE msr_cells gauge",
          `msr_cells ${stats.cells}`,
          "# HELP msr_http_requests_total Peticiones HTTP.",
          "# TYPE msr_http_requests_total counter",
          `msr_http_requests_total ${metrics.requests}`,
          "# HELP msr_http_errors_total Peticiones rechazadas.",
          "# TYPE msr_http_errors_total counter",
          `msr_http_errors_total ${metrics.errors}`,
          "",
        ];
        sendText(response, 200, lines.join("\n"), "text/plain; version=0.0.4; charset=utf-8");
        return;
      }

      if (method === "GET" && path[0] === "v3" && path[1] === "info") {
        sendJson(response, 200, ledger.info());
        return;
      }

      if (method === "GET" && path[0] === "v3" && path[1] === "msr" && path[2] === "cells" && path.length === 3) {
        sendJson(response, 200, { cells: ledger.listCells() });
        return;
      }
      if (method === "GET" && path[0] === "v3" && path[1] === "msr" && path[2] === "cells" && path[3]) {
        const cell = ledger.getCell(path[3]);
        if (!cell) {
          sendJson(response, 404, { success: false, error: "CELL_NOT_FOUND" });
          return;
        }
        sendJson(response, 200, { cell });
        return;
      }
      if (method === "POST" && path[0] === "v3" && path[1] === "msr" && path[2] === "cells") {
        const body = await readJson(request, maxBody);
        if (!body.ok) {
          sendJson(response, body.status, { success: false, error: body.error });
          return;
        }
        const value = isRecord(body.value) ? body.value : {};
        const cell = ledger.createCell({
          id: typeof value.id === "string" ? value.id : undefined,
          initialBalance: typeof value.initialBalance === "number" ? value.initialBalance : undefined,
          metadata: isRecord(value.metadata)
            ? Object.fromEntries(Object.entries(value.metadata).filter((entry): entry is [string, string] => typeof entry[1] === "string"))
            : undefined,
        });
        sendJson(response, 201, {
          success: true,
          cell: cell.cell,
          privateKey: cell.privateKey,
          warning: "La clave privada se entrega una sola vez y no se persiste. Guárdala en un gestor de secretos.",
        });
        return;
      }
      if (method === "GET" && path[0] === "v3" && path[1] === "msr" && path[2] === "balance" && path[3]) {
        const balance = ledger.balanceInfo(path[3]);
        if (!balance) {
          sendJson(response, 404, { success: false, error: "CELL_NOT_FOUND" });
          return;
        }
        sendJson(response, 200, balance);
        return;
      }
      if (method === "GET" && path[0] === "v3" && path[1] === "msr" && path[2] === "intents" && path[3]) {
        const intent = ledger.getIntent(path[3]);
        if (!intent) {
          sendJson(response, 404, { success: false, error: "INTENT_NOT_FOUND" });
          return;
        }
        sendJson(response, 200, { intent });
        return;
      }
      if (method === "POST" && path[0] === "v3" && path[1] === "msr" && path[2] === "intents") {
        const body = await readJson(request, maxBody);
        if (!body.ok) {
          sendJson(response, body.status, { success: false, error: body.error });
          return;
        }
        if (!isRecord(body.value)) {
          sendJson(response, 422, { success: false, error: "INVALID_INTENT" });
          return;
        }
        const value = body.value;
        if (typeof value.cellId !== "string" || typeof value.to !== "string" ||
            typeof value.amount !== "number" || typeof value.nonce !== "string" || typeof value.signature !== "string") {
          sendJson(response, 422, { success: false, error: "INVALID_INTENT" });
          return;
        }
        const result = ledger.submitIntent({
          cellId: value.cellId,
          to: value.to,
          amount: value.amount,
          kind: typeof value.kind === "string" ? value.kind : undefined,
          payload: value.payload,
          nonce: value.nonce,
          signature: value.signature,
        });
        if (!result.ok) {
          metrics.blocked += 1;
          metrics.errors += 1;
          sendJson(response, statusFor(result.error), { success: false, error: result.error, reason: result.reason });
          return;
        }
        metrics.settled += 1;
        sendJson(response, 201, { success: true, intent: result.intent });
        return;
      }
      if (method === "POST" && path[0] === "v3" && path[1] === "tx") {
        const body = await readJson(request, maxBody);
        if (!body.ok) {
          sendJson(response, body.status, { success: false, error: body.error });
          return;
        }
        if (!isRecord(body.value)) {
          sendJson(response, 422, { success: false, error: "INVALID_TRANSACTION" });
          return;
        }
        const value = body.value;
        if (typeof value.from !== "string" || typeof value.to !== "string" ||
            typeof value.amount !== "number" || typeof value.nonce !== "string" || typeof value.signature !== "string") {
          sendJson(response, 422, { success: false, error: "INVALID_TRANSACTION" });
          return;
        }
        const result = ledger.submitIntent({
          cellId: value.from,
          to: value.to,
          amount: value.amount,
          kind: typeof value.kind === "string" ? value.kind : undefined,
          payload: value.payload,
          nonce: value.nonce,
          signature: value.signature,
        });
        if (!result.ok) {
          metrics.blocked += 1;
          metrics.errors += 1;
          sendJson(response, statusFor(result.error), { success: false, error: result.error, reason: result.reason });
          return;
        }
        metrics.settled += 1;
        const event = ledger.events().at(-1);
        sendJson(response, 201, {
          success: true,
          status: "APPROVED",
          seq: event?.seq ?? 0,
          tx_hash: event?.hash ?? "",
          entry_hash: result.intent.hash,
          intent: result.intent,
        });
        return;
      }
      if (method === "POST" && path[0] === "v3" && path[1] === "msr" && path[2] === "reparation") {
        const body = await readJson(request, maxBody);
        if (!body.ok) {
          sendJson(response, body.status, { success: false, error: body.error });
          return;
        }
        const value = isRecord(body.value) ? body.value : {};
        if (typeof value.intentId !== "string" || typeof value.reason !== "string" || !Array.isArray(value.signatures)) {
          sendJson(response, 422, { success: false, error: "INVALID_REPARATION" });
          return;
        }
        const signatures = value.signatures
          .filter(isRecord)
          .filter((item): item is { councilId: string; signature: string } =>
            typeof item.councilId === "string" && typeof item.signature === "string");
        const result = ledger.repair({ intentId: value.intentId, reason: value.reason, signatures });
        if (!result.ok) {
          metrics.errors += 1;
          sendJson(response, statusFor(result.error), { success: false, error: result.error, reason: result.reason });
          return;
        }
        sendJson(response, 200, { success: true, detail: result.detail });
        return;
      }

      if (method === "POST" && path[0] === "v3" && path[1] === "bookpi" && path[2] === "evidence") {
        const body = await readJson(request, maxBody);
        if (!body.ok) {
          sendJson(response, body.status, { success: false, error: body.error });
          return;
        }
        const value = isRecord(body.value) ? body.value : {};
        if (typeof value.cellId !== "string" || typeof value.kind !== "string" || typeof value.signature !== "string") {
          sendJson(response, 422, { success: false, error: "INVALID_EVIDENCE" });
          return;
        }
        const result = ledger.recordEvidence({
          cellId: value.cellId,
          kind: value.kind,
          payload: value.payload,
          signature: value.signature,
        });
        if (!result.ok) {
          metrics.errors += 1;
          sendJson(response, statusFor(result.error), { success: false, error: result.error, reason: result.reason });
          return;
        }
        sendJson(response, 201, { success: true, evidence: result.evidence });
        return;
      }
      if (method === "POST" && path[0] === "v3" && path[1] === "bookpi" && path[2] === "seal-epoch") {
        const result = ledger.sealEpoch();
        if (!result.ok) {
          sendJson(response, 409, { success: false, error: result.error, reason: result.reason });
          return;
        }
        sendJson(response, 201, { success: true, epoch: result.epoch });
        return;
      }
      if (method === "GET" && path[0] === "v3" && path[1] === "bookpi" && path[2] === "events" && path[3]) {
        const evidence = ledger.findEvidenceById(path[3]);
        if (!evidence) {
          sendJson(response, 404, { success: false, error: "EVIDENCE_NOT_FOUND" });
          return;
        }
        sendJson(response, 200, { evidence });
        return;
      }
      if (method === "GET" && path[0] === "v3" && path[1] === "bookpi" && path[2] === "anchors") {
        sendJson(response, 200, { anchors: ledger.listEpochs() });
        return;
      }
      if (method === "GET" && path[0] === "v3" && path[1] === "bookpi" && path[2] === "verify" && path[3]) {
        sendJson(response, 200, ledger.proofInfo(path[3]));
        return;
      }

      if (method === "POST" && path[0] === "v3" && path[1] === "guard" && path[2] === "simulate") {
        const body = await readJson(request, maxBody);
        if (!body.ok) {
          sendJson(response, body.status, { success: false, error: body.error });
          return;
        }
        if (!isRecord(body.value)) {
          sendJson(response, 422, { success: false, error: "INVALID_SIMULATION" });
          return;
        }
        const value = body.value;
        if (typeof value.cellId !== "string" || typeof value.to !== "string" || typeof value.amount !== "number") {
          sendJson(response, 422, { success: false, error: "INVALID_SIMULATION" });
          return;
        }
        sendJson(response, 200, {
          success: true,
          ...ledger.simulateIntent({
            cellId: value.cellId,
            to: value.to,
            amount: value.amount,
            nonce: typeof value.nonce === "string" ? value.nonce : "",
            signature: typeof value.signature === "string" ? value.signature : "",
            kind: typeof value.kind === "string" ? value.kind : undefined,
            payload: value.payload,
          }),
        });
        return;
      }
      if (method === "POST" && path[0] === "v3" && path[1] === "guard" && path[2] === "rules") {
        const body = await readJson(request, maxBody);
        if (!body.ok) {
          sendJson(response, body.status, { success: false, error: body.error });
          return;
        }
        const value = isRecord(body.value) ? body.value : {};
        if (typeof value.cellId !== "string" || (value.dailyLimit !== null && typeof value.dailyLimit !== "number") ||
            !Array.isArray(value.whitelist) || typeof value.signature !== "string") {
          sendJson(response, 422, { success: false, error: "INVALID_RULE" });
          return;
        }
        const result = ledger.setGuardRule({
          cellId: value.cellId,
          dailyLimit: value.dailyLimit as number | null,
          whitelist: value.whitelist.filter((item): item is string => typeof item === "string"),
          signature: value.signature,
        });
        if (!result.ok) {
          metrics.errors += 1;
          sendJson(response, statusFor(result.error), { success: false, error: result.error, reason: result.reason });
          return;
        }
        sendJson(response, 200, { success: true, rule: ledger.getGuardRule(value.cellId) });
        return;
      }
      if (method === "GET" && path[0] === "v3" && path[1] === "guard" && path[2] === "rules" && path[3]) {
        sendJson(response, 200, { rule: ledger.getGuardRule(path[3]) });
        return;
      }
      if (method === "POST" && path[0] === "v3" && path[1] === "guard" && (path[2] === "freeze" || path[2] === "unfreeze")) {
        const body = await readJson(request, maxBody);
        if (!body.ok) {
          sendJson(response, body.status, { success: false, error: body.error });
          return;
        }
        const value = isRecord(body.value) ? body.value : {};
        if (typeof value.cellId !== "string" || typeof value.signature !== "string") {
          sendJson(response, 422, { success: false, error: "INVALID_FREEZE_REQUEST" });
          return;
        }
        const result = ledger.setFrozen(value.cellId, path[2] === "freeze", value.signature);
        if (!result.ok) {
          metrics.errors += 1;
          sendJson(response, statusFor(result.error), { success: false, error: result.error, reason: result.reason });
          return;
        }
        sendJson(response, 200, { success: true, cell: ledger.getCell(value.cellId) });
        return;
      }

      if (method === "GET" && path[0] === "v3" && path[1] === "explorer" && path[2] === "ledger") {
        sendJson(response, 200, { events: ledger.events() });
        return;
      }
      if (method === "GET" && path[0] === "v3" && path[1] === "explorer" && path[2] === "cells" &&
          path[3] && path[4] === "history") {
        sendJson(response, 200, { history: ledger.history(path[3]) });
        return;
      }
      if (method === "GET" && path[0] === "v3" && path[1] === "explorer" && path[2] === "anchors") {
        sendJson(response, 200, { anchors: ledger.listEpochs() });
        return;
      }
      if (method === "GET" && path[0] === "v3" && path[1] === "explorer" && path[2] === "stats") {
        sendJson(response, 200, ledger.stats());
        return;
      }

      sendJson(response, 404, { success: false, error: "MSR_ROUTE_NOT_FOUND" });
    } catch (cause) {
      metrics.errors += 1;
      sendJson(response, 500, {
        success: false,
        error: "MSR_INTERNAL_ERROR",
        detail: cause instanceof Error ? cause.message : undefined,
      });
    }
  });
}
