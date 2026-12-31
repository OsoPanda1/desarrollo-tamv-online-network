# Activar Isabella con modelo real

**Estado del código:** conectado de punta a punta. Sin credenciales, Isabella responde en **modo local**
(`/api/isabella/ask`, extracción del corpus con fuentes citadas) y los caminos con modelo responden
`503 MODEL_NOT_CONFIGURED`; nunca fabrican una respuesta. Lo que falta es solo configuración.

| Camino | Qué necesita | Sin ello |
|---|---|---|
| `/api/isabella/ask`, `/search`, `/status` | nada (corpus local) | — |
| `/api/assistant` (chat del sitio, con herramientas) | Vercel AI Gateway: `AI_GATEWAY_API_KEY` (u OIDC con `TAMV_ISABELLA_ALLOW_VERCEL_OIDC=true`, en Vercel, con `TAMV_ISABELLA_MODEL`) | 503 `MODEL_NOT_CONFIGURED` |
| `/api/isabella/chat` (consola con sesión, gateway nativo gobernado) | **Gateway o `DEEPSEEK_API_KEY`** (si hay ambas, Gateway) + `TAMV_INTERNAL_API_TOKEN` (≥ 32) + sesión (`BETTER_AUTH_SECRET`, base de datos, correo) + compuerta M.U.O. (`MUO_*`) y consentimiento de política | 401 / 403 / 503 |

El gateway nativo (`lib/isabella/model/gateway.ts`) aplica LUMEN, redacción de secretos y auditoría con
cualquiera de los dos proveedores. `GET /api/isabella/status` indica `governedChatProvider`.
`/api/assistant` sigue exigiendo Gateway (usa herramientas del SDK de IA).

## Pasos (en el proyecto de Vercel real; secretos solo en sus variables, nunca en el repo)

1. Elige proveedor. **AI Gateway:** crea una clave con **presupuesto mensual y caducidad** y guárdala solo
   en el almacén de secretos del host como `AI_GATEWAY_API_KEY` (el contrato del repo prohíbe claves en
   `.env.example`); en Vercel puedes usar OIDC con las tres condiciones de la tabla. **DeepSeek:** crea
   una clave en la plataforma de DeepSeek con límite de gasto y guárdala como `DEEPSEEK_API_KEY`
   (opcionales `DEEPSEEK_MODEL`, `DEEPSEEK_MAX_TOKENS`). Cada mensaje con modelo consume saldo.
2. Genera el token interno: `openssl rand -hex 32` → `TAMV_INTERNAL_API_TOKEN`.
3. Define en Production (y Preview si quieres probar): `TAMV_INTERNAL_API_TOKEN`,
   `BETTER_AUTH_SECRET` (≥ 32), `DATABASE_URL`, `RESEND_API_KEY` + `AUTH_EMAIL_FROM`.
   Opcional: `TAMV_ISABELLA_MODEL` (por defecto `openai/gpt-5.4-mini`).
4. Redespliega y verifica **con los mismos valores** (`pnpm isabella:activate:check -- --live` con esas
   variables cargadas). `--live` hace una llamada real y mínima al proveedor elegido (≤ 16 tokens) y debe
   imprimir `LIVE OK`. Desde un entorno sin salida a Internet falla con `MODEL_UPSTREAM_ERROR`.
5. Humo contra la URL desplegada: `GET /api/isabella/status` → `governedChatProvider` distinto de `null`;
   inicia sesión y prueba `POST /api/isabella/chat` desde `/isabella/console`.

Si algo falla, el mensaje de error dice qué variable falta. Hasta que `LIVE OK` aparezca, no se debe
afirmar que Isabella usa un modelo.
