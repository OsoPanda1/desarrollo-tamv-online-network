import assert from "node:assert/strict";
import test from "node:test";
import { randomBytes } from "node:crypto";
import {
  PAT_KEY_BYTES,
  decryptPatBytes,
  decryptPatText,
  encryptPatBytes,
  encryptPatText,
  loadPatStorageEncryptionKey,
  parsePatStorageEncryptionKey,
} from "../lib/pat/crypto.ts";

test("PAT encryption accepts exact 32-byte encodings and rejects malformed keys", () => {
  const key = randomBytes(PAT_KEY_BYTES);
  const hex = key.toString("hex");
  const b64 = key.toString("base64");
  const b64url = key.toString("base64url");
  assert.equal(parsePatStorageEncryptionKey(hex)?.equals(key), true);
  assert.equal(parsePatStorageEncryptionKey(b64)?.equals(key), true);
  assert.equal(parsePatStorageEncryptionKey(b64url)?.equals(key), true);
  assert.equal(parsePatStorageEncryptionKey("not-a-key"), null);
  assert.deepEqual(loadPatStorageEncryptionKey({}).reason, "not_configured");
});

test("AES-256-GCM authenticates context and detects tampering", () => {
  const key = randomBytes(32);
  const sealed = encryptPatText("privacidad por diseño", key, "pat:corpus-1:text:0");
  assert.equal(decryptPatText(sealed, key, "pat:corpus-1:text:0"), "privacidad por diseño");
  assert.equal(decryptPatText(sealed, key, "pat:corpus-1:text:1"), null);
  const tampered = Buffer.from(sealed);
  tampered[tampered.length - 1] ^= 0x01;
  assert.equal(decryptPatText(tampered, key, "pat:corpus-1:text:0"), null);
});

test("binary envelope round-trip preserves arbitrary bytes", () => {
  const key = randomBytes(32);
  const raw = randomBytes(128);
  const sealed = encryptPatBytes(raw, key, "matrix:test");
  assert.deepEqual(decryptPatBytes(sealed, key, "matrix:test"), raw);
});
