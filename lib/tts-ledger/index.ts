/**
 * Ledger híbrido de evidencia TTS (implementación TypeScript).
 *
 * Paridad byte a byte con `tamv-msr/tts/tts_ledger/` verificada por los
 * vectores de `docs/specs/tts-hybrid-ledger/vectors/conformance.json`.
 *
 * Piloto local: dos ramas, Merkle SHA-256, compromiso híbrido y umbral Ed25519.
 * No hay consenso distribuido, persistencia durable, custodia de claves,
 * anclaje externo ni auditoría criptográfica externa.
 */
export {
  CanonicalError,
  H,
  MAX_DEPTH,
  MAX_SAFE_INTEGER,
  MAX_STRING,
  canonicalBytes,
  canonicalJson,
  compareCodePoints,
  lp,
  sha256Hex,
  u64,
} from "./canonical.ts";
export {
  EMPTY_ROOT,
  MAX_PROOF_STEPS,
  leaf,
  merkleProof,
  merkleRoot,
  node,
  verifyMerkleProof,
} from "./merkle.ts";
export type { MerkleStep } from "./merkle.ts";
export {
  ED25519_PUBLIC_BYTES,
  ED25519_SEED_BYTES,
  ED25519_SIGNATURE_BYTES,
  generatePrivateKey,
  privateKeyFromSeed,
  publicKeyFromHex,
  publicKeyHex,
  signHex,
  verifyHex,
} from "./keys.ts";
export {
  GENESIS_PREV,
  MAX_PAYLOAD_ITEMS,
  MAX_STATE_ITEMS,
  SCHEMA,
  TAG_A,
  TAG_B,
  TAG_BIND,
  TAG_SIG,
  Chain,
  TtsBlock,
  blockInclusionProof,
  mdChain,
  verifyInclusionProof,
} from "./chain.ts";
export type { InclusionProof, TtsBlockShape, TtsExport } from "./chain.ts";
export {
  EvidenceAnchor,
  EvidenceRecord,
  EvidenceRecordError,
  PolicyState,
  toPayload,
} from "./bridge.ts";
export type { EvidencePayload, EvidenceRecordShape, PolicyStateShape } from "./bridge.ts";
