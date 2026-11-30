/**
 * Validated, bounded governance card for the native TypeScript runtime.
 *
 * The Python `govcard_unified` package remains a reference harness. This
 * schema carries its declarative shape into the Next.js codebase without
 * importing Python, reading credentials, calling the network or asserting
 * certification, legal compliance or production authorization.
 */

import { z } from "zod";

const CARD_ID = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,119}$/;
const VERSION = /^\d+\.\d+\.\d+(?:[-+][A-Za-z0-9.-]{1,40})?$/;
const ACTION_PREFIX = /^[a-z][a-z0-9._:-]{0,79}$/;
const FRAMEWORK = /^[A-Za-z0-9][A-Za-z0-9 ._/()-]{0,79}$/;
const UTC_MS = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;

const metadataValueSchema = z.union([
  z.string().max(200),
  z.number(),
  z.boolean(),
  z.null(),
]);

const postureSchema = z.enum(["prototype", "production", "enterprise"]);
const verdictSchema = z.enum(["ALLOW", "DENY", "REQUIRE_APPROVAL", "HOLD"]);

const ruleSchema = z
  .object({
    ruleId: z.string().regex(/^[A-Za-z0-9][A-Za-z0-9._:-]{0,119}$/),
    description: z.string().min(1).max(300),
    actionPrefix: z.string().regex(ACTION_PREFIX),
    minPosture: postureSchema,
    verdict: verdictSchema,
    conditionKey: z
      .string()
      .regex(/^[A-Za-z0-9_][A-Za-z0-9_.-]{0,79}$/)
      .nullable()
      .default(null),
    expectedValue: metadataValueSchema.default(null),
  })
  .strict();

const cardSchema = z
  .object({
    schema: z.literal("tamv-governance-card/v1"),
    cardId: z.string().regex(CARD_ID),
    version: z.string().regex(VERSION),
    posture: postureSchema,
    project: z
      .object({
        name: z.string().min(1).max(200),
        goals: z.array(z.string().min(1).max(300)).max(20),
        participantsAndRoles: z.record(z.string(), z.string().max(200)).default({}),
        decisionProcess: z.string().min(1).max(200),
      })
      .strict(),
    data: z
      .object({
        sources: z.array(z.string().min(1).max(200)).max(50),
        consentAndOptOut: z.string().max(300),
        piiHandling: z.string().max(300),
        accessPolicy: z.string().min(1).max(100),
      })
      .strict(),
    model: z
      .object({
        license: z.string().max(100),
        attributionMechanism: z.string().max(300),
        evaluationSuites: z.array(z.string().min(1).max(200)).max(20),
        buildProvenance: z.string().max(300),
      })
      .strict(),
    rules: z.array(ruleSchema).max(100),
    frameworks: z.array(z.string().regex(FRAMEWORK)).max(30),
    metadata: z.record(z.string(), metadataValueSchema).default({}),
    updatedAt: z.string().regex(UTC_MS),
  })
  .strict()
  .superRefine((card, context) => {
    const seen = new Set<string>();
    for (const rule of card.rules) {
      if (seen.has(rule.ruleId)) {
        context.addIssue({
          code: "custom",
          path: ["rules"],
          message: `duplicate rule_id: ${rule.ruleId}`,
        });
        return;
      }
      seen.add(rule.ruleId);
    }
  });

export type UnifiedGovernanceCard = z.infer<typeof cardSchema>;
export type UnifiedPosture = UnifiedGovernanceCard["posture"];
export type UnifiedCardRule = UnifiedGovernanceCard["rules"][number];
export type UnifiedVerdict = z.infer<typeof verdictSchema>;

export const POSTURE_ORDER: Record<UnifiedPosture, number> = {
  prototype: 1,
  production: 2,
  enterprise: 3,
};

/** Lower number means stronger authority degradation. ALLOW is the weakest claim. */
export const VERDICT_PRECEDENCE: Record<UnifiedVerdict, number> = {
  DENY: 0,
  HOLD: 1,
  REQUIRE_APPROVAL: 2,
  ALLOW: 3,
};

export const unifiedGovernanceCardSchema = cardSchema;

/** Fail-closed parser: unknown or cross-protocol fields are rejected. */
export function parseUnifiedGovernanceCard(input: unknown): UnifiedGovernanceCard {
  const parsed = cardSchema.safeParse(input);
  if (!parsed.success) throw new TypeError("invalid unified governance card");
  return parsed.data;
}

/**
 * Every matching, posture-eligible rule is considered. Stronger verdicts win
 * regardless of declaration order; longer prefixes and lexicographic IDs only
 * break ties inside the same verdict.
 */
export function findCardRules(
  card: UnifiedGovernanceCard,
  action: string,
  context: Record<string, unknown>,
): UnifiedCardRule[] {
  const activeRank = POSTURE_ORDER[card.posture];
  return card.rules
    .filter((rule) => {
      if (!action.startsWith(rule.actionPrefix)) return false;
      if (activeRank < POSTURE_ORDER[rule.minPosture]) return false;
      if (rule.conditionKey !== null && context[rule.conditionKey] !== rule.expectedValue) {
        return false;
      }
      return true;
    })
    .sort(
      (left, right) =>
        VERDICT_PRECEDENCE[left.verdict] - VERDICT_PRECEDENCE[right.verdict] ||
        right.actionPrefix.length - left.actionPrefix.length ||
        left.ruleId.localeCompare(right.ruleId),
    );
}

/** Backward-compatible accessor for the strongest matching rule. */
export function findCardRule(
  card: UnifiedGovernanceCard,
  action: string,
  context: Record<string, unknown>,
): UnifiedCardRule | null {
  return findCardRules(card, action, context)[0] ?? null;
}
