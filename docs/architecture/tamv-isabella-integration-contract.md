# Contrato de integración TAMV ↔ Isabella Terminus V6

**Estado:** propuesta técnica para revisión; no declara integración remota completada.

## Hallazgo actual

TAMV tiene una ruta `app/api/v1/isabella/[...path]/route.ts` que invoca `handleIsabellaRequest(request, path)` desde `lib/isabella/api`. Esto conecta el endpoint con el adaptador local de TAMV; no prueba que se esté consumiendo el servicio remoto de Isabella Terminus V6. La página `app/isabella/page.tsx` presenta Genesis v4.3.3 con corte 2026-09-26, mientras que el repositorio externo se presenta como Terminus V6. La versión expuesta al público y el runtime ejecutado deben reconciliarse antes de publicar la integración como unificada.

## Decisión recomendada para un lanzamiento de 72 horas

Mantener TAMV como aplicación canónica y escoger una frontera pequeña, observable y reversible. No copiar todo el repositorio Isabella (más de 2.000 entradas en el árbol consultado) ni fusionar dos modelos de despliegue completos en un solo commit de urgencia.

1. **Opción A — adaptador local TAMV.** Mantener el runtime local actual y habilitar sólo las capacidades con tests, autorización y persistencia demostrados. Ventaja: menor complejidad de red y despliegue. Requisito: reconciliar el código con el canon funcional de Isabella y no atribuir al runtime local capacidades que sólo existen en el repositorio externo.
2. **Opción B — servicio remoto.** Mantener Isabella como servicio independiente y crear un adaptador server-to-server en TAMV con host allowlisted, autenticación propia, contrato JSON versionado, timeout, límite de cuerpo, bloqueo de redirecciones y validación de respuesta. Ventaja: despliegues independientes y aislamiento; requiere resolver disponibilidad, secrets y configuración de origen.
3. No publicar simultáneamente A y B para el mismo endpoint sin versión explícita y telemetría que distinga cada ruta.

## Contrato mínimo

- Identificador de versión de API y esquema de entrada/salida.
- Lista explícita de operaciones permitidas; nada de forwarding arbitrario de paths o herramientas.
- Identidad de servicio y autorización en servidor; el cliente no determina tenant, actor ni rol.
- Token de servicio distinto de `GENESIS_ADMIN_API_TOKEN`; rotación y almacenamiento en secret manager.
- HTTPS exacto, sin redirecciones, sin destinos controlados por usuario, sin credenciales en URL.
- Timeout acotado, límite de respuesta, validación de Content-Type y esquema, rate limit y errores normalizados.
- Idempotencia en operaciones con efectos secundarios; sólo lectura por defecto.
- Registro de actor lógico, operación, decisión, SHA de despliegue y resultado, minimizando datos personales.
- Respuesta degradada explícita cuando el upstream no esté disponible; nunca simular éxito.

## Pruebas obligatorias

- Respuesta válida y esquema esperado.
- 401/403, token ausente/incorrecto y revocación.
- Timeout, DNS/TLS error, upstream 5xx y cuerpo inválido.
- Redirección a otro host rechazada.
- Respuesta mayor al límite rechazada.
- Reintento/idempotencia y duplicación de eventos.
- Acceso cruzado entre tenants denegado.
- Inyección de instrucciones en datos recuperados tratada como entrada no confiable.
- Registro de auditoría sin token, cookies, prompts privados ni datos personales innecesarios.
- Prueba de desconexión y restauración del servicio.

## Condiciones de aceptación

- [ ] El runtime y versión que la interfaz muestra corresponden al SHA desplegado.
- [ ] Contrato y schemas versionados en el repositorio.
- [ ] Pruebas positivas y negativas en CI.
- [ ] Secretos de integración configurados en el entorno correcto y ausentes del cliente.
- [ ] Staging validado y smoke post-deploy satisfactorio.
- [ ] Rollback probado.
- [ ] Limitaciones publicadas en español e inglés.
