export type CollaboratorStatus = "active" | "suspended" | "revoked" | "alumni";
export type ProjectRole = "admin" | "project_owner" | "developer" | "reviewer" | "read_only" | "external_cocreator";
export type PermissionLevel = "read" | "contribute" | "review";
export type AccessAction = "read" | "write" | "review";

export interface CollaboratorPolicyState {
  status: CollaboratorStatus;
  claVersion: string | null;
  claSha512: string | null;
  claSignedAtUtc: string | null;
}

export interface ProjectGrantPolicy {
  projectId: string;
  role: ProjectRole;
  allowedPaths: string[];
  status: "active" | "revoked";
  startsAtUtc: string | null;
  expiresAtUtc: string | null;
}

export interface AccessCheckInput {
  collaborator: CollaboratorPolicyState;
  grant: ProjectGrantPolicy | null;
  requestedPath: string;
  requestedAction: AccessAction;
  atUtc: string;
}

export interface AccessDecision {
  allowed: boolean;
  reason: string;
  permissionLevel: PermissionLevel | null;
  normalizedPath: string | null;
}

export const COLLABORATION_POLICY_VERSION = "TAMV-COL-1.0.0";

export const PROJECT_ROLE_PERMISSIONS: Record<ProjectRole, readonly AccessAction[]> = {
  admin: ["read", "write", "review"],
  project_owner: ["read", "write", "review"],
  developer: ["read", "write"],
  reviewer: ["read", "review"],
  read_only: ["read"],
  external_cocreator: ["read", "write"],
};

const ROLE_PERMISSION_LEVELS: Record<ProjectRole, PermissionLevel> = {
  admin: "contribute",
  project_owner: "contribute",
  developer: "contribute",
  reviewer: "review",
  read_only: "read",
  external_cocreator: "contribute",
};

function hasUnsafePathCharacters(value: string): boolean {
  return value.includes("\\") || /[\u0000-\u001f\u007f-\u009f]/.test(value);
}

function hasDriveSegment(segments: readonly string[]): boolean {
  return segments.some((segment) => /^[A-Za-z]:/.test(segment));
}

export function permissionLevelForRole(role: ProjectRole): PermissionLevel {
  return ROLE_PERMISSION_LEVELS[role];
}

export function normalizeRepositoryPath(value: string): string | null {
  if (typeof value !== "string" || value.length === 0 || value.trim() !== value) {
    return null;
  }
  if (value.startsWith("/") || hasUnsafePathCharacters(value)) {
    return null;
  }

  const segments = value.split("/");
  if (
    segments.some(
      (segment) => segment.length === 0 || segment === "." || segment === "..",
    ) ||
    hasDriveSegment(segments)
  ) {
    return null;
  }

  return value;
}

function parsePatternSegments(pattern: string): string[] | null {
  if (typeof pattern !== "string" || pattern.length === 0 || pattern.trim() !== pattern) {
    return null;
  }
  if (pattern.startsWith("/") || hasUnsafePathCharacters(pattern)) {
    return null;
  }

  const segments = pattern.split("/");
  if (
    segments.some((segment) => {
      if (segment.length === 0 || segment === "." || segment === "..") {
        return true;
      }
      return segment.includes("**") && segment !== "**";
    }) ||
    hasDriveSegment(segments)
  ) {
    return null;
  }

  return segments;
}

function segmentPattern(segment: string): RegExp {
  let source = "^";
  for (const character of segment) {
    if (character === "*") {
      source += "[^/]*";
    } else if (character === "?") {
      source += "[^/]";
    } else {
      source += character.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    }
  }
  return new RegExp(`${source}$`, "u");
}

export function isValidAllowedPathPattern(pattern: string): boolean {
  return parsePatternSegments(pattern) !== null
}

export function matchesAllowedPath(path: string, pattern: string): boolean {
  const normalizedPath = normalizeRepositoryPath(path);
  const patternSegments = parsePatternSegments(pattern);
  if (normalizedPath === null || patternSegments === null) {
    return false;
  }

  const pathSegments = normalizedPath.split("/");
  if (!pattern.includes("/") && pattern !== "**" && pathSegments.length !== 1) {
    return false;
  }

  let previous = new Array<boolean>(pathSegments.length + 1).fill(false);
  previous[0] = true;

  for (const patternSegment of patternSegments) {
    const current = new Array<boolean>(pathSegments.length + 1).fill(false);
    if (patternSegment === "**") {
      current[0] = previous[0];
      for (let index = 1; index <= pathSegments.length; index += 1) {
        current[index] = previous[index] || current[index - 1];
      }
    } else {
      const matcher = segmentPattern(patternSegment);
      for (let index = 1; index <= pathSegments.length; index += 1) {
        current[index] = previous[index - 1] && matcher.test(pathSegments[index - 1]);
      }
    }
    previous = current;
  }

  return previous[pathSegments.length];
}

export function isValidIsoTimestamp(value: string): boolean {
  if (typeof value !== "string") {
    return false;
  }

  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.\d+)?(?:Z|([+-])(\d{2}):(\d{2}))$/.exec(value);
  if (match === null) {
    return false;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const hour = Number(match[4]);
  const minute = Number(match[5]);
  const second = Number(match[6]);
  const offsetHour = match[8] === undefined ? 0 : Number(match[8]);
  const offsetMinute = match[9] === undefined ? 0 : Number(match[9]);
  const leapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const daysInMonth = [31, leapYear ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

  return (
    month >= 1 &&
    month <= 12 &&
    day >= 1 &&
    day <= daysInMonth[month - 1] &&
    hour <= 23 &&
    minute <= 59 &&
    second <= 59 &&
    offsetHour <= 23 &&
    offsetMinute <= 59 &&
    Number.isFinite(Date.parse(value))
  );
}

function hasValidCla(collaborator: CollaboratorPolicyState): boolean {
  return (
    typeof collaborator.claVersion === "string" &&
    collaborator.claVersion.trim().length > 0 &&
    typeof collaborator.claSha512 === "string" &&
    /^[0-9a-f]{128}$/.test(collaborator.claSha512) &&
    typeof collaborator.claSignedAtUtc === "string" &&
    isValidIsoTimestamp(collaborator.claSignedAtUtc)
  );
}

function deny(reason: string, normalizedPath: string | null = null): AccessDecision {
  return {
    allowed: false,
    reason,
    permissionLevel: null,
    normalizedPath,
  };
}

export function checkProjectAccess(input: AccessCheckInput): AccessDecision {
  if (!isValidIsoTimestamp(input.atUtc)) {
    return deny("momento_invalido");
  }
  if (input.collaborator.status !== "active") {
    return deny("colaborador_inactivo");
  }
  if (!hasValidCla(input.collaborator)) {
    return deny("cla_requerido");
  }
  if (input.grant === null || input.grant.status !== "active") {
    return deny("concesion_inactiva");
  }
  if (typeof input.grant.projectId !== "string" || input.grant.projectId.trim().length === 0) {
    return deny("proyecto_invalido");
  }
  if (input.grant.startsAtUtc !== null) {
    if (!isValidIsoTimestamp(input.grant.startsAtUtc)) {
      return deny("inicio_invalido");
    }
    if (Date.parse(input.atUtc) < Date.parse(input.grant.startsAtUtc)) {
      return deny("concesion_aun_no_vigente");
    }
  }
  if (input.grant.expiresAtUtc !== null) {
    if (!isValidIsoTimestamp(input.grant.expiresAtUtc)) {
      return deny("vencimiento_invalido");
    }
    if (Date.parse(input.grant.expiresAtUtc) <= Date.parse(input.atUtc)) {
      return deny("concesion_vencida");
    }
  }

  const normalizedPath = normalizeRepositoryPath(input.requestedPath);
  if (normalizedPath === null) {
    return deny("ruta_invalida");
  }
  if (
    !Array.isArray(input.grant.allowedPaths) ||
    !input.grant.allowedPaths.some((pattern) => matchesAllowedPath(normalizedPath, pattern))
  ) {
    return deny("fuera_de_alcance", normalizedPath);
  }

  const allowedActions = PROJECT_ROLE_PERMISSIONS[input.grant.role];
  if (!Array.isArray(allowedActions) || !allowedActions.includes(input.requestedAction)) {
    return deny("accion_no_permitida", normalizedPath);
  }

  return {
    allowed: true,
    reason: "acceso_permitido",
    permissionLevel: permissionLevelForRole(input.grant.role),
    normalizedPath,
  };
}
