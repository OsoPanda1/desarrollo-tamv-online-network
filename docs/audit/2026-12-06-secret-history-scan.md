# Escaneo histórico de credenciales — 2026-12-06

**Comando:** `pnpm security:history` (`scripts/scan-secret-history.mjs`).
**Alcance:** todos los commits alcanzables desde las ramas remotas (`git log --remotes`): 365 commits y 985 026 líneas añadidas.
**Reglas:** las mismas seis reglas de credenciales de alta confianza que `security:secrets`, con sus marcadores de placeholder.

## Resultado

- **Credenciales vivas en el historial: ninguna** dentro del alcance de las reglas.
- Tres coincidencias, todas revisadas y registradas como excepciones exactas (regla, ruta y prefijo de commit):
  - `services/isabella/.sops.yaml:47`: cabecera `BEGIN PRIVATE KEY` dentro de un comentario, seguida de `...`. Es un placeholder.
  - `services/isabella/SOPS_AGE_GUIDE.md:46`: cuerpo base64 de 24 caracteres que decodifica a 15 bytes. Una clave Ed25519 en PKCS#8 mide 48 bytes, así que es un fragmento y no material utilizable.
  - `tests/secret-history-scan.test.mjs` (commit `3ccac03cf5a4`): fixture sintético de prueba. La versión actual lo construye en tiempo de ejecución.
- Ningún valor se imprime. El reporte sólo muestra regla, commit, ruta y línea.

## Límites de esta evidencia

- **No es Gitleaks.** El workflow de Gitleaks declarado en el repositorio sigue sin ejecutarse por el bloqueo de facturación de CI. Este escaneo es propio y usa un conjunto de reglas más pequeño.
- Cubre sólo ramas remotas. Commits locales sin publicar, stashes y reflogs quedan fuera.
- Cubre sólo líneas de texto añadidas. Archivos binarios no se analizan.
- Un resultado limpio no demuestra ausencia de secretos. Demuestra ausencia de los patrones conocidos.

## Lo que esto cambia en el marcador

Esta ejecución da evidencia local para B2 (escaneo histórico). **No cambié el estado del criterio.** La decisión de elevarlo de "declarado" a "verificado" corresponde al titular, y lo más honesto sería marcarlo como "verificado con escáner propio; Gitleaks pendiente de CI".

## Acción recomendada

Si cualquiera de las dos coincidencias revisadas se confirma como material real en algún entorno, rotarla. Reescribir historial sólo con aprobación explícita.
