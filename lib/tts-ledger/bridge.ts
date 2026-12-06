/**
 * Puente entre el registro de evidencia TTS y la cadena híbrida.
 *
 * El registro es un contrato de datos, no un motor de voz. La cadena ancla
 * únicamente metadatos y el hash SHA-256 del texto. El texto en claro, el audio
 * y la transcripción no forman parte del payload.
 *
 * `owner-confirmed` significa que el titular declaró la regla; no significa que
 * un tercero independiente la haya verificado.
 */
import type { KeyObject } from "node:crypto";

import { canonicalJson } from "./canonical.ts";
import {
  MAX_PAYLOAD_ITEMS,
  Chain,
  TtsBlock,
  blockInclusionProof,
  verifyInclusionProof,
  type InclusionProof,
} from "./chain.ts";

const ID_RE = /^[A-Za-z0-9._:-]{1,128}$/u;
const REASON_RE = /^[A-Za-z0-9._:-]{1,64}$/u;
const TS_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,6})?Z$/u;
const HASH_RE = /^[0-9a-f]{64}$/u;
const DECISIONS = new Set(["ALLOW", "DENY"]);
const MAX_QUARANTINE = 8;

export class EvidenceRecordError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "EvidenceRecordError";
  }
}

function pick(mapping: Record<string, unknown>, ...names: string[]): unknown {
  for (const name of names) {
    if (name in mapping) return mapping[name];
  }
  return undefined;
}

export interface EvidenceRecordShape {
  timestamp: string;
  requestId: string;
  actorId: string;
  decision: "ALLOW" | "DENY";
  reason: string;
  textHash: string;
  fftPeakBin?: number;
  quarantine?: string[];
}

export interface EvidencePayload {
  timestamp: string;
  requestId: string;
  actorId: string;
  decision: "ALLOW" | "DENY";
  reason: string;
  textHash: string;
  fftPeakBin: number;
  quarantine: string[];
}

export class EvidenceRecord {
  readonly timestamp: string;
  readonly requestId: string;
  readonly actorId: string;
  readonly decision: "ALLOW" | "DENY";
  readonly reason: string;
  readonly textHash: string;
  readonly fftPeakBin: number;
  readonly quarantine: readonly string[];

  constructor(shape: EvidenceRecordShape) {
    if (typeof shape.timestamp !== "string" || !TS_RE.test(shape.timestamp)) {
      throw new EvidenceRecordError("timestamp debe ser ISO 8601 UTC con Z");
    }
    if (typeof shape.requestId !== "string" || !ID_RE.test(shape.requestId)) {
      throw new EvidenceRecordError("requestId inválido");
    }
    if (typeof shape.actorId !== "string" || !ID_RE.test(shape.actorId)) {
      throw new EvidenceRecordError("actorId inválido");
    }
    if (!DECISIONS.has(shape.decision)) {
      throw new EvidenceRecordError("decision debe ser ALLOW o DENY");
    }
    if (typeof shape.reason !== "string" || !REASON_RE.test(shape.reason)) {
      throw new EvidenceRecordError("reason debe ser un código sin espacios");
    }
    if (typeof shape.textHash !== "string" || !HASH_RE.test(shape.textHash)) {
      throw new EvidenceRecordError("textHash debe ser SHA-256 hexadecimal en minúsculas");
    }
    const fftPeakBin = shape.fftPeakBin ?? -1;
    if (!Number.isInteger(fftPeakBin) || fftPeakBin < -1 || fftPeakBin > 2 ** 31 - 1) {
      throw new EvidenceRecordError("fftPeakBin debe ser un entero >= -1");
    }
    const quarantine = shape.quarantine ?? [];
    if (!Array.isArray(quarantine)) {
      throw new EvidenceRecordError("quarantine debe ser una lista de códigos");
    }
    if (quarantine.length > MAX_QUARANTINE) {
      throw new EvidenceRecordError("quarantine supera el máximo de 8 códigos");
    }
    for (const code of quarantine) {
      if (typeof code !== "string" || !REASON_RE.test(code)) {
        throw new EvidenceRecordError("código de cuarentena inválido");
      }
    }
    this.timestamp = shape.timestamp;
    this.requestId = shape.requestId;
    this.actorId = shape.actorId;
    this.decision = shape.decision;
    this.reason = shape.reason;
    this.textHash = shape.textHash;
    this.fftPeakBin = fftPeakBin;
    this.quarantine = [...quarantine];
  }

  static fromDict(raw: unknown): EvidenceRecord {
    if (raw === null || typeof raw !== "object" || Array.isArray(raw)) {
      throw new EvidenceRecordError("el registro debe ser un objeto");
    }
    const mapping = raw as Record<string, unknown>;
    let quarantine = pick(mapping, "quarantine");
    if (quarantine === undefined || quarantine === null) quarantine = [];
    if (typeof quarantine === "string") {
      throw new EvidenceRecordError("quarantine debe ser una lista de códigos");
    }
    if (!Array.isArray(quarantine)) {
      throw new EvidenceRecordError("quarantine debe ser una lista de códigos");
    }
    let fftPeakBin = pick(mapping, "fft_peak_bin", "fftPeakBin");
    if (fftPeakBin === undefined || fftPeakBin === null) fftPeakBin = -1;
    const timestamp = pick(mapping, "timestamp");
    const requestId = pick(mapping, "request_id", "requestId");
    const actorId = pick(mapping, "actor_id", "actorId");
    const decision = pick(mapping, "decision");
    const reason = pick(mapping, "reason");
    const textHash = pick(mapping, "text_hash", "textHash");
    return new EvidenceRecord({
      timestamp: timestamp as string,
      requestId: requestId as string,
      actorId: actorId as string,
      decision: decision as "ALLOW" | "DENY",
      reason: reason as string,
      textHash: textHash as string,
      fftPeakBin: fftPeakBin as number,
      quarantine: quarantine as string[],
    });
  }

  toPayloadDict(): EvidencePayload {
    return {
      timestamp: this.timestamp,
      requestId: this.requestId,
      actorId: this.actorId,
      decision: this.decision,
      reason: this.reason,
      textHash: this.textHash,
      fftPeakBin: this.fftPeakBin,
      quarantine: [...this.quarantine],
    };
  }

  toPayload(): string {
    return canonicalJson(this.toPayloadDict());
  }
}

/** Canonicaliza un registro y descarta cualquier campo no permitido. */
export function toPayload(raw: EvidenceRecord | Record<string, unknown>): string {
  const record = raw instanceof EvidenceRecord ? raw : EvidenceRecord.fromDict(raw);
  return record.toPayload();
}

export interface PolicyStateShape {
  schema?: string;
  policy?: string;
  rules_source?: string;
  asset_capability?: string;
  alert_recipient?: string;
  retention?: "PENDING_OWNER_DECISION" | "A" | "B";
  voice_parameters?: string;
  time_up_thresholds?: string;
}

export class PolicyState {
  readonly schema: string;
  readonly policy: string;
  readonly rules_source: string;
  readonly asset_capability: string;
  readonly alert_recipient: string;
  readonly retention: string;
  readonly voice_parameters: string;
  readonly time_up_thresholds: string;

  constructor(shape: PolicyStateShape = {}) {
    this.schema = shape.schema ?? "tamv-tts-policy/v1";
    this.policy = shape.policy ?? "isabella-tts-gate:v1";
    this.rules_source = shape.rules_source ?? "owner-confirmed";
    this.asset_capability = shape.asset_capability ?? "NONE";
    this.alert_recipient = shape.alert_recipient ?? "tamvonlinenetwork@outlook.es";
    this.retention = shape.retention ?? "PENDING_OWNER_DECISION";
    this.voice_parameters = shape.voice_parameters ?? "PENDING";
    this.time_up_thresholds = shape.time_up_thresholds ?? "PENDING";

    for (const name of [
      "schema",
      "policy",
      "rules_source",
      "asset_capability",
      "alert_recipient",
      "retention",
      "voice_parameters",
      "time_up_thresholds",
    ] as const) {
      const value = this[name];
      if (typeof value !== "string" || value.length === 0 || value.includes("\n") || value.length > 256) {
        throw new Error(`campo de política inválido: ${name}`);
      }
    }
    if (this.rules_source !== "owner-confirmed") {
      throw new Error("rules_source debe ser owner-confirmed en este piloto");
    }
    if (this.asset_capability !== "NONE") {
      throw new Error("el módulo TTS no puede declarar capacidad sobre activos");
    }
  }

  toDict(): Record<string, string> {
    return {
      schema: this.schema,
      policy: this.policy,
      rules_source: this.rules_source,
      asset_capability: this.asset_capability,
      alert_recipient: this.alert_recipient,
      retention: this.retention,
      voice_parameters: this.voice_parameters,
      time_up_thresholds: this.time_up_thresholds,
    };
  }

  withRetention(decision: string): PolicyState {
    if (!["PENDING_OWNER_DECISION", "A", "B"].includes(decision)) {
      throw new Error("decisión de retención no admitida");
    }
    return new PolicyState({ ...this.toDict(), retention: decision as "PENDING_OWNER_DECISION" | "A" | "B" });
  }
}

export class EvidenceAnchor {
  readonly chain: Chain;
  readonly signers: KeyObject[];
  readonly batchSize: number;
  readonly policy: PolicyState;
  pending: string[];

  constructor(chain: Chain, signers: KeyObject[], batchSize = 50, policy?: PolicyState) {
    if (!(chain instanceof Chain)) throw new TypeError("chain debe ser una Chain");
    if (!Number.isInteger(batchSize) || batchSize < 1 || batchSize > MAX_PAYLOAD_ITEMS) {
      throw new Error("batch_size inválido");
    }
    if (!Array.isArray(signers) || signers.length === 0) {
      throw new Error("se requiere al menos un firmante");
    }
    this.chain = chain;
    this.signers = [...signers];
    this.batchSize = batchSize;
    this.policy = policy ?? new PolicyState();
    this.pending = [];
  }

  get pendingCount(): number {
    return this.pending.length;
  }

  submit(record: EvidenceRecord | Record<string, unknown>): TtsBlock | null {
    this.pending.push(toPayload(record));
    if (this.pending.length >= this.batchSize) return this.flush();
    return null;
  }

  flush(): TtsBlock | null {
    if (this.pending.length === 0) return null;
    const state = [
      canonicalJson(this.policy.toDict()),
      canonicalJson({ schema: "tamv-tts-batch/v1", batch: this.pending.length }),
    ];
    const block = this.chain.add(this.pending, state, this.signers);
    this.pending = [];
    return block;
  }

  prove(blockIndex: number, itemIndex: number): InclusionProof {
    if (!Number.isInteger(blockIndex) || blockIndex < 0 || blockIndex >= this.chain.blocks.length) {
      throw new RangeError("bloque fuera de rango");
    }
    return blockInclusionProof(this.chain.blocks[blockIndex], itemIndex);
  }

  static verifyProof(document: unknown): boolean {
    return verifyInclusionProof(document);
  }
}
