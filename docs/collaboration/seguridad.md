# Seguridad del marco de colaboración

Este documento describe los controles presentes en el código y los riesgos que quedan abiertos. No certifica seguridad ni demuestra que el marco esté desplegado. La migración `0008` no está aplicada y el webhook GitHub no está instalado. `/portal/colaboracion` existe en código, pero su verificación autenticada en navegador sigue pendiente por falta de PostgreSQL local y de una sesión autorizada.

## Fronteras de confianza

- La sesión de Better Auth identifica al usuario; el colaborador y sus concesiones se almacenan en PostgreSQL.
- Un administrador global tiene privilegios amplios, pero sigue sujeto a identidad activa y CLA vigente en las operaciones administrativas.
- El propietario de proyecto administra su alcance, pero no puede desactivar los gates obligatorios.
- GitHub entrega eventos al webhook; la autenticidad depende del secreto HMAC y de la configuración externa.
- Los snapshots API de PR, archivos y blobs se obtienen de GitHub con `GITHUB_TOKEN`, obligatorio para esas operaciones y gestionado fuera del repositorio.
- El escaneo analiza archivos y blobs reales de GitHub; no acepta contenido de archivos enviado por el cliente.
- La clasificación de migración se deriva del diff de GitHub y se conserva con la evidencia del escaneo.
- Las APIs de migración y promoción reciben evidencia humana. No verifican de manera independiente SQL o despliegues.
- La secuencia completa de eventos de un proyecto requiere administración; las lecturas filtradas por contribución usan acceso por ruta.
- La cadena LGS se verifica dentro de la base de datos consultada; no existe anclaje externo implementado.

## Controles implementados

### Identidad y acceso

- Sesión obligatoria en todas las rutas salvo el webhook.
- Identidad interna `did:tamv:collab:<userId>` con restricción de formato en SQL.
- Colaborador activo y CLA vigente para administrar y, en los wrappers de acceso, para leer o escribir en proyectos.
- Concesiones con rol, rutas normalizadas, inicio, vencimiento y revocación.
- Globs `*`, `?` y `**`; rechazo de rutas absolutas, `..`, separadores inversos y caracteres de control.
- Separación de funciones: el solicitante de un plan no puede autorizar ese mismo plan.
- No auto-revisión y rechazo de aprobaciones con conflicto de interés.

### HTTP y entrada

- Validación Zod en servidor.
- `Origin` obligatorio y comparación same-origin en mutaciones de sesión.
- JSON UTF-8 válido y límites de cuerpo por ruta.
- La solicitud de escaneo sólo admite identificador y manifiesto; los archivos se obtienen en servidor desde GitHub.
- Respuestas `Cache-Control: no-store`.
- Errores genéricos para no filtrar detalles de base de datos o secretos.

### CLA y GitHub

- CLA `TAMV-CLA-1.0.0` con SHA-512 del texto exacto.
- Aceptación append-only vinculada a la sesión; no se puede registrar en nombre de otra persona mediante la API.
- OAuth con `state` aleatorio, hash almacenado, TTL de 10 minutos y consumo de un solo uso.
- Scope `read:user`; validación de `id` y `login`.
- Impedimento de reemplazar una identidad GitHub verificada o duplicar `github_user_id`.
- `GITHUB_TOKEN` obligatorio para snapshots API; sin valor por defecto y fuera del repositorio.
- Validación de repositorio, PR abierto, autor, head/base, rutas y concesión antes de sincronizar o escanear.
- Verificación de `blobSha`, tamaño, base64, UTF-8 y `contentSha256` de los blobs obtenidos de GitHub.
- Cálculo de `diffSha256` sobre metadatos y hashes de archivos, y comparación en el merge.

El CLA no es asesoramiento legal ni firma electrónica avanzada. No hay evidencia de aceptación autenticada de una persona real y la revisión jurídica sigue pendiente.

### Webhook

- HMAC-SHA-256 sobre cuerpo bruto y comparación en tiempo constante.
- Secreto sin valor por defecto, con longitud mínima de 32 caracteres; debe generarse aleatoriamente y mantenerse fuera del repositorio.
- Cuerpo máximo de 1 MiB.
- Idempotencia por `x-github-delivery`.
- Allowlist derivada de proyectos staging no pausados.
- Eventos y acciones limitados; base `main`; URL de PR canónica.
- Merge bloqueado sin escaneo, revisiones vigentes, autor verificado, SHA de merge y coincidencia de `diffSha256` con el snapshot de GitHub.

La allowlist exige ahora configuración explícita mediante `TAMV_COLLAB_STAGING_REPOSITORY_OWNER` para resolver los `stagingRepo` que sólo contienen un nombre corto. La variable se valida como propietario GitHub y no se deriva de `GITHUB_REPOSITORY_OWNER` ni de otra variable implícita. Si falta o es inválida, los nombres cortos no coinciden: el webhook falla de forma cerrada. Los `stagingRepo` completos (`OWNER/REPOSITORY`) se comparan exactamente y no dependen de esa variable.

### Workflow y escaneo

- Flujo `submitted → analysis → development → PR/sincronización → escaneo GitHub → review → authorization → merge → migración/promoción (migration) → closed`.
- Revisiones externas `security`, `license`, `interface` y `general`.
- Al menos dos revisores independientes, sin conflictos y sobre la revisión actual.
- Escaneo obligatorio antes de revisión, autorización, migración y promoción.
- Evidencia vinculada a revisión, `headSha`, `baseSha`, repositorio, número de PR, `diffSha256` y hash de evidencia.
- Cambiar el PR vinculado o sus SHAs invalida escaneo, revisiones y autorización, y avanza la revisión.
- La clasificación de migración se calcula desde el diff de GitHub.
- Un plan de promoción `failed` puede sustituirse; los planes activos stale se marcan `failed` con razón `stale_evidence`.
- Cierre sólo con promoción productiva verificada y vinculada a la misma evidencia.
- La API actual crea contribuciones con `externalCode=true`; el gate externo de cuatro revisiones se aplica aunque la intención sea interna.

El escáner `TAMV-STATIC-SCAN-1.1.0` es heurístico. Detecta `XMLHttpRequest`, `navigator.sendBeacon`, acceso global por corchetes estático y dinámico, ejecución dinámica y referencias indirectas de red, además de patrones de HTTP, credenciales en URL, destinos privados o locales, hosts fuera de allowlist y variables no declaradas. No detecta toda la lógica maliciosa, no ejecuta el código y no certifica ausencia de vulnerabilidades.

## Controles obligatorios no desactivables por un owner

En `collaboration_projects`:

```sql
security_review_required boolean NOT NULL DEFAULT true CHECK (security_review_required),
tjg_scan_required boolean NOT NULL DEFAULT true CHECK (tjg_scan_required),
```

En `collaboration_contributions`, `security_review_required` también es verdadero por defecto y está limitado por CHECK. La ruta de transición vuelve a comprobar estos flags y rechaza la operación si están deshabilitados.

Esto protege el flujo de aplicación y API. Un rol de base de datos con privilegios DDL suficientes podría alterar restricciones fuera de este marco; ese privilegio debe estar restringido y auditado.

## Límites de la evidencia criptográfica

El hash de evidencia del escaneo vincula los datos registrados, pero no es una firma ni una certificación. Su validez depende de que GitHub y la base de datos hayan sido consultados correctamente y de que el PR, sus SHAs y el diff no hayan cambiado.

La cadena de eventos usa SHA-256, secuencia y hash anterior. Sirve para detectar alteraciones dentro de la secuencia consultada. No demuestra:

- autoría de la persona;
- veracidad del contenido;
- firma digital o posesión de clave;
- anclaje en un registro externo;
- ausencia de borrado o truncamiento fuera de la secuencia;
- que un SQL o despliegue ocurrió realmente.

Los triggers append-only sólo cubren `collaborator_cla_acceptances` y `collaboration_events`. Proyectos, concesiones, contribuciones, revisiones, migraciones, promociones y webhooks tienen operaciones de actualización autorizadas. No debe describirse todo el esquema como inmutable.

La verificación de flujo se limita a 5.000 eventos. Un resultado válido no sustituye retención, backups ni monitoreo.

## Riesgos y pendientes antes de ampliar el piloto

1. **Migración pendiente:** `0008` no está aplicada. El perfil previo `pnpm db:preflight` no la exige; tras aplicarla, `pnpm db:preflight:0008` comprueba la presencia de sus once tablas y columnas críticas en modo de sólo lectura.
2. **Webhook no instalado:** falta instalación externa, secreto y allowlist verificada.
3. **Portal pendiente de validación:** `/portal/colaboracion` existe en código, pero la verificación autenticada en navegador sigue pendiente por falta de PostgreSQL local y de una sesión autorizada.
4. **PKCE S256 implementado localmente:** el flujo OAuth usa `state` y `code_challenge` con método `S256`. El verificador se entrega al navegador sólo en una cookie HttpOnly, se enlaza al `state` en la columna existente `state_hash` y se envía a GitHub únicamente durante el intercambio. No sustituye la revisión del modelo de amenaza ni la instalación externa del webhook.
5. **Catálogo amplio de proyectos:** cualquier identidad activa con CLA vigente puede enumerar los nueve proyectos; no se exponen secretos ni datos personales.
6. **Paginación de contribuciones:** el listado filtra los 200 registros consultados por ruta; una paginación completa puede requerirse al crecer el piloto.
7. **Alta de colaborador por sesión:** asegurar la fila de colaborador puede crear un registro y evento; verificar rate limits y protección contra abuso.
8. **Dependencia de GitHub API y token:** el escaneo obtiene bytes de GitHub y valida blobs, SHAs y diff, pero disponibilidad, permisos y límites de `GITHUB_TOKEN` siguen siendo dependencias externas. El token no debe almacenarse en el repositorio.
9. **Evidencia administrativa:** migraciones y promociones dependen de operadores; no hay verificación externa automática de SQL o despliegue.
10. **Reintentos de webhook:** una entrega fallida con el mismo `delivery_id` no se reprocesa.
11. **Eventos de proyecto:** la secuencia completa requiere administración; las lecturas filtradas por contribución deben mantenerse acotadas al acceso por ruta.
12. **Disponibilidad:** el append de eventos bloquea la tabla para mantener la secuencia; debe medirse contención antes de aumentar carga.
13. **CLA y licencias:** falta revisión jurídica y evidencia de aceptaciones reales. No presumir AGPL en el core ni ODbL para datasets.
14. **Validación externa:** no hay evidencia en esta documentación de auditoría de seguridad, pentest o certificación.
15. **Operación continua:** no hay evidencia de despliegue productivo, pilotos reales, deuda técnica cero ni operación 24/7.

## Gates de liberación

Antes de habilitar contribuciones externas deben cumplirse, como mínimo:

- `0008` aplicada y verificada en staging.
- Pruebas, typecheck y build asociados al SHA candidato.
- CLA y licencias revisados; identidad y aceptaciones trazables.
- OAuth y webhook configurados fuera del repositorio.
- `GITHUB_TOKEN` configurado fuera del repositorio para snapshots API.
- `/portal/colaboracion` verificada en navegador con PostgreSQL disponible y una sesión autorizada.
- Allowlist y branch protection verificadas.
- Sincronización API y webhook capaces de registrar PR, head/base, `diffSha256` y hash de evidencia.
- Revisiones independientes y procedimiento para cambios de PR o SHA.
- Backup/restauración y reversión ensayados.
- Promoción productiva verificada antes de cerrar contribuciones.
- Límites de hash-chain, escáner y evidencia administrativa visibles en la documentación.

El detalle de liberación se amplía en [`../security/release-gates.md`](../security/release-gates.md).
