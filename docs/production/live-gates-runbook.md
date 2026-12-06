# Gates vivos pendientes para producción

**Estado:** checklist operativo. Este documento no es evidencia de que un gate haya pasado.
**Corte:** 4 de diciembre de 2026. Candidato: el SHA que se fije al iniciar este gate; no se reutiliza un commit anterior como si estuviera validado. Evidencia de despliegue observada: `b062e18` (11/11 comprobaciones HTTP, con readiness en 503); no cubre el candidato. El gate de CI sigue bloqueado por facturación.
**Marcador asociado:** `npm run readiness:scorecard` (65 % verificado, 80 % techo condicional).

## Regla de decisión

El marcador solo cuenta como `verificado` lo que el repositorio puede probar de
sí mismo. Los 20 puntos clasificados como `desconocido` y los 15 clasificados
como `declarado` no se convierten en 100 % con documentación: exigen una
ejecución real sobre el commit candidato. **No se debe editar el marcador para
cambiar estados sin evidencia.** El objetivo de este runbook es reducir la
distancia con evidencia reproducible, no inflar el porcentaje.

## Resumen de gates

| Gate | Puntos | Estado actual | Evidencia requerida |
|---|---:|---|---|
| CI verde sobre el commit candidato | 4 | Bloqueado por facturación de GitHub | Run de CI en `success` para el SHA exacto |
| Secretos en gestor de plataforma | 2 | Desconocido | Lista de nombres en Vercel (sin valores) y health 200 |
| Migraciones aplicadas al entorno objetivo | 4 | Desconocido | Plan + digest + aplicación de `0016` |
| Restauración de backup probada | 2 | Desconocido | Simulacro con fechas y conteos |
| Errores y alertas en producción | 3 | Desconocido | Alerta de prueba recibida por el canal de guardia |
| Smoke test sobre staging | 3 | Desconocido | Salida JSON contra un staging identificado |
| Aprobaciones legales de cobro | 2 | Desconocido | Revisión firmada; banderas de cobro siguen apagadas |
| Runbook de rollback | 2 | Declarado | Simulacro de rollback con tiempo medido |
| Proceso de incidentes | 2 | Declarado | Contactos, guardias y escalado publicados |

## 1. CI en GitHub Actions

**Bloqueo observado:** los jobs no arrancan porque la cuenta está bloqueada por
facturación. No es un fallo del código: es ausencia de runner. Comprobación del
4 de diciembre de 2026 sobre `a56ac64`: los tres jobs se crean con 0 pasos
ejecutados.

1. El owner regulariza la facturación de GitHub o habilita un runner
   autohospedado.
2. Se relanza el workflow sobre el commit candidato.
3. Se conserva la URL del run y el SHA exacto.

Verificación:

```bash
gh run list --workflow=ci.yml --limit 5 --json databaseId,conclusion,headSha
```

Criterio: `conclusion = success` para el SHA desplegado, con los jobs
`Typecheck and production build`, `Production dependency audit` y
`GovCard unified Python tests` en verde.

## 2. Secretos del entorno de producción

Configurar en el gestor de secretos del proveedor (Production y Preview), nunca
en el repositorio:

| Nombre | Forma mínima |
|---|---|
| `DATABASE_URL` | Cadena PostgreSQL con SSL si el proveedor lo exige |
| `TAMV_RATE_LIMIT_SALT` | 32 caracteres o más, aleatorio |
| `BETTER_AUTH_SECRET` | 32 caracteres o más, aleatorio |
| `BETTER_AUTH_URL` | Origen HTTPS canónico, sin barra final |
| `ORCID_CLIENT_ID` | `APP-` + 16 caracteres |
| `ORCID_CLIENT_SECRET` | 20–256 caracteres |
| `ORCID_REDIRECT_URI` | `https://<host>/api/v1/orcid/oauth/callback` |
| `ORCID_TOKEN_ENCRYPTION_KEY` | 32 bytes en hex, base64url o base64 |

La URI de callback debe estar registrada exactamente en
<https://orcid.org/developer-tools>.

Criterio de verificación:

- `GET /api/health/ready` responde **200** con `database: "ok"` y
  `rateLimit: "ok"`.
- El panel de perfil muestra ORCID como configurado sin revelar secretos.
- La lista de variables se guarda redactada (solo nombres), nunca con valores.

## 3. Migraciones aplicadas al entorno objetivo

```bash
npm run db:preflight
npm run db:migrate
npm run db:migrate:apply -- --plan-digest <digest-de-64-caracteres>
```

Criterio: el plan incluye `0016_orcid_oauth.sql`, el digest coincide con el
plan fresco y la consulta de verificación confirma `orcid_oauth_states` y
`orcid_connections` con sus índices únicos parciales.

Evidencia a conservar: salida del plan, digest usado, fecha y consulta de
verificación sin datos personales.

## 4. Restauración de backup

1. Tomar un backup del entorno objetivo.
2. Restaurarlo en una base aislada.
3. Ejecutar `npm run db:preflight` contra la base restaurada.
4. Comparar conteos de tablas clave y confirmar que las migraciones constan.

Evidencia: fechas de inicio y fin, tamaño, conteos y resultado del preflight.
Un backup que nunca se restauró no cuenta como recuperación probada.

## 5. Errores y alertas en producción

1. Configurar un proveedor de errores o un canal de alertas con guardia.
2. Provocar un error controlado que no exponga datos.
3. Confirmar recepción, enrutado y tiempo de notificación.
4. Documentar el identificador de la alerta y el canal.

Criterio: una alerta real llega a una persona con guardia, no solo a un panel.

## 6. Smoke test sobre staging

1. Desplegar el commit candidato en un entorno de staging identificable.
2. Configurar las mismas variables que producción, con base y secretos de
   staging.
3. Ejecutar la verificación contra staging:

```bash
npm run deploy:verify -- --url https://<staging> --expect-commit <sha> --require-ready
node scripts/smoke-tamv-isabella.mjs
```

Criterio: build-evidence confirma el SHA, readiness responde 200 y el smoke test
termina sin errores.

## 7. Aprobaciones legales de cobro

Mantener las banderas de cobro apagadas hasta que exista revisión jurídica,
fiscal y de reembolsos firmada. La evidencia es el documento de aprobación, no
la existencia de la página de condiciones.

## 8. Rollback e incidentes

- Ejecutar un rollback en staging y medir el tiempo hasta que el smoke test
  vuelva a pasar.
- Publicar contactos de guardia, escalado y condición de parada inmediata.
- Registrar el simulacro con fecha, operador y resultado.

## 9. Evidencia de despliegue

Después de cada despliegue de producción:

```bash
npm run deploy:verify:write -- --url https://<host> --expect-commit <sha>
npm run readiness:scorecard
```

La evidencia es una observación puntual del SHA y de las rutas comprobadas. No
es una firma digital, no prueba CI y no sustituye el smoke test de staging.

## 10. Dependencias de producción

La alerta crítica `cross-spawn` (#30) quedó corregida el 4 de diciembre de 2026
con el override a `7.1.2`. `pnpm audit --prod --audit-level high` no reporta
vulnerabilidades conocidas en este corte. Repetir la auditoría en cada release:

```bash
pnpm audit --prod --audit-level high
```

## Qué no hacer

- No cambiar un estado del marcador de `declarado` o `desconocido` a
  `verificado` sin una ejecución reproducible.
- No versionar valores de secretos ni capturas con credenciales.
- No declarar producción validada mientras `/api/health/ready` responda 503.
- No declarar ORCID operativo sin un retorno real completado y registrado.
