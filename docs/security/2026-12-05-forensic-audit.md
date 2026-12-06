# Auditoría forense inicial de seguridad — TAMV Online Network

**Fecha de corte:** 2026-12-05  
**Ámbito:** revisión remota de la rama `feat/brainhud-code-context-index`, PR #122 y controles de CI consultables desde GitHub.  
**Naturaleza:** revisión estática limitada; no equivale a una auditoría integral del repositorio, análisis dinámico, prueba de penetración ni certificación.

## Conclusión ejecutiva

No se observó una carga maliciosa evidente en el diff revisado de cuatro archivos: `package.json`, `scripts/context-index.mjs`, `tests/context-index.test.mjs` y `docs/architecture/local-code-context-index.md`. La implementación no añade dependencias, no realiza solicitudes de red, no ejecuta archivos indexados y devuelve metadatos de símbolos en vez de cuerpos de código.

El PR incluye ahora seis archivos: cuatro del cambio funcional/documental original y dos documentos nuevos de auditoría y proyección. Las pruebas también fueron reforzadas para comprobar la exclusión de nombres de archivo sensibles y la no exposición de cuerpos fuente.\n\n**Estado de seguridad: NO CERTIFICADO.** No es posible concluir que todo TAMV está libre de secretos o código malicioso porque los workflows de CI, secret scanning y CodeQL observados terminaron como `failure` con trabajos sin pasos registrados. Esos resultados no demuestran ni una vulnerabilidad de la aplicación ni un escaneo limpio; demuestran ausencia de evidencia verificable de ejecución. La conexión disponible tampoco proporcionó resultados de alertas de seguridad para confirmar su estado.

## Alcance y evidencia

- Se revisó el diff del PR #122 y el contenido de los cuatro archivos modificados.
- Se revisaron los workflows `.github/workflows/ci.yml`, `.github/workflows/secret-scan.yml` y `.github/workflows/codeql.yml`.
- Se revisó `scripts/check-secret-boundary.mjs`, que escanea archivos rastreados para patrones de alta confianza y comprueba higiene de archivos de entorno.
- Se revisó `scripts/verify-deployment.mjs`: su propia documentación advierte que verifica evidencia y respuestas HTTP, no que realice una auditoría de seguridad.
- No se pudo realizar un checkout local, ejecutar tests/build, inspeccionar secretos del entorno de despliegue, revisar todas las alertas privadas ni efectuar un pentest desde esta sesión.

## Hallazgos

| ID | Severidad | Hallazgo | Acción |
|---|---|---|---|
| SEC-01 | Bloqueante para release | CI, secret scanning y CodeQL fallan sin pasos registrados; no existe evidencia de escaneo efectivo. | Recuperar runners/Actions, inspeccionar logs y obtener ejecuciones completas verdes. |
| SEC-02 | Alta / pendiente de evidencia | El estado de alertas privadas de secretos y CodeQL no quedó accesible en esta revisión. | Revisar Security > Secret scanning y Code scanning con una identidad autorizada; rotar credenciales si aparece alguna exposición. |
| SEC-03 | Media | Las pruebas iniciales del índice no comprobaban de forma suficiente la exclusión de nombres de archivo sensibles con extensión de código. | Ampliar fixture y aserciones para `credentials.ts`, `token-dump.ts` y no exposición de cuerpos. |
| SEC-04 | Media | El índice léxico puede producir falsos positivos y no demuestra que los símbolos estén activos o usados. | Mantenerlo como herramienta de navegación; no usarlo como evidencia de cumplimiento o como autoridad de CROWN. |
| SEC-05 | Pendiente | No se verificaron los secretos/configuración de Vercel, PostgreSQL, Better Auth, Stripe, cookies, CSP, migraciones ni controles de producción. | Ejecutar revisión de configuración y smoke tests de despliegue antes de autorizar tráfico real. |

## Revisión de la implementación del índice

Controles presentes: límite de tamaño de archivo, límite de archivos/símbolos, exclusión de dependencias/build, omisión de archivos ocultos, omisión de nombres asociados a secretos, no seguimiento de symlinks como archivos normales, hash SHA-256 por archivo y ausencia de llamadas de red.

Límites: no es un parser AST; no lee todo tipo de archivo; el hash no demuestra autenticidad; los nombres y rutas aún pueden revelar metadatos si alguien decide guardar o publicar la salida JSON. La salida no debe subirse a artefactos públicos sin revisión.

## Decisión

- Mantener PR #122 abierto hasta que las pruebas y los controles de CI puedan ejecutarse y revisarse.
- No fusionar ni desplegar basándose solo en esta revisión estática.
- No afirmar “sin secretos”, “seguro”, “aprobado” o “producción” hasta obtener evidencia reproducible.
- Si se confirma una credencial expuesta, revocarla/rotarla primero y después sanear el historial; borrar el valor del último commit no revoca el secreto.
