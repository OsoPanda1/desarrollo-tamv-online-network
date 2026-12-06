# Auditoría doble de TAMV Online Network e Isabella Terminus V6

**Corte:** 2026-12-05 UTC. **Tipo:** auditoría remota de evidencia disponible; no equivale a ejecutar el repositorio en un runner local ni a una auditoría de penetración.

## Dictamen ejecutivo

**Estado de salida: BLOCKED — READY FOR REVIEW, NOT PRODUCTION APPROVED.**

Se consultaron metadatos, árboles recursivos, manifiestos, flujos de CI/CD, rutas de integración y estados de GitHub/Vercel. El repositorio TAMV registra despliegue Vercel exitoso para `901b2b5e7777e5a8ad2403f452eb6e365439600a`, pero los workflows de CI, escaneo de secretos, CodeQL y licencia/SBOM consultados para ese commit aparecen fallidos. Los jobs de CI reportan fallo sin pasos registrados y finalizan en pocos segundos; esto es compatible con un bloqueo de plataforma/cuenta, pero **la causa raíz no queda confirmada sin la vista de facturación/Actions o logs accesibles**. No interpretar esos resultados como pruebas de que el código pasó o falló una prueba que nunca se ejecutó.

Isabella tiene una ejecución reciente de Atlas Ingest (`47515342677`) fallida en `Set up pnpm`, con pasos posteriores omitidos; además, las pruebas de contrato de proveedores presentan ejecuciones `action_required`. Un estado Vercel consultado para el commit `96ce0f0df45b59032526277731178af54a086757` registra fallo, pero ese SHA corresponde a una versión anterior y no prueba por sí solo el estado del candidato actual.

## Evidencia primaria

| Hallazgo | Evidencia consultada | Interpretación |
|---|---|---|
| TAMV Vercel | Estado Vercel exitoso sobre `901b2b5e7777e5a8ad2403f452eb6e365439600a` | El proveedor reporta despliegue completado; falta verificación funcional independiente de las rutas y del SHA servido. |
| TAMV CI | [Run 47504067969](https://github.com/OsoPanda1/desarrollo-tamv-online-network/actions/runs/47504067969) | Typecheck/build, tests Python y auditoría de dependencias aparecen fallidos; jobs sin pasos reportados. |
| TAMV secret scan | [Run 47504068033](https://github.com/OsoPanda1/desarrollo-tamv-online-network/actions/runs/47504068033) | Escaneo fallido; no hay evidencia suficiente para afirmar que encontró un secreto. Obtener logs/causa desde GitHub. |
| TAMV CodeQL y SBOM | Runs 47504067940 y 47504067942 | Estados fallidos; no declarar cobertura de análisis ni SBOM generado hasta recuperar artefactos. |
| Isabella Atlas Ingest | [Run 47515342677](https://github.com/AnubisVillasenor1/ISABELLA-VERSION-TERMINUS-V6/actions/runs/47515342677) | Fallo en `Set up pnpm`; causa específica pendiente de logs. |
| Isabella proveedor IDR | Runs 47323323496 y 46800885566 | `action_required`; requiere autorización/configuración de Actions antes de considerar los contratos probados. |
| Isabella Vercel | [Deployment consultado](https://vercel.com/tamv-online-network/isabella-version-terminus-v6/6B1j4C2MqGkn7YUngpRijFPppX2P) | Fallo registrado para SHA histórico; consultar el deployment más reciente antes de emitir un dictamen sobre el candidato actual. |

## Revisión 1 — estructura, contratos y arquitectura

### TAMV Online Network

- Aplicación Next.js App Router con TypeScript, React, Better Auth, Drizzle/PostgreSQL y rutas de API propias.
- Existen rutas `/api/v1/isabella/[...path]` que delegan a `handleIsabellaRequest` en `lib/isabella/api`. Esta ruta ejecuta el adaptador local de TAMV; **no es por sí sola un proxy HTTP al repositorio Isabella desplegado por separado**.
- El manifiesto incluye scripts de tipo, tests, migración, preflight, integridad de ledger, revisión de secretos y verificación de despliegue. La existencia de esos scripts no demuestra que hayan pasado en el SHA candidato.
- `.env.example` documenta controles importantes: rate limit compartido, claves de MSR, TAMV Pass y Stripe deshabilitados por defecto, más aprobaciones legales/privacidad/fiscales. No habilitar esas funciones en producción sólo para satisfacer el calendario.
- El proyecto documenta una secuencia estricta para aplicar migraciones y habilitar rate limiting. Debe ejecutarse en staging con base de datos verificada; no improvisar migraciones contra producción.

### Isabella Terminus V6

- Repositorio TypeScript con Node 24, pnpm fijado, runtime Express empaquetado para Vercel mediante `api/index.js` y `vercel.json`; sus rutas reescriben solicitudes hacia `/api`.
- El README reconoce explícitamente que varias superficies son planes/evaluaciones y declara `production: false` y `executionPerformed: false` para diversas capacidades.
- El README describe una superficie de cientos de rutas con madurez variable; no debe importarse toda la aplicación a TAMV como si fuera un módulo pequeño y probado.
- La configuración de despliegue exige artefactos de evidencia, escaneo de secretos, SBOM, readiness con el entorno real y aprobación humana del environment `production`. No omitir el gate para acelerar.

## Revisión 2 — CI/CD, seguridad y consistencia de producto

1. **Bloqueo P0 de evidencia:** TAMV no tiene en los runs consultados una cadena verde de CI + seguridad + SBOM para el SHA desplegado.
2. **Bloqueo P0 de plataforma por confirmar:** jobs de TAMV sin pasos registrados y fallos casi inmediatos. Revisar estado de GitHub Actions, límites/facturación, permisos y disponibilidad de runners; no reescribir código a ciegas.
3. **Bloqueo P0 de Isabella:** Atlas Ingest se detiene en setup de pnpm; recuperar logs, comprobar versión de Node/pnpm, configuración del workflow y acceso a Actions. No marcarlo corregido sin un run verde.
4. **Bloqueo P1 de proveedor:** `action_required` en pruebas IDR. Revisar aprobación de workflows/acciones de terceros y permisos del repositorio.
5. **Inconsistencia de presentación:** `app/isabella/page.tsx` en TAMV presenta Isabella Genesis v4.3.3, corte 2026-09-26, métricas históricas (54%, 62% y un inventario de 500 ítems) y `production_safe: false`. El repositorio externo se presenta como Terminus V6. Hasta reconciliar el contenido con evidencia de la versión que realmente se integra, la página puede inducir a error y no debe afirmar que representa el runtime actual.
6. **Contrato de integración incompleto:** la ruta local `/api/v1/isabella/[...path]` llama al adaptador interno. Para una integración remota hacen falta contrato de API versionado, allowlist de host, autenticación de servicio separada, timeout, límites de respuesta, control de redirecciones, validación de esquema, trazabilidad y pruebas de fallo. No reutilizar un token administrativo de Isabella como token de servicio genérico.
7. **Riesgo de alcance:** los dos repositorios tienen stacks y contratos de despliegue diferentes. Copiar 2.000+ entradas del repositorio Isabella en TAMV dentro de tres días incrementa el riesgo de conflictos de rutas, dependencias, secretos, runtime y licencia. Integrar una frontera funcional acotada, no hacer una fusión masiva no validada.
8. **Datos y cobros:** mantener Stripe en modo deshabilitado/test hasta comprobar términos, privacidad, impuestos, reembolsos, webhooks, idempotencia y pruebas de compra. No activar cobros reales como sustituto de la revisión legal/operativa.
9. **Integridad y persistencia:** confirmar migraciones aplicadas, RLS/aislamiento por tenant cuando aplique, restauración de backup y pruebas de autorización para usuario anónimo, propietario, otro usuario, moderador, administrador y sesión revocada.
10. **Observabilidad:** confirmar que readiness/liveness son distintos, que logs no exponen secretos ni datos personales, que alertas llegan a un responsable y que el rollback está probado.

## Alcance y límites

La revisión se basó en GitHub API, contenidos de archivos, árboles y estados de workflow/deployment disponibles en esta sesión. El entorno de ejecución local no pudo clonar GitHub por falta de resolución de red; por tanto, no se ejecutaron `pnpm install`, typecheck, pruebas, build, migraciones, análisis de dependencias ni smoke tests desde un checkout local. No se inspeccionaron secretos ni se modificaron entornos de producción. Esta auditoría no es una prueba de penetración ni una certificación SOC 2/NIST.

## Criterio de cierre

El candidato sólo puede pasar a `READY_FOR_HUMAN_RELEASE_REVIEW` cuando el mismo SHA tenga evidencia verificable de tests, typecheck, build, auditoría de dependencias, escaneo de secretos, SBOM, migraciones/preflight, pruebas negativas de autorización, smoke de staging y rollback. El veredicto final de producción requiere revisión humana autorizada.
