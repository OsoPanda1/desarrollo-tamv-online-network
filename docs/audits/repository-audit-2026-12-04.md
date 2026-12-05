# Auditoría de repositorio TAMV — corte 2026-12-04

## Alcance y criterio

Repositorio: `OsoPanda1/desarrollo-tamv-online-network`. Rama base inspeccionada: `main`, commit `0b236f0830590594cec9746c2b0778cd7001b8c9`. Revisión estática remota de árbol, contratos de migración, rutas de moderación, configuración de CI, documentación y plantilla de entorno. No se ejecutó un checkout local completo ni se accedió a la base de datos, a secretos del proveedor o al runtime de producción.

Se mantienen estados separados: especificado, implementado, probado, desplegado y verificado externamente. La presencia de código no demuestra operación.

## Inventario estático del corte

Conteos derivados del árbol Git consultado; son tamaño estructural, no métricas de calidad ni cobertura:

| Artefacto | `main` inspeccionado | Rama de corrección |
|---|---:|---:|
| Entradas del árbol Git (incluye directorios) | 1.402 | 1.404 |
| Páginas `app/**/page.tsx` | 59 | 59 |
| Route Handlers `app/**/route.ts` | 99 | 99 |
| Route Handlers bajo `app/api/` | 98 | 98 |
| Archivos TypeScript en `lib/` | 165 | 165 |
| Componentes TS/TSX | 113 | 113 |
| Migraciones SQL versionadas | 19 | 20 |
| Pruebas `tests/*.test.mjs` | 121 | 121 |
| Documentos Markdown del repositorio | 160 | 161 |
| Workflows GitHub Actions | 6 | 6 |

El README se actualiza en esta rama para reflejar el inventario de la rama propuesta y para identificar los resultados de pruebas del 2026-12-03 como históricos, no como validación del commit actual.

## Hallazgos confirmados

### P0 — Migraciones con secuencias duplicadas

El árbol contenía dos archivos con prefijo `0016` y dos con `0017`. El contrato `scripts/db-migration-contract.mjs` rechazaba secuencias repetidas; por tanto, el plan de migraciones no podía generarse con el conjunto actual. Renombrar migraciones históricas sin conocer el ledger de cada entorno puede bloquear bases donde ya se registró el nombre y hash anterior.

Corrección propuesta en esta rama: preservar los cuatro nombres históricos, permitir únicamente esas dos colisiones explícitas y mantener el rechazo de cualquier colisión nueva. Se añade una migración `0018` para la compatibilidad de la tabla de auditoría del foro. La solución requiere validación con PostgreSQL y revisión del ledger antes de aplicar migraciones en cualquier entorno.

### P0 — Dos contratos incompatibles para `forum_moderation_events`

`0016_community_forum_moderation.sql` crea una tabla general con `entity_type`, `entity_id`, `action`, `previous_state` y `new_state`. `0017_forum_moderation_audit.sql` usa `CREATE TABLE IF NOT EXISTS` para una forma distinta, que añade `previous_status` y `new_status`; al existir la tabla anterior, esa sentencia no incorpora las columnas. Mientras tanto, `app/api/forum/topics/[id]/moderation/route.ts` insertaba sólo el segundo conjunto de columnas, incompatible con las columnas obligatorias de la primera forma.

Corrección propuesta en esta rama: migración aditiva `0018_forum_moderation_audit_compatibility.sql`, adaptación del handler de bloqueo para escribir el esquema canónico compartido y pruebas de contrato. No se ha aplicado la migración a una base de datos.

### P1 — CI remoto no produce evidencia utilizable

Los runs de CI, CodeQL, secret scanning y compliance del commit base aparecen como fallidos; la API de jobs devuelve `steps: null` y `logs_url: null`. Esto no permite atribuir la causa a una prueba, al código, a permisos o a la provisión de runners. El estado no se considera verde ni se declara una compilación de producción verificada.

### P1 — Política CSP aún en modo Report-Only

`next.config.mjs` emite `Content-Security-Policy-Report-Only`, no una política CSP de aplicación obligatoria. Esto permite observar violaciones, pero no bloquea por sí mismo scripts o recursos no autorizados. No se cambia automáticamente a modo enforce porque deben medirse las dependencias legítimas, nonces/estilos inline, fuentes y conexiones externas; la transición requiere pruebas de navegador y revisión de regresiones. El hallazgo queda abierto hasta obtener evidencia de una política aplicada y compatible.

### P1 — Entorno y secretos

`.env.example` documenta variables y utiliza placeholders; la lectura estática no prueba que las variables de producción estén presentes, sean únicas o estén rotadas. El escáner de secretos versionado detecta patrones de alta confianza en archivos rastreados, pero no inspecciona por sí solo secretos del panel Vercel, historial de logs del proveedor ni credenciales que ya se hayan expuesto fuera de Git. No se ejecutó rotación.

### P1 — Base de datos y despliegue

No se dispone de evidencia de un preflight contra PostgreSQL real, de aplicación de migraciones, de pruebas concurrentes, de comprobación de secretos de producción ni de despliegue saludable para el commit base. No se aplicaron migraciones ni se lanzó un despliegue desde esta auditoría.

## Correcciones de esta rama

- El contrato de migraciones preserva la identidad por nombre y hash de las migraciones históricas y reconoce sólo las colisiones ya presentes en `0016` y `0017`.
- La prueba del contrato comprueba exactamente esas colisiones y exige la nueva migración `0018`.
- Se agrega migración aditiva para alinear las columnas de auditoría del foro sin reescribir las migraciones antiguas.
- El endpoint de bloqueo del tema inserta los campos obligatorios del esquema canónico y mantiene la escritura de estado y auditoría en una transacción.
- Se añade una prueba estática de contrato para la forma de escritura del handler.

## Validación pendiente

1. Ejecutar `pnpm install --frozen-lockfile`.
2. Ejecutar `pnpm test`, `pnpm typecheck` y `pnpm build`.
3. Ejecutar las pruebas de migración en una instancia PostgreSQL desechable con el conjunto completo de migraciones.
4. Revisar el plan de migración en staging, confirmar qué archivos están registrados en `public.tamv_schema_migrations` y comparar hashes antes de aplicar nada.
5. Verificar CI remoto, análisis de dependencias, CodeQL y escaneo de secretos con logs accesibles.
6. Verificar despliegue y rutas de salud en la URL asociada al commit exacto.

**Estado de cierre:** correcciones de código registradas en rama; no aprobadas aún por pruebas ejecutadas, no fusionadas, no aplicadas a base de datos y no verificadas en producción.
