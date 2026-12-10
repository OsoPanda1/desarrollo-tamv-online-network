# Runbook: diagnóstico nativo de GitHub Actions en TAMV

**Ámbito:** repositorio `OsoPanda1/desarrollo-tamv-online-network`.  
**Automatización:** `.github/workflows/actions-doctor.yml`.  
**CI principal:** `.github/workflows/ci.yml`.

Este procedimiento separa fallos de código de fallos de plataforma. Una ejecución fallida no demuestra por sí sola que exista un defecto de aplicación: primero hay que identificar si el runner arrancó, qué pasos llegaron a ejecutarse y cuál fue el primer fallo causal.

## 1. Diagnóstico automatizado

### Automático
Cuando una ejecución de GitHub Actions termina, **TAMV Actions Doctor** recibe el evento `workflow_run.completed` y consulta únicamente metadatos de la ejecución y sus jobs con permisos de solo lectura. Genera un resumen en el Step Summary y un artefacto `tamv-actions-doctor-report.md` con retención de 14 días.

### Manual
1. Abre **Actions → TAMV Actions Doctor → Run workflow**.
2. Introduce el ID numérico de la ejecución que quieres inspeccionar. Está en la URL de la ejecución o en la tabla de Actions.
3. Abre el resumen del job y descarga el artefacto de diagnóstico.

El doctor **no** descarga logs sin filtrar, no imprime secretos, no cancela ni reintenta ejecuciones, no modifica configuración y no hace despliegues. Su clasificación es una guía inicial, no un veredicto de corrección del código.

### Clasificaciones
| Clasificación | Significado | Próxima acción |
|---|---|---|
| `RUNNER_OR_INFRASTRUCTURE_BEFORE_STEPS` | El job falló sin runner asignado o sin pasos registrados. | Verificar estado de GitHub, cuota/facturación, disponibilidad de runner y políticas del repositorio/organización. No modificar código sin evidencia. |
| `JOB_STEP_FAILURE` | La API registró uno o más pasos fallidos. | Abrir logs y reproducir el primer comando fallido con las versiones fijadas. |
| `CANCELLED_OR_CONCURRENCY` | La ejecución se canceló. | Revisar eventos de cancelación, grupos de concurrencia y condiciones. |
| `TIMEOUT_OR_HANG` | Un job excedió el tiempo permitido. | Revisar último paso, dependencias externas, procesos bloqueados y límites. |
| `FAILURE_NEEDS_LOG_REVIEW` | El run falló, pero los metadatos no permiten localizar un paso causal. | Inspeccionar la ejecución y los jobs directamente. |
| `SUCCESS` | GitHub informa que la ejecución terminó correctamente. | Esto no certifica el despliegue ni los servicios externos. |

## 2. Secuencia de diagnóstico manual

1. **Confirma que existe una ejecución.** Si no aparece, comprueba si el workflow está habilitado, el evento `on:`, la rama predeterminada y las reglas de filtro.
2. **Comprueba el evento y la rama.** `schedule` y `issues` se basan en la rama predeterminada; los conflictos de merge pueden impedir un evento `pull_request`.
3. **Comprueba filtros y omisiones.** Revisa `branches`, `paths`, `paths-ignore`, expresiones `if:`, y mensajes de commit con anotaciones de omisión. Los filtros de rutas están sujetos al límite de diferencias de GitHub (hasta 3000 archivos evaluados).
4. **Abre el job y su primer fallo real.** No empieces por el último error en cascada. Revisa `JOB-NAME/system.txt` en el log descargado si necesitas entender expresiones condicionales; busca `Evaluating`, `Expanded` y `Result`.
5. **Distingue fallo de aplicación de fallo de infraestructura.** Si `runner_id` no existe o no se registran pasos, no hay evidencia de que el código haya llegado a ejecutarse.
6. **Reproduce con el runtime del repositorio.** El root CI usa Node.js 24 y pnpm 12.16.1. Instala con `pnpm install --frozen-lockfile` y ejecuta primero el comando que falló; no actualices lockfiles como parte de la depuración salvo que sea necesario y revisado.
7. **Guarda evidencia redacted.** Comparte enlaces al run, nombre del job/paso y error causal. No publiques tokens, cookies, variables, logs de autenticación ni datos personales.

## 3. Registro de depuración ampliado

Para obtener logs más detallados de Actions:
1. En **Settings → Secrets and variables → Actions**, añade temporalmente el secret `ACTIONS_STEP_DEBUG` con valor `true`.
2. Si también necesitas información del runner, añade temporalmente `ACTIONS_RUNNER_DEBUG` con valor `true`.
3. Repite la ejecución de forma controlada y revisa los nuevos logs.
4. Retira esos secrets cuando termine la investigación si la política operativa de TAMV así lo requiere.

No añadas `set -x` a pasos que manejen secretos ni imprimas el entorno completo. Para npm, usa `npm install --verbose` solo si el proyecto utiliza npm; TAMV usa pnpm. Para Git, activa `GIT_TRACE=1` y `GIT_CURL_VERBOSE=1` solo durante una sesión controlada y comprueba que la salida no exponga cabeceras de autenticación.

## 4. Causas por familia

### Facturación, cuotas y límites
- Revisa el uso y los límites de minutos/almacenamiento de GitHub Actions y los presupuestos del propietario de la cuenta.
- Si los jobs nunca asignan runner, consulta primero GitHub Status, límites de uso y políticas de la organización.
- Una respuesta de un proveedor externo debe clasificarse por separado. Por ejemplo, `api-deployments-free-per-day` o “Deployment rate limited” de Vercel es un límite de despliegues de Vercel, **no** un error de compilación de GitHub Actions. No lo resuelve cambiar TypeScript ni reintentar inmediatamente; espera la ventana del proveedor o revisa su plan/límites.

### Activadores, cron y filtros
- Confirma que el workflow no está deshabilitado.
- Verifica que el archivo existe en la rama predeterminada cuando el evento exige esa rama.
- Los cron pueden retrasarse durante picos, especialmente al inicio de la hora. Programa minutos menos concurridos, por ejemplo `17 6 * * *`, cuando la zona horaria/ventana lo permita.
- Si un cron dejó de correr mientras la ejecución manual sí funciona, revisa cambios recientes del cron y la cuenta asociada al workflow.
- Revisa filtros de rama/ruta y conflictos de merge antes de investigar el código.

### Jobs omitidos o cancelación
- Consulta la evaluación de la condición `if:` en los logs del sistema del job.
- Evita que una tarea de limpieza bloquee cancelaciones con `always()` salvo que sea estrictamente necesario. Prefiere `${{ !cancelled() }}` para trabajo que debe detenerse al cancelar.
- La concurrencia con `cancel-in-progress: true` cancela ejecuciones anteriores del mismo grupo; confirma que ese comportamiento es intencional.
- No automatices cancelación forzada ni reintentos indiscriminados. Una ejecución atascada puede necesitar intervención de soporte de GitHub.

### Runner y etiquetas
- Los runners hospedados usan etiquetas mantenidas por GitHub; no inventes etiquetas.
- Para runners autohospedados, valida que el runner esté en línea, actualizado, autorizado y con etiquetas únicas; revisa su servicio y sus logs.
- Un `runner_id` ausente, cero o sin pasos es señal para investigar asignación/plataforma, no para cambiar la lógica de la aplicación.

### Red, DNS, proxy, firewall y certificados
- Verifica DNS, resolución, conectividad HTTPS, proxy, firewall, subredes y listas de IP.
- No fijes IPs dinámicas de runners hospedados en allowlists. Usa la API Meta de GitHub y los rangos publicados si tu política necesita rangos de runners; sincroniza los rangos relevantes y revisa el impacto de runners multicloud.
- Para certificados, comprueba cadena de confianza, expiración y CA instalada. No desactives la validación TLS como solución.
- Para servicios de terceros, verifica el estado del proveedor y su configuración desde la propia plataforma.

### Azure SDK en runners multicloud
Si `DefaultAzureCredential` intenta autenticarse contra `169.254.169.254` y falla con `ManagedIdentityCredential` tras un `azure/login` exitoso, no asumas que el login de CLI configura automáticamente la credencial del SDK. Si la aplicación debe usar la sesión CLI, selecciona explícitamente `AzureCliCredential` (o `AZURE_TOKEN_CREDENTIALS=AzureCLICredential` en las versiones Go compatibles) y valida el comportamiento para la versión concreta del SDK.

## 5. CI específico de TAMV

El workflow CI fija pnpm mediante `pnpm/action-setup`, instala con el lockfile congelado y usa Node 24, alineado con `package.json`. Además de pruebas y typecheck, incluye `pnpm pat:check` y `pnpm pat:test` como gates del subsistema PAT.

Cuando una ejecución de TAMV falle:
- **Dependencias:** conserva el lockfile; revisa el error exacto de resolución y la versión de pnpm antes de regenerarlo.
- **PAT:** ejecuta `pnpm pat:check` y `pnpm pat:test`; las pruebas de retrieval incluyen vectores ordinarios y `Float64Array`, que es el tipo emitido por las operaciones matriciales del runtime.
- **TypeScript/build:** reproduce `pnpm typecheck` antes de `pnpm build`; confirma que el error no provenga de un subproyecto con su propio lockfile/runtime.
- **Base de datos:** no ejecutes migraciones productivas desde un workflow de diagnóstico. Usa preflight, staging y un procedimiento de aprobación separado.
- **Despliegue:** una build verde no prueba que la aplicación, la base de datos, los secretos o los endpoints funcionen en producción. Usa el runbook de despliegue y evidencia de smoke tests.

## 6. Seguridad y límites

- El workflow de diagnóstico tiene permisos `actions: read` y `contents: read`; no requiere secretos de proveedor.
- No uses `pull_request_target` para ejecutar código no confiable de una contribución con permisos elevados.
- No subas logs sin filtrar como artefactos generales; pueden contener información sensible.
- No asignes estados de “verified”, “production” o “green” por inferencia. Registra por separado **especificado**, **implementado**, **probado** y **observado en producción**.
- El artefacto de diagnóstico contiene metadatos del run, no los logs completos. Si se requiere evidencia adicional, adjunta extractos mínimos previamente redactados.

## 7. Fuentes de referencia

- [Solución de problemas de GitHub Actions](https://docs.github.com/en/actions/how-tos/monitor-workflows/troubleshoot-workflows)
- [Habilitar registros de depuración](https://docs.github.com/en/actions/how-tos/monitor-workflows/enable-debug-logging)
- [Eventos que activan workflows](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows)
- [API REST de ejecuciones de workflow](https://docs.github.com/en/rest/actions/workflow-runs)
- [Uso seguro de GitHub Actions](https://docs.github.com/en/actions/reference/security/secure-use)
- [Crear una acción JavaScript](https://docs.github.com/en/actions/tutorials/create-actions/create-a-javascript-action)



## 8. Toolchain reutilizable y evolución de acciones

El repositorio incorpora `.github/actions/setup-tamv-toolchain/action.yml`, una **acción compuesta local** que fija por defecto Node.js 24 y pnpm 12.16.1. El CI principal la reutiliza para evitar divergencias entre jobs. Permite sobrescribir las versiones explícitamente para pruebas de compatibilidad, pero la CI de release debe usar los valores predeterminados salvo que un cambio de runtime esté aprobado.

Uso en un workflow del mismo repositorio:

```yaml
- name: Set up TAMV toolchain
  uses: ./.github/actions/setup-tamv-toolchain
```

La acción instala las herramientas mediante acciones de terceros fijadas a SHA completo y activa la caché de pnpm. No descarga un ejecutable CLI de terceros ni inventa una CLI de TAMV: el repositorio no declara un binario CLI distribuible independiente. Si en el futuro se publica uno, debe añadirse un instalador separado que valide versión, plataforma, checksum/firma y extracción segura antes de modificar `PATH`.

### Publicación segura de acciones

- Valida `action.yml`, compatibilidad, permisos mínimos y ejemplos en CI antes de publicar.
- Desarrolla en ramas, revisa por PR y lanza solo desde un commit revisado de `main`.
- Para consumir una acción desde otro repositorio, prefiere un SHA completo e inmutable. Las etiquetas móviles como `@v1` son cómodas pero pueden cambiar de destino.
- Si se publican releases de GitHub, usa tags semánticos (`v1.0.0`) y habilita la función de **releases inmutables** del repositorio cuando esté disponible. No intentes mover tags ligados a releases inmutables.
- Para tags Git no ligados a una release inmutable, documenta el procedimiento de actualización de tags mayores/menores y exige revisión autorizada; nunca fuerces tags automáticamente desde un workflow de PR.
- Mantén README de uso, changelog, licencia, SECURITY.md y guía de contribución. No publiques una release porque el archivo exista: exige evidencia de pruebas.

### Validación manual del contrato de la acción

```bash
test -f .github/actions/setup-tamv-toolchain/action.yml
grep -F 'using: composite' .github/actions/setup-tamv-toolchain/action.yml
grep -F 'pnpm@12.16.1' package.json
grep -F 'node": "24.x' package.json
```

Estos comandos validan la presencia del contrato y la coherencia documental básica; no sustituyen una ejecución real de GitHub Actions.
