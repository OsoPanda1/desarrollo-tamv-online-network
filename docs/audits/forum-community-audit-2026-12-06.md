# Auditoría del foro y la comunidad TAMV Online (2026-12-06)

Estado: **auditoría de código de solo lectura**. No ejecuté la aplicación, no tuve base de datos ni navegador. Lo que aquí se llama "funcional" significa que el código existe, está cableado y tiene pruebas de contrato o puras. No significa que funcione en producción ni en navegador.

Rama revisada: `feat/comunidad-foro-permisos` en el commit `2a521ad`.

## 1. Veredicto

| Superficie | Estado | Qué falta para decir "funcional" |
|---|---|---|
| Foro: leer, crear, responder, buscar, filtrar | **Funcional en código** | Aplicar migraciones y probar en navegador con base de datos |
| Foro: reglas y categorías (`/foro/reglas`) | **Funcional** | Revisión editorial de las normas |
| Foro: reportes y cola de moderación | **Funcional en código** | Aplicar migración 0020, probar la resolución con datos reales |
| Foro: adjuntos | **Funcional en código** | Aplicar migración 0021, probar subida y descarga en navegador |
| Comunidad (`/comunidad`) | **Funcional** (lectura) | Nada crítico |
| Proponer proyecto (`/comunidad/proponer`) | **Parcial** | Lleva a un formulario externo de GitHub Issues. No guarda ni da seguimiento dentro de la plataforma |
| Colaboración (`/portal/colaboracion`, GitHub) | **No funcional todavía** | Según la propia documentación del piloto: migración no aplicada, webhook no instalado, sin aceptaciones CLA reales, verificación en navegador pendiente |
| Privacidad: exportar o borrar contenido del foro | **Falta** | Nada en la exportación ni el borrado de cuenta incluye el foro |
| Documentación para desarrolladores del foro | **Parcial** | La API de escritura no está documentada fuera del código |
| Pruebas de extremo a extremo | **Falta** | Solo hay pruebas de contrato y puras; ninguna recorre `/foro` ni `/comunidad` en navegador |

Conclusión: el foro está completo en código. Lo que impide llamarlo funcional para usuarios es la aplicación de migraciones y la verificación en navegador. La parte de colaboración con GitHub no está lista, y lo dice su propia documentación.

## 2. Superficies para usuarios

### 2.1 Navegación y entrada
- `components/tamv-app-shell.tsx` enlaza `/comunidad` y `/foro`. `components/shared/tamv-vertical-switch.tsx` también. Verificado.
- `/sign-in?next=%2Fforo` y `/sign-up?next=%2Fforo` están en la página del foro para visitantes anónimos. Verificado en código.

### 2.2 Foro (`/foro`, `/foro/[id]`)
- Lectura pública. La lista usa paginación por desplazamiento con tope de 100 000, búsqueda por `q` en el servidor, y filtro por categoría. Verificado en `app/api/forum/topics/route.ts`.
- Crear tema: límites de título, cuerpo y categoría, y máximo 5 por hora. Verificado.
- Responder: máximo 20 por hora, adjuntos incluidos. Verificado.
- Eliminar el propio contenido (autor) y moderación de temas y respuestas (moderador). Verificado.
- Reportar: botón en tema y respuesta, excepto el propio contenido. Verificado.
- **Sin notificaciones.** Nadie se entera de una respuesta a su tema ni del resultado de un reporte. No hay código de notificaciones en `components/forum`, `lib/forum` ni `app/api/forum`.

### 2.3 Reglas (`/foro/reglas`)
- Renderiza `FORUM_RULES`, `FORUM_CATEGORY_POLICY`, `FORUM_REPORT_REASONS` y `FORUM_LIMITS` desde `lib/forum/policy.ts`. Las reglas no pueden divergir de la API.
- El texto de las normas no ha pasado revisión editorial ni legal.

### 2.4 Moderación (`/portal/moderacion/foro`)
- Protegida con `requireModeratorPage`. Verificado.
- Incluye cola de reportes abiertos, moderación de temas y moderación de respuestas por tema (vía `/api/forum/moderation`). Verificado.
- Ocultar contenido exige justificación de al menos 10 caracteres en servidor y en cliente.

### 2.5 Colaboración (`/portal/colaboracion`)
- Protegida con `requireUser`. Verificado.
- Rutas de GitHub: OAuth con PKCE, webhook con HMAC `sha256` y comparación `timingSafeEqual`. Verificado en `lib/collaboration/github-webhook.ts`.
- **Estado real según la documentación del piloto** (`docs/collaboration/piloto.md`): la migración `0008` no está aplicada, el webhook no está instalado, no hay aceptaciones CLA de personas reales, y la verificación en navegador con PostgreSQL sigue pendiente. Esto no es un defecto de código: es un estado operativo que no debe presentarse como activo.

### 2.6 Propuestas de proyecto (`/comunidad/proponer`)
- El botón abre `https://github.com/OsoPanda1/.../issues/new?template=community-project-submission.yml` en una pestaña nueva.
- Requiere cuenta de GitHub, no de TAMV. Eso es una decisión, pero debe quedar explícita en la página.
- No hay seguimiento de estado dentro de TAMV.

### 2.7 Cuenta y privacidad
- `app/api/account/` solo tiene `consent`. **No existe exportación ni borrado de los datos del foro** (temas, respuestas, reportes, adjuntos). Esto es un hueco para cualquier obligación de datos personales.

## 3. Superficies para desarrolladores

### 3.1 Documentación
- `docs/architecture/community-forum-moderation.md` describe permisos, reportes, adjuntos y estado de migraciones.
- `docs/community/README.md` tiene "Primeros pasos para mantenedores".
- **Falta** documentación de las rutas de escritura del foro (`POST /api/forum/topics`, respuestas, reportes, adjuntos, `PATCH` de reportes). `public/openapi.yaml` solo cubre lectura pública y la descarga de adjuntos, por diseño. Sin esa documentación, un desarrollador externo tiene que leer el código para saber los códigos de error 409, 429 y 503.

### 3.2 Configuración
- `GITHUB_REPOSITORY_OWNER` se usa en cuatro lugares de `app/api/v1/collaboration/`. **No está en `.env.example`**, solo aparece `TAMV_COLLAB_STAGING_REPOSITORY_OWNER`. Un despliegue nuevo no sabría que la variable existe. Revisar qué ocurre cuando falta.
- Las demás variables de colaboración (`GITHUB_OAUTH_CLIENT_ID`, `GITHUB_OAUTH_CLIENT_SECRET`, `GITHUB_TOKEN`, `GITHUB_WEBHOOK_SECRET`, `APP_URL`, `BETTER_AUTH_URL`) sí están en `.env.example`.

### 3.3 Migraciones
- Hay **dos archivos con prefijo `0016`** (`0016_community_forum_moderation.sql`, `0016_orcid_oauth.sql`) y **dos con `0017`** (`0017_encyclopedia_private_content.sql`, `0017_forum_moderation_audit.sql`).
- El ejecutor (`scripts/db-migrate.mjs`) registra por nombre completo, así que no hay colisión. Pero la numeración confunde a quien lea el directorio y a cualquier herramienta que ordene por número.
- **No renombrar migraciones ya aplicadas**: el ledger guarda el hash. Para lo nuevo, usar el siguiente número libre.
- Migraciones 0020 y 0021 de este trabajo están sin aplicar.

### 3.4 Límites de tasa
- Escrituras del foro: límites por hora calculados con conteos SQL dentro de la transacción. Verificado en temas, respuestas y reportes.
- **Sin límite explícito**: `app/api/v1/collaboration/github/oauth/start/route.ts` y `access-check/route.ts`. El arranque de OAuth es una superficie de abuso.
- **Sin cuota de almacenamiento por usuario** para adjuntos. El límite es por publicación (3 MiB), pero una cuenta puede crear muchas publicaciones. Los adjuntos viven en `bytea`, así que crecen la base de datos.

### 3.5 Pruebas
- 23 archivos de prueba tocan foro, colaboración, OAuth o migraciones. Son pruebas puras o de contrato sobre el código fuente.
- **No hay pruebas de navegador** para `/foro`, `/comunidad` ni `/portal/colaboracion`. Un fallo de cableado en la interfaz solo se vería en producción.
- Historial: Meticulous reportó "0 user flows evaluated" en ejecuciones anteriores, así que tampoco hay cobertura visual automática.

## 4. Seguridad: lo verificado y lo que falta

Verificado:
- Escrituras del foro exigen mismo origen y sesión.
- Moderación exige rol de moderador en servidor (`requireModeratorRequest`), no solo en la interfaz.
- Adjuntos: el tipo se decide por los bytes, no por la extensión. Se sirven con `Content-Disposition: attachment`, `nosniff` y CSP `sandbox`.
- Reportes: no revelan la identidad del reportante en la cola.
- Webhook de GitHub: firma HMAC verificada con comparación en tiempo constante.

Falta o es débil:
- Adjuntos sin antivirus ni revisión de contenido de PDF e imágenes.
- Descarga cacheada 5 minutos: un archivo ocultado puede seguir sirviéndose ese tiempo.
- Rutas de colaboración sin límite explícito (ver 3.4).

## 5. Plan priorizado

**P0: bloquea "funcional" para usuarios**
1. Aplicar migraciones `0020` y `0021` en un entorno de staging, con el procedimiento de `docs/database/`.
2. Recorrido manual en navegador con base de datos: crear tema con adjunto, responder, buscar, reportar desde otra cuenta, moderar, descargar. Registrar el resultado con fecha y SHA.
3. Agregar `GITHUB_REPOSITORY_OWNER` a `.env.example` y documentar su comportamiento cuando falta.

**P1: necesario antes de abrir el foro al público amplio**
4. Exportación y borrado de contenido del foro en la cuenta (temas, respuestas, reportes, adjuntos).
5. Documentar las rutas de escritura del foro para desarrolladores, con todos sus códigos de error.
6. Cuota de almacenamiento por usuario para adjuntos.
7. Límites explícitos en `github/oauth/start` y `access-check`.
8. Al menos una prueba de navegador (smoke) para `/foro` y `/comunidad`.
9. Decidir si las propuestas de proyecto se quedan en GitHub Issues o se guardan en la plataforma, y decirlo en la página.

**P2: mejoras de uso**
10. Notificaciones: respuesta a un tema propio y resultado de un reporte.
11. Revisión editorial y legal de `lib/forum/policy.ts` antes de publicar las reglas como vigentes.
12. Documentar el estado del piloto de colaboración en la página `/portal/colaboracion`, para que un usuario no crea que el flujo CLA está activo.

## 6. Límites de esta auditoría

- No se ejecutó ninguna prueba de navegador ni contra base de datos.
- No se revisó el contenido de producción ni las migraciones aplicadas en ninguna base.
- Las cifras de límites provienen del código actual de la rama, no de una configuración desplegada.


## Addendum — revisión de continuidad (2026-12-09)

Esta revisión conserva el veredicto previo como auditoría estática histórica: no debe interpretarse como prueba de ejecución en el SHA actual. El árbol actual incluye el módulo del foro y migraciones adicionales; antes de liberar debe comprobarse que el ejecutor de migraciones descubre todas las migraciones, resuelve correctamente la numeración histórica repetida y aplica los cambios en orden seguro. No renumerar ni modificar migraciones ya aplicadas sin una estrategia explícita de compatibilidad.

### Cambios de accesibilidad añadidos en la rama de revisión

- Se añade `components/shared/section-audio-guide.tsx`, un control de síntesis de voz local con botones de escuchar/repetir y detener, idioma español de México/inglés, estado accesible y fallback cuando la función no está soportada.
- Se integra en el componente compartido `PageIntro`, por lo que cubre las páginas que usan ese componente.
- Se agrega orientación específica al encabezado del foro y a la página de reglas.
- Se incorpora la bandeja de notificaciones: API privada `GET/PATCH /api/forum/notifications`, UI autenticada y creación transaccional de avisos para autores cuando alguien responde a sus temas. Requiere aplicar la migración `0026_forum_notifications.sql` antes de habilitar el código en un entorno desplegado.
- No se generan archivos de audio pregrabados; no se envía el texto a terceros. Las páginas sin `PageIntro` o sin integración explícita aún requieren inventario y cobertura adicional.

### Hallazgos que permanecen abiertos

1. **Pruebas E2E:** siguen siendo necesarias pruebas reales de navegador y base de datos. Las pruebas unitarias/contractuales no cubren por sí solas sesiones, cookies, adjuntos y flujos de moderación de extremo a extremo.
2. **Notificaciones:** esta rama añade notificaciones persistentes para nuevas respuestas a conversaciones propias, bandeja autenticada y marcado como leído. La notificación se inserta en la misma transacción que la respuesta. Las notificaciones por resolución de reportes y otras acciones de moderación siguen pendientes; el flujo nuevo necesita pruebas E2E con PostgreSQL.
3. **Privacidad y ciclo de vida:** revisar exportación y eliminación de cuenta para garantizar que el contenido del foro, adjuntos, reacciones y reportes cumpla la política de retención, trazabilidad y derechos aplicables. No borrar evidencia de moderación sin una política definida.
4. **Propuestas comunitarias:** el flujo de propuesta enlaza a GitHub Issues; no es un flujo persistente de propuestas dentro de TAMV.
5. **Despliegue:** no aplicar migraciones de producción ni declarar listo el release hasta disponer de DATABASE_URL configurada, backup probado, migraciones revisadas y verificación del SHA desplegado.
6. **Audio en todas las secciones:** la integración compartida cubre páginas que usan `PageIntro`; las demás rutas y componentes necesitan un inventario verificable antes de afirmar cobertura universal.

### Criterio de aceptación para declarar el foro operativo

- Anónimo: puede leer sólo contenido visible y reportar no está permitido sin sesión.
- Miembro autenticado: puede crear tema, responder en tema abierto, reaccionar, adjuntar formatos permitidos y reportar contenido ajeno, dentro de límites.
- Autor: puede retirar su propio contenido según política.
- Moderador autorizado: puede resolver reportes, ocultar/restaurar/retirar contenido, bloquear/desbloquear temas y registrar motivo.
- Usuario sin privilegios: no puede ejecutar acciones de moderación alterando manualmente peticiones HTTP.
- Datos: migraciones aplicadas de forma reproducible, restricciones/índices presentes, y consultas paginadas sin filtrar contenido oculto.
- Accesibilidad: controles utilizables con teclado y lector de pantalla; la falta de síntesis de voz no bloquea el acceso al contenido.

La auditoría sólo podrá elevar el estado a «verificado en producción» cuando esos criterios se hayan ejecutado en un entorno real y se adjunte evidencia asociada al commit desplegado.
