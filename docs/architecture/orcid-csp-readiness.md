# ORCID CSP: preparación para Repository Systems

- **Categoría objetivo:** Repository Systems.
- **Estado:** preparación técnica en curso. **TAMV no es un ORCID Certified
  Service Provider y este documento no lo declara como tal.**
- **Fecha de corte:** 7 de diciembre de 2026.
- **Fuente de criterios:** [CSP Criteria: Repository
  Systems](https://info.orcid.org/vendors-and-service-providers/csp-criteria-repository-systems/)
  (consultada el 7 de diciembre de 2026).

## Cómo leer esta matriz

- **Verificado:** existe implementación en el repositorio y una prueba local que
  la ejerce con datos o transporte simulados. No implica validación externa.
- **Parcial:** existe implementación, pero falta un requisito de la propia
  cláusula o no está conectada a la interfaz que el criterio exige.
- **Ausente:** no existe implementación.
- **Externo:** depende de ORCID, de credenciales, de una base de datos real o de
  un proveedor de correo; no puede cerrarse solo con código.

Ninguna fila de esta matriz debe interpretarse como certificación. La
certificación la otorga ORCID tras revisar el servicio.

## Criterios MUST

| # | Criterio oficial | Estado | Evidencia en el repositorio | Brecha |
|---|---|---|---|---|
| 1 | Permitir iniciar sesión con ORCID iD y autenticar el ORCID de autoría/contribución. | **Parcial** | `lib/orcid/oauth.ts`, `lib/orcid/service.ts`, `app/api/v1/orcid/oauth/start`, `app/api/v1/orcid/oauth/callback`, panel en `/portal/perfil`. State de un solo uso, PKCE, cookie HttpOnly, token cifrado. | El vínculo existe en ajustes de cuenta, pero ORCID **no** se ofrece en `/sign-in` ni en `/sign-up` al mismo nivel que los demás métodos, como exige la cláusula. Tampoco se ha probado un retorno real. |
| 2 | Permitir que administración recoja iDs autenticados y permiso cuando los metadatos incluyan iDs no autenticados. | **Ausente** | — | No hay flujo administrativo que detecte un iD declarado/no autenticado y pida a la persona autenticarlo. `researcher_profiles.orcid` se guarda como declarado, pero no hay recordatorio ni permiso. |
| 3 | Recoger ORCID autenticados de las personas contribuyentes. | **Parcial** | `lib/orcid/coauthors.ts`, `app/api/v1/orcid/coauthor-invitations`, `/portal/invitaciones/orcid/[token]`. Invitación con token de un solo uso, hash SHA-256, caducidad y confirmación con ORCID autenticado. | El enlace se genera, pero **no se envía por correo** (no hay proveedor). La entrega es manual y depende del propietario. |
| 4 | Mostrar los ORCID en los resultados de investigación alojados. | **Verificado (local)** | `components/orcid/orcid-id-badge.tsx`, uso en `/investigacion/publicaciones` y `/investigadores`. Enlace a `https://orcid.org/<id>`, icono oficial y sufijo de no autenticado. | Falta revisión visual con contenido real y confirmar que todas las superficies de obra (no solo publicaciones) muestran el iD. |
| 5 | Añadir los resultados alojados al registro ORCID de autoría. | **Parcial** | `lib/orcid/works.ts`, `lib/orcid/sync.ts`, `POST /api/v1/orcid/works/[proposalId]`, tablas `orcid_work_syncs` y `orcid_api_events`. `POST`/`PUT` con `put-code` persistido y visibilidad decidida en servidor. | Es **bajo demanda**, no automático por defecto. No se ha probado contra sandbox ni producción. Requiere `/activities/update` aprobado. |
| 6 | Incluir ORCID autenticados en los metadatos enviados aguas abajo. | **Verificado (local)** | `GET /api/v1/exports/research` añade `author[]` con `"tamv:authenticated"` calculado desde `orcid_connections`, no desde el iD declarado. | No se ha validado con un consumidor descendente real (DOI, OAI-PMH u otro). |
| 7 | Permitir que cada organización miembro use sus propias credenciales ORCID al configurar el sistema. | **Parcial** | `lib/orcid/config.ts` lee credenciales del entorno y soporta `ORCID_ENV`. | Es una configuración por despliegue, no un modelo multiinquilino con credenciales por organización. Para una instancia única de TAMV puede bastar; como proveedor de plataforma, falta. |
| 8 | Documentar el uso de ORCID en materiales de formación y promoción. | **Parcial** | `docs/architecture/orcid-oauth-config.md`, `docs/architecture/orcid-csp-readiness.md`, página pública `/docs/orcid-integration`. | Falta revisión de ORCID y materiales de formación/promoción enlazados desde la web institucional. |

## Criterios SHOULD

| Criterio oficial | Estado | Evidencia | Brecha |
|---|---|---|---|
| Usar datos del registro ORCID para poblar perfiles de investigación. | **Parcial** | `lib/orcid/public-record.ts` lee `pub.orcid.org` con `fetch` inyectable, timeout y motivos cerrados. | No está conectado a la edición del perfil ni a una importación programada. No se ha probado contra el registro real. |

## Criterios MAY

| Criterio oficial | Estado | Evidencia | Brecha |
|---|---|---|---|
| Permitir que administración asocie ORCID a autores/contribuyentes. | **Ausente** | — | No hay interfaz administrativa ni flujo de asociación. |

## Requisitos del apartado Overview

| Requisito | Estado | Evidencia | Brecha |
|---|---|---|---|
| Avisar y permitir autenticar un iD no autenticado asociado por administración. | **Ausente** | — | Requiere panel administrativo y envío de enlace. |
| Configurar si las notificaciones de autenticación son automáticas o iniciadas por administración. | **Ausente** | — | No existe configuración. |
| Recoger correos de coautores y contactarlos al depositar. | **Parcial** | La invitación guarda el correo y genera un enlace. | No se envía correo; no hay proveedor. |
| Importar datos de ORCID para todos los iDs o solo los autenticados. | **Ausente** | — | No hay importador ni configuración. |
| Importar bajo demanda o periódicamente. | **Ausente** | — | No hay programación ni job. |
| Elegir tipos de información a importar. | **Ausente** | — | No hay selector. |
| Actualización automática por defecto al añadir obras. | **Ausente** | La sincronización es explícita. | Falta un valor por defecto automático y su consentimiento. |
| Indicar explícitamente en los metadatos que el ORCID fue autenticado. | **Verificado (local)** | `tamv:authenticated` en el exporte. | Validar con consumidores reales. |
| Persistir el `put-code` para actualizar sin duplicar. | **Verificado (local)** | `orcid_work_syncs.put_code`, `lib/orcid/works.ts`. | Probar contra sandbox. |

## Lo que ya está implementado y probado localmente

- Configuración con `ORCID_ENV=sandbox|production` y alcances acotados.
- OAuth con state de un solo uso, PKCE y cookie HttpOnly.
- Cifrado AES-256-GCM con AAD por usuario y ORCID.
- Refresco de token con rechazo de identidad distinta.
- Cliente de escritura de obras con `POST`, `PUT`, `DELETE` y `put-code`.
- Sincronización bajo demanda con visibilidad decidida en servidor.
- Invitaciones de coautoría con token hash y confirmación autenticada.
- Exportación con bandera explícita de autenticación.
- Badge ORCID con activo oficial y estado no autenticado correcto.

## Lo que falta para poder solicitar la certificación

1. **ORCID en el inicio de sesión y registro.** Añadir un botón oficial de ORCID
   en `/sign-in` y `/sign-up`, no solo en ajustes. Es un MUST.
2. **Flujo administrativo de iDs no autenticados.** Detectar iDs declarados o
   asociados por administración y enviar un enlace para autenticarlos. Es un
   MUST.
3. **Entrega real de invitaciones.** Integrar un proveedor de correo
   transaccional, plantar la plantilla y registrar el envío. Hoy el enlace es
   manual.
4. **Actualización automática por defecto.** Añadir preferencia por obra o por
   cuenta para depositar automáticamente, con posibilidad de desactivar.
5. **Importación desde ORCID.** Cablear `public-record.ts` a la edición del
   perfil, con configuración administrativa de tipos y frecuencia.
6. **Asociación administrativa y panel de administración.** No existe
   `app/admin`; hay APIs administrativas sueltas. Falta la superficie para
   bibliotecarios/administradores.
7. **Multiinquilino de credenciales.** Si TAMV se ofrece como plataforma a varias
   organizaciones, cada una debe poder aportar sus credenciales sin compartir
   las de TAMV.
8. **Prueba externa completa.** Registrar la callback exacta, obtener sandbox,
   aprobar `/activities/update`, aplicar migraciones y ejecutar el flujo real.
9. **Materiales de formación y promoción.** Publicar guía y enlaces que ORCID
   pueda revisar.

## Bloqueos externos actuales

- La Redirect URI registrada en la aplicación ORCID de producción apunta a la
  raíz del sitio, no a `/api/v1/orcid/oauth/callback`. El retorno real fallaría.
- No hay credenciales sandbox ni aprobación de `/activities/update`.
- No hay proveedor de correo configurado.
- No hay `DATABASE_URL` local ni acceso a las variables sensibles de Postgres en
  Vercel; la migración `0023_orcid_repository.sql` no se ha aplicado en una base
  real.
- No se ha ejecutado una revisión de ORCID. La certificación no se solicita ni
  se obtiene desde el repositorio.

## Honestidad sobre el estado

- **Verificado:** el código compila, las pruebas locales pasan y las rutas
  aplican sesión, misma origen, rate limit y validación de entrada.
- **Declarado:** el flujo está diseñado para cumplir los criterios MUST, pero no
  ha sido aceptado por ORCID.
- **Desconocido:** el comportamiento real de la Member API con las credenciales
  de TAMV y la aceptación de PKCE por parte de ORCID.
- **Ausente:** administración de iDs no autenticados, importación configurable,
  actualización automática por defecto, envío de correo y credenciales por
  organización.

Cualquier afirmación de "certificado" o "cumple todos los criterios" sin la
revisión de ORCID sería falsa.
