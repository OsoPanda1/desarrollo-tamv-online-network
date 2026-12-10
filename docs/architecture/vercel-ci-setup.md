# Vercel CI setup assessment

**Status:** assessed; native Vercel CI onboarding is not enabled.

## Scope and decision

TAMV already has a GitHub Actions CI workflow at `.github/workflows/ci.yml` that runs repository governance checks, automated tests, TypeScript validation, a production build, dependency auditing, and Python ledger/governance tests. The repository is a multi-service Vercel project described by `vercel.json`, but it does not currently declare Turborepo as a dependency and does not provide a root `turbo.json` or `turbo.jsonc`.

The upstream `vercel/ci` skill, `vercel-ci-setup`, explicitly requires a private GitHub repository linked to a Vercel team project, a clean local checkout, authenticated Git/GitHub CLI/Vercel CLI access, and a root Turborepo configuration plus a declared `turbo` dependency. Its instructions say to stop if the repository does not use Turborepo. Those prerequisites have not been established here, so enabling native Vercel CI would violate the skill's own preconditions.

## Skill commands

Use the skill as an agent instruction (it is not a GitHub Actions step):

```bash
npx skills use vercel/ci@vercel-ci-setup
```

Install it persistently for supported coding agents only if desired:

```bash
npx skills add https://github.com/vercel/ci --skill vercel-ci-setup
```

The public skills catalog identifies the skill as `vercel-ci-setup`; `@setup` is not the listed skill identifier.

## Recommended CI/CD topology for TAMV

1. Keep GitHub Actions as the source of truth for repository tests, governance gates, type checks, build checks, and dependency auditing.
2. Keep Vercel Git integration responsible for preview builds and the configured production branch.
3. Configure Vercel Deployment Checks to require the relevant GitHub checks before promotion/production deployment, rather than creating a second deploy pipeline that duplicates the existing Git integration.
4. Do not add `VERCEL_TOKEN` or other deployment secrets to the workflow unless a reviewed requirement makes CLI-based deployment necessary. If that changes, configure secrets in GitHub's protected environment; never commit them or print their values.
5. Do not add Turborepo solely to satisfy this skill. Reassess native Vercel CI only after the project deliberately adopts Turbo, its task graph is tested, and repository privacy/linkage and authenticated CLI preconditions are verified.

## Verification boundary

This document records a repository-level compatibility assessment. It does not claim that the skill CLI was executed against a clean local checkout, that Vercel CI was enabled for the team, or that deployment checks have been configured in the Vercel dashboard. The currently available GitHub Actions workflow remains the implemented CI pipeline.
