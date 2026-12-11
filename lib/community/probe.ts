import { existsSync } from "node:fs";
import { join } from "node:path";

import groupsConfig from "../../data/community/groups.json";
import { pool } from "@/lib/db";
import { probeDatabaseReadiness } from "@/lib/db/readiness";
import {
  buildCommunityStatus,
  type CommunityStatusPayload,
  type ComponentSignals,
  type GroupDefinition,
  type SignalObservation,
} from "./status";

/**
 * Sondas del estado de la comunidad. Este archivo sí toca disco y base de
 * datos; sólo debe importarse desde el servidor (route handler y server
 * component). No se importa en componentes cliente.
 */

interface GroupRecord extends GroupDefinition {
  evidenceRefs: string[];
}

interface GroupsConfig {
  schema: string;
  status: string;
  ratification: string;
  legalEntity: null;
  groups: GroupRecord[];
}

const config = groupsConfig as unknown as GroupsConfig;

const GOVERNANCE_FILES = [
  "GOVERNANCE.md",
  ".github/CODEOWNERS",
  "docs/community/governance-charter.md",
] as const;

/** Grupos con una superficie que puede sondearse en runtime. */
const RUNTIME_PROBES: Record<string, string> = {
  "hcu-fed-place-community": "foro/base de datos",
};

const DATABASE_PROBE_TIMEOUT_MS = 1_200;

function existsAll(references: readonly string[]): boolean {
  return references.length > 0 && references.every((reference) => existsSync(join(/*turbopackIgnore: true*/ process.cwd(), reference)));
}

async function forumRuntimeObservation(): Promise<SignalObservation> {
  const reference = "sonda de readiness PostgreSQL (SELECT 1)";
  try {
    const reachable = await probeDatabaseReadiness(pool, {
      timeoutMs: DATABASE_PROBE_TIMEOUT_MS,
      connectionString: process.env.DATABASE_URL,
    });
    if (reachable) {
      return {
        value: true,
        reference,
        detail:
          "La base de datos respondió a una consulta trivial dentro del presupuesto; no prueba contenido, permisos, moderación ni disponibilidad del foro.",
      };
    }
    return {
      value: false,
      reference,
      detail:
        "La base de datos no respondió dentro del presupuesto de 1.2 s; el foro puede no estar disponible. No se expone el error.",
    };
  } catch {
    return {
      value: false,
      reference,
      detail:
        "La sonda de base de datos falló; el foro puede no estar disponible. No se expone el error.",
    };
  }
}

function runtimeObservation(groupId: string, forum: SignalObservation): SignalObservation {
  if (RUNTIME_PROBES[groupId]) return forum;
  return {
    value: null,
    reference: "sin sonda operativa registrada para este grupo",
  };
}

/**
 * Recoge señales reales y construye el estado. Nunca marca un grupo como
 * operativo sin una sonda que haya respondido, y nunca marca `HumanRatified`
 * como True porque no existe un registro firmado en este repositorio.
 */
export async function collectCommunityStatus(now = new Date()): Promise<CommunityStatusPayload> {
  const generatedAt = now.toISOString();
  const forum = await forumRuntimeObservation();
  const governanceReady = existsAll(GOVERNANCE_FILES);
  const governanceReference = GOVERNANCE_FILES.join(", ");

  const signals: ComponentSignals[] = config.groups.map((group) => ({
    id: group.id,
    artifactPresent: {
      value: existsAll(group.evidenceRefs),
      reference: group.evidenceRefs.join(", "),
    },
    configurationValid: {
      value: governanceReady,
      reference: governanceReference,
    },
    runtimeReachable: runtimeObservation(group.id, forum),
    humanRatified: {
      value: null,
      reference: "docs/community/decision-record-template.json",
    },
  }));

  return buildCommunityStatus({
    groups: config.groups,
    signals,
    generatedAt,
    groupsSchema: config.schema,
  });
}
