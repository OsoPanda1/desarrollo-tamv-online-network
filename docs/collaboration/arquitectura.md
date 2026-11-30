# Arquitectura de la colaboración gobernada

El marco combina sesión de aplicación, RBAC/ABAC de proyecto, CLA versionado, revisiones independientes, escaneo estático y una cadena de eventos. Está implementado sobre Next.js App Router, TypeScript, Drizzle ORM y PostgreSQL; su activación depende de la migración `0008`, que no está aplicada.

## Mapa de componentes

| Capa | Implementación | Responsabilidad |
|---|---|---|
| Rutas HTTP | `app/api/v1/collaboration/**/route.ts` | Autenticación, validación, códigos de estado y serialización. |
| Autorización | `lib/collaboration/policy.ts`, `access.ts` | Roles, acciones, rutas glob, vigencia, CLA y estado del colaborador. |
| Identidad y CLA | `lib/collaboration/cla.ts`, `github-oauth.ts` | Texto/hash del CLA, aceptación y vínculo OAuth con GitHub. |
| Flujo | `lib/collaboration/workflow.ts` | Transiciones permitidas y gates de revisión. |
| Evidencia de GitHub | `lib/collaboration/github-evidence.ts` | Snapshots API de PR, archivos y blobs, validación de hashes, `diffSha256` y clasificación de migración. |
| Escaneo | `lib/collaboration/scanner.ts` | Análisis heurístico de archivos y blobs reales del PR de GitHub; no recibe archivos del cliente. |
| Webhook | `lib/collaboration/github-webhook.ts` | HMAC, normalización y reglas de eventos de pull request. |
| Persistencia y evidencia | `lib/collaboration/store.ts`, `lib/lgs/audit-chain.ts` | Eventos encadenados y verificación de secuencia. |
| Esquema | `lib/db/schema.ts`, `migrations/0008_collaboration_governance.sql` | Tablas, restricciones, índices y siembra de proyectos. |

## Modelo de datos

La migración `0008` crea once tablas:

- `collaboration_projects`: proyectos staging, alcance de rutas, estados y flags obligatorios.
- `collaborators`: identidad interna, estado, GitHub y CLA vigente.
- `collaborator_cla_acceptances`: historial append-only de versiones y hashes aceptados.
- `collaboration_grants`: rol, rutas permitidas, inicio, vencimiento y revocación.
- `collaboration_contributions`: propuesta, ruta, revisión, escaneo y estado.
- `collaboration_reviews`: tipo, resultado, evidencia, conflicto y revisión evaluada.
- `collaboration_migrations`: evidencia de planes y acciones por entorno.
- `collaboration_promotions`: evidencia de promoción y verificación productiva.
- `collaboration_events`: secuencia, hash anterior, hash actual y metadatos.
- `github_webhook_events`: idempotencia por `delivery_id`, estado y error.
- `collaboration_oauth_states`: hash del `state`, usuario y expiración.

La siembra de proyectos forma parte de la migración. Sin aplicarla, las tablas y los nueve proyectos no existen por el simple hecho de que el archivo SQL esté en el repositorio.

## Identidad y autorización

Toda ruta de sesión usa `requireCollaboratorRequest`. La identidad de colaborador se asegura para el usuario autenticado y recibe el identificador interno `did:tamv:collab:<userId>`.

Los roles de proyecto y sus acciones son:

| Rol | Acciones |
|---|---|
| `admin` | `read`, `write`, `review` |
| `project_owner` | `read`, `write`, `review` |
| `developer` | `read`, `write` |
| `reviewer` | `read`, `review` |
| `read_only` | `read` |
| `external_cocreator` | `read`, `write` |

Para rutas de proyecto, la evaluación exige colaborador activo, CLA estructural y vigente en los wrappers de acceso, concesión activa, vigencia temporal, ruta permitida y acción permitida. Las rutas se normalizan a POSIX relativo y se rechazan rutas absolutas, `..`, unidades, separadores inversos y caracteres de control.

Un `admin` de aplicación puede leer o administrar un proyecto sin concesión de proyecto, pero sigue necesitando identidad activa y CLA vigente. Sólo administración global puede enumerar concesiones, conceder `admin`/`project_owner` o cambiar el estado de un colaborador.

## Flujo de contribución

El flujo implementado es:

```text
submitted → analysis → development
development → abrir/vincular PR → sincronización API o webhook firmado
            → escaneo de archivos/blobs de GitHub → review → authorization
            → merge → migración/promoción (`migration`) → closed
```

Existe `rejected` desde los estados no terminales y retornos controlados:

- `review → development`: incrementa la revisión y limpia el escaneo.
- `authorization → review`: permite volver a revisar.
- La sincronización API vuelve a `development`, incrementa la revisión y descarta escaneo/evidencia cuando cambia el PR vinculado o sus SHAs; el webhook hace lo mismo cuando detecta cambios de head/base. No es una transición manual ordinaria.
- `migration → authorization`: retorno controlado antes del cierre.

Para una contribución externa, el gate exige escaneo `passed` vinculado a la evidencia GitHub vigente; revisiones vigentes de `security`, `license`, `interface` y `general`; al menos dos revisores independientes; ausencia de conflicto; y que ningún revisor sea el proponente. No se permite auto-revisión. Cada revisión se asocia a la revisión actual de la contribución.

`authorization` exige un pull request de staging vinculado y evidencia vigente. `migration` exige evidencia de merge registrada por el webhook, con coincidencia de head/base, revisión, hash de escaneo y `diffSha256`. `closed` exige una promoción de producción en estado `verified`, con SHA productivo y fecha de verificación. Los planes de promoción fallidos pueden sustituirse: un plan `failed` no bloquea uno nuevo y los planes activos stale se marcan `failed` con razón `stale_evidence` antes de crear el reemplazo.

## Evidencia de GitHub y escaneo

`POST /api/v1/collaboration/contributions/{id}/github/sync` acepta un cuerpo JSON opcional `{ pullRequestUrl }`. Si se omite, reutiliza la URL del PR ya vinculado o `sourceUrl`. La sincronización exige un PR abierto del repositorio de staging, autor verificado y coincidente con el proponente, y valida cada archivo contra `requestedPath`, el alcance externo del proyecto y la concesión. Obtiene metadatos, archivos y blobs desde la API de GitHub.

Los snapshots API exigen `GITHUB_TOKEN`, que debe configurarse fuera del repositorio y no almacenarse en él. El escaneo vuelve a obtener el snapshot y comprueba PR, head/base y disponibilidad antes de analizar los bytes. No acepta archivos ni contenido enviado por el cliente.

La evidencia de escaneo queda ligada a la contribución y su revisión, `headSha`, `baseSha`, repositorio, número de PR, `diffSha256`, versión de evidencia, archivos y manifiesto. El resultado incorpora `blobSha` y `contentSha256` por archivo. Cambiar el PR vinculado o sus SHAs invalida el escaneo y la autorización, incrementa la revisión y obliga a repetir escaneo y revisiones.

La clasificación de migración se calcula a partir del diff de GitHub. El escáner `TAMV-STATIC-SCAN-1.1.0` detecta `XMLHttpRequest`, `navigator.sendBeacon`, acceso global por corchetes estático y dinámico, ejecución dinámica y referencias indirectas de red, entre otros patrones. Es heurístico y no certifica seguridad.

## Webhook y sincronización

El webhook acepta sólo `pull_request` con acciones `opened`, `reopened`, `synchronize` y `closed`, base `main` y URL canónica de GitHub. La allowlist se deriva de `collaboration_projects.stagingRepo`; si el valor no incluye propietario, se usa `GITHUB_REPOSITORY_OWNER`. La verificación de un merge obtiene además un snapshot de GitHub y exige `GITHUB_TOKEN`.

Un `synchronize` con cambio de head o base estando en `development`, `review` o `authorization` regresa la contribución a `development`, incrementa la revisión, limpia el escaneo y exige repetir revisiones. El merge sólo se acepta si head, base, revisión, hash de evidencia y `diffSha256` coinciden con la contribución actual y con el snapshot de GitHub.

## Cadena de eventos LGS

Cada flujo tiene una secuencia con `previous_hash` y `event_hash`. El almacenamiento bloquea la tabla para obtener el último evento, incrementa la secuencia y encadena el hash. Cuando existe un actor de usuario, el evento también se refleja en `lgs_audit_events`.

Las migraciones añaden triggers append-only sólo para `collaborator_cla_acceptances` y `collaboration_events`. Las demás tablas de gobernanza son modificables mediante sus operaciones autorizadas; no debe describirse el esquema completo como inmutable.

La verificación consulta como máximo 5.000 eventos. `GET /events` permite consultar flujos autorizados con paginación por secuencia; la secuencia completa de un proyecto requiere administración, mientras que las lecturas filtradas por contribución usan acceso por ruta. `GET /events/verify` comprueba la cadena y exige administración global o de proyecto según el flujo. Ambos detectan alteraciones dentro de la secuencia consultada, pero no demuestran autoría, veracidad, firma digital, confianza de claves, anclaje externo ni ausencia de truncamiento fuera de esa secuencia.

## Fronteras explícitas

- No hay API de alta o cambio de estado de proyectos; los nueve proyectos llegan por la siembra de `0008`.
- No hay ejecución SQL ni despliegue desde las APIs de colaboración.
- El escáner no sustituye revisión humana, pruebas dinámicas ni auditoría externa.
- El callback OAuth redirige a `/portal/colaboracion`, implementada en este checkout. La verificación autenticada en navegador sigue pendiente por falta de PostgreSQL local y de una sesión autorizada; no se afirma despliegue.
- `GITHUB_TOKEN` es obligatorio para los snapshots API de GitHub y debe gestionarse fuera del repositorio.
- El webhook no está instalado y el secreto debe gestionarse fuera del repositorio.
- BookPI, CROWN y TPG no son runtimes desplegados por este marco. TJG es una política/escaneo, no un servicio externo activo.
- No hay evidencia en esta documentación de despliegue productivo, pilotos reales, deuda técnica cero ni operación 24/7.
