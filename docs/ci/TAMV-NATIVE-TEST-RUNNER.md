# TAMV Native Test Runner

## Purpose

Executes an explicit allowlist of existing package scripts and captures logs, exit codes, timestamps, runtime metadata, commit SHA when available, and SHA-256 digests under .tamv/evidence/. It is a fallback when GitHub-hosted runners do not start or provide useful logs. It does not bypass GitHub permissions, turn local results into GitHub check-runs, or certify production readiness.

## Run locally

Requirements: Node.js 24.x, Corepack/pnpm pinned by the repository, Git, and a checkout of the commit to validate.

```powershell
corepack pnpm install --frozen-lockfile
node tools/tamv-native-runner.mjs quick
node tools/tamv-native-runner.mjs validation
node tools/tamv-native-runner.mjs full
```

- quick: tests.
- validation: tests, typecheck, standard check, secret-boundary check.
- full: validation plus production build; may require repository-specific environment variables.

The runner stops at the first failure, preserves logs, writes report.json, report.md and report.sha256, and exits non-zero on failure. Review host metadata before sharing reports externally.

## Optional GitHub self-hosted runner

The workflow .github/workflows/tamv-native-runner.yml is manual-only and requires a trusted machine registered with labels self-hosted and tamv-runner. It runs only against main and never on pull-request code.

1. In GitHub, open Settings → Actions → Runners → New self-hosted runner.
2. Follow GitHub's current OS-specific instructions. Never commit or share runner registration tokens.
3. Register the runner with label tamv-runner and run it as a dedicated unprivileged account.
4. Patch the machine, restrict who can trigger workflows, set disk/time limits, and do not expose it to untrusted PRs or store production secrets there.
5. Open Actions → TAMV Native Runner (self-hosted) → Run workflow, select main and a profile, then download the evidence artifact.

The workflow cannot execute until a real machine is registered and online. If no runner exists, use the local command above.

## Evidence limitations

- Hashes detect changes only when compared with a trusted copy; they are not digital signatures.
- Evidence remains local unless uploaded by the self-hosted workflow or shared deliberately.
- Local results are distinct from GitHub-hosted checks and cannot satisfy branch-protection requirements by themselves.
- Do not use this runner for deployments, production migrations, publishing, or destructive operations.
- Run from a clean checkout and retain the exact commit SHA with the report.
