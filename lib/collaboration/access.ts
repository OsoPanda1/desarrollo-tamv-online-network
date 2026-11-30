import "server-only"

import { and, desc, eq, inArray } from "drizzle-orm"
import { db } from "@/lib/db"
import { collaborationGrants, collaborationProjects, collaborators } from "@/lib/db/schema"
import { getAppRole, getRequestSession } from "@/lib/auth-helpers"
import { isCurrentCla } from "@/lib/collaboration/cla"
import { checkProjectAccess, type AccessAction, type AccessDecision, type ProjectRole } from "@/lib/collaboration/policy"
import { ensureCollaborator, type CollaborationTransaction } from "@/lib/collaboration/store"

export interface CollaboratorPrincipal {
  user: { id: string; name?: string | null; email?: string | null }
  collaborator: typeof collaborators.$inferSelect
  appRole: Awaited<ReturnType<typeof getAppRole>>
}

export async function requireCollaboratorRequest(requestHeaders: Headers): Promise<CollaboratorPrincipal | null> {
  const session = await getRequestSession(requestHeaders)
  if (!session?.user) return null
  const appRole = await getAppRole(session.user.id)
  const collaborator = await db.transaction((transaction) => ensureCollaborator(transaction, session.user.id))
  return { user: session.user, collaborator, appRole }
}

export async function evaluateProjectAccess(input: {
  collaboratorId: string
  projectId: string
  requestedPath: string
  requestedAction: AccessAction
  transaction?: CollaborationTransaction
}): Promise<AccessDecision> {
  const query = input.transaction ?? db
  const collaboratorQuery = query.select().from(collaborators)
    .where(eq(collaborators.id, input.collaboratorId))
    .limit(1)
  const [collaborator] = input.transaction
    ? await collaboratorQuery.for("update")
    : await collaboratorQuery
  const grantsQuery = query.select().from(collaborationGrants)
    .where(and(
      eq(collaborationGrants.collaboratorId, input.collaboratorId),
      eq(collaborationGrants.projectId, input.projectId),
      eq(collaborationGrants.status, "active"),
    ))
    .orderBy(desc(collaborationGrants.createdAt))
  const grants = input.transaction
    ? await grantsQuery.for("update")
    : await grantsQuery

  if (!collaborator) return { allowed: false, reason: "colaborador_no_encontrado", permissionLevel: null, normalizedPath: null }
  if (collaborator.status !== "active") {
    return { allowed: false, reason: "colaborador_inactivo", permissionLevel: null, normalizedPath: null }
  }
  if (!isCurrentCla(collaborator.claVersion ?? "", collaborator.claSha512 ?? "")) {
    return { allowed: false, reason: "cla_requerido", permissionLevel: null, normalizedPath: null }
  }
  const collaboratorState = {
    status: collaborator.status,
    claVersion: collaborator.claVersion,
    claSha512: collaborator.claSha512,
    claSignedAtUtc: collaborator.claSignedAt?.toISOString() ?? null,
  }
  let lastDecision: AccessDecision = { allowed: false, reason: "concesion_inactiva", permissionLevel: null, normalizedPath: null }
  for (const grant of grants) {
    const decision = checkProjectAccess({
      collaborator: collaboratorState,
      grant: {
        projectId: grant.projectId,
        role: grant.role,
        allowedPaths: grant.allowedPaths,
        status: grant.status,
        startsAtUtc: grant.startsAt.toISOString(),
        expiresAtUtc: grant.expiresAt?.toISOString() ?? null,
      },
      requestedPath: input.requestedPath,
      requestedAction: input.requestedAction,
      atUtc: new Date().toISOString(),
    })
    if (decision.allowed) return decision
    lastDecision = decision
  }
  return lastDecision
}

export async function hasActiveCollaboratorIdentity(userId: string, transaction?: CollaborationTransaction) {
  const query = transaction ?? db
  const collaboratorQuery = query.select().from(collaborators)
    .where(eq(collaborators.id, userId))
    .limit(1)
  const [collaborator] = transaction
    ? await collaboratorQuery.for("update")
    : await collaboratorQuery
  return Boolean(
    collaborator
    && collaborator.status === "active"
    && isCurrentCla(collaborator.claVersion ?? "", collaborator.claSha512 ?? ""),
  )
}

export async function canReadProject(input: {
  userId: string
  projectId: string
  appRole: string
  transaction?: CollaborationTransaction
}): Promise<boolean> {
  const query = input.transaction ?? db
  const collaboratorQuery = query.select().from(collaborators)
    .where(eq(collaborators.id, input.userId))
    .limit(1)
  const [collaborator] = input.transaction
    ? await collaboratorQuery.for("update")
    : await collaboratorQuery
  if (!collaborator || collaborator.status !== "active" || !isCurrentCla(collaborator.claVersion ?? "", collaborator.claSha512 ?? "")) {
    return false
  }
  if (input.appRole === "admin") return true
  const grantsQuery = query.select().from(collaborationGrants)
    .where(and(
      eq(collaborationGrants.collaboratorId, input.userId),
      eq(collaborationGrants.projectId, input.projectId),
      eq(collaborationGrants.status, "active"),
    ))
    .limit(64)
  const grants = input.transaction
    ? await grantsQuery.for("update")
    : await grantsQuery
  const now = Date.now()
  return grants.some((grant) => (
    grant.startsAt.getTime() <= now && (!grant.expiresAt || grant.expiresAt.getTime() > now)
  ))
}

export async function canAdministerProject(input: {
  userId: string
  projectId: string
  appRole: string
  allowedGrantRoles?: readonly ProjectRole[]
  transaction?: CollaborationTransaction
}): Promise<boolean> {
  const query = input.transaction ?? db
  const collaboratorQuery = query.select().from(collaborators)
    .where(eq(collaborators.id, input.userId))
    .limit(1)
  const [collaborator] = input.transaction
    ? await collaboratorQuery.for("update")
    : await collaboratorQuery
  if (!collaborator || collaborator.status !== "active" || !isCurrentCla(collaborator.claVersion ?? "", collaborator.claSha512 ?? "")) {
    return false
  }
  if (input.appRole === "admin") return true
  const grantQuery = query.select().from(collaborationGrants)
    .where(and(
      eq(collaborationGrants.collaboratorId, input.userId),
      eq(collaborationGrants.projectId, input.projectId),
      eq(collaborationGrants.status, "active"),
      inArray(collaborationGrants.role, ["admin", "project_owner"]),
    ))
    .orderBy(desc(collaborationGrants.createdAt))
    .limit(1)
  const [grant] = input.transaction
    ? await grantQuery.for("update")
    : await grantQuery
  if (!grant || grant.startsAt.getTime() > Date.now() || (grant.expiresAt && grant.expiresAt.getTime() <= Date.now())) return false
  if (input.allowedGrantRoles && !input.allowedGrantRoles.includes(grant.role)) return false
  return true
}

export async function getProjectOrNull(projectId: string) {
  const [project] = await db.select().from(collaborationProjects)
    .where(eq(collaborationProjects.id, projectId))
    .limit(1)
  return project ?? null
}
