/**
 * Pure permission rules for the community forum. No database or request
 * access here, so the rules can be tested directly and reused by routes.
 */

/** Roles that may moderate any forum content. Mirrors the moderation APIs. */
export const FORUM_MODERATOR_ROLES: readonly string[] = ["admin", "editor", "reviewer"];

/** Reason stored when an author removes their own content and gives none. */
export const AUTHOR_REMOVAL_REASON = "Eliminado por el autor desde el foro comunitario.";

export function isForumModeratorRole(role: string): boolean {
  return FORUM_MODERATOR_ROLES.includes(role);
}

/**
 * An author may remove their own topic or reply. A moderator may remove any.
 * Anonymous or unknown actors are never allowed.
 */
export function canRemoveForumContent(input: {
  actorId: string | null | undefined;
  actorRole: string;
  ownerId: string;
}): boolean {
  if (typeof input.actorId !== "string" || input.actorId === "") return false;
  if (input.actorId === input.ownerId) return true;
  return isForumModeratorRole(input.actorRole);
}

export type RemovalReasonResult = { ok: true; reason: string } | { ok: false; error: string };

/**
 * Resolves the audit reason for a removal. Authors may omit it (a fixed reason
 * is stored). Anyone else must justify the removal in 10 to 1000 characters,
 * matching the moderation audit constraints.
 */
export function resolveRemovalReason(input: unknown, isOwner: boolean): RemovalReasonResult {
  const provided =
    input && typeof input === "object" && !Array.isArray(input) && typeof (input as { reason?: unknown }).reason === "string"
      ? ((input as { reason: string }).reason).trim()
      : "";
  if (provided.length > 0) {
    if (provided.length < 10 || provided.length > 1000) {
      return { ok: false, error: "La justificación debe tener entre 10 y 1000 caracteres." };
    }
    return { ok: true, reason: provided };
  }
  if (isOwner) return { ok: true, reason: AUTHOR_REMOVAL_REASON };
  return { ok: false, error: "Indica una justificación de 10 a 1000 caracteres para eliminar contenido de otra persona." };
}
