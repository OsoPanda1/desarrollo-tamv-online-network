# TAMV — Integración para producción (conocimiento operativo v1)

Estado: **referencia de integración**, no evidencia de despliegue.

Revisión contra el repositorio: rama `feat/comunidad-foro-permisos`, 2026-12-06. Cada módulo lleva un estado verificado en código. Donde no se pudo verificar, se marca explícitamente.

## Leyenda de estados

| Estado | Significado |
|---|---|
| **Presente** | Código y ruta o test identificados en este repo. No implica despliegue ni validación en producción. |
| **Parcial** | Existe una parte del alcance; el resto no se localizó. |
| **Subproyecto** | Copia de referencia en `services/isabella/`: no es el runtime. El runtime es `lib/isabella/` (ver `isabella-unified-model.md`). |
| **Planificado** | Sin implementación localizada en el repo. Es especificación. |
| **No verificado** | Mencionado en documentación, pero no se confirmó en esta revisión. |

Regla del [índice de docs](../README.md): un documento o plantilla no prueba que una capacidad exista.

## 1. Alcance y principios

Objetivo: integrar los sistemas de TAMV para un despliegue estable, auditable y escalable, y declarar con precisión qué está hecho y qué falta.

Principios de referencia: soberanía digital, prioridad al creador, ética operativa en tiempo de cómputo (EOCT), transparencia verificable (BookPI) y antifragilidad (capas L0–L3 y meta-gobernanza L4).

La prioridad al creador se concreta en el [modelo de monetización](../legal/MONETIZATION-MODEL.md): el reparto del 75 % aplica al neto de una venta del marketplace procesada por TAMV, no a la reutilización del software Apache-2.0 ni de la documentación CC BY 4.0.

## 2. Capas

| Capa | Función | Estado en el repo |
|---|---|---|
| L0 | Shell mínimo, inicio visual, onboarding, evidencia visible | **Presente**: `app/` (páginas públicas, portal, comunidad). |
| L1 | Servicios críticos: identidad, evidencia, pagos, notificaciones | **Parcial**: autenticación con Better Auth (`lib/auth.ts`), facturación (`app/api/billing/*`, `app/api/webhooks/stripe`), evidencia MSR v2 (`lib/msr/v2`). Notificaciones en tiempo real: **no verificado**. |
| L2 | XR intensivo: DreamSpaces, Live Rooms, KAOS Audio 3D | **No verificado** en esta revisión. |
| L3 | Orquestación: Isabella, DM-X4, Sentinel | **Parcial**: Isabella runtime en `lib/isabella/`; `services/isabella/` es copia de referencia. DM-X4 y Sentinel: **planificados** (ver §3). |
| L4 | Meta-gobernanza: Trinidad federada, reformas, arbitraje | **Parcial**: documentación en `docs/governance/` y `docs/community/governance-charter.md`. Sin mecanismo técnico de arbitraje. |

## 3. Catálogo de módulos

| ID | Módulo | Capa | Estado | Evidencia en el repo | Nota |
|---|---|---|---|---|---|
| AI01 | Isabella Core | L3 | Parcial | `lib/isabella/*`, `app/api/v1/isabella/*`, `services/isabella/` (referencia) | Proxy y rutas ML presentes. Intents con EOCT completo: no verificado. |
| AI02 | Korima Nexus (RAG, Explain API) | L3 | Planificado | Solo referencias de texto | Sin endpoint RAG ni base vectorial verificados. |
| DM01 | DM-X4 Bus (eventos tipados, outbox, DLQ) | L3 | Planificado en el núcleo; subproyecto con patrón | `services/isabella/src/economy/revenue-fabric/outbox-inbox.ts`, `.../storage.ts` | No hay bus de eventos en la aplicación principal. |
| ID01 | ID-NVIDA (DID, consentimiento, confianza de dispositivo) | L1 | Parcial | `lib/auth.ts`, `app/api/account/consent/route.ts`, `services/isabella/src/security/zero-trust/` | Emisión de DID y ledger de consentimiento granular: no verificados. |
| BK01 | BookPI (decision record, audit bundle, anclaje) | L1 | Parcial | `lib/msr/v2/`, `lib/db/schema/msr-v2.ts`, `app/api/v2/msr/*` | Recibos, checkpoints y verificación presentes. Publicación a IPFS y anclaje on-chain: **no encontrados**. |
| SG01 | Anubis Sentinel (detección, forense, rollback) | L3 | Planificado | — | No localizado como módulo. |
| XR01 | DreamSpaces | L2 | No verificado | — | |
| XR02 | KAOS Audio 3D | L2 | No verificado | — | |
| EC01 | Economía (split 75/25, créditos, subastas) | L1 | Parcial | `lib/licensing/monetization.ts`, `tests/licensing-monetization.test.mjs`, `lib/msr/ledger.ts` (piloto) | La política de reparto y su calculadora existen y están probadas. No hay marketplace, checkout, verificación fiscal ni payouts. El 75 % sólo aplica a ventas netas del marketplace, no a reutilización de material abierto. Ver [modelo de monetización](../legal/MONETIZATION-MODEL.md). |
| GW01 | Gateway (auth, ABAC, rate limits, observabilidad) | L1 | Parcial | `lib/rate-limit/distributed.ts`, `lib/rate-limit/server.ts`, `lib/http.ts`, `app/api/health/*` | Límites de tasa presentes. ABAC general por atributos: **no localizado**. |
| NO01 | Notifications (SSE/WebSocket) | L1 | No verificado | — | |
| CT01 | Catalog | L1 | No verificado | — | |
| TR01 | Trueque (ofertas, match, escrow, disputa) | L1 | Planificado | — | Sin rutas de trueque en `app/api/`. |
| MB01 | Memberships (tiers, derechos, expiración) | L1 | Parcial | `app/api/memberships/course-progress`, `app/api/billing/*` | Tiers y derechos por atributo: no verificados como modelo general. |

Comunidad y foro (no estaba en el documento de origen, pero forma parte del alcance actual): **Presente**. Hilos, respuestas, moderación con auditoría (`forum_moderation_events`), eliminación por autor o moderador. Ver [moderación de la comunidad](community-forum-moderation.md).

## 4. Contratos y endpoints

Mapa entre los endpoints objetivo y las rutas existentes. La ruta real es la de la columna derecha.

| Endpoint objetivo | Estado | Ruta existente o nota |
|---|---|---|
| `POST /v1/auth/session` | Parcial | Better Auth en `app/api/auth/[...all]/route.ts`. Ruta y payload distintos. |
| `GET/POST /v1/catalog/products` | Planificado | — |
| `POST /v1/trueque/offers`, `/match`, `POST /v1/disputes` | Planificado | — |
| `POST /v1/bookpi/publish`, `GET /v1/bookpi/{id}` | Parcial | `POST /api/v2/msr/receipts/issue`, `GET /api/v2/msr/receipts/[id]`, `POST /api/v2/msr/receipts/verify`. |
| `GET /v1/stream` (SSE), `GET /v1/ws` | Planificado | — |
| `POST /onboard`, WebAuthn, OIDC `/.well-known/*` | No verificado | Flujo de cuenta vía Better Auth. |
| `POST /isabella/intent`, `POST /isabella/audit` | Parcial | Proxy `app/api/v1/isabella/[...path]/route.ts`. Contrato de intents no verificado. |
| `POST /dmx4/publish`, `GET /dmx4/dlq` | Planificado | — |
| `POST /dao/proposals`, `/dao/vote`, `/dao/simulate` | Planificado | No hay rutas `/dao` en `app/api/`. |

Esquemas objetivo y su equivalente existente:

| Esquema | Estado | Equivalente |
|---|---|---|
| User | Parcial | Tabla de usuarios de Better Auth. Campos `risk_score`, `device_trust` no verificados. |
| Membership | Parcial | Facturación y derechos en `app/api/billing/*`. |
| Product, TruequeOffer, Dispute | Planificado | — |
| EventEnvelope | Planificado | — |
| AuditBundle, DecisionRecord | Parcial | `lib/db/schema/msr-v2.ts` y `forum_moderation_events` (migración 0018). |

El contrato público vigente es [`docs/api/openapi-v1-ecosystem.yaml`](../api/openapi-v1-ecosystem.yaml). Hoy declara solo cuatro rutas, así que no cubre el catálogo anterior.

## 5. Algoritmos y flujos críticos

Todo lo de esta sección es **especificación**, salvo que se indique lo contrario.

### 5.1 EOCT — ética operativa en tiempo de cómputo

- Entrada: intent, contexto (identidad, `device_trust`, `risk_score`), recurso.
- Proceso: beneficencia, no maleficencia, justicia, explicabilidad.
- Salida: `eoctScore` en [0,1], `DecisionRecord` y acción (permitir, bloquear o escalar a una persona).
- Reglas base: las operaciones sensibles requieren doble control y supervisión humana si `eoctScore` está bajo el umbral. Se bloquean categorías prohibidas, riesgo contextual y falta de consentimiento.
- Estado: **Planificado** como motor unificado. Hay referencias en `services/isabella/src/governance/` (subproyecto).

### 5.2 ABAC en el gateway

- Contexto: sujeto (id, roles, `device_trust`, `risk_score`), acción, recurso, entorno (jurisdicción).
- Ejemplo de política: `trueque:propose` requiere `device_trust != "low"` y `risk_score ≤ 50`.
- Estado: **Planificado**. No hay motor de políticas versionadas en el repo.

### 5.3 DM-X4 (backbone de eventos)

- Patrón outbox: persistir en transacción, drenar al bus, borrar del outbox.
- Idempotencia: conjunto de eventos vistos para evitar reprocesos.
- DLQ: cola secundaria para fallos, con alerta si la profundidad supera el umbral de la especificación.
- Estado: **Planificado** en la aplicación principal. El patrón existe en el subproyecto `services/isabella/src/economy/revenue-fabric/outbox-inbox.ts`.

### 5.4 Escrow y disputas (trueque)

- Match con doble confirmación: ambas partes aceptan términos y se inicia el escrow.
- Disputa: caso con evidencia, mediación asignada, y ATIF si cruza jurisdicciones.
- Resolución: publicar `DecisionRecord` y `AuditBundle`, y actualizar el estado sin doble conteo.
- Estado: **Planificado**.

### 5.5 Control de calidad automático de DreamSpaces

- Verificaciones: latencia objetivo, FPS, accesibilidad (subtítulos, contraste), peso de recursos.
- Resultados: aprobar, sugerir LOD, o bloquear la publicación hasta corregir.
- Estado: **No verificado**.

## 6. Seguridad, privacidad y cumplimiento

| Control | Estado | Evidencia o nota |
|---|---|---|
| Autenticación con sesiones | Presente | Better Auth, `lib/auth.ts`. |
| Autorización por rol en acciones de foro | Presente | `lib/forum/permissions.ts`. |
| Mismo origen en escrituras | Presente | `isSameOriginRequest` en `lib/http.ts`. |
| Límites de tasa | Parcial | `lib/rate-limit/*`. Cobertura por ruta no auditada aquí. |
| Revisión de secretos | Presente | `scripts/scan-secret-history.mjs`, workflow `secret-scan.yml`. |
| Análisis estático de código | Presente | Workflow `codeql.yml`. |
| Auditoría append-only | Presente en foro y MSR | `forum_moderation_events` con trigger que bloquea UPDATE y DELETE. |
| Consentimiento granular y revocable | Parcial | `app/api/account/consent/route.ts`. Ledger con exportación PDF/QR: no verificado. |
| Criptografía poscuántica (Kyber/Dilithium; en FIPS, ML-KEM y ML-DSA) | Planificado | `lib/architecture/quantum-readiness.ts` es un borrador público de evaluación. Declara que lo descrito es plan o investigación, no código desplegado. |
| HSM con rotación de 24 h | No verificado | `scripts/rotate-keys.sh` **no existe**. |
| OPA/Gatekeeper | Planificado | No hay políticas de pod en el repo. |
| WAF | No verificado | Configuración externa; no está en el repo. |
| SBOM CycloneDX | No verificado | No hay paso de generación en `.github/workflows/`. |

## 7. Observabilidad y SLOs

Las metas son **objetivos**. Este repo no contiene mediciones que las respalden.

| Meta | Valor objetivo | Estado |
|---|---|---|
| Gateway p95 | < 300 ms | No medido. |
| Tasa de error | < 0,3 % en 5 minutos | No medido. |
| Ingesta en vivo (edge) | < 100–120 ms RTT | No medido. |
| Acuse de BookPI en UI | < 3 s | No medido. |
| Rollback crítico | < 60 s | No probado. |

Presente: `app/api/health/route.ts`, `app/api/health/ready/route.ts` y `app/api/v1/observability/route.ts`. Trazas OTEL, Prometheus y Grafana: **no verificados** en el repo.

## 8. CI/CD y repositorio

Estructura objetivo (monorepo con `apps/`, `services/`, `domains/`, `packages/`, `infra/`): **no es la estructura actual**. El repo usa `app/`, `components/`, `lib/`, `services/latido-g/`, `migrations/` y `scripts/`; `services/isabella/` es solo copia de referencia (ver `isabella-unified-model.md`).

Workflows presentes en `.github/workflows/`: `ci.yml`, `codeql.yml`, `license-compliance.yml`, `secret-scan.yml`, `research-review-contract.yml` y `meticulous-agent-swarm.yml`.

Ausentes: pipeline de canary con pesos, rollback automatizado, generación de SBOM y firma de paquetes Helm. Ver [runbooks de producción](../operations/production-runbooks-v1.md).

## 9. Checklist de producción

| Ítem | Estado |
|---|---|
| Passkeys/OIDC activos y verificados | No verificado en esta revisión. |
| ABAC en gateway con políticas versionadas | Planificado. |
| Migraciones aplicadas y compatibles | Hay 21 archivos en `migrations/`. El estado aplicado en una base real: **no verificado**. Ver [migraciones](../database/migrations.md). |
| OpenAPI sincronizado sin cambios incompatibles | Parcial: el contrato cubre cuatro rutas. |
| Dashboards en verde y alertas (p95, error, DLQ) | No verificado. |
| OPA/Gatekeeper y WAF activos | Planificado / no verificado. |
| SBOM firmado y anclajes BookPI por release | Planificado. |
| Pesos de canary iniciales en 10 % | Planificado. |
| Rollback documentado y probado | Documentado en parte; no probado. Ver runbooks. |
| Trust Center, security.txt, Model Risk publicados | No verificado. Revisar `SECURITY.md`. |
| Constitución y Kórima Codex accesibles | No verificado. |

## 10. Conclusión

Este documento consolida el sistema objetivo. Su valor operativo está en declarar la brecha: lo que existe, lo que es parcial y lo que solo es especificación. Para cerrar una brecha, la evidencia debe ser código, prueba o un registro de despliegue con SHA, no esta página.
