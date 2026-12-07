# TAMV — Runbooks y checklist de producción (v1)

Estado: **procedimiento operativo de referencia**. Un paso marcado como "existe" está en el repo. Un paso marcado como "falta" no se puede ejecutar hoy y requiere implementarse o hacerse a mano. Nada aquí es evidencia de que un procedimiento se haya probado.

Contexto: [integración para producción](../architecture/tamv-production-integration-v1.md).

## 1. Índice de scripts y procedimientos

| Nombre | Propósito | Estado |
|---|---|---|
| `scripts/verify-deployment.mjs` | Verificar un despliegue | Existe |
| `scripts/production-readiness-report.mjs` | Informe de preparación | Existe |
| `scripts/db-preflight.mjs`, `scripts/db-migrate.mjs` | Validar y aplicar migraciones | Existe |
| `scripts/ledger-integrity-check.mjs` | Integridad del ledger | Existe |
| `scripts/scan-secret-history.mjs`, `scripts/check-secret-boundary.mjs` | Secretos en historial y frontera | Existe |
| `scripts/audit-repository-gaps.mjs` | Brechas del repositorio | Existe |
| `scripts/write-build-evidence.mjs` | Evidencia de build | Existe |
| `scripts/pi-check.sh` | Escaneo de PI y puntaje FTO | **Falta** |
| `scripts/publish-bookpi.sh` | Firmar en HSM, fijar en IPFS, anclar y devolver `{cid, txId, doi}` | **Falta** |
| `scripts/openapi-diff.sh` | Compatibilidad entre versiones de OpenAPI | **Falta** (`docs/api/` tiene el contrato; no hay comparador) |
| `scripts/canary-weights.sh` | Ajustar pesos de ALB y validar salud | **Falta** |
| `scripts/rotate-keys.sh` | Rotación de claves y tokens | **Falta** |
| `scripts/drain-dlq.sh` | Drenar DLQ con registro en BookPI | **Falta** (no hay DLQ en la aplicación principal) |

Los scripts que faltan no deben citarse como disponibles en comunicaciones, auditorías ni informes.

## 2. Respuesta a incidentes

Pasos base del procedimiento objetivo, con la herramienta disponible en cada uno.

1. **Detectar.** Alertas de latencia p95, tasa de error o DLQ. Estado actual: **las alertas no están configuradas en el repo**. Usar los endpoints `GET /api/health` y `GET /api/health/ready` y revisar el panel del proveedor de hosting.
2. **Clasificar (triage).** Asignar SEV1 a SEV3 según impacto en usuarios y en datos.
3. **Contener.** Limitar tráfico con los límites de tasa existentes (`lib/rate-limit/`), desactivar la función afectada o desviar tráfico a la versión estable. Los feature flags **no están centralizados** en el repo.
4. **Mitigar.** Corregir y desplegar, o revertir. Para revertir, usar el historial de despliegues del proveedor. Ver §4.
5. **Recuperar.** Confirmar con `scripts/verify-deployment.mjs` y revisar que los endpoints de salud respondan.
6. **Registrar.** Crear un registro de incidente con el SHA afectado y la línea de tiempo. El registro de auditoría de BookPI **no está automatizado** para incidentes.
7. **Postmortem.** Documento sin culpables y actualización del ADR o de la documentación afectada.

Para revisión en producción en vivo, seguir [live-gates-runbook](../production/live-gates-runbook.md) y [deployment verification](../production/deployment-verification.md).

## 3. Auditoría

1. **Antes.** Congelar cambios de release, exportar el SBOM (**falta**: no hay generación en CI), y recolectar los registros de auditoría (`forum_moderation_events`, `msr` y los que apliquen).
2. **Durante.** Revisión interna con `scripts/audit-repository-gaps.mjs` y `scripts/scan-secret-history.mjs`. Revisión externa: fuera del repo.
3. **Después.** Publicar un resumen fechado en `docs/audits/` con cutoff, rama, SHA, comandos ejecutados, resultados y límites, conforme a las convenciones de `docs/README.md`. Un "Trust Center" público **no existe** en el repo.

## 4. Despliegue, canary y rollback

Estado: **no hay pipeline de canary en el repo**. El procedimiento objetivo es:

- Pesos de tráfico: 10 %, luego 25 %, 50 % y 100 %, avanzando solo si los SLO se sostienen. Hoy el cambio de pesos es manual, en la plataforma de hosting.
- Rollback: revertir el despliegue y revertir los pesos de tráfico.
- Regla de migraciones: **ninguna migración irreversible durante un canary**. Las migraciones aplicadas no se editan; se agrega una nueva con número nuevo (ver [migraciones](../database/migrations.md)).

Tiempo objetivo de rollback crítico: < 60 s. **No medido.**

## 5. Checklist de salida a producción

Marcar solo lo verificado con evidencia (SHA, registro o comando ejecutado).

- [ ] Migraciones revisadas con `scripts/db-preflight.mjs` contra la base de destino.
- [ ] `pnpm test` (el mismo comando que ejecuta `.github/workflows/ci.yml`) pasa en el SHA a desplegar.
- [ ] Escaneo de secretos sin hallazgos (`scripts/scan-secret-history.mjs`, workflow `secret-scan.yml`).
- [ ] Análisis estático (`codeql.yml`) sin hallazgos críticos.
- [ ] Variables de entorno de producción declaradas; ver `scripts/check-env-example.mjs`.
- [ ] Endpoints de salud responden en el despliegue objetivo.
- [ ] Rollback probado en un entorno de prueba. **Pendiente**: no hay registro de esta prueba.
- [ ] Documentos de versión y límites de la release actualizados en `docs/`.

Para la lista de 72 horas previa a salida, ver [72-hour-production-checklist](72-hour-production-checklist.md).

## 6. Pendientes de implementación

Lo que este documento necesita del repo para dejar de tener huecos:

1. Alertas de latencia, error y profundidad de DLQ, con su configuración versionada.
2. Pipeline de canary y script de pesos de tráfico.
3. Generación y firma de SBOM en CI.
4. Bus de eventos y DLQ en la aplicación principal (hoy solo existe en el subproyecto Isabella).
5. Rotación de claves con registro.
6. Políticas de OPA/Gatekeeper versionadas, si el despliegue usa Kubernetes.

Cada ítem debe cerrarse con código, prueba y registro de despliegue, no con esta lista.
