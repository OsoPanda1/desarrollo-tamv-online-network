# Isabella Terminus V6: copia de referencia (no es el runtime)

Esta carpeta es una copia vendoreada del repositorio `AnubisVillasenor1/isabella-version-terminus-v6` (commit `96ce0f0`).

- **El runtime de Isabella en TAMV es `lib/isabella/`** (ISA-API). Ningún módulo de la aplicación importa esta carpeta.
- Los `Dockerfile` y `docker-compose.yml` de aquí son los originales de Terminus. **No son el despliegue de TAMV**; usar los de la raíz del repo.
- Esta carpeta se excluye del build de Next (`tsconfig`) y del contexto Docker de la raíz (`.dockerignore`).
- Capacidades a migrar desde aquí se documentan en `docs/architecture/isabella-unified-model.md`.
