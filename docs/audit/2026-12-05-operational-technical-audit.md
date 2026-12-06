# Auditoría operativa y técnica — 2026-12-05

**Alcance:** operación, documentación, gates de CI y deuda técnica del repositorio, medidos en esta sesión. No cubre sistemas vivos.
**Método:** se ejecutaron los scripts que el propio proyecto declara (`package.json` y `.github/workflows/ci.yml`) y se contrastó la documentación con el código.
**Entorno:** sin red al registro de npm, por lo que no fue posible `pnpm install`. `typecheck`, `build` y la suite completa no se pudieron reproducir aquí. Todo lo marcado como "no reproducido" requiere un entorno con dependencias.

## 1. Interpretación de la meta

"1005" se interpreta como **100 % de preparación para producción**, la meta que define `docs/production/readiness-scorecard.md`.

El marcador no es un porcentaje de avance de código. Mide evidencia: el 65 % es verificado en el repositorio, el 15 % está declarado sin ejecución comprobable y el 20 % depende de sistemas vivos. El propio marcador fija un **techo de 80 % condicionado** para el repositorio. Los 20 puntos restantes requieren acceso a infraestructura, credenciales o decisiones de terceros. **Ningún cambio de código puede llevar el marcador al 100 % por sí solo.**

## 2. Línea base medida

| Gate (comando del proyecto) | Antes | Después de esta auditoría |
|---|---|---|
| `env:check` | OK (83 variables documentadas, 0 sin documentar) | OK |
| `security:secrets` | OK | OK |
| `evolution:check` | OK (14 sistemas) | OK |
| `governance:audit-check` | OK | OK |
| `deploy:verify:check` | OK (b062e18, 11/11) | OK |
| `WEBINSTITUCIONAL-TAMVONLINE/tools/i18n.mjs audit` | OK (0 errores) | OK |
| `msr:v2:vectors:check` | OK (5 vectores) | OK |
| `readiness:scorecard:check` | OK | OK |
| `presentation:check` | **FALLA** (contador de pruebas desactualizado: 130 vs 132) | OK (regenerado) |
| `audit:gaps --strict` | **FALLA** (2 hallazgos altos de migraciones) | OK (las dos colisiones quedan como `info` documentado) |
| `governance:ledger-check` | Requiere `DATABASE_URL` (esperado) | Sin cambio |
| `npm test` | **691 ejecutadas, 672 aprobadas, 19 fallos, 54 errores de módulo** | Sin cambio (ver §4) |
| `typecheck`, `build` | No reproducibles (sin dependencias) | Sin cambio |

## 3. Hallazgos y acciones

### 3.1 Corregidos en esta auditoría

**H1. `audit:gaps --strict` fallaba por colisiones de migración ya documentadas.** Las migraciones `0016` y `0017` tienen dos archivos cada una. Son inmutables: el migrador registra cada archivo por nombre y SHA-256, y renombrarlos haría que migraciones ya aplicadas parezcan pendientes. La prueba `db-migration-contract` ya listaba esas dos colisiones, pero el auditor de CI no las reconocía, así que el gate fallaba aunque la prueba pasara.
- *Acción:* la lista vive ahora en `DOCUMENTED_LEGACY_COLLISIONS` y la usan la prueba y el auditor. Las colisiones se reportan como `info`. Cualquier colisión nueva sigue siendo de severidad alta y bloquea `--strict`. Se añadió una prueba que lo verifica.
- *Documentado en:* `docs/database/migrations.md`, sección "Colisiones legadas documentadas".

**H2. Contador de pruebas desactualizado en la presentación.** Decía 130 archivos de prueba; hay 132.
- *Acción:* `pnpm presentation:build` regenerado. Cambio de dos líneas en `.md` y `.html`.

**H3. El README afirmaba "760 pruebas, 0 fallos" sin distinguir la fecha ni el entorno.** No se pudo reproducir esa cifra: en esta sesión, sin dependencias, la suite dio 691 ejecutadas y 19 fallos.
- *Acción:* se añadió una fila con la medición de hoy y se aclaró en la tabla de suite local que la cifra 760/760 no fue reproducida. La cifra histórica se conserva, marcada como histórica.

### 3.2 Pendientes que requieren decisión o infraestructura

**P1. CI remoto bloqueado por facturación de la cuenta (H, bloqueante).** El marcador lo marca como `desconocido` (A7). Es la brecha de mayor peso: sin CI verde no hay evidencia de que el commit candidato pase los gates. *Desbloqueo:* resolver facturación de GitHub Actions. Después, ejecutar CI sobre `feat/manual-integridad-editorial`.

**P2. Dependencias no reproducibles desde este entorno (M).** `zod`, `jose` y `pg` no están instalados, lo que explica 54 de los errores de la suite. *Desbloqueo:* `pnpm install --frozen-lockfile` en CI o en una máquina con red. Luego volver a medir la suite y actualizar la cifra del README.

**P3. Pruebas fallidas no atribuibles a dependencias (M, por verificar).** Quedan 19 fallos. De ellos, `presentation-deck` ya se corrigió. Los demás deben revisarse con dependencias instaladas para separar fallos reales de fallos por entorno.

**P4. Migraciones `0016` y `0017` duplicadas (M, decisión).** La excepción documentada evita que el gate bloquee, pero el problema de fondo sigue: dos archivos por prefijo. *Decisión necesaria:* reconciliar la línea base en cada base compartida consultando `public.tamv_schema_migrations`. Solo después se puede reordenar, y nunca cambiando archivos ya registrados.

**P5. Advertencia de módulo en `package.json` (B).** Node avisa que `lib/msr/v2/index.ts` no declara `"type"`. No bloquea, pero genera sobrecarga de parseo en cada ejecución. *Acción sugerida:* declarar el tipo de módulo de forma explícita, previa prueba completa, porque afecta a todos los `.js` y `.mjs` del proyecto.

**P7. `security:secrets` falla en `main` por fixtures de `services/isabella` (A, bloqueante para CI).** El escáner marca patrones con forma de credencial en `services/isabella/.sops.yaml`, `SOPS_AGE_GUIDE.md` y en varios tests (`AKIA…`, `sk_live…`). Son, en lo visible, ejemplos y fixtures de prueba, pero el gate es fail-closed y no distingue. Esta rama no toca `services/`, así que la falla es heredada de la importación de Isabella. *Decisión necesaria:* reemplazar los fixtures por valores sintéticos no reconocibles, o registrar excepciones con ruta y motivo fijos. No se resolvió en esta auditoría.

**P6. Controles de sistemas vivos (todos los `desconocido` del marcador).** Son los 20 puntos restantes: staging con smoke test identificado (D6), backup restaurado con simulacro (C6), alertas de errores (D5), gestor de secretos del proveedor (B9), estado de migraciones en el entorno objetivo (C2), contactos y guardias (D9), y firmas legales de cobro (E3). Ninguno se resuelve desde el código.

### 3.3 Deuda técnica medida

| Indicador | Resultado | Lectura |
|---|---|---|
| `@ts-ignore` / `@ts-expect-error` en `app`, `lib`, `components` | 0 | Sin supresiones de tipos |
| `any` explícito o `as any` | 0 | Tipado estricto respetado |
| `console.log` en `app` y `lib` | 0 | Sin trazas de depuración |
| Pruebas saltadas (`skip`) | 0 | Ninguna prueba desactivada en silencio |
| Marcadores TODO/FIXME/HACK reales | 0 | La búsqueda inicial dio 12 falsos positivos por la subcadena de `MÉTODO` |
| Archivos fuente de más de 40 KB | 8, varios de más de 45 KB | Deuda de **mantenibilidad**: páginas como `app/utamv/page.tsx` (69 KB) y `app/isabella/page.tsx` (57 KB) mezclan contenido bilingüe con marcado |

La deuda más relevante no es de marcadores sino de **tamaño y mezcla de contenido con código**. Extraer el contenido bilingüe a datos tipados reduciría el riesgo de divergencia entre ES y EN. Es una refactorización de varias sesiones, no un cambio de esta auditoría.

## 4. Verificación de lo que esta auditoría cambió

- `audit:gaps --strict`: exit 0.
- `readiness:scorecard:check`, `presentation:check`, `evolution:check`, `security:secrets`, `env:check`, `msr:v2:vectors:check`: exit 0.
- `tests/db-migration-contract.test.mjs`, `encyclopedia-native`, `documentation-navigation`: 22 de 22 aprobadas.
- No se modificó el marcador de preparación para reflejar esta auditoría. Su porcentaje sigue siendo 65 % verificado y 80 % techo.

## 5. Hoja de ruta hacia 100 %

**Trabajo que el repositorio puede avanzar sin infraestructura:**
1. Resolver los 19 fallos de la suite con dependencias instaladas (P3).
2. Convertir el contenido bilingüe de las páginas más grandes en datos tipados (§3.3).
3. Declarar el tipo de módulo de `package.json` tras verificar la suite completa (P5).

**Trabajo que requiere al titular o a un proveedor:**
1. Reactivar facturación de GitHub Actions y ejecutar CI completo sobre la rama candidata (P1).
2. Reconciliar la línea base de migraciones en cada base compartida (P4).
3. Configurar staging, backups con simulacro de restauración, alertas y gestor de secretos (P6).
4. Obtener firmas legales de cobro (E3) y definir contactos de guardia (D9).

Al completar 1 y 2 del primer grupo y los puntos de P1 y P6, el marcador podría acercarse al techo de 80 %. Pasar de 80 % a 100 % exige evidencia en sistemas vivos que no existe todavía.

## 6. Estado del repositorio al cierre

Cambios incluidos en `audit/operativa-2026-12-05`, rama creada desde `main` tras la fusión de #119:
- `scripts/db-migration-contract.mjs` (lista de colisiones documentadas)
- `scripts/audit-repository-gaps.mjs` (reconocimiento de colisiones)
- `tests/db-migration-contract.test.mjs` (prueba de la lista y de la regla)
- `docs/database/migrations.md` (sección de colisiones)
- `docs/presentation/tamv-executive-brief.md` y `.html` (contador regenerado)
- `README.md` (fila de re-medición)
- `docs/audit/2026-12-05-operational-technical-audit.md` (este documento)

La lista de colisiones quedó en una sola fuente (`DOCUMENTED_LEGACY_COLLISIONS`), que usan el migrador, el auditor y la prueba. Ningún archivo de migración fue modificado ni renombrado.
