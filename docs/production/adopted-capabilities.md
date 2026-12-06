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

## Ampliación: Isabella, MSR piloto y MSR v2

La revisión posterior de los adjuntos de Isabella y MSR añadió capacidades
nuevas. Ninguna sube el marcador de preparación: son implementación y prueba
local, no despliegue, staging, auditoría ni certificación.

### ISA-API v.GENESIS

Se implementó una capa determinista y local, sin modelos generativos ni red:

| Capacidad | Archivo | Prueba |
|---|---|---|
| ORION — recuperación sobre corpus versionado | `lib/isabella/orion.ts` | `tests/msr-v2-*`, corpus reproducible |
| SOPHIA — síntesis extractiva con citas y vacíos | `lib/isabella/sophia.ts` | cubierto por typecheck y skills |
| ARGUS — simulación heurística de riesgo | `lib/isabella/argus.ts` | cubierto por typecheck y skills |
| MNEMOS — memoria canónica con hash | `lib/isabella/mnemos.ts` | cubierto por typecheck y skills |
| LUMEN — gobernanza fail-closed | `lib/isabella/lumen.ts` | cubierto por typecheck y skills |
| API interna `/api/v1/isabella/*` | `lib/isabella/api.ts` | requiere `TAMV_INTERNAL_API_TOKEN` |
| Corpus reproducible | `scripts/build-isabella-corpus.mjs` | `pnpm isabella:corpus:check` |
| Skills nativas | `lib/skills/packs/isabella.ts` | `tests/skills-runtime.test.mjs` |

Límites: la memoria de MNEMOS es efímera; la API no se ha probado con tráfico
real; la síntesis es extractiva y no sustituye revisión humana; el corpus sólo
indexa documentos versionados.

### MSR piloto (`lib/msr/ledger.ts`)

Nodo de un solo operador con cadena de hashes SHA-256, reloj de Lamport, firmas
Ed25519, Quantum-Split, reglas de guardia, reparación 2-de-3 y BookPI con
épocas Merkle. Expone `/v3/*` y métricas Prometheus mediante
`scripts/msr-node.mjs`.

Límites: no es una red descentralizada, no implementa ML-DSA ni ZK-STARK, no
tiene auditoría externa y no debe custodiar valor real.

### MSR v2 (`lib/msr/v2/`)

Capa nueva de evidencia verificable:

| Capacidad | Archivo | Prueba |
|---|---|---|
| Canonicalización y separación de dominio | `lib/msr/v2/canonical.ts` | `tests/msr-v2-primitives.test.mjs` |
| Firmas Ed25519 y conjuntos de firmas | `lib/msr/v2/crypto.ts` | `tests/msr-v2-primitives.test.mjs` |
| Merkle y checkpoints firmados | `lib/msr/v2/merkle.ts` | `tests/msr-v2-primitives.test.mjs` |
| Recibos `MSR-RECEIPT-V2` | `lib/msr/v2/receipts.ts` | `tests/msr-v2-receipts.test.mjs` |
| Verificador determinista | `lib/msr/v2/verifier.ts` | `tests/msr-v2-receipts.test.mjs` |
| Gobernanza ejecutable | `lib/msr/v2/policy.ts` | `tests/msr-v2-governance.test.mjs` |
| Máquina de estados | `lib/msr/v2/state.ts` | `tests/msr-v2-governance.test.mjs` |
| Idempotencia single-process | `lib/msr/v2/idempotency.ts` | `tests/msr-v2-governance.test.mjs` |
| Errores RFC 9457 | `lib/msr/v2/errors.ts` | `tests/msr-v2-primitives.test.mjs` |
| Vectores reproducibles | `docs/specs/msr-v2-test-vectors/` | `tests/msr-v2-vectors.test.mjs` |
| Verificador CLI | `scripts/msr-v2-verify.mjs` | `pnpm msr:v2:verify <bundle.json>` |

Límites actuales: ya existen endpoints de emisión, consulta, verificación y preparación de checkpoints locales. La migración 0013 define una restricción `UNIQUE` para idempotencia y una tabla outbox escrita en la transacción de emisión; la migración 0015 define checkpoints locales. No se verificó que dichas migraciones estén aplicadas en el entorno de producción ni que la concurrencia haya pasado pruebas de integración contra PostgreSQL. No existe aún un worker de outbox operativo, testigos independientes con firmas verificadas, anclaje RFC 3161, ML-DSA/SLH-DSA implementados ni consenso distribuido. La especificación completa está en [`docs/architecture/msr-v2.md`](../architecture/msr-v2.md).

### Decisión sobre madurez

El marcador de 100 puntos no se recalcula por añadir código no desplegado. Los
puntos de CI, base de datos, staging, alertas, gestor de secretos y aprobaciones
legales siguen abiertos. La afirmación correcta es: **hay más capacidad
implementada y probada localmente; no hay más producción verificada**.
