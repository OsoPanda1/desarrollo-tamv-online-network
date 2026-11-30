import { timingSafeEqual } from "node:crypto";

export type EvolutionApiAuthResult =
  | { ok: true }
  | { ok: false; reason: "not_configured" | "unauthorized" };

const MIN_TOKEN_LENGTH = 32;

/**
 * Protects the internal evolution registry endpoint.
 * The configured token must be supplied by the deployment secret manager.
 */
export function authorizeEvolutionApi(
  authorizationHeader: string | null,
  configuredToken: string | undefined,
): EvolutionApiAuthResult {
  if (typeof configuredToken !== "string" || configuredToken.length < MIN_TOKEN_LENGTH) {
    return { ok: false, reason: "not_configured" };
  }

  if (typeof authorizationHeader !== "string") {
    return { ok: false, reason: "unauthorized" };
  }

  const match = /^Bearer ([A-Za-z0-9._~+\/-]+=*)$/u.exec(authorizationHeader);
  if (!match) return { ok: false, reason: "unauthorized" };

  const supplied = Buffer.from(match[1], "utf8");
  const expected = Buffer.from(configuredToken, "utf8");
  if (supplied.length !== expected.length) return { ok: false, reason: "unauthorized" };

  return timingSafeEqual(supplied, expected)
    ? { ok: true }
    : { ok: false, reason: "unauthorized" };
}
