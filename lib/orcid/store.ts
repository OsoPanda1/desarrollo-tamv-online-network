import { randomUUID } from "node:crypto"
import { and, desc, eq, lt, sql } from "drizzle-orm"
import { db } from "@/lib/db"
import { orcidConnections, orcidOauthStates, user } from "@/lib/db/schema"
import { isPkceVerifier } from "../collaboration/pkce.ts"
import {
  createOrcidOAuthAttempt,
  hashOrcidOAuthState,
  isOrcidOAuthState,
  type OrcidTokenSet,
} from "./oauth.ts"
import { encryptOrcidToken } from "./token-crypto.ts"

const USER_ID_PATTERN = /^[A-Za-z0-9._:@-]{1,128}$/u

export interface OrcidConnectionSummary {
  readonly orcid: string
  readonly status: "active" | "revoked"
  readonly scope: string
  readonly tokenType: "bearer"
  readonly linkedAtUtc: string
  readonly lastVerifiedAtUtc: string | null
  readonly accessTokenExpiresAtUtc: string | null
  readonly refreshTokenStored: boolean
  readonly revokedAtUtc: string | null
}

export interface OrcidConnectionSecrets {
  readonly connectionId: string
  readonly orcid: string
  readonly scope: string
  readonly accessTokenCiphertext: string | null
  readonly refreshTokenCiphertext: string | null
  readonly accessTokenExpiresAt: Date | null
}

function requireUserId(userId: string): void {
  if (!USER_ID_PATTERN.test(userId)) throw new TypeError("orcid_user_invalid")
}

function isUniqueViolation(error: unknown): boolean {
  if (!error || typeof error !== "object") return false
  const code = (error as { code?: unknown }).code
  if (code === "23505") return true
  const cause = (error as { cause?: unknown }).cause
  return cause !== error && isUniqueViolation(cause)
}

function toSummary(row: {
  orcid: string
  status: "active" | "revoked"
  scope: string
  tokenType: string
  linkedAt: Date
  lastVerifiedAt: Date | null
  accessTokenExpiresAt: Date | null
  refreshTokenStored: boolean
  revokedAt: Date | null
}): OrcidConnectionSummary {
  return {
    orcid: row.orcid,
    status: row.status,
    scope: row.scope,
    tokenType: "bearer",
    linkedAtUtc: row.linkedAt.toISOString(),
    lastVerifiedAtUtc: row.lastVerifiedAt?.toISOString() ?? null,
    accessTokenExpiresAtUtc: row.accessTokenExpiresAt?.toISOString() ?? null,
    refreshTokenStored: row.refreshTokenStored,
    revokedAtUtc: row.revokedAt?.toISOString() ?? null,
  }
}

export async function createOrcidOAuthState(userId: string) {
  requireUserId(userId)
  const attempt = createOrcidOAuthAttempt()
  await db.transaction(async (transaction) => {
    await transaction.delete(orcidOauthStates).where(lt(orcidOauthStates.expiresAt, new Date()))
    await transaction.insert(orcidOauthStates).values({
      stateHash: attempt.stateHash,
      userId,
      expiresAt: attempt.expiresAt,
    })
  })
  return attempt
}

export async function consumeOrcidOAuthState(state: string, codeVerifier: string) {
  if (!isOrcidOAuthState(state) || !isPkceVerifier(codeVerifier)) return null
  const stateHash = hashOrcidOAuthState(state, codeVerifier)
  return db.transaction(async (transaction) => {
    const [record] = await transaction.delete(orcidOauthStates)
      .where(and(
        eq(orcidOauthStates.stateHash, stateHash),
        sql`${orcidOauthStates.expiresAt} > now()`,
      ))
      .returning({ userId: orcidOauthStates.userId })
    return record ?? null
  })
}

export async function linkOrcidConnection(
  userId: string,
  tokens: OrcidTokenSet,
  key: Buffer,
): Promise<OrcidConnectionSummary> {
  requireUserId(userId)
  const context = { userId, orcid: tokens.orcid }
  const accessTokenCiphertext = encryptOrcidToken(tokens.accessToken, key, context)
  const refreshTokenCiphertext = tokens.refreshToken
    ? encryptOrcidToken(tokens.refreshToken, key, context)
    : null
  const now = new Date()

  try {
    return await db.transaction(async (transaction) => {
      const [account] = await transaction
        .select({ id: user.id })
        .from(user)
        .where(eq(user.id, userId))
        .for("update")
        .limit(1)
      if (!account) throw new Error("orcid_user_not_found")

      const [conflict] = await transaction
        .select({ userId: orcidConnections.userId })
        .from(orcidConnections)
        .where(and(
          eq(orcidConnections.orcid, tokens.orcid),
          eq(orcidConnections.status, "active"),
          sql`${orcidConnections.userId} <> ${userId}`,
        ))
        .limit(1)
      if (conflict) throw new Error("orcid_identity_already_linked")

      const [row] = await transaction
        .insert(orcidConnections)
        .values({
          id: randomUUID(),
          userId,
          orcid: tokens.orcid,
          status: "active",
          tokenType: tokens.tokenType,
          scope: tokens.scope,
          accessTokenCiphertext,
          refreshTokenCiphertext,
          accessTokenExpiresAt: tokens.expiresAt,
          encryptionKeyVersion: 1,
          linkedAt: now,
          lastVerifiedAt: now,
          revokedAt: null,
          revocationReason: null,
          createdAt: now,
          updatedAt: now,
        })
        .returning({
          orcid: orcidConnections.orcid,
          status: orcidConnections.status,
          scope: orcidConnections.scope,
          tokenType: orcidConnections.tokenType,
          linkedAt: orcidConnections.linkedAt,
          lastVerifiedAt: orcidConnections.lastVerifiedAt,
          accessTokenExpiresAt: orcidConnections.accessTokenExpiresAt,
          refreshTokenStored: sql<boolean>`${orcidConnections.refreshTokenCiphertext} IS NOT NULL`,
          revokedAt: orcidConnections.revokedAt,
        })
      if (!row) throw new Error("orcid_connection_not_stored")
      return toSummary(row)
    })
  } catch (error) {
    if (error instanceof Error && error.message.startsWith("orcid_")) throw error
    if (isUniqueViolation(error)) throw new Error("orcid_identity_already_linked")
    throw error
  }
}

export async function getOrcidConnection(userId: string): Promise<OrcidConnectionSummary | null> {
  requireUserId(userId)
  const [row] = await db
    .select({
      orcid: orcidConnections.orcid,
      status: orcidConnections.status,
      scope: orcidConnections.scope,
      tokenType: orcidConnections.tokenType,
      linkedAt: orcidConnections.linkedAt,
      lastVerifiedAt: orcidConnections.lastVerifiedAt,
      accessTokenExpiresAt: orcidConnections.accessTokenExpiresAt,
      refreshTokenStored: sql<boolean>`${orcidConnections.refreshTokenCiphertext} IS NOT NULL`,
      revokedAt: orcidConnections.revokedAt,
    })
    .from(orcidConnections)
    .where(eq(orcidConnections.userId, userId))
    .orderBy(desc(orcidConnections.createdAt))
    .limit(1)
  return row ? toSummary(row) : null
}

export async function getActiveOrcidConnectionSecrets(userId: string): Promise<OrcidConnectionSecrets | null> {
  requireUserId(userId)
  const [row] = await db
    .select({
      connectionId: orcidConnections.id,
      orcid: orcidConnections.orcid,
      scope: orcidConnections.scope,
      accessTokenCiphertext: orcidConnections.accessTokenCiphertext,
      refreshTokenCiphertext: orcidConnections.refreshTokenCiphertext,
      accessTokenExpiresAt: orcidConnections.accessTokenExpiresAt,
    })
    .from(orcidConnections)
    .where(and(
      eq(orcidConnections.userId, userId),
      eq(orcidConnections.status, "active"),
    ))
    .limit(1)
  return row ?? null
}

export async function updateOrcidConnectionTokens(
  userId: string,
  tokens: OrcidTokenSet,
  key: Buffer,
): Promise<boolean> {
  requireUserId(userId)
  const context = { userId, orcid: tokens.orcid }
  const accessTokenCiphertext = encryptOrcidToken(tokens.accessToken, key, context)
  const refreshTokenCiphertext = tokens.refreshToken
    ? encryptOrcidToken(tokens.refreshToken, key, context)
    : null
  const now = new Date()
  const [row] = await db
    .update(orcidConnections)
    .set({
      scope: tokens.scope,
      accessTokenCiphertext,
      // ORCID may keep the previous refresh token. Preserve the stored one when
      // the response does not rotate it instead of deleting a usable secret.
      ...(refreshTokenCiphertext ? { refreshTokenCiphertext } : {}),
      accessTokenExpiresAt: tokens.expiresAt,
      lastVerifiedAt: now,
      updatedAt: now,
    })
    .where(and(
      eq(orcidConnections.userId, userId),
      eq(orcidConnections.status, "active"),
      eq(orcidConnections.orcid, tokens.orcid),
    ))
    .returning({ id: orcidConnections.id })
  return Boolean(row)
}

export async function revokeOrcidConnection(
  userId: string,
  reason: "user_request" | "relinked" | "admin",
): Promise<boolean> {
  requireUserId(userId)
  const now = new Date()
  const [row] = await db
    .update(orcidConnections)
    .set({
      status: "revoked",
      accessTokenCiphertext: null,
      refreshTokenCiphertext: null,
      accessTokenExpiresAt: null,
      revokedAt: now,
      revocationReason: reason,
      updatedAt: now,
    })
    .where(and(
      eq(orcidConnections.userId, userId),
      eq(orcidConnections.status, "active"),
    ))
    .returning({ userId: orcidConnections.userId })
  return Boolean(row)
}
