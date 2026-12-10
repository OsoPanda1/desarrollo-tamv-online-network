# ORCID CSP readiness — TAMV Repository Systems

- **Target category:** Repository Systems, with a secondary gap review against Research Information Systems where applicable.
- **Status:** technical preparation; **TAMV is not an ORCID Certified Service Provider** and this document does not claim certification.
- **Criteria reviewed:** official ORCID CSP criteria, checked 10 December 2026.
- **Primary source:** https://info.orcid.org/vendors-and-service-providers/csp-criteria-repository-systems/
- **Related source:** https://info.orcid.org/vendors-and-service-providers/csp-criteria-research-information-systems/

## Evidence vocabulary

- **Local-tested:** repository code and automated tests cover the stated behavior using controlled fixtures or mocked HTTP; this is not external ORCID validation.
- **Partial:** code exists but one or more requirements, surfaces, operations, or tests remain incomplete.
- **Missing:** no implementation evidence found in this audit.
- **External blocker:** requires ORCID credentials/approval, live infrastructure, an email provider, deployed configuration, a real database, or ORCID's review.
- **Not applicable:** use only with a documented rationale accepted by the certification reviewer.

A file, endpoint, passing mock test, or this matrix alone is not proof that ORCID has approved the service. Do not mark an item complete without linking evidence from the implementation, automated tests, and—where applicable—a real sandbox/production verification.

## Official Repository Systems criteria

| # | Official criterion | Status at this revision | Implementation evidence | Remaining gap / acceptance evidence |
|---|---|---|---|---|
| 1 | Sign in with ORCID and authenticate authors' / contributors' iDs; offer ORCID on sign-in and registration alongside other methods, plus account linking. | **Partial** | `lib/orcid/oauth.ts`, `lib/orcid/service.ts`, `app/api/v1/orcid/oauth/start/route.ts`, `app/api/v1/orcid/oauth/callback/route.ts`, `components/portal/orcid-connection-panel.tsx`. | OAuth currently links an already authenticated TAMV account; it is not an ORCID sign-in/sign-up provider. Add a secure identity-to-account login flow and official ORCID-branded buttons on both pages; test account collision, replay, cancellation and redirect allowlisting. |
| 2 | Allow administrators to associate ORCID iDs with authors/contributors (optional capability if offered). | **Missing** | No complete librarian/admin workflow found in the reviewed paths. | If TAMV offers this capability, require privileged role authorization, verify the iD format/check digit, label it unauthenticated, retain provenance, and never imply that an admin-entered iD was authenticated. |
| 3 | Administrators can prompt owners of non-authenticated iDs to authenticate and grant permission; notifications can be configured. | **Missing** | Co-author invitation primitives exist in `lib/orcid/coauthors.ts` and `app/api/v1/orcid/coauthor-invitations`. | No admin queue for declared IDs, no notification preference and no transactional email delivery. Implement owner-authentication workflow and prove delivery, expiry, one-time claim, and consent audit. |
| 4 | Collect authenticated ORCID iDs from all contributors and invite contributors to authenticate/confirm. | **Partial** | One-time hashed co-author invitations, OAuth-backed claims and authenticated-coauthor export exist. | Invitation URL is currently returned for manual delivery. Add opt-in transactional email, delivery status, retries and abuse controls; test that the invited email and authenticated user flow are properly associated without treating the invite itself as proof of authorship. |
| 5 | Display ORCID iDs on hosted research outputs according to ORCID display guidelines. | **Partial / locally tested** | `components/orcid/orcid-id-badge.tsx`; use in researcher/publication surfaces; official authenticated icon asset `public/orcid-id-icon.svg`. | The current unauthenticated branch omits the required special unauthenticated ORCID icon; only the suffix is shown. Obtain the correct official asset from the ORCID Brand Library and implement it unchanged. Then audit every output type and public profile, verify accessible rendering, and capture deployed review evidence.
| 6 | Use public ORCID record data to populate researcher profiles where applicable; refresh changes with researcher confirmation. | **Partial; preview now implemented** | `lib/orcid/public-record.ts` bounded read-only Public API client; `lib/orcid/profile-import.ts` mapping; `POST /api/v1/orcid/profile/import`; profile UI preview/apply flow. | Import is user-triggered and suggestions must be manually applied/saved. No scheduled refresh, configurable field selection, change detection or administrator import policy yet. Imported affiliation is not verified by TAMV. |
| 7 | Provide administrator settings to import ORCID data for all known IDs or authenticated IDs only; on-demand or scheduled; selectable data types and work types/sources. | **Missing** | Public-record client and profile import preview are not an import-management system. | Add an admin policy/configuration model, permission checks, queue/job, idempotency, per-field selection, refresh schedule, provenance, retry/backoff, deletion/visibility handling, and audit logs. Do not run a scheduled importer until these controls and consent/visibility rules are in place. |
| 8 | Add hosted research outputs to authors' ORCID records and keep them updated. Automatic updates should be the default, with user choice to disable, where supported. | **Partial** | `lib/orcid/works.ts`, `lib/orcid/sync.ts`, `POST /api/v1/orcid/works/[proposalId]`, `orcid_work_syncs` and `orcid_api_events`; `put-code` supports updates rather than duplicate creation. | Current behavior is on-demand, not automatic by default. Requires Member API approval for `/activities/update`, applied migrations and sandbox tests. Add explicit account-level auto-sync preference, opt-out, queue/retry/idempotency and only publish eligible works with proper user consent and visibility controls. |
| 9 | Include authenticated ORCID iDs in downstream metadata and explicitly identify them as authenticated. | **Local-tested** | `app/api/v1/exports/research/route.ts` derives authentication from active OAuth/co-author records and exports `tamv:authenticated`. | Validate actual downstream schema/consumer behavior (e.g. DOI agency or OAI-PMH) and ensure authentication flags are preserved without leaking non-public data. |
| 10 | Let each ORCID member organization use its own credentials when configuring the system. | **Partial** | `lib/orcid/config.ts` reads deployment-level environment secrets and supports sandbox/production selection. | Single deployment environment is not a multi-tenant credential vault. If TAMV is offered to multiple member organizations, implement organization-scoped encrypted credentials, least-privilege administration, secret rotation, tenant isolation and audit. Never share TAMV's credentials across member tenants. |
| 11 | Document ORCID functionality in setup guides, training and promotional materials. | **Partial** | `app/docs/orcid-integration/page.tsx`, `docs/architecture/orcid-oauth-config.md`, this readiness matrix. | Publish a complete operator setup guide and user training material linked from institutional pages; include screenshots, common failures, data/consent boundaries and ORCID-branded assets. Share materials with ORCID for review when applying. |

## Cross-cutting ORCID Member Integration minimums

These apply separately from CSP classification and must be checked before requesting production/member integration review:

- Obtain ORCID iDs through OAuth; do not let users search for or manually type an iD as a substitute for authentication.
- Use HTTPS for production redirect URIs and API calls.
- Store the authenticated iD and the relevant token response securely; never expose client secrets or tokens to browser code or logs.
- Use only the scopes the application is approved for and the user has granted.
- Display authenticated ORCID iDs according to ORCID's current branding/display guidelines.
- Explain to researchers why ORCID is requested and what the integration does.
- Use the current API version and the appropriate HTTP method/content type for each operation.

Reference: https://info.orcid.org/documentation/integration-guide/minimum-requirements-for-member-integrations/

## Implemented safeguards reviewed

- OAuth state is single-use and expires; the code verifier is held in an HttpOnly cookie.
- Tokens are encrypted at rest using AES-256-GCM with user/ORCID-bound additional authenticated data.
- Public-record reads are bounded, read-only and do not send an Authorization header.
- Profile import is a preview; it does not persist data or elevate verification status.
- Work writes use the ORCID connected to the signed-in user, require the write scope and persist a `put-code`.
- Co-author invitation tokens are stored as hashes and are single-use/expiring.
- Downstream exports derive authentication from OAuth-backed records, not from a manually declared profile field.

## Critical external blockers / go-live checklist

- [ ] Register the exact production callback `https://<host>/api/v1/orcid/oauth/callback` in the ORCID client configuration; current deployment registration must be checked and corrected before live OAuth.
- [ ] Obtain and document Sandbox client credentials and a test record; exercise OAuth, cancellation, replay, token refresh, revoke and API error handling against ORCID itself.
- [ ] Obtain ORCID approval for `/activities/update` before attempting work writes; do not request write scopes by default before they are approved and justified.
- [ ] Configure `ORCID_CLIENT_ID`, `ORCID_CLIENT_SECRET`, `ORCID_REDIRECT_URI`, `ORCID_TOKEN_ENCRYPTION_KEY`, and `ORCID_ENV=sandbox` in a secret manager for sandbox. Never commit credentials.
- [ ] Apply and verify migrations `0016_orcid_oauth.sql` and `0023_orcid_repository.sql` against the intended database; preserve migration ledger evidence.
- [ ] Configure a transactional email provider before enabling co-author/admin notifications.
- [ ] Decide whether TAMV is a single institutional deployment or a multi-tenant platform. If multi-tenant, credential isolation is a hard requirement.
- [ ] Complete ORCID sign-in/sign-up, administrator workflows, import configuration/scheduling, and default automatic work-sync behavior before asserting all Repository Systems MUST criteria are implemented.
- [ ] Run tests, typecheck, production build, security review and real sandbox end-to-end tests on a runner that actually executes; retain immutable commit-linked evidence.
- [ ] Publish bilingual user/administrator training and setup documentation.
- [ ] Submit the integration to ORCID for review. Only ORCID can grant CSP certification.

## Status policy

- **Specified ≠ implemented ≠ tested ≠ production ≠ certified.**
- Mock tests prove code paths under fixtures, not network compatibility with ORCID.
- A successful OAuth link proves authorization of that ORCID account, not employment, institutional affiliation or authorship.
- Public ORCID affiliation data is a source assertion, not TAMV verification.
- Never mark a criterion "complete" based only on documentation, a successful build, or a valid ORCID checksum.


## Reproducible preflight

Run from the repository root after installing the pinned Node/pnpm toolchain:

```bash
pnpm orcid:csp:preflight
pnpm orcid:csp:preflight:json
pnpm orcid:csp:preflight:strict
```

The preflight reports configuration shape and repository evidence without printing secret values. The JSON form is suitable for attaching to an audit package. Strict mode exits non-zero when production OAuth configuration is structurally blocked or required implementation checks remain missing. It intentionally cannot prove that migrations are applied, that ORCID has approved a scope, that email delivery works, or that ORCID will certify the service. A `present_unverified` migration status means only that a migration file exists.
