import { createHash, randomBytes } from "node:crypto"
import { and, eq, lt, sql } from "drizzle-orm"
import { db } from "@/lib/db"
import { collaborationOauthStates, collaborators } from "@/lib/db/schema"
import { ensureCollaborator } from "@/lib/collaboration/store"

const STATE_TTL_MS = 10 * 60 * 1000

export function githubOAuthRedirectUri(request: Request): string {
  const configuredOrigin = process.env.APP_URL
    ?? process.env.BETTER_AUTH_URL
    ?? process.env.VERCEL_PROJECT_PRODUCTION_URL
    ?? process.env.V0_RUNTIME_URL
  let origin: string
  try {
    const value = configuredOrigin
      ? (configuredOrigin.includes("://") ? configuredOrigin : `https://${configuredOrigin}`)
      : new URL(request.url).origin
    const url = new URL(value)
    const localDevelopment = process.env.NODE_ENV === "development"
      && (url.hostname === "localhost" || url.hostname === "127.0.0.1")
      && url.protocol === "http:"
    if ((url.protocol !== "https:" && !localDevelopment) || url.username || url.password) {
      throw new Error("github_oauth_origin_invalid")
    }
    origin = url.origin
  } catch {
    throw new Error("github_oauth_origin_invalid")
  }
  return `${origin}/api/v1/collaboration/github/oauth/callback`
}

export interface GithubIdentity {
  id: string
  login: string
}

function hashState(state: string) {
  return createHash("sha256").update(state, "utf8").digest("hex")
}

export function buildGithubAuthorizationUrl(state: string, redirectUri: string) {
  const clientId = process.env.GITHUB_OAUTH_CLIENT_ID
  if (!clientId) throw new Error("github_oauth_not_configured")
  const url = new URL("https://github.com/login/oauth/authorize")
  url.searchParams.set("client_id", clientId)
  url.searchParams.set("redirect_uri", redirectUri)
  url.searchParams.set("scope", "read:user")
  url.searchParams.set("state", state)
  return url.toString()
}

export async function createGithubLinkState(userId: string) {
  const state = randomBytes(32).toString("base64url")
  const expiresAt = new Date(Date.now() + STATE_TTL_MS)
  await db.transaction(async (transaction) => {
    await transaction.delete(collaborationOauthStates).where(lt(collaborationOauthStates.expiresAt, new Date()))
    await transaction.insert(collaborationOauthStates).values({
      stateHash: hashState(state),
      userId,
      expiresAt,
    })
  })
  return { state, expiresAt }
}

export async function consumeGithubLinkState(state: string) {
  if (!/^[A-Za-z0-9_-]{43}$/.test(state)) return null
  return db.transaction(async (transaction) => {
    const [record] = await transaction.delete(collaborationOauthStates)
      .where(and(
        eq(collaborationOauthStates.stateHash, hashState(state)),
        sql`${collaborationOauthStates.expiresAt} > now()`,
      ))
      .returning({ userId: collaborationOauthStates.userId })
    return record ?? null
  })
}

export async function exchangeGithubCode(code: string): Promise<GithubIdentity> {
  const clientId = process.env.GITHUB_OAUTH_CLIENT_ID
  const clientSecret = process.env.GITHUB_OAUTH_CLIENT_SECRET
  if (!clientId || !clientSecret) throw new Error("github_oauth_not_configured")
  if (!/^[A-Za-z0-9_-]{10,200}$/.test(code)) throw new Error("github_oauth_invalid_code")

  const tokenResponse = await fetch("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify({ client_id: clientId, client_secret: clientSecret, code }),
    signal: AbortSignal.timeout(10_000),
    cache: "no-store",
  })
  if (!tokenResponse.ok) throw new Error("github_oauth_exchange_failed")
  const tokenPayload = await tokenResponse.json() as { access_token?: unknown; error?: unknown }
  if (typeof tokenPayload.access_token !== "string" || tokenPayload.access_token.length < 20 || tokenPayload.error) {
    throw new Error("github_oauth_exchange_failed")
  }

  const userResponse = await fetch("https://api.github.com/user", {
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${tokenPayload.access_token}`,
      "X-GitHub-Api-Version": "2022-11-28",
    },
    signal: AbortSignal.timeout(10_000),
    cache: "no-store",
  })
  if (!userResponse.ok) throw new Error("github_identity_unavailable")
  const userPayload = await userResponse.json() as { id?: unknown; login?: unknown }
  if (typeof userPayload.id !== "number" || !Number.isSafeInteger(userPayload.id) || userPayload.id <= 0) {
    throw new Error("github_identity_invalid")
  }
  if (typeof userPayload.login !== "string" || !/^[A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?$/.test(userPayload.login)) {
    throw new Error("github_identity_invalid")
  }
  return { id: String(userPayload.id), login: userPayload.login }
}

export async function linkGithubIdentity(userId: string, identity: GithubIdentity) {
  return db.transaction(async (transaction) => {
    await ensureCollaborator(transaction, userId)
    const [current] = await transaction.select().from(collaborators).where(eq(collaborators.id, userId)).for("update").limit(1)
    if (!current || current.status !== "active") throw new Error("collaborator_inactive")
    if (current.githubVerificationStatus === "verified") throw new Error("github_identity_already_verified")
    const [conflict] = await transaction.select({ id: collaborators.id }).from(collaborators)
      .where(and(eq(collaborators.githubUserId, identity.id), sql`${collaborators.id} <> ${userId}`))
      .limit(1)
    if (conflict) throw new Error("github_identity_already_linked")
    const [updated] = await transaction.update(collaborators).set({
      githubHandle: identity.login,
      githubUserId: identity.id,
      githubVerificationStatus: "verified",
      updatedAt: new Date(),
    }).where(eq(collaborators.id, userId)).returning()
    if (!updated) throw new Error("collaborator_not_found")
    return updated
  })
}
