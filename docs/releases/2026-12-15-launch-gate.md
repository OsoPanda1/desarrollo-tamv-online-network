# TAMV Online Network — release gate for 15 December 2026

**Target public launch:** 15 December 2026  
**Feature-complete target:** 12 December 2026  
**Acceptance window:** 13–14 December 2026  
**Status:** planning baseline; not a declaration that the release is ready.

## Release principle

The dual-vertical information architecture is a release requirement. A green static contract test is not sufficient for release: route rendering, localization, mobile layout, accessibility, authentication boundaries, runtime APIs, database state and production deployment must be checked independently.

## 12 December — implementation freeze candidate

- [ ] Merge the reviewed dual-vertical change only after required checks and conflicts are resolved.
- [ ] Confirm the homepage selector appears before the institutional console and both cards lead to the intended routes.
- [ ] Confirm the persistent vertical switch appears on application pages, has the correct active state and remains usable by keyboard.
- [ ] Confirm Study & Research includes all seven conceptual federation labels and source/record links.
- [ ] Confirm Community Devs includes project discovery, contribution guidance, project proposal and forum paths.
- [ ] Run and retain output for each required command: `pnpm test`, `pnpm typecheck`, `pnpm build`, `pnpm env:check`, `pnpm security:secrets`, `pnpm audit:gaps -- --strict`, `pnpm standard:check -- examples/standard-declaration.json --reference-date 2026-12-15`, `pnpm readiness:scorecard:check`, `pnpm evolution:check`, `pnpm msr:v2:vectors:check`, `pnpm governance:ledger-check -- --self-test` (o el chequeo contra el ledger real si `DATABASE_URL` está disponible), and `pnpm governance:audit-check`. Record command exit code and commit SHA; do not substitute a successful static contract test for this matrix.
- [ ] Resolve every P0/P1 issue; document accepted P2 issues with owner and rationale.
- [ ] Confirm production environment variables, database migration state and rollback procedure. Do not apply production migrations without a reviewed plan and backup/restore path.
- [ ] Confirm Vercel deployment succeeds and the deployed commit matches the reviewed release commit.

## 13 December — end-to-end acceptance

- [ ] Test desktop and mobile widths, keyboard navigation, focus visibility, reduced-motion preference and screen-reader landmarks.
- [ ] Test Spanish and English content, internal links, query-based language switching, metadata and canonical routes.
- [ ] Test sign-up/sign-in, session boundaries and protected proposal submission; verify unauthenticated users receive the expected behavior.
- [ ] Test all study references, ecosystem/API endpoints and project-submission paths for HTTP errors and stale destinations.
- [ ] Verify no claims imply peer review, independent validation, DOI assignment, revenue sharing or production status without evidence.

## 14 December — regression and go/no-go

- [ ] Repeat the critical journey tests against the production candidate, not only a preview.
- [ ] Check browser console, server logs, failed requests, performance and accessibility regressions.
- [ ] Verify monitoring, backup status, incident contact and rollback target.
- [ ] Freeze feature changes. Only accept critical fixes with a focused regression test and a fresh deployment verification.
- [ ] Record a signed-off go/no-go decision with commit SHA, deployment URL, known issues and rollback owner.

## 15 December — public launch

- [ ] Verify the public domain serves the approved commit and both verticals are reachable.
- [ ] Run smoke tests for homepage, study, Community Devs, sign-in, proposal entry and public API.
- [ ] Monitor error rates and failed requests during the launch window.
- [ ] Publish only metrics and capabilities that can be demonstrated at the release cut-off.

## Current known gate

**Historical observation, not current release approval.** At 2026-12-04T08:35:00Z, GitHub reported a Vercel failure with a `build-rate-limit` target for feature commit `47b0fe9195fd5fae138d17cb1a42bfbcac5271ef` ([commit status/deployment view](https://vercel.com/tamvonlinenetwork-7731s-projects/~/deployments?repo=github%2FOsoPanda1%2Fdesarrollo-tamv-online-network&filterBranch=feat%2Fdual-verticals-study-open-source&sha=47b0fe9195fd5fae138d17cb1a42bfbcac5271ef&status=error%2Cblocked)). PR #93 was merged as `eca7bc39d44b51bd3afff38e007a40c0ebef5d0f`; `main` subsequently advanced to `a22561d656c5d1c11c37ca3a64a7f6941f3cae91` via PR #94. The observed failure belongs to the older feature SHA and must not be presented as the current `main` deployment status. The Vercel connector lookup did not find a linked project for this repository/commit, so the current candidate's deployment remains unverified. Re-check the actual project and deployment for the current release SHA before go/no-go.

## Evidence record

For each gate, record: timestamp (Mexico City), commit SHA, command or URL tested, result, evidence/log location, issue reference, and reviewer. Keep the states distinct: **specified ≠ implemented ≠ tested ≠ deployed**.
