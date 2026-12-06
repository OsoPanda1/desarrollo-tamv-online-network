/**
 * Cadena híbrida de doble rama para evidencia TTS.
 *
 * Rama A: payload canónico de los registros (solo metadatos y el hash del
 * texto; nunca el texto en claro).
 * Rama B: estado de gobernanza y política vigente.
 *
 * Cada bloque compromete md_a, md_b, la raíz Merkle del payload, el hash
 * previo, el índice y la marca de tiempo. Un bloque se acepta solo con al
 * menos `threshold` firmas Ed25519 válidas, distintas y de validadores
 * autorizados. Si no se alcanza el umbral, se rechaza (fail-closed).
 *
 * Piloto local: no hay consenso distribuido, resolución de bifurcaciones,
 * rotación/revocación de claves, HSM, anclaje externo ni auditoría externa.
 */
import type { KeyObject } from "node:crypto";

import { H, lp, u64 } from "./canonical.ts";
import { merkleProof, merkleRoot, verifyMerkleProof, type MerkleStep } from "./merkle.ts";
import { publicKeyHex, signHex, verifyHex } from "./keys.ts";

export const SCHEMA = "tamv-tts-hybrid-ledger/v1";
export const TAG_A = Buffer.from("TAMV:TTS:BRANCH-A:PAYLOAD:v1", "utf8");
export const TAG_B = Buffer.from("TAMV:TTS:BRANCH-B:STATE:v1", "utf8");
export const TAG_BIND = Buffer.from("TAMV:TTS:HYBRID-BIND:v1", "utf8");
export const TAG_SIG = Buffer.from("TAMV:TTS:BLOCK-SIG:v1", "utf8");
export const GENESIS_PREV = "00".repeat(32);
export const MAX_PAYLOAD_ITEMS = 100_000;
export const MAX_STATE_ITEMS = 32;
const HEX64 = /^[0-9a-f]{64}$/u;

/** Cadena de hashes con etiqueta de dominio, índice, longitud y conteo final. */
export function mdChain(items: Uint8Array[], tag: Uint8Array): Buffer {
  let state = H(tag);
  items.forEach((item, index) => {
    state = H(Buffer.concat([Buffer.from(tag), state, u64(index), lp(item)]));
  });
  return H(Buffer.concat([Buffer.from(tag), Buffer.from("FINAL", "utf8"), state, u64(items.length)]));
}

export interface TtsBlockShape {
  index: number;
  timestamp_ms: number;
  prev_hash: string;
  payload: string[];
  state: string[];
  merkle_root: string;
  md_a: string;
  md_b: string;
  hybrid_hash: string;
  signatures: Record<string, string>;
}

export interface TtsExport {
  schema: typeof SCHEMA;
  threshold: number;
  validators: string[];
  head: string;
  blocks: TtsBlockShape[];
  note: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function assertHex64(value: unknown, label: string): asserts value is string {
  if (typeof value !== "string" || !HEX64.test(value)) {
    throw new Error(`${label} debe ser hexadecimal de 32 bytes en minúsculas`);
  }
}

export class TtsBlock {
  index: number;
  timestamp_ms: number;
  prev_hash: string;
  payload: string[];
  state: string[];
  merkle_root: string;
  md_a: string;
  md_b: string;
  hybrid_hash: string;
  signatures: Record<string, string>;

  constructor(shape: Partial<TtsBlockShape> & Pick<TtsBlockShape, "index" | "timestamp_ms" | "prev_hash" | "payload" | "state">) {
    this.index = shape.index;
    this.timestamp_ms = shape.timestamp_ms;
    this.prev_hash = shape.prev_hash;
    this.payload = [...shape.payload];
    this.state = [...shape.state];
    this.merkle_root = shape.merkle_root ?? "";
    this.md_a = shape.md_a ?? "";
    this.md_b = shape.md_b ?? "";
    this.hybrid_hash = shape.hybrid_hash ?? "";
    this.signatures = { ...(shape.signatures ?? {}) };
  }

  compute(): void {
    if (!Number.isInteger(this.index) || this.index < 0) throw new Error("índice de bloque inválido");
    if (!Number.isInteger(this.timestamp_ms) || this.timestamp_ms < 0) {
      throw new Error("marca de tiempo inválida");
    }
    assertHex64(this.prev_hash, "prev_hash");
    if (this.payload.length < 1 || this.payload.length > MAX_PAYLOAD_ITEMS) {
      throw new Error("el payload del bloque debe tener entre 1 y 100000 elementos");
    }
    if (this.state.length < 1 || this.state.length > MAX_STATE_ITEMS) {
      throw new Error("el estado del bloque debe tener entre 1 y 32 elementos");
    }
    if (!this.payload.every((item) => typeof item === "string" && item.length > 0)) {
      throw new Error("cada elemento del payload debe ser una cadena no vacía");
    }
    if (!this.state.every((item) => typeof item === "string" && item.length > 0)) {
      throw new Error("cada elemento del estado debe ser una cadena no vacía");
    }
    const payloadBytes = this.payload.map((item) => Buffer.from(item, "utf8"));
    const stateBytes = this.state.map((item) => Buffer.from(item, "utf8"));
    this.merkle_root = merkleRoot(payloadBytes).toString("hex");
    this.md_a = mdChain(payloadBytes, TAG_A).toString("hex");
    this.md_b = mdChain(stateBytes, TAG_B).toString("hex");
    this.hybrid_hash = H(
      Buffer.concat([
        TAG_BIND,
        Buffer.from(this.md_a, "hex"),
        Buffer.from(this.md_b, "hex"),
        Buffer.from(this.merkle_root, "hex"),
        Buffer.from(this.prev_hash, "hex"),
        u64(this.index),
        u64(this.timestamp_ms),
      ]),
    ).toString("hex");
  }

  sigMessage(): Buffer {
    assertHex64(this.hybrid_hash, "hybrid_hash");
    return Buffer.concat([TAG_SIG, Buffer.from(this.hybrid_hash, "hex")]);
  }

  sign(privateKey: KeyObject): void {
    this.signatures[publicKeyHex(privateKey)] = signHex(this.sigMessage(), privateKey);
  }

  toDict(): TtsBlockShape {
    return {
      index: this.index,
      timestamp_ms: this.timestamp_ms,
      prev_hash: this.prev_hash,
      payload: [...this.payload],
      state: [...this.state],
      merkle_root: this.merkle_root,
      md_a: this.md_a,
      md_b: this.md_b,
      hybrid_hash: this.hybrid_hash,
      signatures: { ...this.signatures },
    };
  }
}

export class Chain {
  readonly validators: Set<string>;
  readonly threshold: number;
  readonly blocks: TtsBlock[];

  constructor(validators: Array<string | KeyObject>, threshold: number) {
    const keys = validators.map((validator) =>
      typeof validator === "string" ? validator.toLowerCase() : publicKeyHex(validator),
    );
    if (new Set(keys).size !== keys.length) throw new Error("validadores duplicados");
    if (!Number.isInteger(threshold) || threshold < 1 || threshold > keys.length) {
      throw new Error("umbral inválido");
    }
    this.validators = new Set(keys);
    this.threshold = threshold;
    this.blocks = [];
  }

  add(
    payload: string[],
    state: string[],
    signers: KeyObject[],
    tsMs?: number,
  ): TtsBlock {
    if (payload.length === 0) throw new Error("no se ancla un bloque sin registros");
    const timestamp = tsMs ?? Date.now();
    const prev = this.blocks.length > 0 ? this.blocks[this.blocks.length - 1].hybrid_hash : GENESIS_PREV;
    const block = new TtsBlock({
      index: this.blocks.length,
      timestamp_ms: timestamp,
      prev_hash: prev,
      payload,
      state,
    });
    block.compute();
    const seen = new Set<string>();
    for (const signer of signers) {
      const signerKey = publicKeyHex(signer);
      if (seen.has(signerKey)) continue;
      seen.add(signerKey);
      block.sign(signer);
    }
    if (this.validSigs(block) < this.threshold) {
      throw new Error("firmas insuficientes: bloque rechazado (fail-closed)");
    }
    this.blocks.push(block);
    return block;
  }

  validSigs(block: TtsBlock): number {
    let count = 0;
    const message = block.sigMessage();
    for (const [publicKey, signature] of Object.entries(block.signatures)) {
      if (!this.validators.has(publicKey)) continue;
      if (verifyHex(message, signature, publicKey)) count += 1;
    }
    return count;
  }

  verify(): boolean {
    let prev = GENESIS_PREV;
    for (const [expectedIndex, block] of this.blocks.entries()) {
      if (block.index !== expectedIndex || block.prev_hash !== prev) return false;
      try {
        const recomputed = new TtsBlock({
          index: block.index,
          timestamp_ms: block.timestamp_ms,
          prev_hash: block.prev_hash,
          payload: [...block.payload],
          state: [...block.state],
        });
        recomputed.compute();
        if (
          recomputed.hybrid_hash !== block.hybrid_hash ||
          recomputed.merkle_root !== block.merkle_root ||
          recomputed.md_a !== block.md_a ||
          recomputed.md_b !== block.md_b
        ) {
          return false;
        }
      } catch {
        return false;
      }
      if (this.validSigs(block) < this.threshold) return false;
      prev = block.hybrid_hash;
    }
    return true;
  }

  head(): string {
    return this.blocks.length > 0 ? this.blocks[this.blocks.length - 1].hybrid_hash : GENESIS_PREV;
  }

  toExport(): TtsExport {
    return {
      schema: SCHEMA,
      threshold: this.threshold,
      validators: [...this.validators].sort(),
      head: this.head(),
      blocks: this.blocks.map((block) => block.toDict()),
      note: "Export verificable. No contiene claves privadas.",
    };
  }

  static fromExport(document: unknown): Chain {
    if (!isRecord(document)) throw new Error("el export debe ser un objeto JSON");
    if (document.schema !== SCHEMA) throw new Error("esquema de export no soportado");
    const validators = document.validators;
    if (!Array.isArray(validators) || validators.length === 0 || !validators.every((item) => typeof item === "string")) {
      throw new Error("el export no contiene validadores");
    }
    if (typeof document.threshold !== "number") throw new Error("el export no contiene umbral");
    const chain = new Chain(validators, document.threshold);
    const rawBlocks = document.blocks;
    if (!Array.isArray(rawBlocks)) throw new Error("el export no contiene bloques");
    rawBlocks.forEach((raw, index) => {
      if (!isRecord(raw)) throw new Error(`bloque ${index} inválido`);
      const signatures = raw.signatures ?? {};
      if (!isRecord(signatures)) throw new Error(`firmas del bloque ${index} inválidas`);
      if (!Array.isArray(raw.payload) || !Array.isArray(raw.state)) {
        throw new Error(`payload o estado del bloque ${index} inválidos`);
      }
      const block = new TtsBlock({
        index: raw.index as number,
        timestamp_ms: raw.timestamp_ms as number,
        prev_hash: raw.prev_hash as string,
        payload: raw.payload as string[],
        state: raw.state as string[],
        merkle_root: typeof raw.merkle_root === "string" ? raw.merkle_root : "",
        md_a: typeof raw.md_a === "string" ? raw.md_a : "",
        md_b: typeof raw.md_b === "string" ? raw.md_b : "",
        hybrid_hash: typeof raw.hybrid_hash === "string" ? raw.hybrid_hash : "",
        signatures: Object.fromEntries(
          Object.entries(signatures).filter((entry): entry is [string, string] => typeof entry[1] === "string"),
        ),
      });
      chain.blocks.push(block);
    });
    if (document.head !== chain.head()) throw new Error("la cabeza del export no coincide");
    if (!chain.verify()) throw new Error("la cadena exportada no verifica");
    return chain;
  }
}

export interface InclusionProof {
  schema: "tamv-tts-inclusion-proof/v1";
  block: number;
  item_index: number;
  item: string;
  proof: MerkleStep[];
  merkle_root: string;
  hybrid_hash: string;
}

export function blockInclusionProof(block: TtsBlock, itemIndex: number): InclusionProof {
  if (!Number.isInteger(itemIndex) || itemIndex < 0 || itemIndex >= block.payload.length) {
    throw new RangeError("índice de registro fuera del bloque");
  }
  const items = block.payload.map((item) => Buffer.from(item, "utf8"));
  return {
    schema: "tamv-tts-inclusion-proof/v1",
    block: block.index,
    item_index: itemIndex,
    item: block.payload[itemIndex],
    proof: merkleProof(items, itemIndex),
    merkle_root: block.merkle_root,
    hybrid_hash: block.hybrid_hash,
  };
}

export function verifyInclusionProof(document: unknown): boolean {
  if (!isRecord(document)) return false;
  if (document.schema !== "tamv-tts-inclusion-proof/v1") return false;
  const { item, proof, merkle_root: merkleRootHex } = document;
  if (typeof item !== "string" || !Array.isArray(proof) || typeof merkleRootHex !== "string") {
    return false;
  }
  return verifyMerkleProof(Buffer.from(item, "utf8"), proof as MerkleStep[], merkleRootHex);
}
