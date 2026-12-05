# Checklist de cierre de producción — ventana de 72 horas

**Regla:** ejecutar en orden; cada casilla requiere evidencia adjunta al SHA candidato. No cambiar un estado a completado sólo porque exista un script o documento.

## P0 — primeras 4 horas: desbloquear CI y fijar candidato

- [ ] Abrir GitHub Actions de TAMV y revisar estado de la cuenta, facturación/límites, runners y permisos. Confirmar por qué los workflows terminan sin pasos registrados.
- [ ] Abrir logs del run de escaneo de secretos. Clasificar el resultado como error de configuración, fallo del runner o hallazgo real; si se detecta credencial expuesta, rotarla y revisar historial.
- [ ] Recuperar el log del paso `Set up pnpm` de Isabella Atlas Ingest. Validar versión exacta de Node, pnpm, packageManager, permisos del workflow y estado de Actions.
- [ ] Resolver o documentar los runs `action_required` de IDR provider tests; confirmar aprobación y permisos mínimos.
- [ ] Identificar SHA único de release. Crear rama de candidato y PR revisable; no desplegar commits flotantes ni mezclar ramas de auditoría.
- [ ] Verificar que el deployment Vercel servido corresponde al SHA candidato, no sólo que el proveedor marque un deployment como completado.

## P0 — horas 4–24: calidad, secretos y seguridad

- [ ] Instalar dependencias con lockfile congelado en runner limpio.
- [ ] Pasar tests, typecheck y build de TAMV.
- [ ] Pasar tests y validaciones de Isabella que sean necesarios para el adaptador elegido; no exigir ni importar superficies ajenas al MVP sin justificación.
- [ ] Obtener resultados de `pnpm audit --prod --audit-level high` o el control equivalente; remediar vulnerabilidades altas/críticas o registrar excepción temporal con dueño y vencimiento.
- [ ] Obtener CodeQL y secret scan verdes en el SHA exacto. Investigar falsos positivos; no desactivar el escaneo para hacer verde la rama.
- [ ] Generar y verificar SBOM asociado al SHA. Confirmar licencias de dependencias y compatibilidad de licencias entre componentes.
- [ ] Ejecutar validadores TAMV: `pnpm evolution:check`, `pnpm governance:audit-check`, `pnpm security:secrets`, `pnpm governance:ledger-check --self-test`, `pnpm audit:gaps --strict`, `pnpm readiness:scorecard:check`, `pnpm env:check`, `pnpm deploy:verify:check` y `pnpm presentation:check`.
- [ ] No copiar variables secretas al reporte ni a los artefactos; revisar que ninguna variable privada tenga prefijo `NEXT_PUBLIC_`.

## P0 — horas 24–48: integración Isabella en TAMV

- [ ] Elegir y documentar una única modalidad para el MVP: runtime local adaptado dentro de TAMV **o** servicio remoto detrás de un adaptador seguro. No combinar ambas rutas sin contrato explícito.
- [ ] Reconciliar la página `/isabella`: versión, fecha de corte, métricas, estado de despliegue, capacidades disponibles y límites deben coincidir con evidencia de la versión integrada.
- [ ] Definir contrato versionado: operaciones permitidas, request/response JSON Schema, errores, autenticación, límites, timeouts y versión.
- [ ] Para integración remota: allowlist de origen HTTPS exacto, bloquear redirecciones, limitar tamaño de cuerpo, abortar por timeout, validar esquemas y separar token de servicio de token de administración.
- [ ] Ejecutar pruebas de autenticación negativa (401/403), límites (413/429), upstream caído (502/503), timeout, respuesta inválida y redirección rechazada.
- [ ] Confirmar que la ruta de integración no permite invocar herramientas arbitrarias, acceder a otros tenants ni elevar permisos mediante contenido de prompt.
- [ ] Verificar telemetría BookPI sin secretos ni payloads personales innecesarios; diferenciar evento recibido, decisión de política, ejecución real y evidencia persistida.
- [ ] Probar funcionamiento degradado cuando Isabella esté fuera de línea y mostrar estado real en la interfaz.

## P0 — horas 48–60: staging y recuperación

- [ ] Usar base de datos staging identificada explícitamente. Ejecutar preflight antes y después de migraciones según el orden documentado.
- [ ] Revisar SQL y checksum de cada migración; comprobar que el cambio es repetible y que no elimina datos.
- [ ] Ejecutar pruebas de permisos por rol, usuario propietario/ajeno, sesiones revocadas, CSRF/origin donde aplique y aislamiento de tenant.
- [ ] Probar flujos críticos: alta, inicio/cierre de sesión, consentimiento, navegación pública, formulario de investigación y APIs centrales.
- [ ] Probar Stripe en modo de prueba sólo si el alcance del lanzamiento lo requiere; validar firma de webhook, idempotencia, estados duplicados, reintentos y cancelación.
- [ ] Ejecutar smoke test del deployment candidato, comprobar SHA servido, readiness, liveness y rutas clave.
- [ ] Demostrar restauración de backup en entorno desechable y ejecutar rollback o forward-fix ensayado.
- [ ] Confirmar monitorización y responsable de incidentes; preparar ventana de lanzamiento y criterio de abortar.

## P1 — horas 60–72: aprobación y despliegue

- [ ] Revisión de diff y PR por responsable técnico distinto del autor cuando sea posible.
- [ ] Confirmar licencia, atribución y procedencia del código incorporado desde Isabella y del paquete de skills.
- [ ] Confirmar aviso de privacidad, términos, consentimiento, retención, eliminación y proceso de apelación para las funciones activas.
- [ ] Confirmar que no se presentan capacidades especificadas o simuladas como implementadas, probadas o en producción.
- [ ] Registrar SHA aprobado, URLs de CI, SBOM, resultados de seguridad, preflight, smoke, fecha y operador.
- [ ] Desplegar primero a preview/staging, verificar y promover el mismo artefacto a producción.
- [ ] Ejecutar smoke post-deploy, comprobar logs y alertas; mantener observación reforzada.
- [ ] Ejecutar rollback si falla una ruta crítica, aparece exposición de datos, falla integridad o no coincide el SHA.

## No activar sin evidencia específica

- [ ] Stripe live, cobros recurrentes o impuestos automáticos.
- [ ] Emisión de credenciales/tokens TAMV Pass o claves de firma reales.
- [ ] Emisión de recibos MSR firmados en producción.
- [ ] Automatización de herramientas con efectos secundarios o ejecución de skills con permisos elevados.
- [ ] Afirmaciones públicas de certificación, cumplimiento SOC 2/NIST, autonomía o seguridad absoluta.

## Go/no-go

**GO** sólo si todos los P0 aplicables están cerrados con evidencia en el SHA exacto y existe aprobación humana. Si un control no puede verificarse dentro de 72 horas, reducir el alcance del lanzamiento y mantener esa función deshabilitada; no ocultar la limitación.
