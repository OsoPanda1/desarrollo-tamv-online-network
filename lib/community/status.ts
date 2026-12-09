/**
 * Estado de la comunidad TAMV — modelo de condiciones.
 *
 * Este módulo adopta la semántica de `conditions` de Kubernetes
 * (`type` / `status` / `reason` / `message` / `lastTransitionTime`) pero NO usa
 * la API `ComponentStatus`, deprecada desde Kubernetes v1.19. El `kind` propio
 * es `CommunityStatus` y la versión es `community.tamv.online/v1alpha1`.
 *
 * Regla epistémica: una condición sólo es `True` cuando la sonda que la produce
 * lo demuestra. La falta de sonda se reporta como `Unknown`, nunca como
 * `Healthy`. `HumanRatified` permanece `Unknown` hasta que exista un registro
 * de decisión firmado y versionado.
 *
 * Este archivo es lógica pura: no lee disco, no consulta la base de datos y no
 * importa Next.js. Las sondas viven en `lib/community/probe.ts`.
 */

export type ConditionStatus = "True" | "False" | "Unknown";

export type ConditionType =
  | "ArtifactPresent"
  | "ConfigurationValid"
  | "RuntimeReachable"
  | "HumanRatified";

export type AssessedState = "operational" | "degraded" | "unverified";

export type OverallCommunityState = "operational" | "partial" | "degraded" | "unverified";

export interface SignalObservation {
  value: boolean | null;
  reference: string;
  detail?: string;
}

export interface ComponentSignals {
  id: string;
  artifactPresent: SignalObservation;
  configurationValid: SignalObservation;
  runtimeReachable: SignalObservation;
  humanRatified: SignalObservation;
}

export interface GroupDefinition {
  id: string;
  federationCode: string;
  sortOrder: number;
  nameEs: string;
  nameEn: string;
}

export interface CommunityCondition {
  type: ConditionType;
  status: ConditionStatus;
  reason: string;
  message: string;
  lastTransitionTime: string;
}

export interface CommunityComponentStatus {
  id: string;
  federationCode: string;
  nameEs: string;
  nameEn: string;
  assessedState: AssessedState;
  conditions: CommunityCondition[];
}

export interface CommunityStatusSummary {
  components: number;
  operational: number;
  degraded: number;
  unverified: number;
}

export interface CommunityStatusPayload {
  apiVersion: "community.tamv.online/v1alpha1";
  kind: "CommunityStatus";
  generatedAt: string;
  overall: OverallCommunityState;
  summary: CommunityStatusSummary;
  governance: {
    groupsSchema: string;
    status: "proposed";
    legalEntity: null;
  };
  components: CommunityComponentStatus[];
  limitations: string[];
}

export const COMMUNITY_STATUS_API_VERSION = "community.tamv.online/v1alpha1" as const;

export const COMMUNITY_STATUS_LIMITATIONS: readonly string[] = Object.freeze([
  "Una condición True prueba sólo lo que su mensaje declara; no es certificación, auditoría externa ni autorización de producción.",
  "HumanRatified permanece Unknown hasta que exista un registro de decisión firmado y versionado.",
  "lastTransitionTime usa el instante de generación porque esta implementación no persiste historial de transiciones.",
  "No se usa la API ComponentStatus de Kubernetes, deprecada en v1.19+; sólo se adoptan los nombres de condición.",
  "La ausencia de una sonda se reporta como Unknown, nunca como Healthy.",
]);

function conditionStatus(observation: SignalObservation): ConditionStatus {
  if (observation.value === null) return "Unknown";
  return observation.value ? "True" : "False";
}

function conditionReason(type: ConditionType, status: ConditionStatus): string {
  if (status === "True") return `${type}Confirmed`;
  if (status === "False") return `${type}Failed`;
  return `${type}NotObserved`;
}

function conditionMessage(
  type: ConditionType,
  status: ConditionStatus,
  observation: SignalObservation,
): string {
  if (observation.detail) return observation.detail;

  if (type === "ArtifactPresent") {
    if (status === "True") {
      return `Los artefactos de referencia existen en el árbol desplegado (${observation.reference}); su presencia no demuestra que el servicio opere.`;
    }
    if (status === "False") {
      return `Falta al menos un artefacto de referencia (${observation.reference}).`;
    }
    return `No se evaluó la presencia de artefactos (${observation.reference}).`;
  }

  if (type === "ConfigurationValid") {
    if (status === "True") {
      return `Los documentos de gobernanza y CODEOWNERS existen (${observation.reference}); no prueban ratificación ni revisión independiente.`;
    }
    if (status === "False") {
      return `Falta configuración de gobernanza esperada (${observation.reference}).`;
    }
    return `No se evaluó la configuración de gobernanza (${observation.reference}).`;
  }

  if (type === "RuntimeReachable") {
    if (status === "True") {
      return `Una sonda operativa respondió (${observation.reference}); no prueba todas las funciones del grupo.`;
    }
    if (status === "False") {
      return `La sonda operativa falló o expiró (${observation.reference}).`;
    }
    return `No existe sonda operativa para este grupo (${observation.reference}); se reporta Unknown, no Healthy.`;
  }

  if (status === "True") {
    return `Existe un registro de ratificación (${observation.reference}).`;
  }
  if (status === "False") {
    return `El registro de ratificación fue consultado y no acredita ratificación (${observation.reference}).`;
  }
  return `No existe un registro firmado de ratificación (${observation.reference}); se reporta Unknown.`;
}

function buildCondition(
  type: ConditionType,
  observation: SignalObservation,
  generatedAt: string,
): CommunityCondition {
  const status = conditionStatus(observation);
  return {
    type,
    status,
    reason: conditionReason(type, status),
    message: conditionMessage(type, status, observation),
    lastTransitionTime: generatedAt,
  };
}

const UNREGISTERED: SignalObservation = {
  value: null,
  reference: "sin señal registrada",
  detail: "No se registró una sonda para este grupo; se reporta Unknown.",
};

function signalFor(signals: ComponentSignals[], id: string): ComponentSignals {
  const found = signals.find((signal) => signal.id === id);
  if (found) return found;
  return {
    id,
    artifactPresent: UNREGISTERED,
    configurationValid: UNREGISTERED,
    runtimeReachable: UNREGISTERED,
    humanRatified: UNREGISTERED,
  };
}

function assessedState(conditions: CommunityCondition[]): AssessedState {
  if (conditions.some((condition) => condition.status === "False")) return "degraded";
  const runtime = conditions.find((condition) => condition.type === "RuntimeReachable");
  if (runtime?.status === "True") return "operational";
  return "unverified";
}

export interface BuildCommunityStatusInput {
  groups: GroupDefinition[];
  signals: ComponentSignals[];
  generatedAt: string;
  groupsSchema: string;
}

/**
 * Construye el estado determinista a partir de señales ya observadas.
 * No inventa observaciones: cada señal desconocida queda en `Unknown`.
 */
export function buildCommunityStatus(input: BuildCommunityStatusInput): CommunityStatusPayload {
  const orderedGroups = [...input.groups].sort((a, b) => a.sortOrder - b.sortOrder);

  const components = orderedGroups.map((group): CommunityComponentStatus => {
    const signal = signalFor(input.signals, group.id);
    const conditions: CommunityCondition[] = [
      buildCondition("ArtifactPresent", signal.artifactPresent, input.generatedAt),
      buildCondition("ConfigurationValid", signal.configurationValid, input.generatedAt),
      buildCondition("RuntimeReachable", signal.runtimeReachable, input.generatedAt),
      buildCondition("HumanRatified", signal.humanRatified, input.generatedAt),
    ];
    return {
      id: group.id,
      federationCode: group.federationCode,
      nameEs: group.nameEs,
      nameEn: group.nameEn,
      assessedState: assessedState(conditions),
      conditions,
    };
  });

  const summary: CommunityStatusSummary = {
    components: components.length,
    operational: components.filter((component) => component.assessedState === "operational").length,
    degraded: components.filter((component) => component.assessedState === "degraded").length,
    unverified: components.filter((component) => component.assessedState === "unverified").length,
  };

  const overall: OverallCommunityState =
    summary.degraded > 0
      ? "degraded"
      : summary.components > 0 && summary.operational === summary.components
        ? "operational"
        : summary.operational > 0
          ? "partial"
          : "unverified";

  return {
    apiVersion: COMMUNITY_STATUS_API_VERSION,
    kind: "CommunityStatus",
    generatedAt: input.generatedAt,
    overall,
    summary,
    governance: {
      groupsSchema: input.groupsSchema,
      status: "proposed",
      legalEntity: null,
    },
    components,
    limitations: [...COMMUNITY_STATUS_LIMITATIONS],
  };
}
