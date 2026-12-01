import "server-only";
import { createHash } from "node:crypto";
import type { CanonicalPublication } from "@/lib/social-relay-shared";

export * from "@/lib/social-relay-shared";

export function sha256(value: string | Uint8Array): string {
  return createHash("sha256").update(value).digest("hex");
}

export function canonicalizePublication(input: CanonicalPublication): string {
  // Fixed field order and schema version. Keep this contract stable for reproducible hashes.
  return JSON.stringify({
    schemaVersion: input.schemaVersion,
    title: input.title,
    body: input.body,
    type: input.type,
    sourceUrl: input.sourceUrl,
    imageSha256: input.imageSha256,
  });
}

export function canonicalPublicationHash(input: CanonicalPublication): string {
  return sha256(canonicalizePublication(input));
}
