# ORCID OAuth: configuración, vínculo y revocación

- **Estado:** flujo implementado y probado localmente. No hay verificación
  externa contra ORCID en este entorno.
- **Alcance:** credenciales de servidor, state de un solo uso, PKCE, canje de
  código, almacenamiento cifrado de tokens, consulta de estado y revocación
  local/remota.
- **Fuera de alcance:** acreditar empleo o afiliación, publicar datos en el
  registro ORCID, convertir el perfil de investigación en `verified` y validar
  producción o staging.
- **Fecha de corte:** 2 de diciembre de 2026.

## Por qué existe este módulo

El proyecto ya valida el formato y el dígito de control de un ORCID
(`lib/identifiers.ts`) y guarda el identificador como **declarado** en el perfil
de investigación. Eso no acredita que el ORCID pertenezca a la persona.

La vinculación OAuth añade una prueba acotada: el usuario autorizó ese ORCID en
el registro y el servidor recibió un token para el alcance `/authenticate`. No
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

Las cuatro se configuran juntas para habilitar el flujo. Si faltan todas, la
integración queda deshabilitada. Si falta una o la forma es inválida, la capa de
servicio falla cerrada antes de construir una URL o canjear un código.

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

## Flujo

1. `POST /api/v1/orcid/oauth/start` exige misma origen y sesión. Crea un `state`
   aleatorio de 32 bytes, un verificador PKCE y guarda en
   `orcid_oauth_states` solo el hash SHA-256 del state ligado al verificador.
   Devuelve la URL de autorización y caduca a los 10 minutos.
2. El verificador viaja en la cookie HttpOnly `tamv_orcid_pkce`, con
   `SameSite=Lax`, nunca en la URL ni en el cuerpo de la respuesta.
3. `GET /api/v1/orcid/oauth/callback` exige la misma sesión, consume el state
   una sola vez, exige la cookie y canjea el código en
   `https://orcid.org/oauth/token` con `client_secret` y `code_verifier` en el
   cuerpo del formulario.
4. La respuesta del token se valida antes de guardarse: `access_token`,
   `token_type=bearer`, `expires_in`, alcance y un ORCID con dígito de control
   válido. El nombre público que devuelve ORCID no se conserva.
5. `GET /api/v1/orcid/connection` devuelve solo el resumen del vínculo: ORCID,
   estado, alcance, fechas, caducidad del acceso y si existe refresh token
   cifrado. Nunca devuelve tokens.
6. `POST /api/v1/orcid/disconnect` intenta revocar el token en
   `https://orcid.org/oauth/revoke` y después borra los ciphertexts en local.
   Si la revocación remota falla, la revocación local se completa igualmente y
   la respuesta lo declara con `remoteAttempted` y `remoteRevoked`.

## Almacenamiento

La migración `0016_orcid_oauth.sql` crea:

- `orcid_oauth_states`: hash del state, usuario, caducidad e índice de limpieza.
  El verificador PKCE no se guarda en la base de datos.
- `orcid_connections`: historial de vínculos con ORCID, estado `active` o
  `revoked`, alcance, ciphertexts de acceso y refresh, caducidad, fechas y
  motivo de revocación. Cada autorización crea una fila; revocar borra los
  ciphertexts y conserva el iD público y las fechas.

Los tokens se cifran con AES-256-GCM. El AAD incluye una etiqueta de dominio, el
`user_id` y el ORCID, de modo que un ciphertext movido a otra fila no se
descifra. El sobre versionado es `v1.<iv>.<tag>.<ciphertext>` en base64url.

Dos índices únicos parciales impiden que haya más de un vínculo activo por
usuario y que dos usuarios activos compartan el mismo ORCID. Una fila revocada
conserva la procedencia y deja de reservar tanto el usuario como el iD: el
mismo ORCID puede volver a vincularse con una nueva autorización.

## PKCE y state

ORCID no anuncia `code_challenge_methods_supported` en
`https://orcid.org/.well-known/openid-configuration`. La implementación envía
`code_challenge` y `code_verifier`; si ORCID los admite, el código queda ligado
al verificador. Si los ignora, el `state_hash` sigue incorporando el verificador
y el callback no puede completarse sin la cookie del navegador que inició el
flujo. No se afirma que ORCID haya validado PKCE.

El hash del state usa el dominio `TAMV-ORCID-OAUTH-PKCE-V1`, distinto del
dominio de GitHub, para que un state de una integración no se reutilice en la
otra.

## Frontera de seguridad

- Los valores reales viven en el entorno de ejecución o en `.env.local`, que
  está ignorado por git.
- `.env.example` documenta los nombres con valores vacíos; no contiene
  credenciales.
- Las rutas no registran ni serializan tokens, códigos, verificadores ni
  secretos. Las respuestas y redirecciones solo llevan un resultado acotado.
- Las rutas sensibles usan misma origen, sesión y rate limiting cuando está
  habilitado.
- Si un secreto se expone fuera del entorno previsto, debe rotarse en ORCID;
  borrarlo del árbol no lo invalida.
- La clave de cifrado no se rota automáticamente. Cambiarla sin volver a
  vincular impide descifrar los tokens existentes; el flujo de desconexión
  sigue borrando los ciphertexts en local.

## Limitaciones actuales

- No se ha completado un retorno real contra ORCID desde este entorno, por lo
  que no hay evidencia externa de que la URI registrada coincida.
- El `ORCID_REDIRECT_URI` local se corrigió el 3 de diciembre de 2026 a
  `http://localhost:3000/api/v1/orcid/oauth/callback` y se generó una
  `ORCID_TOKEN_ENCRYPTION_KEY` local. Sigue pendiente registrar esa URI exacta
  en <https://orcid.org/developer-tools>; si no está registrada, ORCID rechaza
  el retorno. El entorno de producción debe usar
  `https://<host>/api/v1/orcid/oauth/callback` con su propia clave y su propio
  secreto, y esa URI también debe estar registrada.
- No se consulta `pub.orcid.org` ni `api.orcid.org` después del canje.
- No se publican trabajos, afiliaciones ni otros datos en el registro ORCID.
- El perfil de investigación conserva su estado declarado; el vínculo OAuth es
  una señal separada y acotada.

## Pruebas y puertas

- `tests/orcid-config.test.mjs` cubre configuración ausente, parcial, inválida,
  redirect inseguro, URL de autorización pegada por error, loopback explícito y
  no filtración del secreto en el estado.
- `tests/orcid-oauth.test.mjs` cubre claves, AES-256-GCM, AAD, manipulación del
  sobre, TTL, unicidad y dominio del state, URL de autorización, validación de
  la respuesta del token, canje por cuerpo, revocación remota y ausencia de
  tokens en rutas y redirecciones.
- `npm run env:check` comprueba que las variables usadas están documentadas.
- `npm run security:secrets` comprueba que no hay credenciales de alta confianza
  en archivos versionados.
