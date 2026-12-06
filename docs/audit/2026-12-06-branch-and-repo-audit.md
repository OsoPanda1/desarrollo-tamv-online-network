# Auditoría de ramas y del repositorio — 2026-12-06

**Base:** `origin/main` en `4844298`.
**Alcance:** las siete ramas remotas, las PR abiertas, los gates que el proyecto declara, la suite de pruebas y la deuda técnica medible.
**Límites:** el CI remoto está bloqueado por facturación en todas las ramas. `pnpm install` no es alcanzable desde este entorno. La evidencia es local y está marcada como tal.

## 1. Conclusión en una frase

El código de `main` pasa los gates que puede ejecutar este entorno. No hay evidencia de CI remoto en ninguna rama, y la única verificación de tipos y de build (`typecheck`, `build`) no se pudo reproducir aquí. La estimación honesta de preparación para producción es **~60 %**, no el 65 % que da el marcador.

## 2. Inventario de ramas

| Rama | Estado | Commits vs main | Contenido | PR | Veredicto |
|---|---|---|---|---|---|
| `main` | Base | — | Lo fusionado en #118 y #119, más 4 commits posteriores | — | Línea base |
| `feat/brainhud-code-context-index` | Activa | +10 / −4 | Índice de contexto con alias ES/EN; endurecimiento de seguridad; elimina una skill local con rutas de estación de trabajo | #122 (no draft) | **Revisar.** Cambio de seguridad de 9 archivos (+475/−117). No verificado: CI bloqueado |
| `dependabot/npm_and_yarn/minimatch-11.0.10` | Activa | +1 / −4 | Sólo `pnpm-lock.yaml`, minimatch 11.0.9 → 11.0.10 | #120 | **Fusionar tras CI.** Riesgo bajo; no verificable aquí |
| `feat/manual-integridad-editorial` | Fusionada en #119 | +1 / −134 | Un commit de alineación de migraciones | #123 (no draft) | **Cerrar.** Superada por `main` (`0b68829`) |
| `audit/operativa-2026-12-05` | Abierta (borrador) | +1 / −4 | Auditoría previa y alineación de migraciones | #121 (draft) | **Cerrar.** Duplica #123 y está superada |
| `feat/hcu-visual-2026-12-05` | Sin PR | +1 / −4 | Efectos visuales del observatorio HCU (cf03236) | — | **Medir rendimiento** antes de PR |
| `fix/audit-build-generated-assets` | Nueva | +1 | Corrige falso positivo del auditor (ver §4) | — | **Abrir PR** |

Las dos PR duplicadas (#121 y #123) llevan el mismo arreglo de migraciones con commits distintos. Ninguna de las dos aporta nada que `main` no tenga ya, salvo documentación que quedó desfasada. **Recomiendo cerrarlas** después de que confirmes.

## 3. Estado del CI remoto

Todos los checks de todas las ramas fallan con el mismo mensaje: *"The job was not started because your account is locked due to a billing issue."* Esto incluye CodeQL, auditoría de dependencias, escaneo de secretos, SBOM, pruebas Python, typecheck, build y suite. **No existe una ejecución de CI verde en ninguna rama.** Ningún criterio del marcador que dependa de CI tiene evidencia remota.

## 4. Gates locales en `main`

| Gate | Resultado en `main` | Nota |
|---|---|---|
| `audit:gaps --strict` | **Falla** (2 altos) | Ambos son `missing-public-asset` para `/build-evidence.json`. Falso positivo: el archivo lo escribe `write-build-evidence.mjs` en cada build. **Corregido** en `fix/audit-build-generated-assets` |
| `security:secrets` | Pasa | Resuelto en `main` por `4b7a058`. **Corrige mi afirmación anterior** de que estaba bloqueado |
| `readiness:scorecard:check` | Pasa | 65 % verificado, 80 % techo |
| `presentation:check` | Pasa | Contador alineado en `main` |
| `env:check` | Pasa | 0 variables sin uso |
| `evolution:check` | Pasa | 14 sistemas, esquema válido |
| `governance:audit-check` | Pasa | 10 hallazgos |
| Migraciones `0016` / `0017` | Aceptado como `medium` | Resuelto en `main` por `0b68829`. Mi arreglo queda superado |

## 5. Pruebas

Medición en `main` con `node_modules` temporal (enlace a `/opt`):

- **704 pruebas:** 686 pasan, 18 fallan.
- **Los 18 fallos son ambientales, ninguno es de código.** Causas: faltan `pg`, `jose` y `next`; y la `zod` disponible en `/opt` es la 3.25, mientras el proyecto declara `^4.6.7`. `z.toJSONSchema` sólo existe en la 4, y por eso `open-integrity-standard` devuelve 503 en mi entorno.
- Esto **corrige** la cifra que di antes (19 fallos, 54 errores). Aquel número también era ambiental, pero lo presenté sin esta distinción.
- **No puedo afirmar que la suite esté verde.** Sólo afirmo que los fallos observados se explican por el entorno. La prueba real requiere `pnpm install --frozen-lockfile` con red.

## 6. Correcciones a afirmaciones previas

1. **Secretos:** dije que los fixtures de `services/isabella` bloqueaban `main`. Ya no es así desde `4b7a058`.
2. **Migraciones:** dije que mi PR era necesaria. `main` ya tiene una solución equivalente desde `0b68829`.
3. **Fallos de suite:** dije 19. La cifra correcta es 18, y todos son ambientales.
4. **CI como evidencia:** en el README y en la auditoría anterior figuran criterios "verificados" que dependen de CI. Hoy ningún CI ha corrido.

## 7. Estimación de preparación para producción

El marcador tiene tres lecturas y ninguna es la definitiva:

| Lectura | Valor | Método |
|---|---|---|
| Suelo del marcador | 65 % | Criterios verificados en el repositorio (25 de 38, peso 65) |
| Heurística del proyecto | 72,5 % | Declarado cuenta al 50 % |
| **Estimación honesta hoy** | **~60 %** | Igual que la heurística, pero los 8 criterios que dependen de CI remoto (peso 24) pasan de verificados a declarados |
| Techo sin infraestructura | 80 % | Lo que el repositorio puede llegar a demostrar |
| 100 % | No alcanzable desde el repositorio | Requiere CI remoto, base objetivo, backups probados, gestor de secretos y firmas legales |

**Criterios que dependen de CI y pasan a "declarado" en la estimación honesta:** A3 (typecheck), A4 (build), A5 (pruebas), A6 (instalación reproducible), A8 (pytest de gobernanza), B1 (escáner de secretos), C3 (verificador de ledger) y C5 (contrato de auditoría). Su peso total es 24.

## 8. Deuda técnica medida

- **Marcadores TODO / FIXME / HACK reales:** 0. La búsqueda inicial dio falsos positivos por la subcadena de `MÉTODO`.
- **`@ts-ignore` / `@ts-expect-error` / `any` explícito:** 0 en `app`, `lib`, `components`.
- **`console.log` en `app` y `lib`:** 0.
- **Pruebas saltadas:** 0.
- **Archivos fuente de más de 40 KB:** 8. La deuda real es de tamaño y de mezcla de contenido bilingüe con marcado (`app/utamv/page.tsx`, 69 KB; `app/isabella/page.tsx`, 57 KB).
- **Migraciones con prefijo duplicado:** 2 pares, documentados y aceptados como `medium`. No se renombran porque ya están registrados por nombre y SHA-256.

## 9. Lo que falta, por dueño

**Lo que el repositorio puede avanzar sin infraestructura:**
1. Abrir PR de `fix/audit-build-generated-assets`.
2. Cerrar #121 y #123 (duplicadas y superadas), tras tu confirmación.
3. Revisar #122 línea por línea antes de fusionar, por ser un cambio de seguridad.
4. Partir las páginas de más de 40 KB, empezando por `app/utamv/page.tsx`.

**Lo que requiere a ti o a un proveedor:**
1. Reactivar la facturación de GitHub Actions. Sin esto no hay evidencia de CI en ninguna rama.
2. Ejecutar `pnpm install --frozen-lockfile` con red, y luego `typecheck`, `build` y la suite completa. Ésta es la primera señal real que falta.
3. Medir el rendimiento de `feat/hcu-visual-2026-12-05` en un dispositivo real.
4. Reconciliar la base de migraciones en cada entorno (`tamv_schema_migrations`).
5. Configurar staging, backups con simulacro de restauración, alertas y gestor de secretos.
6. Obtener firmas legales de cobro y definir contactos de guardia.

## 10. Lo que no hice

- No fusioné ninguna PR.
- No cerré PR ajenas ni duplicadas: la recomendación queda para tu confirmación.
- No reactivé CI ni cambié facturación.
- No toqué migraciones ni sistemas vivos.
- No revisé el contenido funcional de #122 más allá de su alcance declarado en los commits.
