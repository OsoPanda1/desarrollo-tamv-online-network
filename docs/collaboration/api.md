# API de colaboración gobernada

La API expone 21 rutas HTTP bajo `/api/v1/collaboration`, con 27 operaciones entre GET, POST y PUT. Todas requieren la migración `0008` aplicada en la base de datos objetivo. No existen endpoints para crear proyectos, ejecutar migraciones SQL, desplegar infraestructura ni dar por aceptado un CLA en nombre de otra persona.

## Convenciones

- Base: `/api/v1/collaboration`.
- Autenticación: sesión de Better Auth; las rutas de sesión aseguran además la fila de colaborador.
- Mutaciones: exigen `Origin` válido y mismo origen, excepto el callback OAuth y el webhook GitHub.
- Cuerpo: JSON UTF-8; los límites varían por ruta.
- Respuestas: `Cache-Control: no-store`.
- Errores frecuentes: `400` validación, `401` sesión o firma, `403` origen/permiso, `404` inexistente, `409` estado o conflicto, `413` carga excesiva y `503` dependencia o configuración.

## Inventario de rutas

| Método y ruta | Autorización | Función y condiciones principales |
|---|---|---|
| `GET /projects` | Sesión, identidad activa y CLA vigente | Lista los nueve proyectos sembrados, incluidos los `paused`. Es un catálogo y no filtra por concesión. |
| `POST /access-check` | Sesión e identidad activa con CLA; propio acceso o admin global | Evalúa proyecto, ruta y acción. No modifica datos. |
| `GET /identity` | Sesión y colaborador | Devuelve identidad, estado GitHub, CLA vigente y texto/hash del CLA. |
| `POST /identity` | Colaborador activo | Declara o limpia un handle GitHub. Un handle declarado no está verificado. |
| `PUT /identity` | Colaborador activo | Registra aceptación del CLA vigente usando `version`, `sha512` y `accepted: true`. |
| `GET /grants` | Admin global activo con CLA vigente | Enumera hasta 200 concesiones. |
| `POST /grants` | Admin global o propietario de proyecto | Crea concesión a identidad activa con CLA vigente; proyecto no pausado; rutas dentro del alcance exacto del proyecto. |
| `POST /grants/{id}/revoke` | Admin global o propietario | Revoca con motivo de 10 a 1.000 caracteres. |
| `POST /collaborators/{id}/status` | Admin global activo con CLA vigente | Cambia estado; no permite desactivarse a sí mismo y revoca concesiones al salir de `active`. |
| `POST /github/oauth/start` | Colaborador activo sin GitHub verificado | Genera URL de autorización y `state` de un solo uso. |
| `GET /github/oauth/callback` | Misma sesión que inició el vínculo | Consume `state`, intercambia código y valida identidad GitHub. Redirige a `/portal/colaboracion`. |
| `POST /webhooks/github` | Sin sesión; HMAC-SHA-256 | Procesa pull requests allowlisted; cuerpo bruto máximo 1 MiB. |
| `GET /events` | Sesión e identidad activa con CLA; con `contribution`, acceso de lectura a esa contribución; sin filtro, admin global para flujos globales o admin de proyecto para `project:<id>` | Lista eventos por `stream`, `contribution`, `limit` y cursor `before`. La secuencia completa de un proyecto requiere administración; la lectura filtrada por contribución usa acceso por ruta. |
| `GET /events/verify` | Admin global o administrador del proyecto | Verifica una secuencia de hasta 5.000 eventos. Flujo por defecto: `global:collaborators`. |
| `GET /contributions` | Admin, acceso de lectura a cada ruta o proponente | Acepta `projectId` y `mine=true`; devuelve hasta 200 registros y filtra cada resultado por autorización. |
| `POST /contributions` | Escritura en proyecto y ruta | Crea contribución en `submitted`; rechaza proyectos pausados y rutas fuera de alcance. |
| `GET /contributions/{id}` | Proponente, admin o lectura de ruta | Devuelve una contribución. |
| `POST /contributions/{id}/github/sync` | Escritura en la contribución | Acepta cuerpo JSON opcional `{ pullRequestUrl }`; si se omite, usa la URL ya vinculada o `sourceUrl`. Sincroniza metadatos, archivos y blobs reales desde GitHub. Cambiar el PR vinculado o sus SHAs invalida la evidencia, vuelve a `development` e incrementa la revisión. |
| `POST /contributions/{id}/scan` | Escritura en la contribución | Analiza en `development` los archivos y blobs reales del PR de GitHub; exige PR abierto, head/base verificados, `GITHUB_TOKEN`, alcance y autor verificado. No acepta archivos del cliente. |
| `POST /contributions/{id}/reviews` | Admin o acceso `review` | Registra revisión sólo en estado `review`, con escaneo aprobado vinculado a la evidencia GitHub vigente y sin auto-revisión. |
| `POST /contributions/{id}/transitions` | Según destino | Aplica el workflow y sus gates; `authorization`, `migration` y `closed` requieren administración. |
| `GET /migrations` | Admin global o administrador de proyecto | Acepta `projectId`; hasta 200 registros. |
| `POST /migrations` | Administración | Crea un plan `planned`; exige escaneo y revisiones vigentes. Producción exige migración staging verificada cuando corresponde. |
| `POST /migrations/{id}/actions` | Administración distinta del solicitante para autorizar | Registra `authorize`, `applied`, `verified`, `rolled_back` o `failed`. No ejecuta SQL. |
| `GET /promotions` | Admin global o administrador de proyecto | Acepta `projectId`; hasta 200 registros. |
| `POST /promotions` | Administración | Crea un plan `planned`; exige estado `migration`, revisiones, merge evidenciado y migración productiva verificada cuando corresponde. |
| `POST /promotions/{id}/actions` | Administración distinta del solicitante para autorizar | Registra `authorize`, `promoted`, `verified`, `rolled_back` o `failed`. No despliega. |

## Identidad, CLA y GitHub OAuth

El CLA se identifica como `TAMV-CLA-1.0.0` y se calcula con SHA-512 sobre el texto exacto. `PUT /identity` no acepta una versión o hash distintos de los vigentes. El registro append-only conserva la aceptación, pero no constituye por sí solo una firma electrónica avanzada ni una revisión jurídica.

El handle registrado con `POST /identity` queda en estado `declared`. El vínculo OAuth usa scope `read:user`, `state` aleatorio de 32 bytes, hash SHA-256 almacenado, TTL de 10 minutos y consumo de un solo uso. El callback exige la misma sesión y evita reemplazar una identidad GitHub ya verificada.

El callback redirige a `/portal/colaboracion`; la página existe en este checkout. La verificación autenticada en navegador sigue pendiente por falta de PostgreSQL local y de una sesión autorizada; esta comprobación no se sustituye por la existencia del código ni implica despliegue.

## Webhook de GitHub

El endpoint requiere `GITHUB_WEBHOOK_SECRET`; si falta, responde `503`. El secreto debe tener al menos 16 caracteres y gestionarse fuera del repositorio. La firma se calcula sobre el cuerpo bruto y se compara con `timingSafeEqual`. Los snapshots de GitHub realizados por la sincronización API, el escaneo y la verificación de merge exigen `GITHUB_TOKEN`; si falta o no permite obtener el snapshot, la operación responde `503`. El token es obligatorio para esos snapshots y no debe almacenarse en el repositorio.

Contrato aceptado:

- Cabeceras `x-github-event`, `x-github-delivery` y `x-hub-signature-256`.
- Evento `pull_request`.
- Acciones `opened`, `reopened`, `synchronize` y `closed`.
- Rama base `main`.
- Repositorio coincide con `stagingRepo` de un proyecto no pausado.
- PR asociado a una contribución del proyecto.
- Autor GitHub verificado y coincidente con el handle del proponente.

Un `delivery_id` repetido devuelve `{"duplicate": true}` y no vuelve a procesar el evento. Un primer evento fallido tampoco se reprocesa con el mismo identificador; la reintentación debe usar una entrega nueva de GitHub.

El merge sólo se acepta desde `authorization`, con escaneo `passed`, evidencia de escaneo vigente, revisiones actuales y `merge_commit_sha`. Además, el `diffSha256` del snapshot de GitHub debe coincidir con el diff escaneado. La contribución pasa a `migration`. Un `synchronize` con cambio de head o base estando en `development`, `review` o `authorization` regresa a `development`, incrementa la revisión y limpia el escaneo y la autorización. La sincronización API también invalida la evidencia cuando cambia el PR vinculado.

## Sincronización y escaneo estático

`POST /contributions/{id}/github/sync` acepta un cuerpo JSON opcional `{ pullRequestUrl }`. Si no se envía cuerpo JSON, utiliza `stagingPrUrl` o `sourceUrl` ya registrados. La ruta exige un PR abierto del repositorio de staging del proyecto, autor GitHub verificado y coincidente con el proponente, y archivos dentro de la ruta solicitada, del alcance del proyecto y de la concesión. Obtiene metadatos, archivos y blobs desde la API de GitHub; no acepta archivos procedentes del cliente.

`POST /contributions/{id}/scan` acepta `{ contributionId, connectorManifest? }`. No acepta `files` ni contenido. La contribución debe estar en `development` y tener un PR abierto con head y base SHA verificados. El servidor vuelve a obtener el snapshot de GitHub con `GITHUB_TOKEN`, comprueba que PR y SHAs no hayan cambiado y analiza los archivos y blobs reales. Un cambio durante el escaneo produce `409` por evidencia stale.

Límites efectivos:

- 200 archivos en el snapshot de GitHub.
- 512 KiB por blob.
- 4 MiB acumulados en el escáner.
- 100 hallazgos.
- Cuerpo HTTP máximo de 16 KB para la solicitud de escaneo.
- Para llamadas de red, el escáner exige un allowlist de dominios en el manifiesto; `allowedEnvVars` es opcional.

La respuesta incluye `contribution`, `scan`, `scanEvidenceSha256` y una nota explícita: el escaneo es heurístico y no certifica seguridad. El resultado registra `source: "github"`, `evidenceVersion`, repositorio, número de PR, `diffSha256`, evidencia por archivo (`blobSha` y `contentSha256`) y clasificación de migración. El hash de evidencia vincula contribución, revisión, head SHA, base SHA, repositorio, número de PR, `diffSha256`, versión de evidencia, archivos, manifiesto, clasificación de migración y resultado. `passed` significa sólo ausencia de blockers heurísticos.

El escáner es `TAMV-STATIC-SCAN-1.1.0`. Detecta, entre otros patrones, `XMLHttpRequest`, `navigator.sendBeacon`, acceso global por corchetes estático o dinámico, ejecución dinámica y referencias indirectas de red, además de destinos, protocolos, credenciales, allowlists y variables de entorno. Sigue siendo heurístico: no ejecuta el código, no detecta toda lógica maliciosa y no constituye certificación.

La clasificación de migración se deriva del diff de GitHub, no del cliente. Se marca `required` cuando el diff incluye SQL, rutas de migración/Drizzle/esquema o contenido DDL; en caso contrario se marca `not_required`.

## Migraciones y promociones

Las rutas de migración y promoción son registros de evidencia administrativa:

- Migración: `planned → authorized → applied → verified`, con `rolled_back` y `failed`.
- Promoción: `planned → authorized → promoted → verified`, con `rolled_back` y `failed`.
- La autorización debe hacerla una persona distinta de quien solicitó el plan.
- La necesidad de migración procede del diff de GitHub; el operador no la declara en la solicitud de escaneo.
- Una migración staging aplicada exige SHA de merge coincidente con el evento del webhook, la revisión, el head/base y el hash de evidencia del escaneo.
- Una migración producción aplicada exige SHA de promoción.
- Cada plan y acción vuelve a comprobar revisión, head/base y hash de escaneo; una evidencia antigua se rechaza.
- Un plan de promoción `failed` no impide crear otro. Al crear el nuevo plan, los planes activos stale se marcan `failed` con razón `stale_evidence` y evento `superseded`; si existe un plan vigente, la creación devuelve `409`.
- El cierre de la contribución exige promoción productiva `verified`, `productionSha` y `verifiedAt`, vinculados a la misma revisión y evidencia.

Las respuestas lo declaran expresamente: no se ejecuta SQL ni se modifica infraestructura, y no se despliega ni se modifica infraestructura.

## Consulta y verificación de eventos

`GET /events?stream=...` admite `global:collaborators`, `global:github` y `project:<projectId>`. Sin filtro `contribution`, los flujos globales requieren admin global y la secuencia completa de un proyecto requiere administración de ese proyecto. Con `contribution=<id>`, la lectura se autoriza sobre esa contribución: proponente, administración o acceso de lectura a su ruta. `limit` admite de 1 a 200 y `before` es un cursor de secuencia.

`GET /events/verify?stream=...` admite los mismos flujos, pero no aplica el filtro por contribución: los flujos globales requieren admin global y los de proyecto, administración. La verificación detecta alteraciones dentro de la secuencia consultada, pero no prueba autoría, veracidad, firma ni ausencia de truncamiento externo.

## Límites de autorización que requieren revisión

- `GET /projects` muestra metadatos de los nueve proyectos a cualquier identidad activa con CLA vigente; es un catálogo deliberado.
- El listado de contribuciones filtra cada uno de los 200 registros consultados por ruta autorizada; una consulta muy amplia puede requerir paginación futura para alcanzar resultados posteriores.
- El escaneo obtiene archivos y blobs desde GitHub y no acepta contenido del cliente. La autenticidad de esos bytes depende de la API de GitHub, de `GITHUB_TOKEN` y de la coincidencia de PR, head/base y `diffSha256`.
- `GITHUB_TOKEN` es obligatorio para los snapshots API y debe gestionarse fuera del repositorio; no se debe almacenar ni imprimir.
- La secuencia completa de eventos de un proyecto requiere administración. Las lecturas filtradas por contribución usan acceso por ruta y no equivalen a una lectura administrativa del proyecto.
- La existencia de `/portal/colaboracion` en código no demuestra su verificación autenticada en navegador ni despliegue.
