/**
 * Persistencia del piloto MSR.
 *
 * El archivo es un snapshot completo con escritura atómica (temporal + rename).
 * No es un WAL ni un sistema multiescritor: un solo proceso debe ser dueño del
 * archivo. Cualquier snapshot corrupto se rechaza en lugar de repararse a ciegas.
 */
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

import type { MsrSnapshot, MsrStore } from "./ledger.ts";

export class MsrFileStore implements MsrStore {
  private readonly filePath: string;

  constructor(filePath: string) {
    this.filePath = filePath;
  }

  load(): MsrSnapshot | null {
    if (!existsSync(this.filePath)) return null;
    const parsed = JSON.parse(readFileSync(this.filePath, "utf8")) as unknown;
    if (!isSnapshot(parsed)) throw new Error("El snapshot MSR no tiene la forma esperada; se rechaza.");
    return parsed;
  }

  save(snapshot: MsrSnapshot): void {
    mkdirSync(dirname(this.filePath), { recursive: true });
    const temporary = `${this.filePath}.tmp`;
    writeFileSync(temporary, `${JSON.stringify(snapshot)}\n`, "utf8");
    renameSync(temporary, this.filePath);
  }
}

function isSnapshot(value: unknown): value is MsrSnapshot {
  if (value === null || typeof value !== "object" || Array.isArray(value)) return false;
  const record = value as Record<string, unknown>;
  return record.schemaVersion === 1 &&
    typeof record.chainId === "string" &&
    /^[a-f0-9]{64}$/u.test(record.chainId) &&
    Array.isArray(record.events) &&
    Array.isArray(record.epochs) &&
    Array.isArray(record.pendingEvidence) &&
    typeof record.cells === "object" && record.cells !== null &&
    typeof record.intents === "object" && record.intents !== null &&
    typeof record.guardRules === "object" && record.guardRules !== null &&
    typeof record.nonces === "object" && record.nonces !== null &&
    typeof record.pools === "object" && record.pools !== null &&
    typeof record.counters === "object" && record.counters !== null;
}
