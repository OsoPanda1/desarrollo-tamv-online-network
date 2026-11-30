import { createHmac, timingSafeEqual } from "node:crypto";

export interface GithubWebhookPayload {
  eventName?: string;
  deliveryId?: string;
  action?: string;
  repository?: { full_name?: string; default_branch?: string };
  pull_request?: {
    number?: number;
    html_url?: string;
    state?: string;
    merged?: boolean;
    merge_commit_sha?: string | null;
    head?: { sha?: string; ref?: string };
    base?: { sha?: string; ref?: string };
    user?: { login?: string };
  };
  sender?: { login?: string };
}

export interface NormalizedGithubEvent {
  eventName: string;
  action: string;
  repository: string;
  deliveryId: string;
  pullRequest: null | {
    number: number;
    url: string;
    state: string;
    merged: boolean;
    mergeCommitSha: string | null;
    headSha: string;
    baseSha: string;
    headRef: string;
    baseRef: string;
    authorLogin: string;
  };
}

const CONTROL_CHARACTERS = /[\u0000-\u001f\u007f-\u009f]/u;
const SHA_PATTERN = /^[0-9a-fA-F]{7,40}$/u;
const EVENT_NAME_PATTERN = /^[A-Za-z0-9_-]{1,100}$/u;
const ACTION_PATTERN = /^[A-Za-z0-9_-]{1,100}$/u;
const DELIVERY_ID_PATTERN = /^[A-Za-z0-9._:-]{1,200}$/u;
const REPOSITORY_PATTERN = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/u;
const LOGIN_PATTERN = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?(?:\[bot\])?$/u;
const SUPPORTED_ACTIONS = new Set(["opened", "reopened", "synchronize", "closed"]);

export interface GithubPullRequestReference {
  repository: string;
  number: number;
  url: string;
}

export function parseGithubPullRequestUrl(value: unknown): GithubPullRequestReference | null {
  const url = normalizeGithubPullRequestUrl(value);
  if (!url) return null;
  const match = /^https:\/\/github\.com\/([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)\/pull\/([1-9][0-9]*)$/u.exec(url);
  if (!match) return null;
  const number = Number(match[3]);
  if (!Number.isSafeInteger(number)) return null;
  return { repository: `${match[1]}/${match[2]}`, number, url };
}

export function resolveConfiguredStagingRepositoryOwner(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const owner = value.trim();
  if (!/^[A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?$/u.test(owner)) return null;
  return owner;
}

export function matchesGithubRepository(configured: string, repository: string, defaultOwner?: string | null) {
  const normalizedRepository = repository.toLowerCase();
  if (configured.includes("/")) return configured.toLowerCase() === normalizedRepository;
  const owner = defaultOwner?.trim();
  return Boolean(owner) && `${owner}/${configured}`.toLowerCase() === normalizedRepository;
}

export function evaluateGithubEvidenceUpdate(input: {
  currentHeadSha: string | null;
  currentBaseSha: string | null;
  nextHeadSha: string;
  nextBaseSha: string;
  currentRepository?: string | null;
  nextRepository?: string;
  currentPullRequestNumber?: number | null;
  nextPullRequestNumber?: number;
  state: "development" | "review" | "authorization";
}) {
  const linked = Boolean(input.currentHeadSha || input.currentBaseSha);
  const pullRequestLinkChanged = linked && (
    input.currentRepository?.toLowerCase() !== input.nextRepository?.toLowerCase()
    || input.currentPullRequestNumber !== input.nextPullRequestNumber
  );
  const gitContextChanged = linked && (
    pullRequestLinkChanged
    || input.currentHeadSha?.toLowerCase() !== input.nextHeadSha.toLowerCase()
    || input.currentBaseSha?.toLowerCase() !== input.nextBaseSha.toLowerCase()
  );
  const invalidatesEvidence = gitContextChanged;
  return {
    gitContextChanged,
    invalidatesEvidence,
    nextState: invalidatesEvidence ? "development" as const : input.state,
  };
}

export function verifyGithubWebhookSignature(
  rawBody: Uint8Array,
  signatureHeader: string | null,
  secret: string,
): boolean {
  if (!(rawBody instanceof Uint8Array)) return false;
  if (typeof secret !== "string" || secret.length < 16) return false;
  if (typeof signatureHeader !== "string") return false;

  const match = /^sha256=([0-9a-fA-F]{64})$/u.exec(signatureHeader);
  if (!match) return false;

  const suppliedSignature = Buffer.from(match[1], "hex");
  if (suppliedSignature.length !== 32) return false;

  const expectedSignature = createHmac("sha256", secret).update(rawBody).digest();
  return timingSafeEqual(expectedSignature, suppliedSignature);
}

export function normalizeGithubWebhookEvent(
  payload: GithubWebhookPayload,
): NormalizedGithubEvent | null {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) return null;

  const eventName = readRequiredString(payload.eventName, 100);
  const action = readRequiredString(payload.action, 100);
  const repository = readRequiredString(payload.repository?.full_name, 254);
  const deliveryId = readRequiredString(payload.deliveryId, 200);

  if (!eventName
    || !EVENT_NAME_PATTERN.test(eventName)
    || !action
    || !ACTION_PATTERN.test(action)
    || !SUPPORTED_ACTIONS.has(action)
    || !repository
    || !REPOSITORY_PATTERN.test(repository)
    || !deliveryId
    || !DELIVERY_ID_PATTERN.test(deliveryId)) {
    return null;
  }

  // Repository staging policy belongs to the caller; this normalizer has no allowlist.
  if (eventName !== "pull_request" || !payload.pull_request) return null;

  const pullRequest = payload.pull_request;
  if (!pullRequest || typeof pullRequest !== "object" || Array.isArray(pullRequest)) return null;
  if (!Number.isSafeInteger(pullRequest.number) || (pullRequest.number ?? 0) <= 0) return null;
  if (pullRequest.merged !== undefined && typeof pullRequest.merged !== "boolean") return null;

  const url = normalizeGithubPullRequestUrl(pullRequest.html_url);
  const state = readRequiredString(pullRequest.state, 20);
  const headSha = normalizeSha(pullRequest.head?.sha);
  const baseSha = normalizeSha(pullRequest.base?.sha);
  const headRef = readRequiredString(pullRequest.head?.ref, 255);
  const baseRef = readRequiredString(pullRequest.base?.ref, 255);
  const authorLogin = readRequiredString(pullRequest.user?.login, 100);

  if (!url || (state !== "open" && state !== "closed")) return null;
  if (!headSha || !baseSha || !headRef || !baseRef || baseRef !== "main") return null;
  if (!authorLogin || !LOGIN_PATTERN.test(authorLogin)) return null;
  if (url !== `https://github.com/${repository}/pull/${pullRequest.number}`) return null;
  if ((action === "opened" || action === "reopened") && (state !== "open" || pullRequest.merged === true)) return null;
  if (action === "closed" && state !== "closed") return null;

  let mergeCommitSha: string | null = null;
  if (pullRequest.merge_commit_sha !== undefined && pullRequest.merge_commit_sha !== null) {
    mergeCommitSha = normalizeSha(pullRequest.merge_commit_sha);
    if (!mergeCommitSha) return null;
  }

  return {
    eventName,
    action,
    repository,
    deliveryId,
    pullRequest: {
      number: pullRequest.number as number,
      url,
      state,
      merged: pullRequest.merged === true,
      mergeCommitSha,
      headSha,
      baseSha,
      headRef,
      baseRef,
      authorLogin,
    },
  };
}

function readRequiredString(value: unknown, maxLength: number): string | null {
  if (typeof value !== "string") return null;
  const normalized = value.trim();
  if (!normalized || normalized.length > maxLength || CONTROL_CHARACTERS.test(normalized)) return null;
  return normalized;
}

function normalizeSha(value: unknown): string | null {
  if (typeof value !== "string" || !SHA_PATTERN.test(value)) return null;
  return value.toLowerCase();
}

function normalizeGithubPullRequestUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const rawUrl = value.trim();
  if (!rawUrl || rawUrl.length > 2048 || CONTROL_CHARACTERS.test(rawUrl)) return null;
  if (/\s/u.test(rawUrl) || rawUrl.includes("\\")) return null;

  const authorityMatch = /^https:\/\/([^/?#]+)/iu.exec(rawUrl);
  if (!authorityMatch || authorityMatch[1].toLowerCase() !== "github.com") return null;

  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return null;
  }

  if (parsed.protocol !== "https:"
    || parsed.hostname.toLowerCase() !== "github.com"
    || parsed.port !== ""
    || parsed.username !== ""
    || parsed.password !== ""
    || parsed.search !== ""
    || parsed.hash !== ""
    || parsed.pathname === "/"
    || !parsed.pathname.startsWith("/")) {
    return null;
  }

  return parsed.toString();
}
