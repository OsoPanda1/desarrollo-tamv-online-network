# Isabella: modelo unificado (v1)

Estado: implementado en `feat/docker-latido-isabella`. Verificación al cierre de este documento: pruebas de cliente y de rutas en Node, pruebas del sidecar en Python, validación de Compose. **No se construyeron imágenes Docker ni se ejecutó la aplicación con Postgres en el entorno de desarrollo**; ver "Pendiente de verificación".

## Decisión: un solo runtime

Isabella tenía tres piezas con nombres parecidos. Se unifican así:

| Pieza | Ubicación | Rol en el modelo unificado |
| --- | --- | --- |
| **ISA-API (runtime único)** | `lib/isabella/*` | Único punto de ejecución. Monta `/api/v1/isabella/*`, es fail-closed y carga el corpus desde `data/isabella/`. |
| **LATIDO-G (sidecar)** | `services/latido-g/` | Módulo Python de simulación zero-order y gobernanza criptográfica. Se ejecuta como servicio interno y lo llama `lib/isabella/latido.ts`. |
| **Terminus V6 (referencia)** | `services/isabella/` | Copia vendoreada del repo `isabella-version-terminus-v6` (96ce0f0). **No la importa ningún módulo de la aplicación** y no es parte del build de Next (`tsconfig` la excluye). Se conserva como referencia para migrar capacidades una por una. |

### Por qué no fusionar Terminus completo en `lib/isabella`

- Terminus tiene ~1.950 archivos y una arquitectura distinta (servicios, Postgres propio, migraciones de otro esquema). Copiarlo dentro de `lib/` duplicaría código en el build de Next y sumaría riesgo sin probar cada parte.
- LATIDO-G es Python con dependencias numéricas y criptográficas. Reescribirlo en TypeScript cambiaría la criptografía (Ed25519, ChaCha20-Poly1305, Merkle) y pondría en riesgo su validación. Como sidecar conserva sus 14 pruebas originales intactas.
- La opción elegida es la de menor riesgo y da un punto único de entrada, que es lo que pide "un solo modelo" en términos operativos.

### Qué no se integró

- **Promoción y firma de cadena por HTTP**: `Promoter.promote` necesita llaves de firmantes y una cadena de validadores. Esas operaciones no se exponen en red; quedan en proceso, bajo control del operador.
- **Envío de alertas (`timeup`)**: el sink SMTP y HTTP existe, pero no se probó contra un servidor real. No se activa desde la API.
- **Cuatro federaciones adicionales**: el titular no las ha definido. `config/federations.json` declara `pending_definition_count: 4` y no se activan.
- **"Triple capa" del sobre cifrado** y **"Hyper Core Turbo"**: sin especificación del titular. El sobre de LATIDO-G es una interpretación propia y así está declarado.

## Superficie de la API

Todas las rutas usan el mismo token interno que el resto de ISA-API (`TAMV_INTERNAL_API_TOKEN`, al menos 32 caracteres). Sin token configurado responden 503; con token incorrecto, 401.

| Método | Ruta | Descripción |
| --- | --- | --- |
| GET | `/api/v1/isabella/latido/status` | Estado del sidecar (`/healthz`). 503 `LATIDO_G_NOT_CONFIGURED` si falta `LATIDO_G_URL` o `LATIDO_G_TOKEN`. |
| POST | `/api/v1/isabella/latido/toy-run` | Simulación de la tarea de referencia. Cuerpo: `{"steps": 1..500, "seed": 0..2147483647}`. Devuelve pérdida inicial y final, hash del estado y `replay_exact`. |

## Seguridad del cliente

- Solo `http:` o `https:`. Se acepta `http:` únicamente hacia hosts internos de un solo segmento (nombres de servicio de Compose), `localhost` o `127.0.0.1`. Las literales IPv6 exigen https.
- `redirect: "error"`: el token no se reenvía a otro destino.
- Timeout de 5 s; respuesta acotada a 64 KiB.
- Los errores del upstream se normalizan (`LATIDO_G_UNAVAILABLE`, `LATIDO_G_TIMEOUT`, `LATIDO_G_BAD_RESPONSE`, ...). El cuerpo del upstream no llega al cliente.
- Una respuesta con `auto_deploy !== false` se rechaza: LATIDO-G nunca declara despliegue automático.

## Pruebas

- `tests/isabella-latido-client.test.mjs` (6): fail-closed, validación de esquema de URL, token en cabecera, sin redirecciones, normalización de errores, rutas con token interno.
- `services/latido-g/tests/` (20 en total): 14 originales (zo_c8, ledger, governance, timeup, envelope) y 6 nuevas del servidor HTTP (salud, fail-closed, token incorrecto, límites de entrada, replay determinista, 404).
- Prueba de extremo a extremo local: sidecar real en `127.0.0.1:8091` llamado desde el cliente TypeScript con `fetch` real. `loss_initial` = 3.828791618347168, igual al de `validation_report.json`; `replay_exact` = true.

## Pendiente de verificación

1. Construir `services/latido-g` y la raíz con Docker (`docker build`) y levantar `docker compose up`. El daemon no estaba disponible en el entorno de desarrollo.
2. Aplicar migraciones en staging en dos pasos: plan (`docker compose run --rm web node scripts/db-migrate.mjs`) y luego `--apply --plan-digest <digest>` y probar `/api/v1/isabella/latido/*` contra el stack levantado.
3. Ejecutar `pnpm typecheck` y `pnpm build` con dependencias instaladas. Aquí no hay `node_modules` ni red para instalarlas.
4. Revisar con el titular las decisiones de la sección "Qué no se integró".
