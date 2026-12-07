# Docker: guía operativa (v1)

Archivos:
- `Dockerfile` (raíz): imagen de la aplicación Next.js. Etapas `deps`, `build`, `prod-deps`, `runtime`. Usuario `tamv` (uid 10001).
- `services/latido-g/Dockerfile`: sidecar Python. Etapas `base`, `test` (ejecuta la suite) y `runtime`. Usuario `latido` (uid 10001).
- `docker-compose.yml`: Postgres 16, `latido-g` (solo red interna) y `web` (publicado en `127.0.0.1:3000`).
- `.dockerignore` en la raíz y en `services/latido-g/`: excluyen `.env*`, `.git`, `tests`, `services/` y cachés. De `docs/` solo se incluyen `docs/encyclopedia` y `docs/evidence`, que la app lee desde disco en runtime.

## Arranque local

1. Crear `.env` (no versionado) con, como mínimo:
   - `POSTGRES_PASSWORD`: obligatoria para compose. Usa hexadecimal (`openssl rand -hex 24`): se inserta sin codificar en `DATABASE_URL`, así que no admite `/ # ? @ : %` ni espacios.
   - `LATIDO_G_TOKEN`: obligatoria, al menos 32 caracteres.
   - Las variables de la aplicación que correspondan (ver `.env.example`).
2. Levantar el stack: `docker compose up -d --build`.
3. Migrar en dos pasos: primero el plan `docker compose run --rm web node scripts/db-migrate.mjs` (imprime `Plan digest`); después aplicar ese plan revisado con `docker compose run --rm web node scripts/db-migrate.mjs --apply --plan-digest <digest>`.
4. Verificar: `curl -fsS http://127.0.0.1:3000/` y `curl -fsS -H "Authorization: Bearer $TAMV_INTERNAL_API_TOKEN" http://127.0.0.1:3000/api/v1/isabella/latido/status`. Usa `TAMV_INTERNAL_API_TOKEN`, no `LATIDO_G_TOKEN`.

Compose falla cerrado si falta un secreto obligatorio; `docker compose config -q` lo valida sin levantar nada.

## Pruebas de las imágenes

- Sidecar: `docker build --target test -t tamv/latido-g:test services/latido-g`.
- Aplicación: `pnpm test` (suite Node) y `pnpm typecheck`. La imagen de la app no ejecuta pruebas al construir.

## Reglas de seguridad aplicadas

- Ningún secreto se copia a la imagen ni aparece en `ENV`/`ARG`. El contrato lo verifica `tests/docker-contract.test.mjs`.
- LATIDO-G no publica puertos al host; solo `expose: 8080` en la red de compose.
- Contenedores con `cap_drop: [ALL]` y `no-new-privileges`. El sidecar corre con sistema de archivos de solo lectura y `tmpfs` en `/tmp`.
- Los puertos publicados se enlazan a `127.0.0.1`. Para exponer la aplicación hay que poner un proxy TLS delante; no se hace desde compose.

## Límites conocidos

- La imagen de la aplicación usa `next start` sobre el árbol completo de dependencias de producción. Es más grande que un build `standalone`; no se cambió `next.config.mjs` para no alterar el despliegue en Vercel.
- `pnpm install` depende de `packageManager` (pnpm 12.16.1) vía `corepack`. Si la versión no está disponible en el registro del build, fijarla en el Dockerfile.
- No se ha construido ninguna imagen en el entorno donde se escribió este cambio (el daemon de Docker no estaba disponible). Ver `docs/architecture/isabella-unified-model.md`, sección "Pendiente de verificación".
