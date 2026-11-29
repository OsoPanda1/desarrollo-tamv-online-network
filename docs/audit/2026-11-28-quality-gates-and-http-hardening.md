# Hardening HTTP y reducción de deuda de validación — 2026-11-28

**Repositorio:** `OsoPanda1/desarrollo-tamv-online-network`  
**Rama:** `security/quality-gates-and-http-hardening`  
**Alcance:** configuración HTTP de Next.js, pruebas estáticas de regresión y cobertura de sintaxis de scripts en CI.

## Cambios implementados

1. Se añaden las cabeceras globales `X-DNS-Prefetch-Control: off`, `X-Permitted-Cross-Domain-Policies: none` y `Origin-Agent-Cluster: ?1`.
2. Se añade `object-src 'none'` a la política CSP en modo `Report-Only`. Reduce la superficie de contenido embebido tipo object/embed sin bloquear recursos en producción de forma prematura.
3. Se añade `tests/http-security-headers.test.mjs` para detectar regresiones en cabeceras, la política CSP y el no-cache del archivo de evidencia de build.
4. CI valida sintaxis de `next.config.mjs` y de todos los módulos `.mjs` bajo `scripts/`, en lugar de validar sólo tres scripts de base de datos.
5. La política CSP permanece en modo `Report-Only`. No se cambia a enforcement hasta comprobar compatibilidad de scripts, estilos, fuentes, imágenes, conexiones y autenticación en un despliegue de Preview.

## Límites y riesgos no resueltos

- Esta revisión estática no confirma que el proveedor de hosting entregue todas las cabeceras efectivas; debe verificarse con respuestas HTTP del despliegue.
- No se ejecutaron `pnpm test`, `pnpm typecheck`, `pnpm build` ni `pnpm audit` durante la edición. No se declara que hayan pasado.
- No se cambió la configuración de producción ni se rotaron secretos.
- La cabecera HSTS se mantiene sin `includeSubDomains` para no extender la política accidentalmente a otros subdominios compartidos del proveedor.
- No se activa una CSP bloqueante a ciegas, porque podría romper autenticación o recursos legítimos.

## Validación requerida antes de integrar

1. Obtener un run legible de CI en esta rama.
2. Confirmar test suite, typecheck, build y auditoría de dependencias.
3. Inspeccionar las cabeceras de respuesta en Preview.
4. Revisar los informes CSP con las rutas principales, login, membresías y componentes multimedia.
5. Integrar sólo tras resolver fallos reales; no interpretar un check pendiente como éxito.

## Estado

**Implementado en rama; pendiente de validación reproducible.** Este documento es un registro de cambios, no una certificación de seguridad.
