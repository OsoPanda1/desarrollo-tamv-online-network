# Release gates — TAMV Online Network

This checklist is the release contract for changes entering `main` or production. A checklist is not a substitute for enforced branch protection: repository administrators must configure the required status checks and prevent bypass where the hosting plan permits it.

## Gate 0 — provenance

- Every change is associated with a reviewed pull request.
- The diff is scoped to the intended repository and branch.
- No credentials, private datasets, or user records are included.
- Dependencies are lockfile-controlled; install is reproducible with `pnpm install --frozen-lockfile`.

## Gate 1 — code quality

- `pnpm typecheck` passes.
- `pnpm build` passes with the supported Node/pnpm versions.
- Automated tests cover changed business logic and security boundaries.
- No knowingly failing check is waived without a documented, time-bounded exception.

## Gate 2 — security

- CodeQL results are reviewed; exploitable high/critical findings block release.
- Production dependency audit is reviewed; high/critical vulnerabilities are fixed, mitigated, or formally excepted with an owner and expiry.
- Authentication, authorization, CSRF/origin, rate limits, input size, and error paths are tested for affected routes.
- Secrets are stored in the deployment secret manager, rotated after exposure, and never committed.
- Database migrations are reviewed for privilege boundaries, constraints, data loss, and rollback feasibility.

## Gate 3 — data governance

- Private proposals and evidence remain private unless explicit consent and workflow state permit publication.
- Exports include only records explicitly eligible for public disclosure.
- Retention, deletion, access, and audit-event behavior are documented.
- Hash chains are described as tamper-evident within their trust boundary, not as proof of truth or non-repudiation by themselves.

## Gate 4 — production readiness

- Required environment variables are verified without printing their values.
- Deployment health, authentication, key user journeys, and error handling are smoke-tested.
- Monitoring and incident response contacts/processes are available.
- Rollback target and responsible operator are known.

## Gate 5 — colaboración y webhook de GitHub

Para cambios que habiliten contribuciones externas, además de los gates anteriores:

- `0008_collaboration_governance.sql` está aplicada en el entorno objetivo y el plan/tracker lo evidencian. El preflight actual no cubre sus tablas.
- Los nueve proyectos tienen los estados esperados: Isabella Terminus V6 en `pilot` y los otros ocho en `paused`.
- `pnpm test`, `pnpm typecheck` y `pnpm build` están asociados al SHA candidato; las pruebas de política, workflow, webhook y escáner tienen resultado reproducible.
- El CLA `TAMV-CLA-1.0.0` y su SHA-512 están revisados jurídicamente. No se afirman aceptaciones reales sin evidencia autenticada.
- Las concesiones tienen rol, rutas normalizadas dentro del alcance, inicio, vencimiento y revocación.
- `security_review_required` y `tjg_scan_required` permanecen en verdadero; no se aceptan excepciones de owner para desactivarlos.
- El escaneo estático se ejecuta dentro de sus límites y se documenta como heurístico, no como certificación.
- Las contribuciones externas tienen revisiones actuales `security`, `license`, `interface` y `general`, con al menos dos revisores independientes, sin conflictos ni auto-revisión.
- OAuth usa `state` de un solo uso, TTL de 10 minutos y la misma sesión. `/portal/colaboracion` debe verificarse en navegador con la migración aplicada.
- El webhook está instalado fuera del repositorio, con `GITHUB_WEBHOOK_SECRET` de al menos 16 caracteres, HMAC sobre cuerpo bruto, límite de 1 MiB, idempotencia por entrega y allowlist de repositorios staging.
- Sólo se procesan pull requests con base `main`; un cambio de head o base durante `development`, `review` o `authorization` regresa a desarrollo, incrementa la revisión y exige repetir escaneo y revisiones.
- Las APIs de migración y promoción se tratan como registro de evidencia, no como ejecutoras. La autorización la realiza una persona distinta del solicitante.
- El cierre exige promoción de producción `verified`, SHA productivo y fecha de verificación.
- La hash-chain se describe sólo como detección de alteraciones dentro de la secuencia consultada; no como autoría, verdad, firma o anclaje externo.
- No se afirma AGPL en el core, ODbL automático para datasets ni runtimes BookPI/CROWN/TPG/TJG desplegados. TJG se documenta como política/escaneo.

## Exceptions

An exception must record: affected gate, business justification, threat/impact assessment, compensating controls, accountable owner, approval, expiry date, and closure evidence. “Temporary” exceptions without expiry are not accepted.

## Current evidence status

Adding these gates to the repository does not mean GitHub branch protection is enabled, that CI has passed, or that a production environment has been tested. Those states must be verified separately. At the time of this update, collaboration migration `0008` is not applied, the GitHub webhook is not installed, and there is no evidence of authenticated CLA acceptance by a real person.
