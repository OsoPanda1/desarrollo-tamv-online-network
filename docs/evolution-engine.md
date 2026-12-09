# Motor de evolución TAMV (Vercel)

Motor que descubre los repositorios de `GITHUB_OWNER`, los escanea con señales estáticas,
puntúa cada slot (render.3d, ui.visual, security.auth, perf.delivery) y registra decisiones.
Corre en Vercel: rutas de Next.js, Vercel Cron y PostgreSQL (`DATABASE_URL`). No usa Lovable,
Supabase ni Edge Functions.

## Estado de esta entrega

| Fase | Estado |
| --- | --- |
| 1. Datos y núcleo (`migrations/0025_evolution_engine.sql`, `lib/evolution-engine/`) | Implementada |
| 2. Observación: descubrimiento, escaneo y selección en `dry_run` | Implementada |
| Webhook firmado de GitHub que encola escaneos | Implementado |
| 3. Slots y CI en pull requests | Pendiente |
| 4. Absorción (rama + PR) | **No implementada.** Con `dry_run = false` el motor registra `absorb_not_implemented` y no escribe en GitHub |
| 5. Cron continuo y tope por ciclo | Cron diario implementado; tope por ciclo implementado |
| Rollback automático | Pendiente |
| 6. Puntaje v2 (contenido, Lighthouse, revisión por modelo) | Pendiente |

## Garantías

- Por defecto `dry_run = true`: calcula y registra decisiones, sin escribir en GitHub.
- El motor nunca hace push a `main`. Los tokens de GitHub son de solo lectura.
- Un candidato solo gana si pasa las puertas duras (sin `.env` versionado, seguridad >= 30),
  supera 60 puntos y supera al incumbente por el margen del slot.
- Todas las comparaciones de secretos son en tiempo constante. Los secretos cortos (< 32) fallan cerrado.
- `GET /api/evolution-engine/health` solo informa si cada secreto está `ok` o `missing` y si la
  base responde `ok` o `error`; nunca imprime valores ni el texto del driver. El webhook responde
  503 sin secreto configurado, 401 con firma inválida, 400 con JSON inválido y 413 si la carga
  excede 1 MiB.

## Variables de entorno (Vercel → Settings → Environment Variables)

| Variable | Uso |
| --- | --- |
| `DATABASE_URL` | PostgreSQL (ya existente en el proyecto) |
| `GITHUB_TOKEN_READ` | Token de grano fino, solo lectura (Contents, Metadata) |
| `GITHUB_OWNER` | Opcional. Por defecto `OsoPanda1` |
| `EVOLUTION_MASTER_REPO` | Opcional. Por defecto `desarrollo-tamv-online-network` |
| `GITHUB_WEBHOOK_SECRET` | Secreto del webhook, al menos 32 caracteres |
| `EVOLUTION_ADMIN_KEY` | Clave para el ciclo manual, al menos 32 caracteres |
| `CRON_SECRET` | Vercel la envía como `Authorization: Bearer`, al menos 32 caracteres |

Generar cada secreto: `openssl rand -hex 32`. Nunca comitearlos.

## Orden de despliegue

1. Migración en staging: `pnpm db:migrate` (plan), luego `pnpm db:migrate --apply --plan-digest <digest>`.
2. Configurar variables en Vercel y desplegar la rama.
3. Verificar: `curl https://<dominio>/api/evolution-engine/health` debe devolver `"ok": true`.
4. Primer ciclo manual (sin escritura en GitHub):

   ```bash
   curl -X POST https://<dominio>/api/evolution-engine/cycle \
     -H "authorization: Bearer $EVOLUTION_ADMIN_KEY" \
     -H "content-type: application/json" -d '{"discover": true}'
   ```

5. Revisar `evo_decisions` y `evo_audit_log`. Ajustar pesos en `evo_capabilities` si el ranking no coincide con tu criterio.
6. Webhook en cada repo (una vez):

   ```bash
   gh api repos/OsoPanda1/<REPO>/hooks -f name=web -F active=true \
     -f config[url]=https://<dominio>/api/evolution-engine/webhook \
     -f config[content_type]=json -f config[secret]=$GITHUB_WEBHOOK_SECRET \
     -f "events[]=push"
   ```

## Cron

`vercel.json` programa `/api/cron/evolution-engine` todos los días a las 06:00 UTC.
Los cron jobs de Vercel dependen del plan; en Hobby solo se permite una ejecución diaria.

## Pruebas

```bash
node --experimental-strip-types --test tests/evolution-engine.test.mjs
```

Las pruebas cubren señales, puntajes, reglas de selección, tope por ciclo, firmas, ciclo
deshabilitado, modo dry-run y fallos de trabajos. No cubren la migración contra PostgreSQL real
ni las rutas HTTP; eso requiere un despliegue en staging.
