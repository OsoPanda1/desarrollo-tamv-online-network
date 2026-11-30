# Contributing to TAMV Online Network / Cómo contribuir

TAMV Online Network is an independent Mexican initiative connecting research, digital infrastructure, AI governance and living territorial memory. Contributions are welcome when they improve reproducibility, clarity, interoperability, accessibility or accountability.

TAMV is evolving. A public project record does not imply production readiness, peer review, accreditation or third-party endorsement. Read the project maturity and limits before relying on a component.

## Where to start / Por dónde empezar

1. Read the [README](README.md), [developer API guide](docs/api/public-api-quickstart.md), [architecture boundaries](docs/architecture/federation-contract.md), and [Code of Conduct](CODE_OF_CONDUCT.md).
2. Review [licensing status](docs/governance/licensing-status.md), [license scope](LICENSES.md), and the [hybrid licensing map](LICENSES/README.md). The repository's Apache-2.0 and CC BY 4.0 files apply only within their documented scope. ODbL is reserved for specifically reviewed dataset releases; the TAMV private license is still a draft and must not be used for signature. Do not infer rights over third-party, private or community-governed material.
3. Choose a small, verifiable issue: documentation, Spanish/English parity, accessibility, test coverage, source provenance, safe error handling, or a narrowly scoped feature.
4. Open or review an [issue in GitHub](https://github.com/OsoPanda1/desarrollo-tamv-online-network/issues) before large refactors so the intended result and acceptance criteria are clear.
5. Reproduce the problem and record environment, steps, actual result, expected result and relevant logs. Remove tokens, personal data and production identifiers.
6. Submit a focused pull request with tests, screenshots when the change is visual, migration/backout notes when data or schema is affected, and the evidence needed to reproduce the outcome.

## Local workflow

Use a supported Node.js LTS and the repository's pinned pnpm version. Configure a disposable development database; do not point local experiments or migrations at production.

```sh
pnpm install --frozen-lockfile
cp .env.example .env.local
# Fill only the required values with local/test credentials.
pnpm test
pnpm typecheck
pnpm build
pnpm dev
```

Some pages and APIs depend on PostgreSQL and a configured Better Auth secret. A healthy frontend build does not prove database, authentication, authorization or production integrations work.

## Pull-request checklist

- [ ] The problem and user benefit are described in plain language.
- [ ] Scope is bounded; unrelated formatting/refactors are separate.
- [ ] Tests cover relevant behavior and error cases.
- [ ] `pnpm test`, `pnpm typecheck` and `pnpm build` are run when the environment supports them; results are reported honestly.
- [ ] Public API changes document response shape, status codes, auth boundary and rate limits.
- [ ] Database changes include a migration, preflight/rollback notes and backup-restore consideration.
- [ ] New claims cite canonical sources and distinguish declaration from independent validation.
- [ ] English and Spanish interfaces stay semantically aligned.
- [ ] Keyboard, reduced-motion, narrow-screen and accessible-name behavior are checked for UI changes.
- [ ] No secrets, private records, personal information or provider tokens are committed.
- [ ] External assets and dependencies have compatible licenses and a documented purpose.
- [ ] The PR explains any unmet checks or deployment requirement.

## External contributions / Contribuciones externas

Las contribuciones externas se rigen por el marco documentado en [`docs/collaboration/README.md`](docs/collaboration/README.md). El flujo es `submitted → analysis → development → review → authorization → migration → closed`, con `rejected` y retornos controlados.

- Toda contribución externa exige escaneo `passed` y revisiones vigentes de `security`, `license`, `interface` y `general`.
- Se requieren al menos dos revisores independientes, sin conflictos de interés y sin auto-revisión.
- Cada revisión debe corresponder a la revisión actual. Si cambia el head o el base del PR durante `development`, `review` o `authorization`, el webhook regresa a `development`, incrementa la revisión y exige repetir el escaneo y obtener nuevas revisiones.
- `authorization` exige un PR de staging vinculado. `migration` exige merge evidenciado. `closed` exige promoción de producción verificada.
- Las APIs de migración y promoción sólo registran evidencia; no ejecutan SQL ni despliegues.
- `security_review_required` y `tjg_scan_required` son obligatorios por CHECK y no puede desactivarlos un propietario de proyecto.
- El webhook GitHub debe instalarse y configurarse fuera del repositorio, con `GITHUB_WEBHOOK_SECRET` y allowlist de repositorios staging. No está instalado.
- La migración `0008` está creada pero no aplicada. Los nueve proyectos sólo se siembran al ejecutarla; Isabella Terminus V6 es el piloto y los otros ocho quedan `paused`.
- `did:tamv:collab` es un identificador interno de TAMV, no un método DID registrado ante W3C.

## Licensing and permission to reuse

The repository uses a layered asset model: Apache-2.0 for original software and CC BY 4.0 for original narrative documentation, with datasets requiring a specific rights, provenance and privacy review. ODbL-1.0 is reserved for individually cleared public datasets and is not presumed; a separate private-license draft remains limited to specifically listed private assets. Review [the scope matrix](LICENSES.md), [hybrid license map](LICENSES/README.md), and [license status](docs/governance/licensing-status.md) before redistributing any component. The scope separation becomes the project's published policy only when accepted into the default branch and remains limited to work whose rightsholders can grant those rights.

The collaboration CLA `TAMV-CLA-1.0.0` offers original code under Apache-2.0 and original narrative documentation under CC BY 4.0. It is not legal advice or an advanced electronic signature, and its text requires legal review before an external pilot. There is no evidence to assert AGPL in the core or authenticated CLA acceptance by any real person.

`CITATION.cff` attributes the repository but does not grant reuse rights. Do not apply a document license to source code, images, models, datasets or third-party material by implication. When introducing outside code or assets, record source URL, version, license and compatibility. Do not relicense material you do not own or have permission to redistribute.

## Research integrity and provenance

Keep facts, author declarations, hypotheses, simulation outputs and independently verified evidence separate. For new source records, preserve the canonical URL, identifier, retrieval date, license/terms where relevant, inspected version and validation status. A hash identifies bytes; it does not establish that a claim is true. A DOI or ORCID record does not by itself demonstrate peer review, accreditation or impact.

## Security and privacy

Do not include credentials, dumps, personal data or undisclosed vulnerabilities in public issues or pull requests. Use GitHub's private vulnerability-reporting mechanism from the repository Security area when available, or contact the maintainers privately through a verified institutional contact channel. Do not assume a secret or private report has been received until an explicit acknowledgment exists.

## Review and recognition

Submitting a PR is not a guarantee of acceptance or a response deadline. Maintainers should state the reason for changes, rejection or deferral, identify any remaining work, and preserve author attribution. Recognition may appear in release notes when appropriate and with the contributor's consent.

## Guía breve en español

- Empieza por [la guía de API](docs/api/public-api-quickstart.md) y el README.
- Elige una incidencia pequeña y reproducible antes de proponer una reescritura amplia.
- Explica el problema, los pasos para reproducirlo y un criterio de aceptación verificable.
- Acompaña cambios de código con pruebas; los cambios visuales también necesitan capturas en un entorno de navegador autorizado.
- No compartas secretos, datos personales, dumps ni credenciales.
- Distingue claramente lo propuesto, implementado, desplegado y verificado.
- Para contribuciones externas, consulta [`docs/collaboration/README.md`](docs/collaboration/README.md) y respeta el flujo, las revisiones independientes y el escaneo obligatorio.
- No presentes a una persona real como aceptante del CLA sin evidencia autenticada; no presupongas AGPL en el core ni ODbL para datasets.
- La recepción de una contribución no garantiza su aceptación; las decisiones deben estar justificadas y conservar la atribución.
