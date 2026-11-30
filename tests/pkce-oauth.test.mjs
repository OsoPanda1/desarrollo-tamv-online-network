import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import test from "node:test";
import {
  createPkceChallenge,
  createPkceVerifier,
  hashLinkState,
  isPkceChallenge,
  isPkceVerifier,
  PKCE_METHOD,
  verifyPkceVerifier,
} from "../lib/collaboration/pkce.ts";

const read = (path) => readFileSync(resolve(process.cwd(), path), "utf8");

test("PKCE S256 challenges are derived from high-entropy verifiers", () => {
  const verifier = createPkceVerifier();
  const challenge = createPkceChallenge(verifier);

  assert.equal(isPkceVerifier(verifier), true);
  assert.equal(isPkceChallenge(challenge), true);
  assert.equal(challenge.length, 43);
  assert.equal(verifyPkceVerifier(verifier, challenge), true);
  assert.equal(verifyPkceVerifier(createPkceVerifier(), challenge), false);
  assert.equal(verifyPkceVerifier(null, challenge), false);
  assert.equal(verifyPkceVerifier(verifier, "x".repeat(43)), false);
  assert.throws(() => createPkceChallenge("too-short"), /pkce_verifier_invalid/);
});

test("OAuth state is domain-separated and bound to one verifier", () => {
  const state = "A".repeat(43);
  const first = createPkceVerifier();
  const second = createPkceVerifier();

  assert.equal(hashLinkState(state, first).length, 64);
  assert.notEqual(hashLinkState(state, first), hashLinkState(state, second));
  assert.notEqual(hashLinkState(state, first), hashLinkState("B".repeat(43), first));
  assert.throws(() => hashLinkState(state, "invalid"), /pkce_invalid/);
});

test("GitHub OAuth sends PKCE parameters and requires the verifier on exchange", () => {
  const source = read("lib/collaboration/github-oauth.ts");
  assert.match(source, /code_challenge_method/);
  assert.match(source, /code_challenge/);
  assert.match(source, /code_verifier/);
  assert.match(source, /hashLinkState\(state, codeVerifier\)/);
  assert.doesNotMatch(source, /function hashState/);
  assert.doesNotMatch(source, /consumeGithubLinkState\(state\)/);
  assert.doesNotMatch(source, /exchangeGithubCode\(code\)/);
});

test("the PKCE verifier never enters a URL or response body", () => {
  const start = read("app/api/v1/collaboration/github/oauth/start/route.ts");
  const callback = read("app/api/v1/collaboration/github/oauth/callback/route.ts");

  assert.match(start, /response\.cookies\.set/);
  assert.match(start, /name: PKCE_COOKIE/);
  assert.match(start, /httpOnly: true/);
  assert.doesNotMatch(start, /codeVerifier[^\n]*apiJson|apiJson\([^\n]*codeVerifier/);
  assert.match(callback, /await cookies\(\)/);
  assert.match(callback, /cookieStore\.get\(PKCE_COOKIE\)/);
  assert.match(callback, /cookieStore\.delete\(PKCE_COOKIE\)/);
  assert.match(callback, /consumeGithubLinkState\(state, codeVerifier\)/);
  assert.match(callback, /exchangeGithubCode\(code, codeVerifier\)/);
  assert.equal(PKCE_METHOD, "S256");
});
