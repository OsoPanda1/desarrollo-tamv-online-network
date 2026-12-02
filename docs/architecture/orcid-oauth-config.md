# Configuración ORCID: frontera de credenciales

- **Estado:** configuración y validación implementadas y probadas localmente.
- **Alcance:** lectura de credenciales OAuth de servidor, validación de forma y
  estado apto para health checks.
- **Fuera de alcance:** rutas OAuth, almacenamiento de tokens, canje de códigos,
  verificación de identidad y consultas a registros externos.
- **Fecha de corte:** 1 de diciembre de 2026.

## Por qué existe este módulo

El proyecto ya valida el formato y el dígito de control de un ORCID
(`lib/identifiers.ts`) y guarda el identificador como **declarado** en el perfil
de investigación. No consulta el registro externo y no acredita que el ORCID
pertenezca a la persona.

La integración OAuth con ORCID necesita un `client_id`, un `client_secret` y una
URI de retorno registrada. Esos valores son secretos de servidor. Este módulo
los carga desde el entorno y falla cerrado si la configuración está incompleta o
malformada, para que ninguna capa posterior construya una URL o canjee un código
con datos dudosos.

## Variables

| Variable | Obligatoria si ORCID está activo | Forma |
|---|---|---|
| `ORCID_CLIENT_ID` | Sí | `APP-` seguido de 16 caracteres alfanuméricos en mayúsculas. |
| `ORCID_CLIENT_SECRET` | Sí | 20–256 caracteres, sin espacios ni caracteres de control. |
| `ORCID_REDIRECT_URI` | Sí | URL absoluta HTTPS, sin credenciales ni fragmento. En desarrollo se puede aceptar HTTP solo en loopback con una opción explícita. |

Las tres se configuran juntas. Si faltan todas, la integración queda
deshabilitada; si falta una, la carga se rechaza.

## Uso

```ts
import { loadOrcidConfig, orcidConfigStatus } from "@/lib/orcid/config";

const result = loadOrcidConfig(process.env);
if (!result.ok) {
  // result.reason es "not_configured" o "invalid_config".
  // result.detail no contiene el secreto.
} else {
  // result.config.clientSecret solo debe usarse en el servidor.
}
```

`orcidConfigStatus(process.env)` devuelve únicamente
`{ configured: boolean, reason: "not_configured" | "invalid_config" | null }`.
Es apto para un health check porque no incluye el client id ni el secreto.

## Frontera de seguridad

- Los valores reales viven en el entorno de ejecución o en `.env.local`, que
  está ignorado por git.
- `.env.example` documenta los nombres con valores vacíos; no contiene
  credenciales.
- El módulo no registra, serializa ni devuelve el secreto en mensajes de error.
- No se copian credenciales a la memoria operativa, a la documentación
  versionada ni al corpus de Isabella.
- Si un secreto se expone fuera del entorno previsto, debe rotarse en el
  registro de aplicaciones de ORCID; borrarlo del árbol no lo invalida.

## Lo que todavía no está implementado

- No hay ruta de inicio de sesión ni callback OAuth de ORCID.
- No se almacenan access tokens ni refresh tokens.
- No se consulta `pub.orcid.org` ni `api.orcid.org` desde el código.
- No se cambia el estado `verificationStatus` del perfil de investigación.

Cualquier implementación posterior debe añadir estado anti-CSRF, PKCE, caducidad,
almacenamiento cifrado de tokens, revocación y pruebas de fallo. Hasta entonces,
la integración es configuración validada, no una identidad verificada.

## Pruebas y puertas

- `tests/orcid-config.test.mjs` cubre configuración ausente, parcial, inválida,
  redirect inseguro, loopback explícito y no filtración del secreto en el estado.
- `npm run env:check` comprueba que las variables usadas están documentadas.
- `npm run security:secrets` comprueba que no hay credenciales de alta confianza
  en archivos versionados.
