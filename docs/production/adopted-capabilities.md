# Capacidades adoptadas desde los artefactos analizados

Fecha de análisis: 30 de noviembre de 2026.

Este documento registra qué se revisó, qué se adoptó de forma nativa en TAMV
Online Network y qué se rechazó. Su objetivo es que la adopción sea auditable:
cada capacidad implementada tiene archivo, prueba y puerta de CI.

## Método

1. Se inventariaron los adjuntos por tipo: telemetría de editor, cachés de
   plugins, registros de sesión, un proyecto previo completo y un respaldo de
   sitio estático.
2. Se leyó sólo estructura y metadatos de los artefactos de sesión. No se
   copiaron instrucciones, credenciales ni rutas internas a código de TAMV.
3. Se separó **concepto** de **implementación**: un diseño útil se reescribió
   con el vocabulario, los contratos y las pruebas de este repositorio.
4. Nada se declaró adoptado sin una prueba que lo ejerza y una puerta que lo
   valide.

## Inventario y disposición

| Artefacto | Qué es | Disposición |
|---|---|---|
| `.qoder/skill-usage.json` | Contadores de uso de skills del editor | **Adoptado como señal**: confirma que existía una capa de skills (`skill-creator`, `node-repl-shell-fallback`, `isabella-release-validation`). No se copió su contenido. |
| `plugins/cache/.../Presentations/0.1.3/skills/pptx/SKILL.md` | Método para generar presentaciones | **Adoptado el método**, no el motor: material → narrativa → páginas con fuente → marcar lo no verificado. |
| `Presentations/.../runtime/*.cjs` (≈2,9 MB) | Runtime MCP de Office | **Rechazado**: binario de terceros, sin auditoría local, innecesario para el objetivo. |
| `security-resources/security-scan/.qoder-plugin/*` | Plugin SAST con hooks post-edición y pre-push | **Adoptado el principio** (revisión antes de publicar) en la puerta de salida de skills y en `security:secrets`. **Rechazado** el binario `qodersec`. |
| `projects/.../ISABELLA-VERSION-TERMINUS-V6/` | Proyecto previo con capa de skills, escáneres y medidor de avance | **Adoptados conceptos** de contratos, compuerta de evidencia, redacción de secretos y evidencia de despliegue. **Rechazado** portar módulos completos: otra arquitectura, otro árbol y afirmaciones no verificadas en este repositorio. |
| `audit-logs/tsc-files.txt` (2 337 rutas) | Inventario de archivos de un árbol anterior | **Usado sólo como mapa de nombres de capacidad**. No es evidencia de este repositorio. |
| `logs/sessions/**/*.jsonl` (hasta 12 MB por archivo) | Transcripciones del editor | **No adoptado**: telemetría de sesión, no fuente de verdad. Se revisó estructura, no instrucciones. |
| `respaldo-tamv-online-network/TAMV-Online-Network.qoder.site.copia` | Artefacto de un sitio estático institucional | **Rechazado**: otro proyecto y otro modelo de despliegue. |
| `Qoder-win-x64-user.exe`, `.noderoot/node.exe`, `.chrome-headless-profile` | Binarios y perfiles locales | **Rechazado**: no son código del proyecto. |

## Capacidades implementadas

| Capacidad | Archivo | Prueba | Puerta |
|---|---|---|---|
| Contratos de skill con evidencia, riesgo y auditoría | `lib/skills/contracts.ts` | `tests/skills-runtime.test.mjs` | `pnpm test` |
| Registro determinista y ejecutor fail-closed | `lib/skills/registry.ts` | `tests/skills-runtime.test.mjs` | `pnpm test` |
| Puerta de salida con redacción de credenciales | `lib/skills/output-gate.ts` | `tests/skills-runtime.test.mjs` | `pnpm test` |
| Skill de marcador de preparación | `lib/skills/packs/readiness.ts` | `tests/skills-runtime.test.mjs` | `pnpm test` |
| Skill de compuerta de evidencia | `lib/skills/packs/evidence.ts` | `tests/skills-runtime.test.mjs` | `pnpm test` |
| Skill de frontera de secretos | `lib/skills/packs/secret-boundary.ts` | `tests/skills-runtime.test.mjs` | `pnpm test` |
| Skill de guion de presentación | `lib/skills/packs/presentation.ts` | `tests/skills-runtime.test.mjs` | `pnpm test` |
| Verificador de despliegue y evidencia sellada | `scripts/verify-deployment.mjs` | `tests/verify-deployment.test.mjs` | `pnpm deploy:verify:check` |
| Contrato de `.env.example` | `scripts/check-env-example.mjs` | `tests/env-example-contract.test.mjs` | `pnpm env:check` |
| Presentación ejecutiva reproducible | `scripts/build-presentation.mjs` | `tests/presentation-deck.test.mjs` | `pnpm presentation:check` |
| Divulgación de seguridad RFC 9116 | `public/.well-known/security.txt` | `tests/security-txt.test.mjs` | `pnpm test` |

## Reglas que se conservaron del material original

- **No inventar cifras.** Toda cifra de la presentación procede de un artefacto
  versionado; lo que no tiene fuente se marca como no verificado.
- **Separar declarado de verificado.** El marcador mantiene cuatro estados y no
  convierte lo desconocido en aprobado.
- **Pedir revisión humana en riesgo alto.** El ejecutor marca
  `requiresHumanReview` para riesgo `high` y `critical`, y para cualquier
  resultado bloqueado por secretos.
- **No confundir una observación con una certificación.** La evidencia de
  despliegue declara URL, commit y fecha; no afirma disponibilidad futura.

## Rechazos deliberados

- Copiar `node_modules`, binarios o runtimes de plugins de terceros.
- Instalar el MCP de Office o el binario de seguridad de Qoder.
- Reutilizar porcentajes o afirmaciones de READMEs anteriores sin recalcularlos
  contra este árbol.
- Usar transcripciones de sesión como evidencia de cumplimiento.
- Presentar el respaldo del sitio estático como parte de este repositorio.

## Impacto medido

| Medida | Antes | Después |
|---|---:|---:|
| Verificado en el repositorio | 63 % | **65 %** |
| Techo condicional | 78 % | **80 %** |
| Estimación heurística | 70,5 % | **72,5 %** |
| Desconocido | 22 % | **20 %** |

El único punto que subió es el despliegue de producción verificado (D8, 2
puntos), porque ahora existe una observación registrada: 11 de 11 comprobaciones
HTTP aprobadas sobre el commit `4af6dbe`. Los 20 puntos restantes siguen
dependiendo de CI, base de datos, staging, alertas, gestor de secretos y
aprobaciones legales.

## Límites

- Los artefactos analizados son de un editor y de un proyecto anterior; no
  acreditan el estado actual de TAMV.
- La capa de skills es nueva y sólo está cubierta por pruebas unitarias; no se
  ha ejercitado con tráfico real ni con modelos externos.
- La puerta de salida detecta credenciales de alta confianza, no todas las
  clases de secreto ni datos personales.
- La presentación generada es un guion verificable, no una pieza de diseño
  final ni una certificación de lo que contiene.
