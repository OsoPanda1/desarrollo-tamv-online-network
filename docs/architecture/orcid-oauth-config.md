# ORCID: OAuth, lectura pública, escritura de obras y coautoría

- **Estado:** implementado y cubierto por pruebas locales con `fetch` inyectable.
  No hay verificación externa contra ORCID en este entorno.
- **Alcance:** credenciales de servidor, `ORCID_ENV` sandbox/producción, state
  de un solo uso, PKCE, canje y refresco de tokens, almacenamiento cifrado,
  lectura acotada de `pub.orcid.org`, escritura de obras en la Member API con
  `put-code`, invitaciones de coautoría y exportación de metadatos.
- **Fuera de alcance verificado:** acreditar empleo o afiliación, convertir el
  perfil de investigación en `verified`, demostrar el flujo contra el sandbox
  real y certificar el servicio ante ORCID.
- **Fecha de corte:** 7 de diciembre de 2026.

## Por qué existe este módulo

El proyecto ya valida el formato y el dígito de control de un ORCID
(`lib/identifiers.ts`) y guarda el identificador como **declarado** en el perfil
de investigación. Eso no acredita que el ORCID pertenezca a la persona.

La vinculación OAuth añade una prueba acotada: la persona autorizó ese ORCID en
el registro y el servidor recibió un token para los alcances concedidos. No
prueba una afiliación, un puesto de trabajo ni la titularidad más allá de la
autorización OAuth. Por eso el vínculo vive en `orcid_connections` y no cambia
`researcher_profiles.verification_status`.

## Variables

| Variable | Obligatoria si ORCID está activo | Forma |
|---|---|---|
| `ORCID_CLIENT_ID` | Sí | `APP-` seguido de 16 caracteres alfanuméricos en mayúsculas. |
| `ORCID_CLIENT_SECRET` | Sí | 20–256 caracteres, sin espacios ni caracteres de control. |
| `ORCID_REDIRECT_URI` | Sí | URL absoluta HTTPS sin query, credenciales, fragmento ni ruta de autorización. En desarrollo se puede aceptar HTTP solo en loopback con una opción explícita. Debe coincidir exactamente con la URI registrada en ORCID. |
| `ORCID_TOKEN_ENCRYPTION_KEY` | Sí | 32 bytes en 64 caracteres hexadecimales, 43 base64url o 44 base64. |
| `ORCID_ENV` | No | `production` (por omisión) o `sandbox`. Selecciona los endpoints OAuth, la API pública y la Member API. |
| `ORCID_SCOPES` | No | Lista separada por espacios. Debe incluir `/authenticate`. Admite `/read-limited`, `/activities/update` y `/person/update`. Por omisión solo `/authenticate`. |

Las credenciales, el redirect y la clave se configuran juntas para habilitar el
flujo. Si faltan todas, la integración queda deshabilitada. Si falta una o la
forma es inválida, la capa de servicio falla cerrada antes de construir una URL
o canjear un código.

Los alcances de escritura **no se piden por defecto**. Solicitar
`/activities/update` o `/read-limited` sin que la aplicación ORCID los tenga
aprobados hace fallar la autorización en ORCID. Actívalos solo cuando la consola
de desarrollador de ORCID los muestre concedidos.

Para generar `ORCID_TOKEN_ENCRYPTION_KEY` sin escribirla en el repositorio:

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

El valor se guarda solo en `.env.local` o en el gestor de secretos del
proveedor. Cambiarlo invalida los tokens ya cifrados y obliga a volver a
vincular.

La URI de retorno de esta implementación es:

```
https://<host>/api/v1/orcid/oauth/callback
```

Debe registrarse exactamente en <https://orcid.org/developer-tools>. Una URL de
autorización pegada por error, como una que apunte a `/oauth/authorize` o que
incluya `client_id` y `response_type` en la query, se rechaza en la carga de
configuración.

### Endpoints por entorno

| Función | Producción | Sandbox |
|---|---|---|
| Autorización/canje/revocación | `https://orcid.org` | `https://sandbox.orcid.org` |
| API pública | `https://pub.orcid.org/v3.0` | `https://pub.sandbox.orcid.org/v3.0` |
| Member API | `https://api.orcid.org/v3.0` | `https://api.sandbox.orcid.org/v3.0` |

## Flujo OAuth

1. `POST /api/v1/orcid/oauth/start` exige misma origen y sesión. Crea un `state`
   aleatorio de 32 bytes, un verificador PKCE y guarda en
   `orcid_oauth_states` solo el hash SHA-256 del state ligado al verificador.
   Devuelve la URL de autorización y caduca a los 10 minutos.
2. El verificador viaja en la cookie HttpOnly `tamv_orcid_pkce`, con
   `SameSite=Lax`, nunca en la URL ni en el cuerpo de la respuesta.
3. `GET /api/v1/orcid/oauth/callback` exige la misma sesión, consume el state
   una sola vez, exige la cookie y canjea el código en el endpoint de token del
   entorno seleccionado con `client_secret` y `code_verifier` en el cuerpo del
   formulario.
4. La respuesta del token se valida antes de guardarse: `access_token`,
   `token_type=bearer`, `expires_in`, alcance y un ORCID con dígito de control
   válido. El nombre público que devuelve ORCID no se conserva.
5. `GET /api/v1/orcid/connection` devuelve solo el resumen del vínculo: ORCID,
   estado, alcance, fechas, caducidad del acceso y si existe refresh token
   cifrado. Nunca devuelve tokens.
6. `POST /api/v1/orcid/disconnect` intenta revocar el token en el endpoint de
   revocación del entorno y después borra los ciphertexts en local. Si la
   revocación remota falla, la revocación local se completa igualmente y la
   respuesta lo declara con `remoteAttempted` y `remoteRevoked`.

## Refresco de token

`getOrcidAccessToken` descifra el access token y, si caduca en menos de un
minuto, usa el refresh token cifrado para renovarlo contra el endpoint de token.
La respuesta se valida con `parseOrcidRefreshResponse`: si ORCID devuelve un
ORCID distinto al vinculado, el refresco se rechaza para no cruzar identidades.
Los nuevos ciphertexts se guardan en la misma conexión activa; si la respuesta no
rota el refresh token, se conserva el anterior en lugar de borrarlo.

Un refresco fallido se traduce en `orcid_token_expired` y obliga a volver a
vincular. El token nunca sale de la capa de servicio hacia el cliente.

## Almacenamiento

La migración `0016_orcid_oauth.sql` crea:

- `orcid_oauth_states`: hash del state, usuario, caducidad e índice de limpieza.
  El verificador PKCE no se guarda en la base de datos.
- `orcid_connections`: historial de vínculos con ORCID, estado `active` o
  `revoked`, alcance, ciphertexts de acceso y refresh, caducidad, fechas y
  motivo de revocación. Cada autorización crea una fila; revocar borra los
  ciphertexts y conserva el iD público y las fechas.

La migración `0023_orcid_repository.sql` añade:

- `orcid_work_syncs`: una fila por propuesta y conexión, con `put_code`,
  estado, visibilidad y último resultado HTTP. El `put_code` es la referencia
  que permite actualizar o borrar la misma obra sin duplicarla.
- `orcid_coauthor_invitations`: invitaciones de coautoría. Solo se guarda el
  SHA-256 del token; el enlace en claro se entrega una vez al propietario.
- `orcid_api_events`: bitácora acotada de operaciones (`work.create`,
  `work.update`, `work.delete`, `token.refresh`, `coauthor.invite`,
  `coauthor.claim`). No guarda tokens, códigos ni cuerpos completos.

Los tokens se cifran con AES-256-GCM. El AAD incluye una etiqueta de dominio, el
`user_id` y el ORCID, de modo que un ciphertext movido a otra fila no se
descifra. El sobre versionado es `v1.<iv>.<tag>.<ciphertext>` en base64url.

Dos índices únicos parciales impiden que haya más de un vínculo activo por
usuario y que dos usuarios activos compartan el mismo ORCID. Una fila revocada
conserva la procedencia y deja de reservar tanto el usuario como el iD: el mismo
ORCID puede volver a vincularse con una nueva autorización.

## Escritura de obras

`lib/orcid/works.ts` construye el cuerpo `application/vnd.orcid+json` y llama a:

- `POST /v3.0/{orcid}/work` para crear una obra;
- `PUT /v3.0/{orcid}/work/{put-code}` para actualizarla;
- `DELETE /v3.0/{orcid}/work/{put-code}` para retirarla.

Reglas aplicadas:

- El ORCID y el token provienen del vínculo guardado; nunca del cliente.
- La entrada se normaliza y se valida antes de la petición: título, tipo,
  año/mes/día, URL HTTP(S) y DOI con forma válida.
- La visibilidad se decide en el servidor: `public` solo si la propuesta es
  pública y tiene consentimiento; en cualquier otro caso `private`.
- Un `401`/`403` se devuelve como `unauthorized`; nunca se reintenta a ciegas.
- El `put-code` se lee del encabezado `Location` de un `201` y se persiste. Si
  una actualización no devuelve `Location`, se conserva el `put-code` conocido.

`POST /api/v1/orcid/works/{proposalId}` exige sesión, misma origen y rate limit.
Solo sincroniza propuestas publicadas del propio usuario y solo si el alcance
concedido incluye `/activities/update`.

## Invitaciones de coautoría

- `POST /api/v1/orcid/coauthor-invitations` crea una invitación para una obra
  publicada del usuario. Acepta correo y nombre; el correo se guarda para que el
  propietario sepa a quién invitó.
- La respuesta incluye una sola vez `token` e `invitePath`.
- `GET /api/v1/orcid/coauthor-invitations?proposalId=...` lista las
  invitaciones del propietario.
- `POST /api/v1/orcid/coauthor-invitations/claim` exige sesión, misma origen y
  un ORCID autenticado activo. Asocia ese ORCID a la invitación y registra el
  consentimiento con la fecha.
- La página pública `/portal/invitaciones/orcid/{token}` muestra la obra, el
  correo enmascarado y el estado, y pide iniciar sesión para confirmar.

TAMV **no envía correos**: no hay proveedor configurado. El propietario debe
copiar el enlace y entregarlo por un canal que controle. Esto es una brecha
declarada frente al criterio de repositorios que pide contactar a los coautores
por correo.

Una invitación confirmada acredita consentimiento de una identidad ORCID
autenticada, no autoría previa, empleo ni revisión por pares.

## Lectura pública

`lib/orcid/public-record.ts` consulta `pub.orcid.org` con `fetch` inyectable,
timeout y límites. Devuelve un resumen acotado o un motivo cerrado
(`invalid_orcid`, `not_found`, `unavailable`, `invalid_response`). No se usa para
marcar un perfil como verificado y no se ha cableado todavía a la edición del
perfil: esa conexión sigue pendiente.

## Exportación descendente

`GET /api/v1/exports/research` incluye un arreglo `author` por publicación
cuando existe un ORCID. Si la cuenta tiene una conexión OAuth activa, se exporta
ese iD y se marca con `"tamv:authenticated": true`; sin conexión se exporta el
iD declarado con `"tamv:authenticated": false`. Un iD declarado en el perfil
nunca se eleva a autenticado por el hecho de existir ni por compartir perfil con
un ORCID autenticado distinto.

Los coautores con invitación confirmada se incluyen con su ORCID autenticado.
El exporte sigue siendo de metadatos: no deposita ni certifica los materiales.

## Visualización del iD

`components/orcid/orcid-id-badge.tsx` sigue las guías de visualización de ORCID:

- el iD siempre enlaza a `https://orcid.org/<id>`;
- el icono verde es el SVG oficial servido desde
  `public/orcid-id-icon.svg` (descargado de
  `https://orcid.org/assets/vectors/orcid.logo.icon.svg`), sin recrearlo ni
  recolorearlo;
- un iD declarado nunca se muestra como autenticado: lleva el sufijo local
  `(sin autenticar)` / `(unauthenticated)` y no lleva el icono verde;
- un iD inválido se marca como tal y no se enlaza como si fuera válido.

## Frontera de seguridad

- Los valores reales viven en el entorno de ejecución o en `.env.local`, que
  está ignorado por git.
- `.env.example` documenta los nombres con valores vacíos; no contiene
  credenciales.
- Las rutas no registran ni serializan tokens, códigos, verificadores ni
  secretos. Las respuestas y redirecciones solo llevan un resultado acotado.
- Las rutas sensibles usan misma origen, sesión y rate limiting cuando está
  habilitado.
- Los tokens de escritura no se aceptan desde el cliente ni se incluyen en
  exportaciones.
- Si un secreto se expone fuera del entorno previsto, debe rotarse en ORCID;
  borrarlo del árbol no lo invalida.
- La clave de cifrado no se rota automáticamente. Cambiarla sin volver a
  vincular impide descifrar los tokens existentes; el flujo de desconexión
  sigue borrando los ciphertexts en local.

## Limitaciones actuales

- No se ha completado un retorno real contra ORCID desde este entorno, por lo
  que no hay evidencia externa de que la URI registrada coincida.
- La Redirect URI registrada en la aplicación ORCID de producción apunta a la
  raíz del sitio, no a `/api/v1/orcid/oauth/callback`. Mientras no se corrija en
  <https://orcid.org/developer-tools>, el retorno real fallará.
- No hay credenciales sandbox ni aprobación de `/activities/update`; la escritura
  de obras y el `put-code` están implementados y probados con respuestas
  simuladas, no contra el registro real.
- No hay proveedor de correo: las invitaciones de coautoría no se envían por
  email.
- No se ha aplicado `0023_orcid_repository.sql` sobre una base real en este
  entorno.
- La lectura de `pub.orcid.org` no está conectada a la edición del perfil.
- El perfil de investigación conserva su estado declarado; el vínculo OAuth es
  una señal separada y acotada.

## Pruebas y puertas

- `tests/orcid-config.test.mjs` cubre configuración ausente, parcial, inválida,
  redirect inseguro, URL de autorización pegada por error, loopback explícito,
  sandbox/producción, alcances y no filtración del secreto en el estado.
- `tests/orcid-oauth.test.mjs` cubre claves, AES-256-GCM, AAD, manipulación del
  sobre, TTL, unicidad y dominio del state, URL de autorización, validación de
  la respuesta del token, canje por cuerpo, refresco, revocación remota y
  ausencia de tokens en rutas y redirecciones.
- `tests/orcid-works.test.mjs` cubre normalización, cuerpo ORCID, `POST`/`PUT`/
  `DELETE`, lectura de `put-code` y rechazo de respuestas no conformes.
- `npm run env:check` comprueba que las variables usadas están documentadas.
- `npm run security:secrets` comprueba que no hay credenciales de alta confianza
  en archivos versionados.

La matriz de cumplimiento CSP, con lo verificado, lo declarado y lo ausente,
está en [`orcid-csp-readiness.md`](./orcid-csp-readiness.md).
