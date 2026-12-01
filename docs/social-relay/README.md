# TAMV Social Relay — Centro de publicación

## Ruta
El centro vive en `/portal/social-relay` y requiere una sesión válida de TAMV. Las publicaciones se filtran por propietario; no son públicas por defecto.

## Flujo
1. El usuario crea una publicación con título, texto, tipo, fuente HTTPS e imagen opcional.
2. El servidor valida la solicitud, calcula SHA-256 del documento canónico y el digest de la imagen, y asigna un ID `TAMV-PUB-...`.
3. Una transacción guarda la fuente, la revisión inicial, las diez adaptaciones y el evento de auditoría.
4. La edición crea una nueva revisión; las revisiones anteriores permanecen en el historial. En la interfaz y las acciones de distribución solo se exponen las adaptaciones de la revisión actual.
5. Cada versión actual puede copiarse, abrirse en su plataforma de destino, asociarse a evidencia o registrar una declaración manual.
6. La declaración manual no equivale a confirmación de la plataforma. No existe publicación automática en esta fase.

## Redes
Facebook, Instagram, Threads, TikTok, YouTube Shorts, Telegram, Reddit, LinkedIn, X y WhatsApp Channels.

Threads y X se limitan a 500 y 280 puntos de código, respectivamente; el conteo de X es aproximado y no aplica ponderación especial a URLs. Telegram se limita a 4096 caracteres. TikTok y YouTube reciben guiones nominales de 55 segundos, no un archivo de vídeo renderizado ni una medición garantizada de duración hablada. Cada adaptation conserva el enlace de fuente si este rebasa el límite, y su contador reflejará que la versión supera el límite: no debe tratarse como lista hasta editarla.

## Migración
La migración `0011_social_relay_publications.sql` crea:
- `social_relay_publications`: registro canónico actual.
- `social_relay_publication_revisions`: historial append-only de revisiones.
- `social_relay_versions`: una versión por red y revisión, vinculada a su revisión.
- `social_relay_events`: eventos de auditoría append-only.

En staging, revisar primero el destino y el plan de migración. Usar `pnpm db:migrate:plan` y aplicar exactamente el plan aprobado con `pnpm db:migrate:apply --plan-digest DIGEST`; después ejecutar las verificaciones habituales. No ejecutar una migración de producción sin comprobar el destino y el digest del plan.

## Conexiones externas
No se habilitan llamadas de publicación a redes en esta versión. En `.env.example` se documentan las variables opcionales de Facebook:
- `TAMV_SOCIAL_FACEBOOK_PAGE_ID`
- `TAMV_SOCIAL_FACEBOOK_PAGE_ACCESS_TOKEN`

La presencia de ambas solo indica configuración disponible. La API debe probarse con permisos válidos antes de considerar la red conectada. Los secretos se guardan exclusivamente en el gestor de secretos del servidor, nunca en el cliente ni en Git.

## Seguridad e integridad
- Mutaciones autenticadas y protegidas contra solicitudes cross-origin.
- Acceso por propietario; la base de datos valida la atribución de revisiones y eventos.
- Imágenes JPEG, PNG o WebP verificadas por firma, máximo 3 MiB, servidas de forma privada.
- Hash SHA-256 reproducible sobre campos canónicos de orden fijo y digest de imagen.
- Verificación del hash actual desde la interfaz.
- Límite de 30 registros por cuenta cada 24 horas.
- Ninguna acción de copiar o abrir una red se marca como publicación.

## Validación requerida antes de producción
Ejecutar `pnpm test`, `pnpm typecheck`, `pnpm build`; aplicar la migración en staging; crear una publicación de prueba; comprobar diez adaptaciones, hash, edición, aislamiento entre usuarios e imagen privada. La publicación automática requiere un adaptador oficial separado, credenciales verificadas, consentimiento y pruebas específicas por plataforma.
