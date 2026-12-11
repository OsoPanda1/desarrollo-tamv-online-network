export interface GitHubPushPayload {
  ref?: unknown;
  after?: unknown;
  repository?: {
    name?: unknown;
    full_name?: unknown;
    default_branch?: unknown;
    owner?: { login?: unknown };
  };
}

export type PushScanValidation =
  | { kind: "scan"; repo: string; sha: string }
  | { kind: "ignored"; reason: "foreign owner" | "non-default branch" | "master repo" | "branch deleted" }
  | { kind: "invalid" };

const GIT_SHA = /^[a-f0-9]{40}$/i;
const REPOSITORY_NAME = /^(?!\.{1,2}$)[a-z0-9_.-]{1,100}$/i;

/** Accept only a structurally consistent push from the configured GitHub owner. */
export function validatePushScan(
  input: unknown,
  expectedOwner: string,
  masterRepo: string,
): PushScanValidation {
  if (!input || typeof input !== "object" || Array.isArray(input)) return { kind: "invalid" };
  const payload = input as GitHubPushPayload;
  const repository = payload.repository;
  if (!repository || typeof repository !== "object" || Array.isArray(repository)) {
    return { kind: "invalid" };
  }
  const repo = repository.name;
  const owner = repository?.owner?.login;
  const fullName = repository?.full_name;
  const ref = payload.ref;
  const sha = payload.after;

  if (
    typeof repo !== "string" || !REPOSITORY_NAME.test(repo) ||
    typeof owner !== "string" || typeof fullName !== "string" ||
    typeof ref !== "string" || typeof repository?.default_branch !== "string" ||
    typeof sha !== "string" || !GIT_SHA.test(sha)
  ) return { kind: "invalid" };

  const expectedFullName = `${owner}/${repo}`;
  if (owner.toLowerCase() !== expectedOwner.toLowerCase()) {
    return { kind: "ignored", reason: "foreign owner" };
  }
  if (fullName.toLowerCase() !== expectedFullName.toLowerCase()) {
    return { kind: "invalid" };
  }

  if (!ref.startsWith("refs/heads/")) return { kind: "invalid" };
  const branch = ref.slice("refs/heads/".length);
  if (!branch || branch !== repository.default_branch) {
    return { kind: "ignored", reason: "non-default branch" };
  }
  if (repo.toLowerCase() === masterRepo.toLowerCase()) {
    return { kind: "ignored", reason: "master repo" };
  }
  if (/^0{40}$/i.test(sha)) return { kind: "ignored", reason: "branch deleted" };
  return { kind: "scan", repo, sha: sha.toLowerCase() };
}
