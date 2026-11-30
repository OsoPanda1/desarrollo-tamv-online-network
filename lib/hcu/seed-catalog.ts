/**
 * Strict, local reader for the declared HCU hypothesis seed.
 *
 * The catalog is bundled statically from `data/seed/hcu-graph.json`; no network
 * or database access is performed. It is a declared hypothesis, not applied
 * database state, a measurement, a simulation result or a causal claim. Only
 * counts, a digest and caveats are exposed to consumers.
 */

import { createHash } from "node:crypto";
import seedCatalog from "../../data/seed/hcu-graph.json" with { type: "json" };
import { canonicalizeMerkleRecord } from "../lgs/merkle.ts";

export const HCU_SEED_SCHEMA = "tamv-hcu-seed-summary/v1" as const;
const DOMAIN = "TAMV-HCU-SEED-V1\0";

export interface HcuSeedCounts {
  domains: number;
  atoms: number;
  hyperedges: number;
  preparedFailureCases: number;
}

export interface HcuSeedSummary {
  schema: typeof HCU_SEED_SCHEMA;
  status: "declared-hypothesis-seed";
  appliedToDatabase: false;
  counts: HcuSeedCounts;
  digestSha256: string;
  limitations: readonly string[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Validates the minimal shape required before any count can be published. */
export function validateHcuSeedCatalog(input: unknown): HcuSeedCounts {
  if (!isRecord(input)) throw new TypeError("HCU seed catalog must be an object.");
  if (typeof input._note !== "string" || input._note.trim().length === 0) {
    throw new TypeError("HCU seed catalog note is missing.");
  }
  if (!isRecord(input.derivedAggregates) || !isRecord(input.hubScenarios)) {
    throw new TypeError("HCU seed aggregates and scenarios must be objects.");
  }

  const lengths = {
    domains: input.hcu_domains,
    atoms: input.hcu_atoms,
    hyperedges: input.hcu_hyperedges,
    preparedFailureCases: input.preparedFailureCases,
  };
  const counts = {} as HcuSeedCounts;
  for (const [key, value] of Object.entries(lengths) as [keyof HcuSeedCounts, unknown][]) {
    if (!Array.isArray(value) || value.length === 0) {
      throw new TypeError(`HCU seed ${key} must be a non-empty array.`);
    }
    counts[key] = value.length;
  }
  return counts;
}

export function summarizeHcuSeedCatalog(input: unknown): HcuSeedSummary {
  const counts = validateHcuSeedCatalog(input);
  const digestSha256 = createHash("sha256")
    .update(`${DOMAIN}${canonicalizeMerkleRecord(input)}`, "utf8")
    .digest("hex");

  return {
    schema: HCU_SEED_SCHEMA,
    status: "declared-hypothesis-seed",
    appliedToDatabase: false,
    counts,
    digestSha256,
    limitations: Object.freeze([
      "Declared hypothesis seed; it has not been applied to any database.",
      "Counts and digests are not measurements, predictions or causal evidence.",
      "No translation, identifier reconciliation or human review is implied.",
      "No private or project-specific seed content is exposed by this summary.",
    ]),
  };
}

/** Returns the bundled seed summary. It never reads a database or network. */
export function getHcuSeedSummary(): HcuSeedSummary {
  return summarizeHcuSeedCatalog(seedCatalog);
}
