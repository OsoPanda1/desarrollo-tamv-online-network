# Unificación operacional de gobernanza, evidencia y descubrimiento público

Este documento es el índice honesto entre especificación, código, prueba y superficie visible. No es certificación, auditoría externa, opinión legal ni autorización de producción. Los estados aplicables siguen siendo **Declarado → Implementado → Probado → Desplegado → Verificado externamente**; una fila en esta tabla no adelanta el estado de las demás.

## 1. Matriz especificación → código → límite

| Sistema | Especificación | Código real en este repositorio | Límite actual |
|---|---|---|---|
| LATAMV 2.0 | `docs/governance/latamv-v2-specification.md` | `lib/governance/latamv-v2.ts`; evaluador determinista con vigencia, `strictest-wins` y `default-deny` | Conteo aritmético de aprobaciones, no quórum criptográfico. `signatureMetadata` es etiqueta no verificada. Sin DID, ZK, pasaporte, auto-sanación ni autorización productiva. |
| TPVA Fase 1 | `docs/specs/tpva-receipt-v1.md`, esquema y 15 vectores | `lib/proofs/canonical.ts`, `hash.ts`, `validate.ts`, `verify.ts`; 9 pruebas de contrato | Contrato y verificador offline. No emite recibos productivos, no gestiona claves privadas, no crea API `/api/v1/proofs` y no concede insignia externa. Fases 2–7 pendientes. |
| CEV v1 | `docs/architecture/evidence-receipt-v1.md` | `lib/evidence/receipt.ts` y `POST /api/v1/evidence/receipts/verify` | Forma e integridad stateless. Sin firma, URL fetching, persistencia, autoría ni revisión humana. No es TPVA. |
| Tarjeta de gobernanza Python | `govcard_unified/README.md` | `govcard_unified/src/govcard_unified/`; 6 pruebas y demo end-to-end | Arnés de referencia aislado. No se importa desde Next.js, no corre en el build, no llama red y no emite certificación. |
| Unificación nativa | Este documento | `lib/governance/unified-card.ts`, `unified-policy.ts`, `claim-guard.ts`, `decision-log.ts`, `decision-receipt.ts`, `unified.ts` | Capa TypeScript en memoria. Reutiliza LATAMV como suelo `default-deny` y LGS como cadena. Sin firma, KMS/HSM, persistencia, aprobación real ni efectos sobre acciones. |
| Runtime de agentes gobernados | `docs/governance/agent-governance-notebook.md` | `lib/governance/agent-runtime/*.ts`; 12 pruebas en `tests/agent-governance-runtime.test.mjs` | Patrones del cuaderno forjados como código propio: capacidades, router, kill switch, presupuesto, credenciales por referencia, redacción, aprobación y gate previo al efecto. Sin dependencias, red, shell, secretos ni efectos incorporados. |
| Cadena LGS | `lib/lgs/audit-chain.ts`, `merkle.ts` | Funciones puras de hash encadenado y Merkle | Detecta cambios dentro de la secuencia entregada. No prueba autoría, tiempo confiable, no-repudio ni impide truncado completo. |
| Puente Hugging Face | `docs/evidence/README.md` | `lib/huggingface/public-snapshot.ts`, `governance-datasets-snapshot.ts`, `GET /api/v1/huggingface` | Metadatos públicos comiteados y acotados. Sin red en runtime, tokens, filas de datasets, pesos, inferencia ni revisión externa. |
| Auditoría externa | `lib/governance/external-audit-request.ts` | Borrador local con `mailto:` de asunto | No envía, no abre caso, no concede acceso y no acredita auditoría completada. |
| Cuaderno de gobernanza de agentes | `docs/governance/agent-governance-notebook.md` | Documento Markdown de referencia consolidada | Fuente editorial aportada por el usuario. No adopta herramientas de terceros, no verifica cifras externas y no añade controles de runtime. |

## 2. No interoperabilidad deliberada

| Formato | Uso | No se reutiliza como |
|---|---|---|
| `tpva-receipt/v1` | Verificación offline de build/artefacto con estados de evidencia interna | Recibo de decisión operativa ni CEV |
| `tamv.evidence_receipt.v1` | Sobre portable de evidencia declarada | Recibo TPVA ni prueba de autoría |
| `tamv-governance-decision/v1` | Registro interno de una decisión previa al efecto | Recibo firmado, atestación SLSA ni credencial externa |
| `tamv-hf-public-metadata/v1` | Descubrimiento de repositorios públicos | Evaluación, adopción, licencia de uso ni endorsamiento |
| `tamv-hf-governance-datasets/v1` | 63 listados públicos de `search=governance`, páginas 3–7 | Conjunto importado, descargado, licenciado o verificado |

Un hash de un formato no valida otro. El validador de decisiones rechaza explícitamente esquemas cruzados; un `VERIFIED` de TPVA es un estado interno, no una insignia de tercero.

## 3. Reglas de precedencia de la unificación

1. LATAMV 2.0 es el suelo: si no hay regla activa, hay factor ausente o la regla es `DENY`, el resultado es `DENY`.
2. Una regla de la tarjeta puede añadir `REQUIRE_APPROVAL` o `HOLD`, pero **nunca puede convertir un `DENY` de LATAMV en `ALLOW`**.
3. `REQUIRE_APPROVAL` se encola sólo en memoria y se registra en LGS como `denied` con `pendingApproval: true`; no ejecuta ni aprueba nada.
4. `HOLD` bloquea sin crear aprobación pendiente.
5. `ClaimGuard` se aplica a prosa pública, no al enum `ProofState`. La evidencia pendiente bloquea lenguaje asertivo de verificación, certificación, cumplimiento o finalización.
6. La decisión se registra en la cadena LGS existente y produce un recibo interno con `receipt_hash` sha256 canónico, `signature: "not-integrated"`, `external: "not-requested"` y `pqc: "not-used"`.

## 4. Flujo operativo permitido

1. Validar una tarjeta con `parseUnifiedGovernanceCard()`; datos sintéticos únicamente.
2. Crear un runtime con `createUnifiedGovernance(card)`.
3. Llamar `evaluateBeforeEffect()` con actor, acción, contexto y marca de tiempo UTC.
4. Verificar `ledgerIntegrity` y `receiptChainIntegrity` antes de mostrar cualquier estado.
5. Si el veredicto no es `ALLOW`, no producir efectos y mostrar el motivo y la evidencia pendiente.
6. Si hay `REQUIRE_APPROVAL`, entregar la solicitud a un humano o sistema externo; este módulo no lo resuelve.

No se crean rutas `/api/v1/proofs`, migraciones, tablas ni secretos. No se modifica `lib/db/schema.ts`, `migrations/`, `drizzle/`, `supabase/migrations/`, Xclusive ni BOOKPI. Las referencias privadas a Isabella/Horizon quedan fuera de este documento como **referencia privada omitida**.

## 5. Estado del catálogo público de Hugging Face

El snapshot comiteado `docs/evidence/huggingface-governance-datasets-snapshot.json` congela las cinco páginas solicitadas con `sort=trending&search=governance`:

| Página | Entradas |
|---|---:|
| `p=3` | 30 |
| `p=4` | 30 |
| `p=5` | 3 |
| `p=6` | 0 |
| `p=7` | 0 |
| **Total único** | **63** |

La interfaz informó 153 resultados totales; el snapshot conserva los 63 identificadores únicos de esas páginas, con 62 repositorios públicos y uno etiquetado `gated-manual` del que no se descargó contenido. El generador `scripts/hf-governance-datasets-snapshot.mjs` es de desarrollo y usa solicitudes públicas de solamente lectura; el validador `lib/huggingface/governance-datasets-snapshot.ts` limita esquema, longitudes, campos, fechas y conteos. La ruta pública sirve ese archivo local, sin acceso a red: `GET /api/v1/huggingface`.

## 6. Límites no negociables

- No certificación, cumplimiento legal, acreditación ni revisión externa.
- No firma Ed25519, KMS/HSM, marca de tiempo fiable ni no-repudio en la capa unificada.
- No PQC efectivo: `pqc: "not-used"`.
- No SLSA runtime: cualquier etiqueta de procedencia de build es ilustrativa, no una atestación.
- No inferencia, pesos, filas de datasets, tokens ni repositorios privados.
- No autorización de producción: la evaluación es local, determinista y sobre datos de ejemplo.
- Marca institucional: **TAMV ONLINE NETWORK** (sin renombrar).
- Alerta abierta de Dependabot n.º 23 (`CVE-2026-118764` / `GHSA-g3hv-75wg-m249`): `minimatch@10.2.6`, dependencia transitiva de desarrollo vía `@ts-morph/common` en `pnpm-lock.yaml`. No hay versión parcheada publicada en la serie 10.x al revisar este árbol; no se aplicó una actualización especulativa. Requiere seguimiento del mantenedor y reclasificación cuando exista una corrección verificable. No sustituye revisión de seguridad externa.

## 7. Validación local

Ejecutada sobre este árbol el 30 de noviembre de 2026:

| Comando | Resultado |
|---|---|
| `pnpm exec tsc --noEmit --incremental false` | Correcto, sin errores de tipos. |
| `pnpm test` | **543/543** pruebas, 0 fallos, incluidas las regresiones de gobernanza, verificación local de TAMV Pass, PKCE, catálogo HCU, procedencia, paquete TPVA, preflight `0008` y contrato OpenAPI. |
| `pnpm build` | Correcto; huella de evidencia de build recalculada por el script del repositorio. |
| `python -B -m pytest -p no:cacheprovider -q` en `govcard_unified/` | **12 passed**. |
| `python -B demo_end_to_end.py` en `govcard_unified/` | Salida esperada: `DENY`, `REQUIRE_APPROVAL`, ledger íntegro, `Claim permitido: False`, 2 alertas de decay y 1 hallazgo SARIF. |

Una ejecución intermedia de `pnpm test` registró 399/400 por el plazo de 180 s de `tests/tamv-pass-verifier.test.mjs`; el mismo archivo pasó aislado y la ejecución completa posterior quedó en 400/400. Durante esta revisión, otra ejecución registró 503/505: una prueba exigía la frase «apoyo institucional» en el README y otra conservaba una expectativa antigua del título bilingüe de `/origenes` frente al metadata SEO ya presente en `origin/main`. Ambos contratos se alinearon y la ejecución intermedia posterior quedó en 505/505. Tras cablear las superficies documentadas pendientes, la ejecución final de esta revisión quedó en 543/543. Se reportan como datos observados, no como evidencia de estabilidad en CI.

Estos resultados son locales sobre un commit concreto. No sustituyen CI, staging, producción, despliegue ni verificación externa.

## 8. Referencia editorial incorporada

El documento `docs/governance/agent-governance-notebook.md` conserva el cuaderno **Kit de Gobernanza para Agentes de IA** aportado en esta revisión. Registra el ecosistema citado, la taxonomía, los fundamentos para flujos asistidos, la correspondencia con TAMV y una matriz integrada de control.

Su estado es **Declarado** como fuente e **Implementado** como documento Markdown. Las herramientas de terceros, sus métricas y sus afirmaciones de cumplimiento no se presentan como productos adoptados, probados en producción, desplegados ni verificados externamente. Los patrones operativos que describe se forjaron como código propio en la sección 9.

## 9. Patrones forjados como código nativo

No se añadió ninguna librería de las herramientas citadas. Se implementaron sus patrones con módulos TypeScript del repositorio, bajo la precedencia LATAMV y la cadena LGS:

| Patrón del cuaderno | Implementación nativa | Límite |
|---|---|---|
| Anillos de ejecución y gate de baja latencia | `governed-tool-runner.ts` con `decisionTransform` de degradación controlada en `unified.ts` | No mide latencia p99, no es un motor de políticas externo y no sustituye autorización del servidor. |
| Mínimo privilegio, contrato de herramientas y rutas permitidas | `capability-contract.ts` | Contrato sintético estricto; no concede permisos de sistema ni de producto. |
| Credenciales por llamada | `credential-broker.ts` | Sin proveedor integrado: las herramientas que requieren credencial se deniegan. El material nunca se serializa. |
| Kill switch y aprobación humana | `kill-switch.ts` y `CAP-HUMAN-APPROVAL` en el runner | Empieza detenido; `resume()` es estado en memoria, no aprobación real ni firma. |
| Ledger encadenado y puntos de control Merkle | `decision-log.ts` y `buildMerkleTree()` de `lib/lgs/merkle.ts` | Reutiliza LGS; no crea un segundo ledger ni anclaje externo. |
| DLP en ruta de ejecución | `redaction.ts` | Heurística local y acotada; no es DLP certificado ni detectable exhaustivo. |
| Control de costos | `budget-meter.ts` | Contabilidad en memoria; no paga, factura ni consulta precios. |
| Router de intención determinista | `intent-router.ts` | Seis intenciones fijas; sin LLM, red, persistencia ni efecto. |
| Compuertas previas al código y posturas | Posturas `prototype`, `production`, `enterprise` ya presentes en `unified-card.ts` | No se añadió pre-commit propio ni se adoptó Squelette, sofagent ni SEMAPRAX. |
| Recibos verificables offline | `decision-receipt.ts`, `tamv-governance-decision/v1` | No es TPVA, CEV, atestación SLSA ni credencial externa. |

El runner ejecuta sólo un efecto **inyectado por el llamador** y únicamente cuando el veredicto final es `ALLOW`. No trae efecto, herramienta, red, shell ni lectura de `process.env`; las pruebas lo comprueban. Este diseño evita incorporar decenas de productos inutilizables: adopta el comportamiento verificable, no el nombre comercial.

**Proyecto impulsado con colaboración de tecnología latinoamericana TAMV ONLINE NETWORK Orgullosamente Realmontenses.**
