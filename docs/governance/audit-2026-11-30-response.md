# Respuesta a la auditoría integral TAMV Online Network (2026-11-30)

- **Artefacto auditado:** `desarrollo-tamv-online-network-main.zip`
- **SHA-256 del artefacto:** `6c4fe672bdaa41032daa20993a08e4b510dd83ac2967f87af5bd0568b5f2cc78`
- **Fecha de corte:** 2026-11-30
- **Estimación independiente del auditor:** 60 %
- **Naturaleza de la cifra:** estimación ponderada de avance, **no es una certificación** ni una métrica nativa del repositorio.
- **Contrato machine-readable:** `docs/governance/audit-2026-11-30-response.json`
- **Comprobación:** `npm run governance:audit-check`

## Regla de interpretación

Un hallazgo solo se marca como **implementado** cuando el repositorio contiene el cambio y una comprobación reproducible. Estar implementado no equivale a estar probado, desplegado o verificado externamente. La verificación en staging, producción, gestor de secretos o por un tercero se registra por separado y no se infiere de este documento.

## Matriz de disposición

| ID | Severidad | Estado | Acción aplicada o pendiente |
| --- | --- | --- | --- |
| A-01 | Alta | Parcialmente implementado | Contrato durable, esquema append-only y pruebas R1/R2 de referencia. Falta inyección de fallos contra PostgreSQL y el proveedor real. |
| A-02 | Alta | Implementado | `/api/v1/governance/evolution` y `/api/v1/msr/[...path]` clasificados como GET privados en la allowlist contractual. |
| A-03 | Alta | Parcialmente implementado | CI con instalación congelada, tests, typecheck, build, comprobaciones de gobernanza/seguridad/brechas y actions fijadas por SHA; caché de `.next/cache` añadida. Falta evidencia remota verde ligada al SHA. |
| A-04 | Alta | No verificable en el repositorio | Sin nodo MSR de staging ni pin de génesis independiente acreditado. |
| A-05 | Alta | Implementado | PR #76 ya fusionado en `main` (`54c2a4e`); el snapshot auditado era anterior. |
| A-06 | Alta | No verificable en el repositorio | Requiere acceso al gestor de secretos, a Vercel y al historial remoto con permisos de auditoría. Se añadió un escaneo estático local, insuficiente para cerrar el hallazgo. |
| A-07 | Alta | Registrado y pendiente | La limpieza de fingerprint dependiente del login no cubre inactivos, backups, exports ni logs. |
| A-08 | Media | Implementado | Se mantienen los límites: hash local no equivale a firma, tiempo confiable, testigo externo, anclaje ni PQC. |
| A-09 | Media | Registrado y pendiente | No hay ensayo reproducible de backup/restore ni comparación de secuencias y hashes. Existe un verificador de instantáneas, pero no demuestra restauración. |
| A-10 | Media | Implementado | Todas las actions de `license-compliance.yml` quedaron fijadas por SHA completo verificado. |

## Detalle por hallazgo

### A-01 — Recuperación de escritura ambigua

Se incorporó el contrato `tamv-ambiguous-write/v1` con:

- digest canónico y estable de la petición;
- clasificación de replay (`NEW_OPERATION`, `REPLAY_RESULT`, `RECONCILE`, `KEY_REUSE_CONFLICT`);
- máquina de estados `PENDING → IN_PROGRESS → COMMITTED/REJECTED/RECONCILING/MANUAL_REVIEW`;
- evidencia encadenada por hash con validación de secuencia y predecesor;
- migración PostgreSQL `0009` con ledger de operaciones, eventos append-only, guardas de transición, bloqueo de `TRUNCATE` y constraint trigger diferido que exige un evento por cambio de estado;
- pruebas R1 (commit con ACK perdido) y R2 (resultado incierto) a nivel de lógica de referencia;
- lector interno fail-closed en `GET /api/v1/governance/operations/{id}` y `GET /api/v1/governance/operations/by-idempotency-key/{key}`, protegido por Bearer token, con timeout y `no-store`.

**Límite explícito:** las pruebas no demuestran comportamiento transaccional contra una base viva ni atomicidad de efectos externos. El registro de gobernanza mantiene el estado `implemented_unverified` y sus bloqueos.

### A-02 — Contrato OpenAPI

La ruta interna `/api/v1/governance/evolution` usa Bearer token y no debe publicarse. El proxy `/api/v1/msr/[...path]` reenvía a un nodo MSR y tampoco forma parte de la API pública. Ambas se añadieron a la lista explícita de GET privados en `tests/public-api-openapi.test.mjs`; la prueba de allowlist vuelve a clasificar todas las rutas.

### A-03 — CI y build

`ci.yml` y `license-compliance.yml` ejecutan instalación congelada, pruebas, typecheck y build. Se añadió caché persistente de `.next/cache` para reducir el tiempo de build en ejecuciones sucesivas, comprobaciones fail-closed de respuesta de auditoría, frontera de secretos, brechas de enlaces/assets/rutas e integridad del ledger, y un job de pruebas Python para `govcard_unified`. La verificación local de esta ronda se ejecutó en el árbol actual; la conclusión remota de GitHub Actions debe consultarse en el run del SHA correspondiente y no se afirma aquí.

### A-04 — Staging MSR

No hay evidencia verificable de un nodo HTTPS de staging, token dedicado ni pin de génesis validado por un tercero. No se declara integración productiva.

### A-05 — Proxy MSR nativo

El snapshot auditado no incluía el PR #76. Ese PR ya está fusionado en `main` mediante el merge `54c2a4e`; por tanto, forma parte del estado actual del repositorio, no del artefacto auditado.

### A-06 — Secretos y Vercel

El escaneo estático del árbol no sustituye una revisión del gestor de secretos, de los despliegues ni del historial remoto. Se añadió `scripts/check-secret-boundary.mjs`, que detecta credenciales de alta confianza y archivos `.env` versionados, pero no confirma ni descarta exposición en Vercel o en el historial remoto. La revisión requiere permisos de propietario y rotación de credenciales confirmadas.

### A-07 — ID-NVIDA

El riesgo queda registrado. La limpieza dependiente del inicio de sesión no cubre usuarios inactivos, backups, exports ni logs. Se requiere una migración de flota con autorización, retención y evidencia en staging.

### A-08 — Límites de los recibos

Los recibos y la documentación mantienen sus disclaimers. La nueva evaluación `/arquitectura/cuantica` separa PQC de computación cuántica y marca los stubs ML-KEM/ML-DSA/SLH-DSA como `MOCK`, no como PQC implementada.

### A-09 — Restauración

No existe un ensayo reproducible de backup/restore del ledger. El diseño append-only reduce la superficie de mutación y `scripts/ledger-integrity-check.mjs` valida secuencia, cadena de hashes y coherencia de estado sobre una instantánea, pero no demuestra recuperación. Se requiere un ensayo sobre base desechable con comparación de secuencias, hashes y recibos antes y después.

### A-10 — Actions fijadas por SHA

`license-compliance.yml` usaba tags principales. Se fijaron a SHA completos verificados:

- `actions/checkout` → `3d3c42e5aac5ba805825da76410c181273ba90b1` (v7.0.1)
- `actions/setup-node` → `949feb2413d6458794dcd2491c4babbbce0c15c1` (v7.1.0)
- `pnpm/action-setup` → `73e46992e05b19abd31f2f3c20e0e7370d762115` (v6.1.1)
- `anchore/sbom-action` → `e22c389904149dbc22b58101806040fa8d37a610` (v0)
- `actions/upload-artifact` → `cf430e030ddbb5b0abf93d22962f4752f3646cd9` (v7)

## Cambios aplicados en esta ronda

1. Integración del contrato de escritura ambigua y su migración.
2. Corrección de la clasificación OpenAPI del endpoint de evolución.
3. Corrección del delimitador PL/pgSQL en la función que bloquea `TRUNCATE`.
4. Fijación por SHA de todas las actions de licencias/SBOM.
5. Caché de `.next/cache` en CI y comprobación automática de esta respuesta de auditoría.
6. Endurecimiento de contraste de textos atenuados sobre superficies claras.
7. Evaluación de arquitectura cuántica/PQC y preguntas de soberanía con límites explícitos.
8. Escáner fail-closed de brechas de repositorio (enlaces internos, assets, sitemap, rutas GET sin clasificar, scripts documentados y variables de entorno).
9. Escáner fail-closed de frontera de secretos y verificador de integridad del ledger con autoprueba.
10. Lector interno de sólo lectura para operaciones ambiguas, protegido por token y con timeout.
11. Job de pruebas Python para `govcard_unified` y auditoría i18n del sitio estático en CI.

## Lo que este documento no afirma

- No afirma que el proyecto esté en producción validada.
- No afirma que R1/R2 estén probados de extremo a extremo.
- No afirma que exista staging MSR acreditado.
- No afirma que los secretos estén auditados o rotados.
- No afirma que el 60 % sea una certificación o una medición experimental.
