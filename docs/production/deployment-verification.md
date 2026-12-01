# Verificación de despliegue

`scripts/verify-deployment.mjs` comprueba que un despliegue de TAMV Online
Network sirve el commit esperado y responde en sus superficies públicas. No es
una auditoría de seguridad, una prueba de penetración ni una certificación.

## Qué comprueba

| Comprobación | Fuente | Criterio |
|---|---|---|
| Evidencia de build | `GET /build-evidence.json` | `schemaVersion: 1`, `status: generated`, `algorithm: SHA-512`, digest de 128 hex, `commitSha` igual al esperado y `environment: production` |
| Liveness | `GET /api/health` | HTTP 200 con `status: "ok"` |
| Readiness | `GET /api/health/ready` | HTTP 200 `ready` o HTTP 503 `not_ready` (aviso, no fallo, salvo `--require-ready`) |
| Superficies | `/`, `/gobernanza`, `/arquitectura`, `/arquitectura/cuantica`, `/isabella`, `/estandar`, `/auditoria-creator`, `/soberania-digital` | HTTP 200 |

## Uso

```bash
# Comprobación en vivo contra la URL oficial
npm run deploy:verify

# Contra otra URL y otro commit
node scripts/verify-deployment.mjs --url https://staging.example --expect-commit <sha>

# Exigir readiness real (falla si la base de datos no está configurada)
node scripts/verify-deployment.mjs --require-ready

# Sellar la evidencia versionada (sólo escribe si todo pasa)
npm run deploy:verify:write

# Validar la evidencia versionada sin red
npm run deploy:verify:check
```

## Evidencia versionada

`npm run deploy:verify:write` escribe
`docs/production/deployment-verification.json` sólo cuando todas las
comprobaciones pasan. El registro incluye:

- `schema`: `tamv-deployment-verification/v1`;
- `generatedAt`: instante de la observación;
- `baseUrl` y `expectedCommit`;
- `summary` con total, aprobadas, avisos y fallos;
- `checks` con el detalle de cada comprobación;
- `scope`: límites explícitos de lo observado.

`pnpm deploy:verify:check` valida el registro sin red: esquema, HTTPS, SHA
completo, mínimo de comprobaciones, `build-evidence`, `liveness`, portada,
readiness concluyente y `summary.ok`. CI ejecuta esta validación, de modo que un
registro incompleto o manipulado no puede pasar.

## Cómo lo lee el marcador

El control D8 del marcador (`Despliegue de producción verificado`, 2 puntos)
pasa a `verificado` sólo si el registro existe y valida. Si el registro falta o
es inválido, el control vuelve a `desconocido` o `declarado`. El detalle publica
URL, commit y fecha para que el lector sepa exactamente qué se observó.

## Límites

- La evidencia es una **observación puntual**, no una garantía de disponibilidad
  futura ni una re-verificación en cada build.
- El registro puede quedar por detrás de `HEAD`: se refiere al commit que se
  verificó, no al árbol actual.
- Un resultado correcto no demuestra que la base de datos esté migrada, que las
  alertas funcionen ni que exista aprobación legal de cobro.
- `--require-ready` es la única forma de convertir el 503 de readiness en fallo.
  Sin esa bandera, un despliegue sin base de datos se reporta como aviso.
