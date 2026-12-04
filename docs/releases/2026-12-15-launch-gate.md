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
- [ ] Run `pnpm test`, `pnpm typecheck`, `pnpm build`, environment checks and repository security checks; record command output and commit SHA.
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

The feature branch contains implementation and static contract tests, but local test/typecheck/build results are not established by this document. The most recent observed Vercel status in this workstream was `failure` with a `build-rate-limit` target; that must be resolved or otherwise independently verified before calling the release ready.

## Evidence record

For each gate, record: timestamp (Mexico City), commit SHA, command or URL tested, result, evidence/log location, issue reference, and reviewer. Keep the states distinct: **specified ≠ implemented ≠ tested ≠ deployed**.
