# Auditoría forense de seguridad — TAMV Online Network

**Fecha de corte:** 2026-12-05  
**Ámbito:** revisión estática remota de la rama `feat/brainhud-code-context-index`, PR #122, controles de GitHub Actions y artefactos seleccionados del repositorio.  
**Naturaleza:** auditoría parcial; no equivale a una revisión integral del historial, análisis dinámico, pentest ni certificación.

## Conclusión ejecutiva

**Estado de seguridad: NO CERTIFICADO.** Se encontró y retiró del árbol actual un archivo local de configuración de agente que exponía rutas absolutas de una estación de trabajo, nombres de herramientas internas y procedimientos para ejecutar comandos. No se observó una credencial operativa dentro del fragmento inspeccionado, pero el archivo era innecesario para la aplicación y podía divulgar información operacional o contaminar el contexto de herramientas de IA.

Los cuatro workflows consultados para el commit `cc953169c7908d035b5a5b435f245fc097f0c8d3` terminaron en `failure`: CI, Secret scanning, CodeQL y License/SBOM/release evidence. Se solicitó reejecutar los trabajos fallidos; la nueva consulta volvió a mostrar `failure`, con `steps: null`, y la descarga de logs devolvió `404 BlobNotFound`. Por tanto, no hay evidencia interpretable de que las pruebas o los escáneres se hayan ejecutado. No debe inferirse ni que el código está limpio ni que el código causó por sí solo los fallos.

La revisión de búsqueda de código encontró referencias a patrones como `sk_live_` en lógica de validación y documentación, no una clave live completa en los fragmentos devueltos. Esos resultados no sustituyen un escaneo de secretos del historial completo.

## Alcance y limitaciones

- Revisados el diff de PR #122, el índice de contexto, sus pruebas y los workflows de CI, Secret scanning y CodeQL.
- Revisados el verificador de límites de secretos, la plantilla de variables de entorno y partes de los módulos de Isabella.
- Consultados los cuatro workflows de la revisión y reintentados los trabajos fallidos.
- No se pudo realizar checkout local, ejecutar pruebas/build, acceder a logs interpretables de Actions, inspeccionar secretos de Vercel, confirmar alertas privadas de GitHub ni realizar pruebas dinámicas.
- No se ha verificado todo el historial Git ni todos los archivos, submódulos, artefactos, variables del proveedor o dependencias instaladas.

## Hallazgos

| ID | Severidad | Hallazgo | Acción |
|---|---|---|---|
| SEC-01 | Bloqueante para release | CI, secret scanning, CodeQL y SBOM terminan en fallo; jobs sin pasos y logs inaccesibles. | Recuperar evidencia de Actions y obtener ejecuciones completas interpretables y verdes. |
| SEC-02 | Alta / pendiente de evidencia | No se pudo revisar el estado completo de alertas privadas de secretos y CodeQL. | Revisar Security > Secret scanning y Code scanning con una identidad autorizada; rotar inmediatamente cualquier credencial confirmada como expuesta. |
| SEC-03 | Media | La cobertura del índice de contexto necesitaba comprobar exclusiones sensibles y no exposición de cuerpos fuente. | Se añadieron pruebas al PR; falta demostrar que corren en CI. |
| SEC-04 | Media | El índice léxico no es un parser AST y puede producir falsos positivos. | Mantenerlo como herramienta de navegación, no como evidencia de cumplimiento ni autoridad de CROWN. |
| SEC-05 | Bloqueante antes de producción | No se verificaron configuración de Vercel, DB, Better Auth, Stripe, cookies/consentimiento, CSP, migraciones, backups y rollback. | Completar revisión de configuración y pruebas de staging. |
| SEC-06 | Media / exposición operacional | `services/isabella/.qoder/skills/run-node-without-shell/SKILL.md` contenía rutas absolutas de Windows, rutas de herramientas locales, nombres de herramientas MCP e instrucciones de ejecución. No es código runtime de la aplicación, pero es configuración local de agente innecesaria en el repositorio. | Retirado del árbol actual y añadido `**/.qoder/` a `.gitignore`. La eliminación no borra el contenido del historial Git anterior; valorar limpieza de historial solo si la política de publicación exige eliminar esa exposición histórica. |

## Revisión del índice de contexto

Controles observados: no añade dependencias, no realiza llamadas de red, no ejecuta archivos indexados, aplica límites de tamaño/cantidad, excluye nombres sensibles y devuelve metadatos/hash en vez de cuerpos fuente.

Límites: no es un análisis semántico completo; las rutas y hashes también son metadatos; el hash por sí solo no demuestra autenticidad. No publicar la salida JSON como artefacto público sin revisión.

## Estado de ejecución de fases

- **G0 — Evidencia/CI:** bloqueada. Reintentos solicitados; sigue sin haber logs ni pasos interpretables.
- **G1 — Calidad/seguridad:** parcialmente implementada en código y controles; no verificada por ejecución.
- **G2 — Datos e identidad:** pendiente de acceso a entorno y evidencia de pruebas/backup/rollback.
- **G3 — Integración Isabella:** pendiente de pruebas end-to-end y verificación del contrato desplegado.
- **G4 — Staging:** no ejecutada ni autorizada.
- **G5 — Canary/aceptación:** no ejecutada; requiere aprobación explícita después de superar G0–G4.

## Decisión de liberación

- Mantener PR #122 abierto y no desplegar a producción.
- No afirmar “sin secretos”, “seguro”, “aprobado” ni “producción” sin evidencia reproducible.
- Si se confirma una credencial expuesta, revocarla/rotarla primero; borrar el valor del último commit no invalida el secreto.
- No activar cobros live, operaciones irreversibles ni integraciones externas mientras las pruebas de permisos, idempotencia, consentimiento y monitorización sigan pendientes.
