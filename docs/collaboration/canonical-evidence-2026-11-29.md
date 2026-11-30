# Evidencia canónica de colaboración — 29 de noviembre de 2026

Esta matriz concilia el documento canónico recibido el 28 de noviembre de 2026 con el código y las migraciones del repositorio. No reproduce material privado ni datos personales. Clasifica cada afirmación como implementada en código, parcial o no verificada; ninguna clasificación equivale por sí sola a despliegue o aceptación externa.

## Método y fuentes

Se revisaron la migración `0008`, el esquema Drizzle, las bibliotecas de colaboración, las rutas HTTP, las pruebas existentes y los documentos de licencias. La validación automatizada de esta revisión ejecutó `pnpm test` (480/480), `pnpm typecheck`, `pnpm build` y `pnpm audit --prod`; no se aplicaron migraciones, no se desplegó, no se instaló el webhook ni se realizaron consultas externas. No se leyeron archivos `.env` ni secretos.

Estados usados:

- **Implementado en código:** existe una implementación identificable; no prueba que compile, que esté aplicada o desplegada.
- **Parcial:** existe una parte del mecanismo, pero faltan persistencia, activación, verificación o controles.
- **No verificado:** no hay evidencia suficiente en esta revisión para sostener la afirmación.

## Matriz de conciliación

| Afirmación del documento canónico | Clasificación | Corrección y evidencia |
|---|---|---|
| Nueve proyectos activos | No verificado | Los nueve proyectos sólo se siembran al aplicar `0008`. Isabella Terminus V6 queda en `pilot`; los otros ocho en `paused`. |
| Una persona real ya fue incorporada como colaboradora externa | No verificado | No hay evidencia de aceptación CLA autenticada de ninguna persona real, incluidas las mencionadas en el documento canónico. |
| El CLA está aceptado y adoptado | Parcial | Existe `TAMV-CLA-1.0.0`, cálculo SHA-512 y registro append-only. No hay evidencia de aceptaciones reales ni de revisión jurídica completada. |
| `did:tamv:collab` es un DID registrado ante W3C | No verificado | Es un identificador interno de TAMV. La API declara expresamente que no es un método DID registrado ni un documento DID resoluble. |
| El core tiene licencia AGPL | No verificado | La política y el CLA distinguen Apache-2.0 para código original, CC BY 4.0 para documentación narrativa original y revisión específica de datasets. No hay evidencia de AGPL en el core. |
| Todos los datasets quedan automáticamente bajo ODbL | No verificado | Los datasets requieren revisión de derechos, procedencia, privacidad y manifiesto. No se presupone ODbL. |
| BookPI, CROWN, TPG y TJG son runtimes desplegados | No verificado | Este marco no despliega esos runtimes. TJG se representa como política/escaneo; las referencias a BookPI, CROWN y TPG no prueban despliegue. |
| Existe firma Ed25519 y anclaje externo de la evidencia | No verificado | La cadena de colaboración usa secuencia y SHA-256. No implementa firma digital ni anclaje externo. |
| La hash-chain prueba autoría y verdad | No verificado | Detecta alteraciones dentro de la secuencia consultada. No prueba autoría, veracidad, firma ni ausencia de truncamiento externo. |
| El registro es un JSON inmutable | No verificado | La persistencia es PostgreSQL. Sólo `collaborator_cla_acceptances` y `collaboration_events` tienen triggers append-only. |
| El sistema es un sistema operativo completo | No verificado | Hay un marco de colaboración API-first, con migración pendiente y webhook no instalado. `/portal/colaboracion` existe en código, pero la verificación autenticada en navegador sigue pendiente por falta de PostgreSQL local y de una sesión autorizada. |
| Los roles incluyen variantes de piloto y liderazgo técnico | No verificado | Los roles reales son `admin`, `project_owner`, `developer`, `reviewer`, `read_only` y `external_cocreator`. |
| Isabella permite contribuciones amplias al core | No verificado | El alcance externo sembrado es `connectors/**` y `sdk/**`; núcleo, identidad, secretos y despliegue quedan fuera. |
| Las APIs de colaboración no existen | Implementado en código | Hay 21 rutas HTTP y 27 operaciones para identidad, CLA, concesiones, contribuciones, sincronización GitHub, revisiones, escaneo, webhook, eventos, migraciones y promociones. |
| Existen APIs de CROWN, calidad, parada segura, certificación educativa o evaluación de impacto en este marco | No verificado | No se encontraron esas rutas en el inventario de colaboración ni en el árbol `app/api/v1` revisado. |
| Las APIs de migración ejecutan SQL | No verificado | Sólo registran evidencia `planned`, `authorized`, `applied`, `verified`, `rolled_back` o `failed`. La respuesta declara que no ejecuta SQL. |
| Las APIs de promoción despliegan infraestructura | No verificado | Sólo registran evidencia. La respuesta declara que no despliega ni modifica infraestructura. |
| El escaneo estático certifica seguridad | No verificado | `TAMV-STATIC-SCAN-1.1.0` es heurístico, analiza archivos y blobs reales de GitHub y declara que no constituye certificación. Detecta `XMLHttpRequest`, `navigator.sendBeacon`, acceso global por corchetes estático y dinámico, ejecución dinámica y referencias indirectas de red, entre otros patrones. |
| El escaneo puede analizar archivos enviados por el cliente | No verificado | La API de escaneo sólo acepta identificador y manifiesto. Los archivos y blobs se obtienen en servidor desde GitHub y se validan contra PR, head/base, alcance y concesión. |
| La clasificación de migración la declara el cliente | No verificado | Se deriva del diff de GitHub y se guarda con la evidencia del escaneo. |
| `GITHUB_TOKEN` es opcional o se almacena en el repositorio | No verificado | Es obligatorio para snapshots API de PR, archivos y blobs, sin valor por defecto, y debe gestionarse fuera del repositorio. |
| La evidencia sólo queda ligada al head SHA | No verificado | Se liga a contribución/revisión, `headSha`, `baseSha`, repositorio, número de PR, `diffSha256`, versión de evidencia, archivos, manifiesto y resultado. |
| Cambiar el PR vinculado o sus SHAs conserva la evidencia | No verificado | La sincronización invalida escaneo y autorización, vuelve a `development` e incrementa la revisión. |
| Los planes de promoción fallidos no pueden reintentarse | No verificado | Un plan `failed` no bloquea uno nuevo; los planes activos stale se marcan `failed` con razón `stale_evidence` antes del reemplazo. |
| La secuencia completa de eventos de proyecto usa acceso de lectura | No verificado | Requiere administración de proyecto o global; las lecturas filtradas por contribución usan acceso por ruta. |
| El webhook GitHub está instalado | No verificado | El código existe, pero la instalación, el secreto y la allowlist deben configurarse fuera del repositorio. |
| El flujo de contribución está definido | Implementado en código | `submitted → analysis → development → abrir/vincular PR → sincronización API o webhook firmado → escaneo GitHub → review → authorization → merge → migración/promoción (migration) → closed`, con `rejected` y retornos controlados. |
| Las revisiones externas y la independencia están implementadas | Implementado en código | Cuatro tipos de revisión, al menos dos revisores independientes, revisión actual, conflicto y auto-revisión controlados. |
| El cierre requiere promoción productiva | Implementado en código | `closed` exige promoción `verified`, SHA productivo y fecha de verificación. |
| Las concesiones tienen vigencia, rutas, rol y revocación | Implementado en código | El esquema y la API incluyen `allowedPaths`, `startsAtUtc`, `expiresAtUtc`, rol, revocación y motivo. |
| Los owners pueden desactivar revisión o escaneo | No verificado | Los flags están limitados por CHECK a verdadero y la transición los vuelve a comprobar. Un owner de proyecto no puede desactivarlos por API. |
| La migración 0008 está aplicada | No verificado | El archivo existe, pero no está aplicada. Las tablas y los proyectos no se crean por estar presentes en el repositorio. |
| Existe una interfaz de portal para el piloto | Implementado en código | `/portal/colaboracion` existe en código. La verificación autenticada en navegador sigue pendiente por falta de PostgreSQL local y de una sesión autorizada; no se afirma despliegue. |
| Las pruebas de colaboración pasaron en esta revisión | Implementado en código | La suite completa pasó 480/480; `pnpm typecheck`, `pnpm build` y `pnpm audit --prod` también finalizaron correctamente. Esto acredita validación local del código, no despliegue ni aceptación externa. |
| El marco está listo para producción | No verificado | Faltan migración aplicada, validación de entorno, webhook, revisión jurídica, seguridad externa y evidencia de despliegue. |
| Existen certificaciones o fechas de cumplimiento verificadas | No verificado | No se aportó evidencia externa reproducible. Una fecha o etiqueta documental no prueba cumplimiento. |

## Correcciones que deben propagarse

1. No presentar los nueve proyectos como activos: después de `0008`, sólo Isabella Terminus V6 está en `pilot` y ocho están `paused`.
2. No usar nombres reales como ejemplos de aceptación CLA o incorporación sin evidencia autenticada.
3. No afirmar AGPL en el core ni ODbL automático para datasets.
4. No describir BookPI, CROWN, TPG o TJG como runtimes desplegados.
5. No atribuir firma digital, anclaje externo, autoría o verdad a la hash-chain LGS.
6. No describir las APIs de migración o promoción como ejecutoras.
7. No presentar el escaneo heurístico como certificación de seguridad ni admitir archivos del cliente en él.
8. No afirmar producción total, deuda técnica cero, pilotos reales, operación 24/7 ni resultados de pruebas no ejecutados.
9. Mantener separados código, migración aplicada, staging, producción y verificación externa.
10. `/portal/colaboracion` existe en código, pero su verificación autenticada en navegador sigue pendiente por falta de PostgreSQL local y de una sesión autorizada.
11. `GITHUB_TOKEN` es obligatorio para snapshots API y no debe almacenarse en el repositorio.
12. La evidencia debe conservar repositorio, PR, head/base, `diffSha256` y hash de evidencia; los cambios de PR o SHA invalidan la revisión vigente.
13. La secuencia completa de eventos de proyecto requiere administración; las lecturas filtradas por contribución usan acceso por ruta.

## Evidencia necesaria para cambiar una clasificación

- Plan y digest de `0008`, registro del tracker y comprobación de las once tablas.
- Resultados de `pnpm test`, `pnpm typecheck`, `pnpm build` y `pnpm audit --prod` asociados al SHA cuando se publique la revisión; esta ejecución local quedó registrada como 480/480 pruebas, typecheck, build y auditoría sin vulnerabilidades conocidas.
- Identificador de despliegue y pruebas de staging o producción.
- Instalación externa del webhook, allowlist y entregas firmadas.
- `GITHUB_TOKEN` configurado fuera del repositorio, sin registrar su valor.
- Snapshot de GitHub con repositorio, número de PR, head/base, `diffSha256`, blobs y hash de evidencia.
- Verificación autenticada de `/portal/colaboracion` en navegador con PostgreSQL disponible y una sesión autorizada.
- Aceptaciones CLA autenticadas, con versión/hash y revisión jurídica.
- Revisiones independientes y evidencia de la revisión actual.
- SHA de merge, migración verificada y promoción productiva verificada.
- Auditoría o revisión de seguridad externa con alcance y fecha.
- Anclaje o firma externa sólo si se implementa y verifica de manera independiente.

## Referencias de código

- `migrations/0008_collaboration_governance.sql`
- `lib/collaboration/policy.ts`
- `lib/collaboration/access.ts`
- `lib/collaboration/cla.ts`
- `lib/collaboration/workflow.ts`
- `lib/collaboration/scanner.ts`
- `lib/collaboration/github-evidence.ts`
- `lib/collaboration/github-oauth.ts`
- `lib/collaboration/github-webhook.ts`
- `lib/collaboration/store.ts`
- `lib/lgs/audit-chain.ts`
- `app/api/v1/collaboration/**/route.ts`
- `app/api/v1/collaboration/contributions/[id]/github/sync/route.ts`
- `app/portal/colaboracion/page.tsx`
- `tests/collaboration-*.test.mjs`
