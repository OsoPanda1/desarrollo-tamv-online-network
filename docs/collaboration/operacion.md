# Operación del marco de colaboración

Este runbook describe cómo activar y operar el marco a partir del código existente. La migración `0008` no está aplicada, el webhook GitHub no está instalado y no hay evidencia de aceptaciones CLA reales. Ningún paso de este documento se considera ejecutado por el hecho de estar documentado.

## Preparación y corte de evidencia

1. Identificar el SHA candidato y el entorno autorizado.
2. Ejecutar las comprobaciones del repositorio asociadas a ese SHA:
   - `pnpm test`
   - `pnpm typecheck`
   - `pnpm build`
3. Registrar resultados, operador, fecha y entorno sin incluir secretos ni datos personales innecesarios.
4. Confirmar que el destino no es producción salvo que exista autorización expresa, backup verificable y plan de reversión.

Las pruebas de colaboración existen para política, workflow, webhook y escáner. Su presencia no demuestra que hayan pasado en el SHA candidato.

## Aplicación de la migración 0008

El runner distingue planificación y aplicación:

```sh
pnpm db:migrate:plan
pnpm db:migrate:apply --plan-digest DIGEST_DEL_PLAN
```

El plan es de sólo lectura e incluye destino, migraciones aplicadas y pendientes, SHA-256 por archivo y digest. La aplicación exige ese digest, usa advisory lock, preflight estricto, tracker y transacción por migración.

Antes de aplicar:

- Confirmar base de datos, rol, esquema y entorno.
- Tomar y verificar un backup restaurable.
- Revisar el diff de `migrations/0008_collaboration_governance.sql`.
- Ensayar en una copia desechable.

Después de aplicar:

- Repetir `pnpm db:migrate:plan` y comprobar que `0008` figura como aplicada.
- Consultar `GET /api/v1/collaboration/projects` con una sesión autorizada.
- Comprobar nueve proyectos: Isabella Terminus V6 en `pilot` y ocho en `paused`.

`pnpm db:preflight` sigue siendo una comprobación complementaria de sólo lectura, pero su lista actual no incluye las tablas nuevas de colaboración. No debe usarse como única prueba de que `0008` quedó correctamente aplicada.

## Alta y estado de proyectos

No existe API de alta de proyectos. Los nueve proyectos se siembran al aplicar `0008`:

- Para el piloto, usar `isabella-terminus-v6`.
- No activar los otros ocho sin una decisión y un cambio revisado que actualice su estado.
- Un proyecto nuevo requiere una migración o mecanismo de aprovisionamiento revisado; no debe insertarse manualmente fuera del proceso controlado.

Los flags `security_review_required` y `tjg_scan_required` son obligatorios mediante CHECK. Un propietario de proyecto no puede desactivarlos. Tampoco existe endpoint de proyecto para editarlos.

## Configuración externa

Configurar fuera del repositorio y sin imprimir valores:

- `APP_URL` y `BETTER_AUTH_URL` con los orígenes canónicos del entorno.
- `GITHUB_OAUTH_CLIENT_ID` y `GITHUB_OAUTH_CLIENT_SECRET`.
- `GITHUB_TOKEN`, obligatorio para snapshots API de PR, archivos y blobs; debe tener permisos de lectura necesarios y no debe almacenarse en el repositorio.
- `GITHUB_WEBHOOK_SECRET`, generado aleatoriamente y con al menos 32 caracteres. Si el secreto actual tiene menos de 32 caracteres, rota el secreto en GitHub y en el gestor de secretos antes de activar el webhook.
- `TAMV_COLLAB_STAGING_REPOSITORY_OWNER` con el propietario GitHub exacto (usuario u organización) cuando algún `stagingRepo` se almacene como nombre corto sin `OWNER/REPOSITORY`. No uses una variable implícita del runner para ampliar la allowlist. Si el propietario no está configurado o no es válido, los nombres cortos no coinciden y el webhook falla de forma cerrada.

El callback OAuth utiliza `/api/v1/collaboration/github/oauth/callback` y redirige a `/portal/colaboracion`. La página existe en este checkout; la verificación autenticada en navegador sigue pendiente por falta de PostgreSQL local y de una sesión autorizada. No debe darse por verificada ni desplegada por existencia del código.

## Instalación del webhook GitHub

El webhook debe instalarse desde la configuración del repositorio o de la organización, fuera de este repositorio.

1. Usar la URL pública HTTPS del despliegue autorizado seguida de `/api/v1/collaboration/webhooks/github`. No se fija un dominio en esta documentación.
2. Seleccionar eventos `pull_request`.
3. Configurar el mismo `GITHUB_WEBHOOK_SECRET` en GitHub y en el entorno.
4. Confirmar que `GITHUB_TOKEN` está disponible para los snapshots API y que el repositorio coincide con `stagingRepo` de un proyecto no pausado.
5. Enviar una entrega de prueba y conservar identificador, resultado y fecha sin el secreto.

El webhook no está instalado. Su código no reemplaza la instalación externa ni la configuración de la allowlist. La verificación de merge también puede fallar con `503` si falta `GITHUB_TOKEN` o GitHub no devuelve un snapshot válido.

## Preparación de identidades y concesiones

1. La persona administradora debe tener sesión, identidad de colaborador activa y CLA vigente.
2. Verificar GitHub mediante OAuth cuando la contribución vaya a usar sincronización API o webhook.
3. Registrar la aceptación CLA sólo después de mostrar el texto y hash vigentes.
4. Crear una concesión con rol, rutas exactas del proyecto, `startsAtUtc` y `expiresAtUtc`.
5. Usar `external_cocreator` para lectura/escritura sin revisión, o `developer` según el diseño del piloto. No conceder `review` a quien deba ser independiente del proponente.

Las rutas permitidas deben ser entradas exactas de `externalContributionPaths`; por ejemplo, `connectors/**` o `sdk/**` para Isabella. La vía API rechaza rutas fuera de ese alcance.

No registrar a una persona real como colaboradora aceptada sin evidencia autenticada de su aceptación y sin que se complete la revisión jurídica del CLA.

## Flujo de una contribución externa

1. Crear la contribución con `POST /api/v1/collaboration/contributions`; nace en `submitted`.
2. Transicionar a `analysis` y después a `development`.
3. Abrir el PR de staging o vincular su URL canónica de GitHub.
4. Sincronizar con `POST /api/v1/collaboration/contributions/{id}/github/sync`. El cuerpo JSON es opcional y admite `{ pullRequestUrl }`; si se omite, se usa la URL ya vinculada o `sourceUrl`. La API obtiene metadatos, archivos y blobs reales de GitHub. También puede procesarse la entrega firmada del webhook.
5. Ejecutar `POST /api/v1/collaboration/contributions/{id}/scan` con `{ contributionId, connectorManifest? }`. No se envían archivos: el servidor obtiene los bytes del PR con `GITHUB_TOKEN` y exige que siga abierto y coincidan head/base.
6. Exigir resultado `passed`; un hallazgo blocker debe corregirse y repetirse. La clasificación de migración se obtiene del diff de GitHub.
7. Transicionar a `review`.
8. Registrar revisiones `security`, `license`, `interface` y `general` para la revisión actual.
9. Comprobar al menos dos revisores independientes, sin conflictos y sin auto-revisión.
10. Transicionar a `authorization` sólo si el PR vinculado, su head/base y la evidencia de escaneo siguen vigentes.
11. Fusionar el PR; el webhook verifica el snapshot, el `diffSha256` y el SHA de merge, y pasa la contribución a `migration`.
12. Si el diff requiere migración SQL, registrar y verificar staging antes de producción mediante el proceso autorizado.
13. Registrar la promoción, desplegar mediante el proceso autorizado y registrar la evidencia `promoted`/`verified`.
14. Transicionar a `closed` sólo con promoción productiva verificada.

Si cambia el PR vinculado o cualquiera de sus SHAs, la sincronización API invalida la evidencia, vuelve a `development`, incrementa la revisión y limpia el escaneo y la autorización. Un cambio de head o base detectado por webhook produce el mismo efecto. Deben repetirse sincronización, escaneo y revisiones antes de autorizar de nuevo.

## Migraciones de datos y promoción

Las APIs sólo registran evidencia:

- `POST /api/v1/collaboration/migrations`
- `POST /api/v1/collaboration/migrations/{id}/actions`
- `POST /api/v1/collaboration/promotions`
- `POST /api/v1/collaboration/promotions/{id}/actions`

El operador debe ejecutar SQL o despliegue mediante el proceso autorizado correspondiente y después registrar la evidencia. No debe interpretarse una respuesta `verified` como una ejecución independiente realizada por la API. La necesidad de migración no se declara manualmente en el escaneo: se clasifica desde el diff de GitHub y queda guardada con la evidencia.

Para migraciones, la secuencia es `planned → authorized → applied → verified`. Para promociones, `planned → authorized → promoted → verified`. La autorización debe ser de una persona distinta del solicitante. Cada plan y acción comprueba revisión, head/base y hash de evidencia.

Un plan de promoción `failed` puede sustituirse por uno nuevo. Al crearlo, los planes activos stale pasan a `failed` con razón `stale_evidence` y evento `superseded`; si ya existe un plan vigente, la API rechaza el duplicado. La sustitución del registro no revierte ni ejecuta el despliegue.

## Reversión, rechazo y retiro

- Una contribución no terminal puede pasar a `rejected`.
- `review → development` incrementa revisión y limpia escaneo.
- Las acciones `rolled_back` y `failed` registran evidencia; no revierten por sí solas SQL ni infraestructura.
- La reversión real debe seguir el plan del operador y verificarse en el entorno.
- Revocar una concesión cuando termine su necesidad.
- Cambiar el estado del colaborador a `suspended`, `revoked` o `alumni` para retirar acceso; las concesiones activas se revocan.
- `closed` y `rejected` son terminales en el workflow actual.

## Incidentes y diagnóstico

- Webhook `503`: falta `GITHUB_WEBHOOK_SECRET`, falta `GITHUB_TOKEN` para verificar un merge, la base de datos no está disponible o GitHub no devuelve un snapshot válido.
- Webhook `401`: firma inválida; revisar secreto y cuerpo bruto, sin mostrar valores.
- Webhook `202` ignorado: repositorio no permitido, contribución inexistente, autor no verificado o estado no válido.
- Sincronización o escaneo `503`: falta `GITHUB_TOKEN`, el repositorio no está configurado o GitHub no está disponible.
- Sincronización o escaneo `409`: el PR no está abierto, cambió durante la operación o la evidencia head/base/diff ya no coincide.
- Sincronización o escaneo `403`: repositorio, ruta, alcance o concesión no autorizados.
- Entrega duplicada: no se reprocesa; usar una entrega nueva si la primera falló.
- OAuth inválido o vencido: iniciar de nuevo; `state` es de un solo uso y dura 10 minutos.
- Cadena de eventos inválida: conservar evidencia, detener cambios y revisar la secuencia; no borrar eventos para forzar una verificación.
- Proyecto pausado: no admite nuevas concesiones, contribuciones, planes ni acciones de gobernanza.

## Evidencia mínima de cierre

Guardar, sin secretos:

- SHA candidato y resultados de `pnpm test`, `pnpm typecheck` y `pnpm build`.
- Plan y digest de migración, resultado del tracker y backup/restauración.
- Respuesta de proyectos y estados observados.
- Identificadores de entrega del webhook y resultados.
- Repositorio, número de PR, URL canónica, `headSha`, `baseSha`, `diffSha256` y `scanEvidenceSha256`.
- Versión `TAMV-STATIC-SCAN-1.1.0`, archivos escaneados, `blobSha`/`contentSha256` y clasificación de migración derivada del diff.
- Revisiones, revisión evaluada, independencia y conflictos declarados.
- SHA de merge, SHA productivo y verificación de promoción.
- Sustituciones de planes stale, si ocurren, con su evento `superseded`.
- Resultado de verificación de la cadena y su límite de secuencia.
- Incidencias, reversiones y pendientes residuales.
