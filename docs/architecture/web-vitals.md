# Native Core Web Vitals

Estado: **implementado en código; no verificado contra una base de datos real**.
La migración `0022_web_vitals.sql` está versionada, pero no se ha aplicado porque
este entorno no tiene `DATABASE_URL`. Hasta aplicarla y recibir muestras, la vista
`/atlas` declara `not_ready` o `not_configured`; no muestra cifras inventadas.

## Qué se mide

El navegador reporta las cinco métricas estándar mediante `useReportWebVitals`:

| Métrica | Bueno | Mejorable | Deficiente |
| --- | --- | --- | --- |
| TTFB | ≤ 800 ms | ≤ 1800 ms | > 1800 ms |
| FCP | ≤ 1800 ms | ≤ 3000 ms | > 3000 ms |
| LCP | ≤ 2500 ms | ≤ 4000 ms | > 4000 ms |
| INP | ≤ 200 ms | ≤ 500 ms | > 500 ms |
| CLS | ≤ 0.1 | ≤ 0.25 | > 0.25 |

El servidor **recalcula** la calificación a partir del valor numérico. No confía en
un `rating` enviado por el cliente.

## Consentimiento y privacidad

`<WebVitalsReporter />` solo se monta dentro de la rama
`process.env.NODE_ENV === "production" && consent === "accepted"` de
`components/privacy/analytics-consent.tsx`. Antes de aceptar no se envía ningún
beacon. Al revocar, el componente se desmonta y la página se recarga.

Cada muestra guarda únicamente:

- nombre de la métrica;
- valor numérico;
- calificación recalculada;
- tipo de navegación (opcional);
- ruta **sin** query string ni fragmento;
- idioma (`es`/`en`);
- fecha de creación.

No se guarda IP, agente de usuario, identificador de sesión, identificador de
cuenta ni URL completa. La ingesta rechaza rutas con `?` o `#`.

## Endpoints

- `POST /api/telemetry/vitals` — beacon anónimo. Exige mismo origen (o navegación
  same-site), límite de 120 envíos por IP cada 10 minutos, cuerpo JSON de hasta
  2 KB y validación estricta. Sin `DATABASE_URL` responde `204` y descarta la
  muestra para no romper previews. Si la tabla no existe responde
  `503 storage_unavailable` sin filtrar texto del driver.
- `GET /api/telemetry/vitals/summary` — percentil 75 de 28 días por métrica,
  agregado y público. Se cachea 60 s en el servidor y en el borde. Devuelve
  `not_configured` sin base de datos y `not_ready` si falta la migración.

## Operación

1. Revisar identidad de la base, migraciones pendientes y respaldo restaurable.
2. Ejecutar `npm run db:migrate:plan` y confirmar el digest.
3. Aplicar con `npm run db:migrate:apply -- --plan-digest=<digest>`.
4. Comprobar `GET /api/telemetry/vitals/summary` y la sección de observabilidad
   de `/atlas`.

La tabla no tiene purga automática. La ventana de consulta es de 28 días; la
retención física debe definirse antes de operar a escala y documentarse aquí.
