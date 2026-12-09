/**
 * Expediente de liquidación de una venta del marketplace — lógica pura.
 *
 * Este módulo NO mueve dinero, NO habla con Stripe ni con ningún proveedor y
 * NO custodia fondos. Sólo modela tres estados verificables:
 *
 *   CALCULATED  → el reparto se calculó con aritmética entera sobre el neto.
 *   INSTRUCTED  → existe una referencia de la orden enviada al proveedor.
 *   SETTLED     → existe evidencia de transferencia por el importe exacto.
 *
 * No existe un estado "SETTLED_DIRECTLY". Un cálculo no es una liquidación y
 * una instrucción no es una transferencia confirmada.
 */

import { settleSale, type Settlement } from "./monetization.ts";

export const SETTLEMENT_RECORD_STATES = ["CALCULATED", "INSTRUCTED", "SETTLED"] as const;

export type SettlementRecordState = (typeof SETTLEMENT_RECORD_STATES)[number];

export type SettlementRecordErrorCode =
  | "INVALID_RECORD"
  | "INVALID_TRANSITION"
  | "INVALID_TIMESTAMP"
  | "MISSING_PROVIDER_REFERENCE"
  | "MISSING_TRANSFER_EVIDENCE"
  | "AMOUNT_MISMATCH"
  | "ZERO_CREATOR_AMOUNT";

export class SettlementRecordError extends Error {
  readonly code: SettlementRecordErrorCode;

  constructor(code: SettlementRecordErrorCode, message: string) {
    super(`${code}: ${message}`);
    this.name = "SettlementRecordError";
    this.code = code;
  }
}

export interface CreatorSettlementInput {
  orderId: string;
  listingId: string;
  creatorId: string;
  grossCents: number;
  processorFeeCents?: number;
  refundedCents?: number;
}

export interface SettlementTransferEvidence {
  reference: string;
  confirmedAt: string;
  settledCents: number;
}

export interface SettlementTransition {
  state: SettlementRecordState;
  at: string;
  note: string;
}

export interface SettlementRecord {
  state: SettlementRecordState;
  orderId: string;
  listingId: string;
  creatorId: string;
  split: Settlement;
  providerReference: string | null;
  transfer: SettlementTransferEvidence | null;
  createdAt: string;
  updatedAt: string;
  history: SettlementTransition[];
}

function requireId(value: string, name: string): string {
  const trimmed = typeof value === "string" ? value.trim() : "";
  if (trimmed.length === 0 || trimmed.length > 128) {
    throw new SettlementRecordError("INVALID_RECORD", `${name} debe ser un identificador no vacío.`);
  }
  return trimmed;
}

function parseTimestamp(value: string, name: string): number {
  const parsed = typeof value === "string" ? Date.parse(value) : Number.NaN;
  if (Number.isNaN(parsed)) {
    throw new SettlementRecordError("INVALID_TIMESTAMP", `${name} debe ser una fecha ISO válida.`);
  }
  return parsed;
}

function iso(value: number): string {
  return new Date(value).toISOString();
}

/**
 * Calcula el reparto de una venta concreta del marketplace. Sólo se permite
 * `marketplace_listing`: el 75 % no se aplica a material abierto ni a
 * servicios, y `settleSale` ya rechaza activos que no pueden cobrarse.
 */
export function calculateCreatorSettlement(
  input: CreatorSettlementInput,
  now: Date = new Date(),
): SettlementRecord {
  const createdAt = iso(now.getTime());
  const orderId = requireId(input.orderId, "orderId");
  const listingId = requireId(input.listingId, "listingId");
  const creatorId = requireId(input.creatorId, "creatorId");

  const split = settleSale({
    assetClass: "marketplace_listing",
    grossCents: input.grossCents,
    processorFeeCents: input.processorFeeCents ?? 0,
    refundedCents: input.refundedCents ?? 0,
  });

  if (split.creatorCents <= 0) {
    throw new SettlementRecordError(
      "ZERO_CREATOR_AMOUNT",
      "El neto no produce un pago positivo al creador; no se crea un expediente de liquidación.",
    );
  }

  return {
    state: "CALCULATED",
    orderId,
    listingId,
    creatorId,
    split,
    providerReference: null,
    transfer: null,
    createdAt,
    updatedAt: createdAt,
    history: [
      {
        state: "CALCULATED",
        at: createdAt,
        note: "Reparto calculado sobre el neto; no se ha movido dinero.",
      },
    ],
  };
}

export interface InstructSettlementInput {
  providerReference: string;
  at: string;
}

/**
 * Registra la instrucción enviada a un proveedor de pagos. No confirma la
 * transferencia ni cambia el estado a SETTLED.
 */
export function instructCreatorSettlement(
  record: SettlementRecord,
  input: InstructSettlementInput,
): SettlementRecord {
  if (record.state !== "CALCULATED") {
    throw new SettlementRecordError(
      "INVALID_TRANSITION",
      `No se puede instruir un expediente en estado ${record.state}.`,
    );
  }

  const providerReference = typeof input.providerReference === "string" ? input.providerReference.trim() : "";
  if (providerReference.length < 8 || providerReference.length > 256) {
    throw new SettlementRecordError(
      "MISSING_PROVIDER_REFERENCE",
      "Se requiere una referencia de proveedor de al menos 8 caracteres.",
    );
  }

  const at = parseTimestamp(input.at, "at");
  if (at < Date.parse(record.createdAt)) {
    throw new SettlementRecordError("INVALID_TIMESTAMP", "La instrucción no puede ser anterior al cálculo.");
  }

  return {
    ...record,
    state: "INSTRUCTED",
    providerReference,
    updatedAt: iso(at),
    history: [
      ...record.history,
      {
        state: "INSTRUCTED",
        at: iso(at),
        note: "Instrucción registrada; la transferencia aún no está confirmada.",
      },
    ],
  };
}

export interface ConfirmSettlementInput {
  reference: string;
  confirmedAt: string;
  settledCents: number;
}

/**
 * Confirma la transferencia. Exige referencia, importe exacto y una fecha no
 * anterior a la instrucción. Sin estos tres elementos el expediente no pasa a
 * SETTLED.
 */
export function confirmCreatorSettlement(
  record: SettlementRecord,
  input: ConfirmSettlementInput,
): SettlementRecord {
  if (record.state !== "INSTRUCTED") {
    throw new SettlementRecordError(
      "INVALID_TRANSITION",
      `No se puede confirmar un expediente en estado ${record.state}.`,
    );
  }

  const reference = typeof input.reference === "string" ? input.reference.trim() : "";
  if (reference.length < 8 || reference.length > 256) {
    throw new SettlementRecordError(
      "MISSING_TRANSFER_EVIDENCE",
      "Se requiere una referencia de transferencia de al menos 8 caracteres.",
    );
  }

  if (!Number.isInteger(input.settledCents) || input.settledCents !== record.split.creatorCents) {
    throw new SettlementRecordError(
      "AMOUNT_MISMATCH",
      `El importe confirmado debe ser exactamente ${record.split.creatorCents} centavos al creador.`,
    );
  }

  const confirmedAt = parseTimestamp(input.confirmedAt, "confirmedAt");
  const instructedAt = Date.parse(record.updatedAt);
  if (confirmedAt < instructedAt) {
    throw new SettlementRecordError("INVALID_TIMESTAMP", "La confirmación no puede ser anterior a la instrucción.");
  }

  return {
    ...record,
    state: "SETTLED",
    transfer: {
      reference,
      confirmedAt: iso(confirmedAt),
      settledCents: input.settledCents,
    },
    updatedAt: iso(confirmedAt),
    history: [
      ...record.history,
      {
        state: "SETTLED",
        at: iso(confirmedAt),
        note: "Transferencia confirmada por el importe exacto del creador.",
      },
    ],
  };
}

/** Texto apto para superficies públicas. No presenta un cálculo como pago. */
export function describeSettlementRecord(record: SettlementRecord): string {
  const creator = (record.split.creatorCents / 100).toFixed(2);
  const platform = (record.split.platformCents / 100).toFixed(2);
  if (record.state === "CALCULATED") {
    return `Reparto calculado: ${creator} para el creador y ${platform} para la operación. No se ha movido dinero.`;
  }
  if (record.state === "INSTRUCTED") {
    return `Instrucción registrada con referencia ${record.providerReference}. La transferencia aún no está confirmada.`;
  }
  return `Transferencia confirmada: ${creator} al creador, evidencia ${record.transfer?.reference ?? "sin referencia"}.`;
}
