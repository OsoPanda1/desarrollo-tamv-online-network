import { existsSync } from "node:fs";
import { join } from "node:path";

import groupsConfig from "../../data/community/groups.json";
import modulesConfig from "../../data/community/modules.json";
import {
  buildCommunityModules,
  validateCommunityModules,
  type CommunityModulesPayload,
  type CommunityModulesRegistry,
} from "./modules.ts";

/**
 * Sonda del registro de módulos. Este archivo sí toca disco; sólo debe
 * importarse desde el servidor (route handler y server component).
 *
 * Si el registro no cumple las reglas de evidencia, la sonda falla cerrado y
 * el endpoint responde 503. Es preferible no publicar nada a publicar una
 * tabla que se contradice.
 */

interface GroupsConfig {
  groups: { federationCode: string }[];
}

const registry = modulesConfig as unknown as CommunityModulesRegistry;
const groups = groupsConfig as unknown as GroupsConfig;

export function communityModuleRegistryErrors(): string[] {
  return validateCommunityModules(registry, {
    federationCodes: groups.groups.map((group) => group.federationCode),
  });
}

export async function collectCommunityModules(now = new Date()): Promise<CommunityModulesPayload> {
  const errors = communityModuleRegistryErrors();
  if (errors.length > 0) {
    throw new Error(`COMMUNITY_MODULES_INVALID: ${errors.join("; ")}`);
  }

  const observed: Record<string, boolean> = {};
  for (const module of registry.modules) {
    for (const path of [...module.evidence, ...module.tests]) {
      observed[path] = existsSync(join(/*turbopackIgnore: true*/ process.cwd(), path));
    }
  }

  return buildCommunityModules({
    registry,
    generatedAt: now.toISOString(),
    observed,
  });
}
