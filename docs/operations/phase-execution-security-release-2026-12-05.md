# Ejecución por fases — seguridad y liberación TAMV

**Corte:** 2026-12-05  
**PR de trabajo:** https://github.com/OsoPanda1/desarrollo-tamv-online-network/pull/122  
**Política:** DEFAULT=DENY. Una fase no se considera cerrada por documentación; requiere evidencia verificable.

## G0 — Contención y evidencia CI

**Estado: BLOQUEADA.**

Acciones realizadas:
- Consultados CI, Secret scanning, CodeQL y License/SBOM/release evidence para el commit inicial del PR.
- Solicitada la reejecución de los trabajos fallidos en los cuatro workflows.
- Consultados nuevamente los jobs; persistieron `failure`, `steps: null`.
- La descarga de logs de un job devolvió `404 BlobNotFound`.

Criterio de cierre:
- Un responsable autorizado confirma el estado de GitHub Actions, runner, permisos de workflow y retención de logs.
- Se obtiene evidencia interpretable de cada fallo y una ejecución nueva con pasos reales.
- CI, secret scan, CodeQL y auditoría de dependencias concluyen según las políticas aprobadas.

No se debe ocultar ni neutralizar el estado fallido para que el PR aparezca verde.

## G1 — Calidad, seguridad y cadena de suministro

**Estado: PARCIALMENTE IMPLEMENTADA; NO VERIFICADA.**

Acciones:
- Revisión estática de la implementación del índice de contexto y de sus pruebas.
- Revisión de los workflows y del escáner local de límites de secretos.
- Eliminación del archivo local `services/isabella/.qoder/skills/run-node-without-shell/SKILL.md`, que contenía rutas absolutas y procedimientos de ejecución específicos de una estación de trabajo.
- Añadida regla `**/.qoder/` a `.gitignore` para evitar que se vuelvan a añadir archivos locales de esa familia.
- Actualizado el informe forense con SEC-06 y los límites de evidencia.

Pendiente:
- Ejecutar `pnpm install --frozen-lockfile`, `pnpm test`, `pnpm typecheck`, `pnpm build`, `pnpm audit --prod --audit-level high`, validación de entorno y los escáneres de seguridad.
- Revisar alertas privadas y el historial completo de secretos.
- Confirmar que las herramientas de escaneo no fallan por configuración/permisos.

## G2 — Datos, identidad y recuperación

**Estado: NO INICIADA EN ENTORNO REAL.**

No se han ejecutado cambios de base de datos ni se han accedido a credenciales productivas. Antes de avanzar:
- Confirmar backup reciente y restauración comprobada en entorno aislado.
- Inspeccionar el plan de migraciones Drizzle y definir rollback.
- Probar registro, inicio/cierre de sesión, expiración y revocación de sesiones, autorización por recurso y límites de tasa.
- Verificar cookies, consentimiento, protección CSRF/origen y ausencia de datos personales en logs.

## G3 — Contrato e integración de Isabella

**Estado: NO VERIFICADA END-TO-END.**

Antes de declarar integración:
- Fijar versión del contrato y rutas públicas internas.
- Probar autenticación servicio-a-servicio, validación de esquema, timeouts, cancelación, límites de payload, rate limit y errores degradados.
- Confirmar que no se ejecutan herramientas arbitrarias ni se duplica el ledger/BookPI.
- Probar aislamiento de datos y observabilidad sin PII.

## G4 — Staging

**Estado: NO EJECUTADA.**

Requisitos:
- Desplegar un SHA inmutable a staging con variables separadas de producción.
- Ejecutar smoke tests de rutas críticas, readiness, CSP, autenticación, base de datos y contrato Isabella.
- Confirmar que el SHA servido coincide con el SHA candidato.
- Probar rollback de aplicación y recuperación de datos sin tocar producción.

## G5 — Canary y aceptación

**Estado: NO AUTORIZADA.**

Solo después de G0–G4:
- Exposición gradual y reversible.
- Vigilar errores, latencia, disponibilidad, límites de gasto, eventos de autenticación y salud de base de datos.
- Confirmar rollback practicado, responsables de guardia y criterios de parada.
- Obtener aprobación explícita de release.

## Bloqueos de liberación actuales

1. GitHub Actions no entrega evidencia interpretable de los fallos.
2. No hay resultado reproducible de tests, typecheck, build y escáneres.
3. El historial completo de secretos y las alertas privadas no se han verificado.
4. No se han validado backups/restauración, migraciones, auth y autorización en entorno aislado.
5. No hay evidencia de staging, smoke tests ni rollback.

**Decisión actual: NO DESPLEGAR A PRODUCCIÓN.** La estimación de calendario debe recalcularse cuando G0 se desbloquee; no hay base para prometer una fecha de lanzamiento.


### Actualización tras la limpieza de archivos locales

El commit de documentación/limpieza `bc08e5adb1b4b992b02dbbf4358c2a475bc111c4` generó nuevas ejecuciones push:
- CI: run `47599893796` — `failure`.
- Secret scanning: run `47599893769` — `failure`.
- CodeQL: run `47599893755` — `failure`.

Los jobs consultados siguen sin pasos interpretables (`steps: null`). Esto mantiene G0 bloqueada; no es evidencia de un escaneo limpio. No se debe continuar hacia despliegue hasta recuperar logs/causa y obtener resultados verificables.
