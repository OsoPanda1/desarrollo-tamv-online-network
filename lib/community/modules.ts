/**
 * Registro de módulos comunitarios — lógica pura.
 *
 * Este archivo no lee disco, no consulta la base de datos y no importa Next.js.
 * Su función es doble:
 *
 *   1. Validar que el registro no contradiga las reglas de evidencia del
 *      proyecto (estado declarado, evidencia y prueba citadas, licencias de
 *      terceros no incorporadas, nada de certificaciones ni SLA inventados).
 *   2. Derivar un reporte en el que el estado verificado NUNCA pueda superar al
 *      estado declarado. Si falta un archivo o una prueba, el estado baja.
 *
 * Etiquetas: `implemented-local` y `partial-local` sólo significan "existe en
 * este árbol y su prueba se ejecutó localmente". No significan despliegue,
 * certificación ni autorización de producción.
 */

export type ModuleState = "implemented-local" | "partial-local" | "declared" | "blocked";

export const MODULE_STATES: readonly ModuleState[] = Object.freeze([
  "implemented-local",
  "partial-local",
  "declared",
  "blocked",
]);

export const COPYLEFT_LICENSES: readonly string[] = Object.freeze([
  "AGPL-3.0",
  "GPL-3.0",
  "GPL-2.0",
  "OSL-3.0",
  "MPL-2.0",
  "EUPL-1.2",
]);

/** Frases que este repositorio no puede publicar sin un artefacto que las pruebe. */
export const FORBIDDEN_CLAIMS: readonly string[] = Object.freeze([
  "20/20",
  "openAireCertified",
  "SETTLED_DIRECTLY",
  "certificado por",
  "certified by",
  "SLA garantizado",
  "guaranteed SLA",
  "listo para producción",
  "production-ready",
]);

export interface UpstreamRepoEntry {
  repo: string;
  license: string;
  licenseSource: string;
  integration: "none" | "reference";
}

export interface CommunityModuleDefinition {
  id: string;
  specArea: string;
  nameEs: string;
  nameEn: string;
  federationCodes: string[];
  state: ModuleState;
  evidence: string[];
  tests: string[];
  testedAt?: string;
  upstream: string[];
  blockedBy: string[];
  notIncludedEs: string[];
  notIncludedEn: string[];
}

export interface CommunityModulesRegistry {
  schema: "tamv-community-modules/v1";
  status: "proposed";
  ratification: "none";
  legalEntity: null;
  canonicalFederationSource: string;
  licenseCheckedAt: string;
  licenseCheckMethod: string;
  noteEs: string;
  noteEn: string;
  upstream: UpstreamRepoEntry[];
  modules: CommunityModuleDefinition[];
}

export interface ModuleArtifactObservation {
  path: string;
  observed: boolean;
}

export interface ModuleUpstreamReport {
  repo: string;
  license: string;
  integration: "none" | "reference";
}

export interface CommunityModuleEntry {
  id: string;
  specArea: string;
  nameEs: string;
  nameEn: string;
  federationCodes: string[];
  declaredState: ModuleState;
  verifiedState: ModuleState;
  evidence: ModuleArtifactObservation[];
  tests: ModuleArtifactObservation[];
  upstream: ModuleUpstreamReport[];
  blockedBy: string[];
  notIncludedEs: string[];
  notIncludedEn: string[];
}

export interface CommunityModulesSummary {
  modules: number;
  implementedLocal: number;
  partialLocal: number;
  declared: number;
  blocked: number;
  upstreamRepos: number;
  incorporatedRepos: number;
  evidencePaths: number;
  evidenceMissing: number;
}

export interface CommunityModulesPayload {
  schema: "tamv-community-modules/v1";
  generatedAt: string;
  governance: {
    status: "proposed";
    ratification: "none";
    legalEntity: null;
    canonicalFederationSource: string;
    licenseCheckedAt: string;
    licenseCheckMethod: string;
  };
  summary: CommunityModulesSummary;
  modules: CommunityModuleEntry[];
  limitations: string[];
}

export const COMMUNITY_MODULES_LIMITATIONS: readonly string[] = Object.freeze([
  "Un estado verificado nunca supera al declarado: la falta de un archivo o de una prueba sólo puede degradar la etiqueta.",
  "Los repositorios upstream se citan como referencia de diseño; ninguno está incorporado y ninguna licencia de terceros se relicencia con este registro.",
  "El registro no prueba despliegue, disponibilidad, certificación externa, SLA ni autorización de producción.",
  "La comprobación de licencias usa el SPDX declarado por GitHub en la fecha indicada; no sustituye revisión legal de compatibilidad.",
  "Un planificador o un cálculo puro no se convierte en servicio operativo sin persistencia, credenciales y un entorno verificado.",
]);

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

/**
 * Devuelve una lista de errores. Una lista vacía significa que el registro
 * cumple las reglas. No lanza: el llamador decide si falla cerrado.
 */
export function validateCommunityModules(
  registry: CommunityModulesRegistry,
  options: { federationCodes: readonly string[] },
): string[] {
  const errors: string[] = [];
  const federationCodes = new Set(options.federationCodes);

  if (registry.schema !== "tamv-community-modules/v1") errors.push("schema inesperado");
  if (registry.status !== "proposed") errors.push("status debe ser proposed");
  if (registry.ratification !== "none") errors.push("ratification debe ser none");
  if (registry.legalEntity !== null) errors.push("legalEntity debe ser null");
  if (!isNonEmptyString(registry.canonicalFederationSource)) errors.push("falta canonicalFederationSource");
  if (!isNonEmptyString(registry.licenseCheckedAt)) errors.push("falta licenseCheckedAt");
  if (!isNonEmptyString(registry.licenseCheckMethod)) errors.push("falta licenseCheckMethod");
  if (!isNonEmptyString(registry.noteEs) || !isNonEmptyString(registry.noteEn)) errors.push("faltan notas bilingües");

  if (!Array.isArray(registry.upstream) || registry.upstream.length === 0) {
    errors.push("upstream debe ser un arreglo no vacío");
  }

  const upstreamByName = new Map<string, UpstreamRepoEntry>();
  for (const entry of registry.upstream ?? []) {
    if (!isNonEmptyString(entry.repo)) {
      errors.push("upstream sin repo");
      continue;
    }
    if (upstreamByName.has(entry.repo)) errors.push(`upstream duplicado: ${entry.repo}`);
    if (!isNonEmptyString(entry.license)) errors.push(`upstream sin licencia: ${entry.repo}`);
    if (!isNonEmptyString(entry.licenseSource)) errors.push(`upstream sin fuente de licencia: ${entry.repo}`);
    if (entry.integration !== "none" && entry.integration !== "reference") {
      errors.push(`integración inválida en ${entry.repo}: ${String(entry.integration)}`);
    }
    if (COPYLEFT_LICENSES.includes(entry.license) && entry.integration !== "none") {
      errors.push(`licencia copyleft no puede declararse incorporada: ${entry.repo} (${entry.license})`);
    }
    upstreamByName.set(entry.repo, entry);
  }

  if (!Array.isArray(registry.modules) || registry.modules.length === 0) {
    errors.push("modules debe ser un arreglo no vacío");
  }

  const seenIds = new Set<string>();
  for (const module of registry.modules ?? []) {
    const where = isNonEmptyString(module.id) ? module.id : "(sin id)";
    if (!isNonEmptyString(module.id)) errors.push("módulo sin id");
    if (seenIds.has(module.id)) errors.push(`módulo duplicado: ${where}`);
    seenIds.add(module.id);

    if (!isNonEmptyString(module.specArea)) errors.push(`${where}: falta specArea`);
    if (!isNonEmptyString(module.nameEs) || !isNonEmptyString(module.nameEn)) {
      errors.push(`${where}: faltan nombres bilingües`);
    }
    if (!MODULE_STATES.includes(module.state)) errors.push(`${where}: estado inválido ${String(module.state)}`);

    if (!Array.isArray(module.federationCodes) || module.federationCodes.length === 0) {
      errors.push(`${where}: debe declarar al menos una federación canónica`);
    } else {
      for (const code of module.federationCodes) {
        if (!federationCodes.has(code)) errors.push(`${where}: federación no canónica ${code}`);
      }
    }

    if (!isStringArray(module.evidence)) errors.push(`${where}: evidence debe ser arreglo de rutas`);
    if (!isStringArray(module.tests)) errors.push(`${where}: tests debe ser arreglo de rutas`);
    if (!isStringArray(module.blockedBy)) errors.push(`${where}: blockedBy debe ser arreglo`);
    if (!isStringArray(module.notIncludedEs) || module.notIncludedEs.length === 0) {
      errors.push(`${where}: notIncludedEs debe declarar límites`);
    }
    if (!isStringArray(module.notIncludedEn) || module.notIncludedEn.length === 0) {
      errors.push(`${where}: notIncludedEn debe declarar límites`);
    }
    if (!isStringArray(module.upstream)) errors.push(`${where}: upstream debe ser arreglo`);
    for (const repo of module.upstream ?? []) {
      if (!upstreamByName.has(repo)) errors.push(`${where}: upstream no declarado ${repo}`);
    }

    const isLocal = module.state === "implemented-local" || module.state === "partial-local";
    if (isLocal) {
      if (!module.evidence?.length) errors.push(`${where}: ${module.state} exige evidencia`);
      if (!module.tests?.length) errors.push(`${where}: ${module.state} exige al menos una prueba`);
      if (!isNonEmptyString(module.testedAt)) errors.push(`${where}: ${module.state} exige testedAt`);
    }
    if ((module.state === "declared" || module.state === "blocked") && !module.blockedBy?.length) {
      errors.push(`${where}: ${module.state} exige blockedBy`);
    }
  }

  const serialized = JSON.stringify(registry);
  for (const claim of FORBIDDEN_CLAIMS) {
    if (serialized.includes(claim)) errors.push(`afirmación prohibida sin artefacto: ${claim}`);
  }

  return errors;
}

function observedAll(paths: readonly string[], observed: Readonly<Record<string, boolean>>): ModuleArtifactObservation[] {
  return paths.map((path) => ({ path, observed: observed[path] === true }));
}

/**
 * Deriva el estado verificado. Regla única: degradar, nunca promover.
 */
export function deriveVerifiedState(
  declared: ModuleState,
  evidence: readonly ModuleArtifactObservation[],
  tests: readonly ModuleArtifactObservation[],
): ModuleState {
  if (declared === "declared" || declared === "blocked") return declared;

  const missingEvidence = evidence.filter((item) => !item.observed);
  const missingTests = tests.filter((item) => !item.observed);
  if (missingEvidence.length === 0 && missingTests.length === 0) return declared;

  const anyEvidence = evidence.some((item) => item.observed);
  const anyTest = tests.some((item) => item.observed);
  return anyEvidence || anyTest ? "partial-local" : "blocked";
}

export interface BuildCommunityModulesInput {
  registry: CommunityModulesRegistry;
  generatedAt: string;
  observed: Readonly<Record<string, boolean>>;
}

export function buildCommunityModules(input: BuildCommunityModulesInput): CommunityModulesPayload {
  const { registry } = input;
  const upstreamByName = new Map(registry.upstream.map((entry) => [entry.repo, entry]));

  const modules = registry.modules.map((module): CommunityModuleEntry => {
    const evidence = observedAll(module.evidence, input.observed);
    const tests = observedAll(module.tests, input.observed);
    return {
      id: module.id,
      specArea: module.specArea,
      nameEs: module.nameEs,
      nameEn: module.nameEn,
      federationCodes: [...module.federationCodes],
      declaredState: module.state,
      verifiedState: deriveVerifiedState(module.state, evidence, tests),
      evidence,
      tests,
      upstream: module.upstream.map((repo) => {
        const entry = upstreamByName.get(repo);
        return {
          repo,
          license: entry?.license ?? "unverified",
          integration: entry?.integration ?? "none",
        };
      }),
      blockedBy: [...module.blockedBy],
      notIncludedEs: [...module.notIncludedEs],
      notIncludedEn: [...module.notIncludedEn],
    };
  });

  const allEvidence = modules.flatMap((module) => module.evidence);
  const summary: CommunityModulesSummary = {
    modules: modules.length,
    implementedLocal: modules.filter((module) => module.verifiedState === "implemented-local").length,
    partialLocal: modules.filter((module) => module.verifiedState === "partial-local").length,
    declared: modules.filter((module) => module.verifiedState === "declared").length,
    blocked: modules.filter((module) => module.verifiedState === "blocked").length,
    upstreamRepos: registry.upstream.length,
    incorporatedRepos: registry.upstream.filter((entry) => entry.integration !== "none").length,
    evidencePaths: allEvidence.length,
    evidenceMissing: allEvidence.filter((item) => !item.observed).length,
  };

  return {
    schema: "tamv-community-modules/v1",
    generatedAt: input.generatedAt,
    governance: {
      status: registry.status,
      ratification: registry.ratification,
      legalEntity: registry.legalEntity,
      canonicalFederationSource: registry.canonicalFederationSource,
      licenseCheckedAt: registry.licenseCheckedAt,
      licenseCheckMethod: registry.licenseCheckMethod,
    },
    summary,
    modules,
    limitations: [...COMMUNITY_MODULES_LIMITATIONS],
  };
}
