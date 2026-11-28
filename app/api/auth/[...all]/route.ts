import { auth } from "@/lib/auth"
import { toNextJsHandler } from "better-auth/next-js"
import { enforcePublicRateLimit } from "@/lib/rate-limit/server"

const authHandler = toNextJsHandler(auth)
export const GET = authHandler.GET

const SENSITIVE_AUTH_PATHS = [
  /\/sign-in\/email\/?$/,
  /\/sign-up\/email\/?$/,
  /\/forget-password\/?$/,
  /\/reset-password\/?$/,
  /\/send-verification-email\/?$/,
  /\/change-password\/?$/,
  /\/verify-email\/?$/,
]

export async function POST(request: Request) {
  const pathname = new URL(request.url).pathname
  const requiresAbuseLimit = SENSITIVE_AUTH_PATHS.some((pattern) => pattern.test(pathname))

  if (requiresAbuseLimit) {
    const rateLimited = await enforcePublicRateLimit(request, {
      scope: "auth-sensitive",
      limit: 20,
      windowMs: 10 * 60 * 1000,
    })
    if (rateLimited) return rateLimited
  }

  return authHandler.POST(request)
}
