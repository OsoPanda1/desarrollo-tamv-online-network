import { sql } from "drizzle-orm";
import {
  bigint,
  index,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  varchar,
} from "drizzle-orm/pg-core";

const timestamptz = (name: string) => timestamp(name, { withTimezone: true, mode: "date" });

/**
 * Transactional MSR v2 persistence.
 *
 * Identity is derived from the authenticated Better Auth session, never from
 * caller-controlled tenant/principal headers. The receipt JSON is retained so
 * the exact signed envelope can be exported and verified later.
 */
export const msrIdempotencyKeys = pgTable(
  "msr_idempotency_keys",
  {
    id: text("id").primaryKey().default(sql`gen_random_uuid()::text`),
    tenantId: varchar("tenant_id", { length: 64 }).notNull().default("default"),
    principalId: varchar("principal_id", { length: 128 }).notNull(),
    idempotencyScope: varchar("idempotency_scope", { length: 128 }).notNull(),
    idempotencyKey: varchar("idempotency_key", { length: 256 }).notNull(),
    requestHash: varchar("request_hash", { length: 64 }).notNull(),
    status: varchar("status", { length: 32 }).notNull().default("processing"),
    responseStatusCode: varchar("response_status_code", { length: 8 }),
    responseBody: jsonb("response_body").$type<Record<string, unknown> | null>(),
    createdAt: timestamptz("created_at").notNull().defaultNow(),
    updatedAt: timestamptz("updated_at").notNull().defaultNow(),
    expiresAt: timestamptz("expires_at"),
  },
  (table) => [
    uniqueIndex("idx_msr_idempotency_strict_uniq").on(
      table.tenantId,
      table.principalId,
      table.idempotencyScope,
      table.idempotencyKey,
    ),
  ],
);

export const msrReceipts = pgTable(
  "msr_receipts",
  {
    id: varchar("id", { length: 128 }).primaryKey(),
    tenantId: varchar("tenant_id", { length: 64 }).notNull().default("default"),
    principalId: varchar("principal_id", { length: 128 }).notNull(),
    operation: varchar("operation", { length: 128 }).notNull(),
    policyId: varchar("policy_id", { length: 128 }).notNull(),
    policyVersion: varchar("policy_version", { length: 32 }).notNull(),
    canonicalPayloadHash: varchar("canonical_payload_hash", { length: 64 }).notNull(),
    checkpointRoot: varchar("checkpoint_root", { length: 64 }),
    merkleLeafIndex: bigint("merkle_leaf_index", { mode: "number" }),
    evidenceState: varchar("evidence_state", { length: 32 }).notNull(),
    signatureAlgorithm: varchar("signature_algorithm", { length: 32 }).notNull(),
    signatureValue: text("signature_value").notNull(),
    publicKeyFingerprint: varchar("public_key_fingerprint", { length: 64 }).notNull(),
    payloadMetadata: jsonb("payload_metadata").$type<Record<string, unknown>>().notNull(),
    receipt: jsonb("receipt").$type<Record<string, unknown>>().notNull(),
    createdAt: timestamptz("created_at").notNull().defaultNow(),
  },
  (table) => [
    index("idx_msr_receipts_tenant_op").on(table.tenantId, table.operation, table.createdAt.desc()),
    index("idx_msr_receipts_checkpoint").on(table.checkpointRoot).where(sql`${table.checkpointRoot} IS NOT NULL`),
    index("idx_msr_receipts_state").on(table.evidenceState, table.createdAt.desc()),
  ],
);

export const msrOutbox = pgTable(
  "msr_outbox",
  {
    id: bigint("id", { mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
    receiptId: varchar("receipt_id", { length: 128 })
      .notNull()
      .references(() => msrReceipts.id, { onDelete: "restrict" }),
    eventType: varchar("event_type", { length: 64 }).notNull(),
    payload: jsonb("payload").$type<Record<string, unknown>>().notNull(),
    status: varchar("status", { length: 32 }).notNull().default("pending"),
    retryCount: bigint("retry_count", { mode: "number" }).notNull().default(0),
    createdAt: timestamptz("created_at").notNull().defaultNow(),
    dispatchedAt: timestamptz("dispatched_at"),
  },
  (table) => [
    uniqueIndex("idx_msr_outbox_receipt_event_uniq").on(table.receiptId, table.eventType),
    index("idx_msr_outbox_pending")
      .on(table.status, table.createdAt, table.id)
      .where(sql`${table.status} IN ('pending', 'failed')`),
  ],
);
