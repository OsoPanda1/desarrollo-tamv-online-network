import "server-only"

import { loadOrcidConfig } from "./config.ts"
import {
  buildOrcidAuthorizationUrl,
  exchangeOrcidCode,
  revokeOrcidToken,
  type OrcidTokenSet,
} from "./oauth.ts"
import {
  consumeOrcidOAuthState,
  createOrcidOAuthState,
  getActiveOrcidConnectionSecrets,
  getOrcidConnection,
  linkOrcidConnection,
  revokeOrcidConnection,
  type OrcidConnectionSummary,
} from "./store.ts"
import { decryptOrcidToken, loadOrcidTokenEncryptionKey } from "./token-crypto.ts"

export type OrcidServiceErrorCode =
  | "orcid_not_configured"
  | "orcid_storage_not_configured"
  | "orcid_already_linked"
  | "orcid_state_invalid"
  | "orcid_link_failed"
  | "orcid_not_linked"

export class OrcidServiceError extends Error {
  readonly code: OrcidServiceErrorCode

  constructor(code: OrcidServiceErrorCode, message: string) {
    super(message)
    this.name = "OrcidServiceError"
    this.code = code
  }
}

export interface OrcidLinkStart {
  readonly authorizationUrl: string
  readonly codeVerifier: string
  readonly expiresAt: Date
}

export interface OrcidDisconnectResult {
  readonly orcid: string
  readonly remoteAttempted: boolean
  readonly remoteRevoked: boolean
}

function loadRuntime() {
  const configResult = loadOrcidConfig(process.env, {
    allowLoopbackRedirect: process.env.NODE_ENV === "development",
  })
  if (!configResult.ok) {
    throw new OrcidServiceError(
      "orcid_not_configured",
      "La integración ORCID no está configurada o su URI de retorno no es válida.",
    )
  }
  const keyResult = loadOrcidTokenEncryptionKey(process.env)
  if (!keyResult.ok) {
    throw new OrcidServiceError(
      "orcid_storage_not_configured",
      "El almacenamiento cifrado de tokens ORCID no está configurado.",
    )
  }
  return { config: configResult.config, key: keyResult.key }
}

export async function getOrcidConnectionView(userId: string): Promise<OrcidConnectionSummary | null> {
  return getOrcidConnection(userId)
}

export async function beginOrcidLink(userId: string): Promise<OrcidLinkStart> {
  const existing = await getOrcidConnection(userId)
  if (existing?.status === "active") {
    throw new OrcidServiceError("orcid_already_linked", "Ya hay una cuenta ORCID vinculada.")
  }
  const { config } = loadRuntime()
  const attempt = await createOrcidOAuthState(userId)
  return {
    authorizationUrl: buildOrcidAuthorizationUrl(config, attempt.state, attempt.codeChallenge),
    codeVerifier: attempt.codeVerifier,
    expiresAt: attempt.expiresAt,
  }
}

export async function completeOrcidLink(input: {
  userId: string
  state: string
  codeVerifier: string
  code: string
}): Promise<OrcidConnectionSummary> {
  const { config, key } = loadRuntime()
  const stateRecord = await consumeOrcidOAuthState(input.state, input.codeVerifier)
  if (!stateRecord || stateRecord.userId !== input.userId) {
    throw new OrcidServiceError(
      "orcid_state_invalid",
      "El estado de OAuth no es válido, venció o ya fue utilizado.",
    )
  }

  let tokens: OrcidTokenSet
  try {
    tokens = await exchangeOrcidCode(config, input.code, input.codeVerifier)
  } catch {
    throw new OrcidServiceError("orcid_link_failed", "ORCID no confirmó la autorización.")
  }

  try {
    return await linkOrcidConnection(input.userId, tokens, key)
  } catch (error) {
    if (error instanceof Error && error.message === "orcid_identity_already_linked") {
      throw new OrcidServiceError(
        "orcid_already_linked",
        "Esa cuenta ORCID ya está vinculada a otro usuario o ya tienes un vínculo activo.",
      )
    }
    if (error instanceof OrcidServiceError) throw error
    throw new OrcidServiceError("orcid_link_failed", "No se pudo guardar el vínculo de ORCID.")
  }
}

/**
 * Revoca primero en ORCID cuando la configuración y la clave están disponibles,
 * y después borra los ciphertexts en local. Un fallo remoto no impide la
 * revocación local; el resultado lo declara para no afirmar una revocación
 * externa que no ocurrió.
 */
export async function disconnectOrcidAccount(userId: string): Promise<OrcidDisconnectResult> {
  const secrets = await getActiveOrcidConnectionSecrets(userId)
  if (!secrets) {
    throw new OrcidServiceError("orcid_not_linked", "No hay una cuenta ORCID vinculada.")
  }

  let remoteAttempted = false
  let remoteRevoked = false
  const configResult = loadOrcidConfig(process.env, {
    allowLoopbackRedirect: process.env.NODE_ENV === "development",
  })
  const keyResult = loadOrcidTokenEncryptionKey(process.env)
  if (configResult.ok && keyResult.ok) {
    const context = { userId, orcid: secrets.orcid }
    const accessToken = secrets.accessTokenCiphertext
      ? decryptOrcidToken(secrets.accessTokenCiphertext, keyResult.key, context)
      : null
    const refreshToken = secrets.refreshTokenCiphertext
      ? decryptOrcidToken(secrets.refreshTokenCiphertext, keyResult.key, context)
      : null
    const tokenToRevoke = accessToken ?? refreshToken
    if (tokenToRevoke) {
      remoteAttempted = true
      remoteRevoked = await revokeOrcidToken(configResult.config, tokenToRevoke)
    }
  }

  const revoked = await revokeOrcidConnection(userId, "user_request")
  if (!revoked) {
    throw new OrcidServiceError("orcid_not_linked", "No hay una cuenta ORCID activa que revocar.")
  }
  return { orcid: secrets.orcid, remoteAttempted, remoteRevoked }
}
