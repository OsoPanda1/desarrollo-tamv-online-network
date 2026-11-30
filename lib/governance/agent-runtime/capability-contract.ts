/**
 * Native capability contracts for governed agent actions.
 *
 * A contract describes authority boundaries only: which tools, paths, approval
 * triggers and credential references an agent may use. It holds no secret,
 * opens no network connection and grants no production permission. Missing or
 * malformed data is rejected so the runtime stays default-deny.
 */

import { z } from "zod";

const ID = /^[a-z][a-z0-9._:-]{0,79}$/;
const REF = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,119}$/;
const POSTURE = z.enum(["prototype", "production", "enterprise"]);

function isSafePathPrefix(value: string): boolean {
  return (
    value.length > 0 &&
    value.length <= 160 &&
    !value.startsWith("/") &&
    !value.includes("\\") &&
    !value.includes("\0") &&
    !value.includes("//") &&
    !value.split("/").includes("..")
  );
}

function isSafeRelativePath(value: string): boolean {
  return isSafePathPrefix(value);
}

const capabilitySchema = z
  .object({
    schema: z.literal("tamv-agent-capability/v1"),
    contractId: z.string().regex(ID),
    agentId: z.string().regex(ID),
    version: z.string().regex(/^\d+\.\d+\.\d+(?:[-+][A-Za-z0-9.-]{1,40})?$/),
    posture: POSTURE,
    allowedTools: z.array(z.string().regex(ID)).min(1).max(50),
    allowedPathPrefixes: z
      .array(z.string().refine(isSafePathPrefix, "unsafe path prefix"))
      .max(50)
      .default([]),
    requireHumanApprovalFor: z.array(z.string().regex(ID)).max(50).default([]),
    credentialRefs: z.array(z.string().regex(REF)).max(20).default([]),
    credentialTools: z.array(z.string().regex(ID)).max(50).default([]),
    maxCallsPerRun: z.number().int().min(1).max(1000),
    maxEstimatedCostUsd: z.number().finite().min(0).max(10_000),
    requireKillSwitch: z.boolean().default(true),
  })
  .strict()
  .superRefine((contract, context) => {
    const tools = new Set<string>();
    for (const tool of contract.allowedTools) {
      if (tools.has(tool)) {
        context.addIssue({ code: "custom", path: ["allowedTools"], message: `duplicate tool: ${tool}` });
      }
      tools.add(tool);
    }
    for (const tool of contract.credentialTools) {
      if (!tools.has(tool)) {
        context.addIssue({
          code: "custom",
          path: ["credentialTools"],
          message: `credential tool is not allowed: ${tool}`,
        });
      }
    }
  });

export type AgentCapabilityContract = z.infer<typeof capabilitySchema>;
export type AgentPosture = z.infer<typeof POSTURE>;

/** Fail-closed parser: unknown fields and unsafe paths are rejected. */
export function parseCapabilityContract(input: unknown): AgentCapabilityContract {
  const parsed = capabilitySchema.safeParse(input);
  if (!parsed.success) throw new TypeError("invalid agent capability contract");
  return parsed.data;
}

export function isToolAllowed(contract: AgentCapabilityContract, tool: string): boolean {
  return typeof tool === "string" && contract.allowedTools.includes(tool);
}

export function isPathAllowed(contract: AgentCapabilityContract, candidate: string): boolean {
  if (typeof candidate !== "string" || !isSafeRelativePath(candidate)) return false;
  return contract.allowedPathPrefixes.some((prefix) => {
    const normalized = prefix.endsWith("/") ? prefix : `${prefix}/`;
    return candidate === prefix || candidate.startsWith(normalized);
  });
}

export function requiresHumanApproval(
  contract: AgentCapabilityContract,
  action: string,
): boolean {
  return contract.requireHumanApprovalFor.some((prefix) => action.startsWith(prefix));
}

export function requiresCredential(contract: AgentCapabilityContract, tool: string): boolean {
  return contract.credentialTools.includes(tool);
}
