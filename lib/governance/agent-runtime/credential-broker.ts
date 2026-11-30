/**
 * Opt-in credential reference resolver.
 *
 * TAMV never stores a secret in the capability contract, ledger, receipt or
 * Merkle checkpoint. A caller may inject a provider that returns a short-lived
 * handle; the runner passes it only to the effect callback and never serializes
 * the material. No provider means credential-requiring tools are denied.
 */

const REF = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,119}$/;
const MAX_MATERIAL = 4096;

export interface CredentialHandle {
  reference: string;
  material: string;
}

export interface CredentialProvider {
  provide(reference: string): CredentialHandle | null;
}

export interface CredentialResolution {
  ok: boolean;
  handle: CredentialHandle | null;
  reason: string;
}

export function createCredentialBroker(provider?: CredentialProvider) {
  return {
    resolve(reference: string): CredentialResolution {
      if (typeof reference !== "string" || !REF.test(reference)) {
        return { ok: false, handle: null, reason: "Invalid credential reference." };
      }
      if (!provider) {
        return { ok: false, handle: null, reason: "No credential provider is configured." };
      }

      let handle: CredentialHandle | null = null;
      try {
        handle = provider.provide(reference);
      } catch {
        return { ok: false, handle: null, reason: "Credential provider failed." };
      }

      if (
        !handle ||
        handle.reference !== reference ||
        typeof handle.material !== "string" ||
        handle.material.length === 0 ||
        handle.material.length > MAX_MATERIAL
      ) {
        return { ok: false, handle: null, reason: "Credential provider returned an invalid handle." };
      }

      return { ok: true, handle, reason: "Credential handle resolved for this invocation only." };
    },
  };
}

export type CredentialBroker = ReturnType<typeof createCredentialBroker>;
