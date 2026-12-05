# Contributing to TAMV Online Network / Cómo contribuir

TAMV Online Network is an independent Mexican initiative connecting research, digital infrastructure, AI governance, and territorial memory. Contributions are welcome when they improve reproducibility, safety, accessibility, provenance, or usefulness to affected communities.

A public project record does not imply production readiness, peer review, accreditation, third-party endorsement, or a legally constituted cooperative. See the [community handbook](docs/community/README.md), proposed [governance charter](docs/community/governance-charter.md), and [research-integrity protocol](docs/community/research-integrity.md).

## Where to start

1. Read the [README](README.md), [API guide](docs/api/public-api-quickstart.md), [federation boundaries](docs/architecture/federation-contract.md), [Code of Conduct](CODE_OF_CONDUCT.md), and community handbook.
2. Review [licensing status](docs/governance/licensing-status.md), [license scope](LICENSES.md), and [asset map](LICENSES/README.md). Public availability does not grant permission to copy. In particular, see the initial [OsoPanda1 portfolio reuse triage](docs/community/repository-portfolio.md) before proposing a cross-repository port.

Licensing: Apache-2.0 for original software (`LICENSE`) and CC BY 4.0 for original documentation (`LICENSE-DOCS`). Third-party material is not covered by either license.
3. Pick one bounded issue: docs, language parity, accessibility, tests, source provenance, safe errors, or a focused feature.
4. For broad changes, open a [community RFC](.github/ISSUE_TEMPLATE/community-rfc.yml) or issue first and agree on acceptance criteria.
5. Reproduce the problem and record environment, steps, actual/expected results, and sanitized logs.
6. Submit a focused PR with tests, screenshots where relevant, migration/backout notes for data changes, and evidence needed to reproduce.

## Local workflow

Use the Node.js version and pinned pnpm version in `package.json`. Configure a disposable development database; never point local experiments or migrations at production.

```sh
pnpm install --frozen-lockfile
cp .env.example .env.local
# Add only local/test credentials required by the task.
pnpm test
pnpm typecheck
pnpm build
pnpm dev
```

Some pages/APIs need PostgreSQL and a Better Auth secret. A successful build does not prove a live database, authentication, authorization, or external integration works.

## Pull-request checklist

- [ ] Problem, user benefit, scope, non-goals, and acceptance criteria are clear.
- [ ] Relevant tests cover expected behavior and failure cases; commands/results are stated honestly.
- [ ] Typecheck/build/CI results are distinguished (local success is not remote CI evidence).
- [ ] API changes describe response shape, status codes, auth boundary, and rate limits.
- [ ] Data claims cite source, version, license, retrieval date, and limitations.
- [ ] Simulations, templates, author declarations, and independent verification are not conflated.
- [ ] No credentials, participant data, private vulnerability details, or unnecessary personal information are included.
- [ ] Public and session-protected routes remain separated.
- [ ] External code, data, models, and media have clear provenance and compatible permission; unresolved assets are excluded.
- [ ] Database changes include migration, preflight, backup, rollback, and recovery considerations.
- [ ] No production database/payment configuration was changed without authorization.
- [ ] UI changes check keyboard/focus, reduced motion, narrow screens, and accessible names.
- [ ] English and Spanish interfaces remain semantically aligned where both exist.

## External collaboration framework

The existing governed-contribution workflow and its activation blockers are documented in [`docs/collaboration/README.md`](docs/collaboration/README.md). It describes a collaboration API/migration/webhook and formal review gates, but the migration and webhook are not reported as active there. Do not claim the workflow is operating until those prerequisites are independently confirmed. A public issue or PR may still be discussed through GitHub’s ordinary repository process; acceptance remains subject to maintainers, current permissions, applicable licensing, and review.

Do not present any real person as having accepted a CLA without authenticated evidence. The repository CLA is not legal advice or an advanced electronic signature. Existing scope — Apache-2.0 for original software and CC BY 4.0 for documentation — is not silently extended to datasets, third-party repositories, trademarks, or assets.

## Research integrity and provenance

Separate observations, author declarations, hypotheses, simulations, and independently reviewed findings. For each source preserve canonical URL/identifier, version, retrieval date, license, transformations, and limitations. Do not fabricate citations, DOIs, affiliations, results, ethical approvals, or peer review. The community [research protocol](docs/community/research-integrity.md) defines a release checklist but does not replace institutional ethics review or legal advice.

## Security, privacy, recognition

Never put secrets, dumps, personal data, or undisclosed vulnerabilities in public issues/PRs. Use private vulnerability reporting through GitHub Security when enabled. Preserve contributor attribution; use CRediT for research contributions when useful, not as a ranking. Voluntary work does not by itself create employment, joint ownership, revenue share, legal membership, or a cooperative.

## Review and decisions

A PR is not guaranteed acceptance or a response deadline. Reviewers should give reasons, point to criteria/evidence, identify unresolved work, and preserve attribution. Declare relevant conflicts; do not self-approve. For high-impact changes use the RFC process and independent review described in the community charter. Appeals should add evidence or identify a process issue without harassment or retaliation.

## Guía breve en español

- Empieza por el README, la [guía comunitaria](docs/community/README.md), la [guía de API](docs/api/public-api-quickstart.md) y las licencias.
- Elige una incidencia pequeña y reproducible; propone un RFC antes de una reescritura amplia.
- Aporta pruebas, fuentes, procedencia, licencia y limitaciones; no presentes simulaciones como evidencia externa.
- Licencias: Apache-2.0 para software original (`LICENSE`) y CC BY 4.0 para documentación propia (`LICENSE-DOCS`). El material de terceros no queda cubierto por ninguna de las dos.
- No copies código, datos, imágenes o modelos de otros repositorios de OsoPanda1 sin verificar autorización por archivo.
- No compartas secretos, datos personales, datos de participantes ni vulnerabilidades privadas.
- Declara conflictos; pide revisión independiente para cambios sensibles y distingue pruebas locales de CI/despliegue.
- La colaboración no crea automáticamente una cooperativa legal, empleo, remuneración ni derechos económicos.
