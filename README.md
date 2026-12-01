# TAMV Online Network

**Tecnología Avanzada Mexicana Versátil · Territorio Autónomo de Memoria Viva**

TAMV Online Network es una iniciativa mexicana independiente para tecnología, investigación, memoria territorial, gobernanza digital y sistemas de evidencia. Este repositorio contiene la aplicación web institucional, sus contratos API, pruebas, migraciones y documentación técnica.

- **Repositorio:** [OsoPanda1/desarrollo-tamv-online-network](https://github.com/OsoPanda1/desarrollo-tamv-online-network)
- **Vista de referencia:** [desarrollo-tamv-online-network.vercel.app](https://desarrollo-tamv-online-network.vercel.app/)
- **Rama principal:** `main`
- **Licencia de software:** Apache-2.0 en LICENSE, según [LICENSE](LICENSE) y con el alcance descrito en [LICENSES.md](LICENSES.md).

> Este README describe el código y la documentación de una revisión concreta. No constituye una certificación de seguridad, una declaración de cumplimiento legal, una acreditación externa ni una garantía de que el despliegue visible corresponda al commit local más reciente.

## Estado actual

El repositorio implementa una plataforma Next.js bilingüe con navegación por audiencias, guía de inicio, investigación, atlas territorial, portal de propuestas, gobernanza, formación, membresías y un hub soberano de protección digital y gobernanza de IA. Esta revisión añade una capa nativa de gobernanza en TypeScript y congela dos snapshots públicos de Hugging Face bajo una sola superficie API.

La distinción de estados es obligatoria:

1. **Declarado:** información editorial, metadatos o intención del proyecto.
2. **Implementado:** código o configuración presentes en el repositorio.
3. **Probado:** comportamiento respaldado por una ejecución reproducible.
4. **Desplegado:** versión disponible en un entorno identificado.
5. **Verificado externamente:** resultado emitido o confirmado por un tercero identificable.

Una ruta, un catálogo, un hash, un DOI, un ORCID o una puntuación interna no prueban por sí solos producción, integración remota, revisión por pares, titularidad o certificación.

## Capacidades principales

- **Experiencia institucional ES/EN:** navegación superior, navegación izquierda para personas y derecha para organizaciones, academias e instituciones, ambas plegables.
- **Guía y onboarding:** tutorial por pasos conectado con rutas reales de investigación, publicación, formación, apoyo y participación.
- **Living Atlas y HCU:** visualización territorial, grafo público, simulador y alternativas de lectura. Las posiciones y métricas son codificaciones descriptivas, no pruebas de causalidad.
- **Investigación y portal:** proyectos, publicaciones, perfiles opt-in, propuestas, consentimiento, evidencias, apelaciones y moderación con controles de servidor.
- **Gobernanza y evidencia:** evaluador LATAMV, capa de unificación nativa, estándar de integridad, verificadores TPVA y CEV con límites explícitos.
- **Soberanía digital e IA:** marco público `TAMV-SD-AI`, bibliografía consultable y protocolo de solicitud de auditoría externa.
- **Arquitectura y preparación post-cuántica:** evaluación pública estática `TAMV-ARQ-PQC` con niveles de verificación, consolidación modular, ruta PQC y bloqueos P0 explícitos; no certifica FIPS, NIST ni capacidades cuánticas.
- **Gobernanza de agentes:** runtime nativo con contratos de capacidad, kill switch, presupuesto, credenciales por referencia, redacción, aprobaciones y gate previo al efecto; `govcard_unified/` permanece como arnés Python aislado.
- **Formación y comunidad:** módulos de aprendizaje, progreso para usuarios autenticados y superficies de participación.
- **Membresías y apoyo:** contratos de checkout, webhook, portal y estado de suscripción; el apoyo institucional se documenta por separado y el billing está deshabilitado por defecto, sin pagos simulados.
- **API pública y federación:** salud, investigación, HCU, exportaciones, ecosistema, procedencia, evidencia y metadatos públicos con contratos documentados.

La presencia de una superficie no demuestra que todos sus proveedores, secretos, migraciones o permisos estén configurados en un entorno productivo.

Marca institucional: **TAMV ONLINE NETWORK** (sin renombrar).

## Arquitectura y stack

| Capa | Implementación actual |
|---|---|
| Framework | Next.js 16.4.6, App Router y Turbopack |
| UI | React y React DOM 19.3.1 |
| Lenguaje | TypeScript 7.0.2 |
| Paquetes | pnpm 12.16.1 y `pnpm-lock.yaml` |
| Persistencia | PostgreSQL con `pg` y Drizzle ORM |
| Autenticación | Better Auth, email/password y sesiones |
| Validación | Zod y validación de límites en el servidor |
| IA | AI SDK 7 y `@ai-sdk/react` |
| Criptografía | `jose`, `node:crypto` y utilidades de evidencia del proyecto |
| API | Route Handlers de Next.js y contrato OpenAPI |
| Pruebas | `node:test` con ejecución directa de TypeScript y `pytest` en el arnés Python |
| Observabilidad web | Vercel Analytics y Speed Insights, sólo en producción |
| Estilos | CSS por superficie, PostCSS y Tailwind 4 |

La revisión contiene **50 archivos de página**, **73 archivos de ruta API**, **92 archivos de prueba Node**, **nueve archivos de migración SQL numerados (0001–0009)** y el paquete Python `govcard_unified/`. Estos conteos describen el árbol del repositorio, no el número de endpoints expuestos sin autorización. La ejecución local de `npm test` registró **628 pruebas correctas** en este árbol; ese resultado no se presenta como evidencia de producción. Las migraciones `0008` y `0009` están versionadas, pero no se consideran aplicadas hasta ejecutar el preflight y el plan correspondientes en un entorno autorizado.

### Organización del código

- `app/`: páginas, layouts, metadatos, sitemap y Route Handlers.
- `components/`: shell institucional, navegación, visualizaciones y componentes de investigación.
- `lib/`: acceso a datos, autorización, gobernanza, evidencia, i18n, SEO y utilidades HTTP.
- `lib/governance/`: LATAMV, unificación operativa, guardia de afirmaciones y adaptadores de registro.
- `lib/huggingface/`: validadores de los snapshots públicos comiteados.
- `govcard_unified/`: paquete Python de referencia, separado del runtime Next.js.
- `migrations/`: cambios de esquema numerados; se aplican mediante el flujo del proyecto.
- `public/`: recursos públicos, OpenAPI, bibliografía fuente y evidencia de build.
- `scripts/`: generación determinista, migraciones, preflight y evidencia.
- `tests/`: contratos, seguridad, gobernanza, navegación y regresiones.
- `docs/`: arquitectura, operaciones, investigación, seguridad, legal y hoja de ruta.

## Superficies de la aplicación

| Área | Rutas representativas |
|---|---|
| Inicio y guía | `/`, `/guia`, `/atlas`, `/hcu`, `/portal/hcu` |
| Identidad y territorio | `/quienes-somos`, `/origenes`, `/logros`, `/utamv`, `/isabella` |
| Investigación | `/investigacion`, `/investigacion/publicaciones`, `/investigadores`, `/fuentes`, `/proyectos` |
| Gobernanza | `/gobernanza`, `/soberania-digital`, `/estandar`, `/auditoria-creator` |
| Ecosistema técnico | `/arquitectura`, `/arquitectura/cuantica`, `/ecosistema`, `/desarrolladores`, `/desarrolladores/independiente` |
| Formación y participación | `/formacion`, `/comunidad`, `/membresias`, `/apoyar`, `/unete` |
| Portal y cuenta | `/portal`, `/portal/perfil`, `/portal/propuestas`, `/cuenta`, `/sign-in`, `/sign-up` |
| Institucional | `/institucionalizacion`, `/excelencia`, `/privacidad`, `/membresias/condiciones` |

Las rutas protegidas requieren sesión y autorización. Una URL accesible o un enlace de navegación no concede permisos.

## HCU y visualización territorial

El Observatorio HCU utiliza un grafo público respaldado por PostgreSQL y ofrece visualización interactiva, simulador y lectura alternativa. El archivo `graph.js` del sitio institucional estático es documental y no se sincroniza automáticamente con el grafo de la aplicación.

Las métricas y posiciones visuales son codificaciones descriptivas: no constituyen predicciones causales ni validación científica independiente. Especificación: [HCU Observatory v2](docs/architecture/hcu-observatory-v2.md).

## Sistema visual tecnológico y recursos de investigación

La portada y la galería principal priorizan investigación, ciencia abierta, gobernanza de IA, seguridad Zero Trust, integridad criptográfica, procedencia del conocimiento y supervisión humana. Los diagramas originales están en [`public/visuals/`](public/visuals/) y usan recursos locales.

Los SVG son **diagramas conceptuales**, no capturas de producción, certificaciones, mediciones científicas ni resultados de auditoría. El territorio y la identidad de Real del Monte permanecen en las secciones de Orígenes, RDM Digital y Atlas territorial.

- [Auditoría del sistema visual tecnológico](docs/audit/2026-11-28-research-first-visual-system.md)
- [Observatorio HCU](app/hcu/page.tsx)
- [Galería visual temática](components/tamv-visual-systems.tsx)

## Soberanía digital y gobernanza de IA

La ruta [`/soberania-digital`](app/soberania-digital/page.tsx) unifica el marco **TAMV-SD-AI v1.0**, declarado como **borrador público**, no como ley, reglamento, certificación o declaración de cumplimiento.

Contenido implementado:

- Ocho principios soberanos y cinco capas de análisis.
- Ciclo operativo: gobernar, mapear, medir y gestionar.
- Ocho métodos, ocho controles de gobernanza de IA y seis compromisos decoloniales.
- Nueve pasos de protocolo de auditoría y ocho reglas de acceso.
- Referencias normativas, glosario, limitaciones y mapa de implementación.
- Bibliografía bilingüe con búsqueda, filtros, ordenación y paginación local.

### Bibliografía y procedencia

La fuente pública es [`public/research/soberania-digital/search-papers.bib`](public/research/soberania-digital/search-papers.bib):

- **364 registros BibTeX** y **100646 bytes**.
- **SHA-256:** `366fdc0e2ac88fdd5766965d0ee031378919fa7d26170b5b50aaad5003d23eed`.
- Cobertura declarada: 2014–2026; 352 registros con DOI; 212 de 2024–2026.

El generador [`scripts/build-sovereignty-bibliography.mjs`](scripts/build-sovereignty-bibliography.mjs) conserva la fuente exacta, rechaza duplicados y proyecta únicamente URL HTTPS sin credenciales. Los temas son inferencia editorial a partir de títulos y mapeos curados; no son palabras clave de autores ni validación científica.

```bash
node scripts/build-sovereignty-bibliography.mjs --check
```

### Auditoría externa: límite operativo

El hub incluye un generador local de solicitud o aviso de auditoría externa. Crea un borrador en memoria, permite copiarlo o descargarlo y abre un correo con **sólo el asunto**. No envía datos, no abre casos, no asigna auditores, no concede permisos ni persiste el formulario.

**No existen actualmente un rol de auditor externo, gestión de casos, concesión de acceso, anexos confidenciales, portal de auditor ni cierre auditado.**

## Gobernanza, procedencia y evidencia

El documento único de estado es [Unificación operacional de gobernanza, evidencia y descubrimiento público](docs/governance/operational-unification.md). Separa especificación, código, prueba y superficie visible, y evita presentar un estado de evidencia interna como verificación de tercero. El [cuaderno de gobernanza para agentes de IA](docs/governance/agent-governance-notebook.md) se conserva como referencia editorial consolidada: nombres, cifras y capacidades de herramientas de terceros no se presentan como adoptadas ni verificadas por TAMV.

### Unificación nativa

`lib/governance/` contiene la capa TypeScript del runtime:

- `unified-card.ts`: tarjeta validada y acotada, con `rule_id` único y posturas `prototype`, `production` y `enterprise`.
- `unified-policy.ts`: compone LATAMV 2.0 con reglas de la tarjeta. LATAMV es el suelo **default-deny**; una regla de la tarjeta nunca convierte un `DENY` en `ALLOW`.
- `claim-guard.ts`: bloquea afirmaciones prematuras de verificación, certificación o cumplimiento mientras haya evidencia pendiente.
- `decision-log.ts`: reutiliza la cadena LGS existente; `REQUIRE_APPROVAL` se registra como `denied` con `pendingApproval: true`.
- `decision-receipt.ts`: recibo interno `tamv-governance-decision/v1`, con hash SHA-256 canónico y `signature: "not-integrated"`.
- `unified.ts`: orquestador en memoria que evalúa antes del efecto, encola aprobaciones y verifica integridad sin ejecutar acciones.

Esta capa no firma, no persiste, no llama a red, no crea `/api/v1/proofs`, no concede autorización productiva y no implementa PQC.

### Runtime de agentes gobernados

`lib/governance/agent-runtime/` convierte los patrones del cuaderno en controles nativos, sin añadir dependencias ni productos de terceros:

- `capability-contract.ts`: contratos estrictos `tamv-agent-capability/v1` con herramientas y rutas permitidas, límites de llamadas y costo, disparadores de aprobación y referencias de credenciales.
- `intent-router.ts`: router determinista local con seis intenciones permitidas; lo demás queda `unclassified` y se deniega. No usa LLM, red ni persistencia.
- `kill-switch.ts`: parada explícita que empieza detenida por defecto; `resume()` es un cambio en memoria del llamador, no autorización productiva.
- `credential-broker.ts`: resuelve referencias sólo si el llamador inyecta un proveedor; el material se entrega únicamente al efecto y nunca se serializa en ledger, recibo ni checkpoint.
- `budget-meter.ts`: reserva llamadas y costo estimado por ejecución; no factura, no paga y no consulta proveedores.
- `redaction.ts`: redacción heurística y acotada de correos, tokens, cabeceras de autorización y secretos en query strings; no es DLP certificado.
- `governed-tool-runner.ts`: gatea antes del efecto, reutiliza LATAMV y LGS, registra cada invocación, genera un checkpoint Merkle y sólo ejecuta un efecto inyectado cuando el veredicto final es `ALLOW`.

El gate no puede convertir un `DENY` de LATAMV en `ALLOW`: las transformaciones de runtime sólo pueden degradar la decisión. Un `REQUIRE_APPROVAL` se encola sin ejecutarse. No hay herramientas, conectores ni efectos incorporados; el runtime no trae red, shell, lectura de `process.env`, firmas ni persistencia. Las pruebas en `tests/agent-governance-runtime.test.mjs` cubren estos límites.

### LATAMV 2.0

[`lib/governance/latamv-v2.ts`](lib/governance/latamv-v2.ts) implementa un evaluador local determinista documentado en [`docs/governance/latamv-v2-specification.md`](docs/governance/latamv-v2-specification.md).

Sus límites son explícitos:

- `requiredApprovals()` calcula cantidades; no verifica identidades ni firmas.
- `signatureMetadata` es metadato declarativo, no prueba criptográfica.
- `verifyRuntimeProvenance()` no está integrado.
- No se presentan como implementados ZK, quórum criptográfico real, auto-sanación, pasaporte soberano, negociación jurisdiccional ejecutable ni cumplimiento legal.

### TPVA — TAMV Proof & Verification Atlas

La Fase 1 incluye contrato de recibo, esquema JSON, canonicalización determinista, hash SHA-256, validación estricta, verificador offline fail-closed, vectores y pruebas.

- [Contrato TPVA v1](docs/specs/tpva-receipt-v1.md)
- [Esquema JSON](docs/specs/tpva-receipt-v1.schema.json)
- [Blueprint](docs/security-review/TPVA_MASTER_BLUEPRINT.md)

Los estados `VERIFIED`, `WITH NOTES`, `FAILED`, `UNVERIFIED` y `REVOKED` son estados de evidencia interna, no sellos externos. Las fases de empaquetado, KMS/HSM, persistencia append-only, API pública, UI pública y federación siguen sujetas a su propia evidencia de implementación.

### CEV y estándar de integridad

CEV v1 verifica forma e integridad de un sobre portable en `POST /api/v1/evidence/receipts/verify`; no firma, no descarga URLs, no persiste y no es intercambiable con TPVA. La ruta `/estandar` y sus endpoints exponen el estándar TAMV y su evaluador. Una evaluación automatizada no sustituye revisión jurídica, auditoría independiente ni autorización humana.

### `govcard_unified`

[`govcard_unified/`](govcard_unified/) es una librería Python sin dependencias de runtime y sin conexión al build de Next.js. Evalúa antes del efecto, mantiene un ledger SHA-256 encadenado, emite recibos offline, aplica `ClaimGuard` y exporta Markdown, JSON y SARIF. No es un servicio, no llama red, no descarga pesos, no ejecuta inferencia, no usa Ed25519, KMS/HSM ni PQC y no emite certificaciones. Es un arnés de referencia, no una implementación de los esquemas TPVA ni LATAMV 2.0.

## API pública y federación

El contrato machine-readable está en [`public/openapi.yaml`](public/openapi.yaml) y la guía en [`docs/api/public-api-quickstart.md`](docs/api/public-api-quickstart.md).

| Método y ruta | Alcance |
|---|---|
| `GET /api/health` | Liveness, independiente de PostgreSQL |
| `GET /api/health/ready` | Readiness con PostgreSQL; responde 503 si la dependencia no está disponible |
| `GET /api/v1/research/topics` | Catálogo público de temas |
| `GET /api/v1/research/projects` | Proyectos públicos |
| `GET /api/v1/researchers` | Perfiles opt-in |
| `GET /api/v1/hcu/graph` | Grafo declarativo HCU |
| `GET /api/v1/exports/research` | Exportaciones JSON-LD/CSV |
| `GET /api/v1/ecosystem` | Catálogo de sistemas |
| `GET /api/v1/ecosystem/metadata` | Metadatos públicos de GitHub con dominio fijo |
| `GET /api/v1/huggingface` | Snapshots locales de metadatos públicos; sin llamadas al Hub en runtime |
| `POST /api/v1/provenance/validate` | Validación de envelope; no prueba autoría |
| `POST /api/v1/evidence/receipts/verify` | Verificación stateless de forma e integridad CEV |
| `POST /api/v1/research/federated` | Puente institucional, deshabilitado sin URL HTTPS configurada |

Los estados del catálogo separan `catalogued`, `contracted`, `adapter_implemented` y `verified`. Un sistema catalogado no debe describirse como integrado o verificado sin evidencia reciente.

Las rutas de autenticación, billing, LGS, moderación, asistentes y administración tienen controles y requisitos de configuración independientes.

### Snapshots de Hugging Face

El snapshot general se genera con `pnpm hf:snapshot` y se valida en `lib/huggingface/public-snapshot.ts`. El catálogo de gobernanza se genera con `pnpm hf:governance-snapshot`, se valida en `lib/huggingface/governance-datasets-snapshot.ts` y se sirve bajo `governance_datasets` en la misma ruta pública.

El catálogo congela las páginas `p=3` a `p=7` de `sort=trending&search=governance`: **30 + 30 + 3 + 0 + 0 = 63 identificadores únicos**. La interfaz informó 153 resultados totales. Hay 62 repositorios públicos y uno etiquetado `gated-manual` del que no se descargó contenido.

Ninguno de los snapshots guarda tokens, repositorios privados, descripciones, filas de datasets, pesos, embeddings ni resultados de inferencia. El endpoint lee archivos locales; un listado público no demuestra evaluación, adopción, licencia para un uso concreto ni revisión externa. Detalles en [docs/evidence/README.md](docs/evidence/README.md).

## Base de datos y operaciones

- PostgreSQL es la persistencia principal documentada y Drizzle ORM administra el acceso desde el código.
- `PG_POOL_MAX` admite enteros de 1 a 20; el valor por defecto es 3.
- `pnpm db:preflight` es de sólo lectura.
- `pnpm db:migrate:plan` genera un plan de sólo lectura; `pnpm db:migrate:apply --plan-digest DIGEST_DEL_PLAN` aplica las migraciones pendientes con las comprobaciones del runner.
- La migración `0004_public_rate_limits.sql` debe existir en el entorno correcto; si el almacén de rate limits no está disponible, el limitador responde 503 de forma fail-closed.
- La migración `0005_lgs_audit_events.sql` y el resto del esquema deben verificarse en staging antes de producción.

No ejecutes migraciones contra producción como parte de una validación local. No compartas cadenas de conexión, tokens, dumps ni datos personales en issues o PR.

## Desarrollo local

### Requisitos

- Node.js compatible con Next.js 16.4.6 y el lockfile.
- pnpm 12.16.1, conforme a `packageManager`.
- PostgreSQL de desarrollo o pruebas para comprobar rutas que requieren persistencia.
- Python ≥ 3.10 sólo para el arnés `govcard_unified/`.

### Instalación y comandos

```bash
pnpm install --frozen-lockfile
pnpm test
pnpm typecheck
pnpm build
pnpm dev
```

Comandos adicionales:

```bash
pnpm db:preflight
pnpm db:migrate
pnpm db:migrate:plan
pnpm standard:check
pnpm hf:snapshot
pnpm hf:governance-snapshot
node scripts/build-sovereignty-bibliography.mjs --check
```

Arnés Python:

```powershell
cd govcard_unified
python -m pytest -v
python demo_end_to_end.py
```

El build ejecuta esta secuencia:

```bash
node scripts/write-build-evidence.mjs --clear && next build && node scripts/write-build-evidence.mjs
```

[`public/build-evidence.json`](public/build-evidence.json) contiene un SHA-512 calculado sobre los bytes exactos de `BUILD_ID` y los manifiestos seleccionados de Next.js. No es un digest del despliegue completo, una firma digital, un timestamp confiable ni evidencia de que CI haya pasado.

### Variables de entorno

Copia [`.env.example`](.env.example) a `.env.local` y sustituye los placeholders sólo en tu entorno local. Nunca subas archivos `.env` reales.

Configuración mínima para una revisión local con base de datos y autenticación:

- `DATABASE_URL`
- `PG_POOL_MAX`
- `BETTER_AUTH_URL`
- `BETTER_AUTH_SECRET`
- `APP_URL`
- `TAMV_RATE_LIMIT_ENABLED` y `TAMV_RATE_LIMIT_SALT` cuando el limitador esté habilitado

Configuraciones opcionales y deshabilitadas por defecto:

- TAMV Pass y claves de identidad.
- Stripe, webhook, impuestos y aprobaciones legales de membresía.
- URL de donación.
- Puente de investigación institucional.
- Acceso de fundador y especificación privada LGS.

En producción, `BETTER_AUTH_URL` y `BETTER_AUTH_SECRET` deben configurarse en el gestor de secretos. Una advertencia local no debe interpretarse como autenticación productiva validada.

## Colaboración gobernada

El marco de contribuciones externas está implementado en código y documentado en [`docs/collaboration/README.md`](docs/collaboration/README.md). Incluye identidad interna, CLA versionado, concesiones por rutas y vigencia, revisiones independientes, escaneo heurístico, webhook GitHub y evidencia de migración y promoción.

**Estado real:** `migrations/0008_collaboration_governance.sql` está creada pero **no aplicada**. Los nueve proyectos sólo se siembran al ejecutarla: Isabella Terminus V6 queda en `pilot` y los otros ocho en `paused`. El webhook debe instalarse y configurarse fuera del repositorio; no está instalado. No hay evidencia de aceptaciones CLA autenticadas de personas reales.

Las APIs de migración y promoción sólo registran evidencia; no ejecutan SQL ni despliegues. `did:tamv:collab` es un identificador interno, no un método DID registrado ante W3C. La hash-chain LGS aporta evidencia de integridad dentro de la secuencia consultada, no prueba autoría, verdad, firma externa ni anclaje externo.

## Seguridad y preparación para producción

Los controles se organizan en tres planos:

1. **Datos y criptografía:** TLS, hashes, minimización, rotación y recuperación según el entorno.
2. **Aplicación e identidad:** autorización deny-by-default, validación server-side, sesiones, límites de cuerpo, same-origin, rate limits y redirecciones seguras.
3. **Gobernanza y operación:** consentimiento, retención, moderación, apelaciones, aprobaciones y gestión de incidentes.

Documentos principales:

- [Triple hardening](docs/security/triple-hardening.md)
- [Controles de triple hardening](docs/security/triple-hardening-controls.md)
- [Release readiness](docs/security/release-readiness.md)
- [Runbook de rate limits](docs/OPERATIONS-0004-PUBLIC-RATE-LIMITS.md)
- [Runbook de membresías](docs/production/membership-billing-runbook.md)
- [Matriz de cierre modular](docs/roadmap/module-completion-matrix-2026-11.md)

Antes de una liberación productiva se debe verificar, como mínimo:

- Secretos y orígenes canónicos configurados fuera del repositorio.
- Instalación congelada, pruebas, typecheck, build, auditoría de dependencias, CodeQL y secret scan asociados al SHA candidato.
- Migraciones y rate limits demostrados en staging.
- Backup y restauración ensayados.
- Autorización, aislamiento de datos, privacidad, consentimiento, retirada y apelación probados con sesiones de prueba.
- Billing en sandbox, conciliación e idempotencia verificadas antes de cobrar.
- Smoke tests de liveness/readiness y flujos críticos en el despliegue candidato.
- Observabilidad sin secretos ni datos personales innecesarios.
- Revisión jurídica de privacidad, términos, marca, afiliaciones y cadena de titularidad.
- Estado real del despliegue y métricas observadas; no declarar métricas sin tráfico medido.

No se declara que el sistema esté al 100 % en producción, que tenga seguridad absoluta, no-repudio, cumplimiento normativo, PQC efectivo o certificación externa.

## Validación local de esta revisión

Ejecución local realizada el **30 de noviembre de 2026**:

| Comprobación | Resultado |
|---|---|
| `npm test` | **628 pruebas, 628 aprobadas, 0 fallos** |
| `npm run typecheck` | Correcto |
| `npm run build` | Correcto; huella de evidencia de build recalculada por el script del repositorio |
| `npm run governance:audit-check` | 10 hallazgos con estado declarado |
| `npm run audit:gaps -- --strict` | Sin brechas de enlaces, assets ni rutas GET sin clasificar |
| `npm run security:secrets` | Sin credenciales de alta confianza en archivos versionados |
| `npm run governance:ledger-check -- --self-test` | Verificador de ledger acepta el caso válido y rechaza el corrupto |
| `python -B -m pytest -p no:cacheprovider -q` en `govcard_unified/` | 12 pruebas aprobadas |
| `python -B demo_end_to_end.py` | `DENY`, `REQUIRE_APPROVAL`, ledger íntegro, `Claim permitido: False` |
| `npm run readiness:scorecard:check` | Marcador determinista: 65 % verificado en repositorio, 80 % techo condicional |
| `npm run env:check` | 0 variables usadas sin documentar; 0 documentadas sin uso |
| `npm run deploy:verify:check` | Evidencia de despliegue válida: 11/11 comprobaciones sobre el commit desplegado |
| `npm run presentation:check` | Guion ejecutivo determinista y sincronizado con los artefactos |

El comportamiento intermitente observado en `tests/tamv-pass-verifier.test.mjs` y los dos desajustes de contrato documental corregidos durante esta revisión están registrados en [operational-unification.md](docs/governance/operational-unification.md). Estos resultados son locales sobre un commit concreto; no sustituyen CI, staging, producción, despliegue ni verificación externa.

### Marcador de preparación para producción

[`docs/production/readiness-scorecard.md`](docs/production/readiness-scorecard.md) publica un marcador reproducible sobre 100 puntos definidos por el proyecto y alineados con los gates de [`docs/security/release-readiness.md`](docs/security/release-readiness.md). Separa tres medidas: **verificado en el repositorio** (control presente y conectado), **declarado** (documentado o configurado sin ejecución comprobable) y **desconocido** (exige base de datos, staging, producción o un run remoto de CI). El marcador se regenera con `npm run readiness:scorecard` y CI falla si queda desactualizado.

El porcentaje verificado no es una certificación ni una promesa de disponibilidad. Un 100 % exigiría, como mínimo, CI verde sobre el commit candidato, migraciones aplicadas con preflight limpio, restauración de backup probada, alertas probadas, smoke test en staging y en producción, y aprobaciones legales firmadas.

### Verificación de despliegue

[`scripts/verify-deployment.mjs`](scripts/verify-deployment.mjs) compara la evidencia de build servida por el despliegue con el commit esperado, comprueba liveness, readiness y ocho superficies públicas, y puede persistir el resultado en [`docs/production/deployment-verification.json`](docs/production/deployment-verification.json).

```bash
npm run deploy:verify        # comprobación en vivo contra la URL pública
npm run deploy:verify:write  # sella la evidencia si todas las comprobaciones pasan
npm run deploy:verify:check  # valida la evidencia versionada sin red
```

La evidencia es una observación puntual: declara URL, commit y fecha, y no se re-ejecuta en cada build. El marcador sólo la acepta si el registro valida su esquema, el commit es un SHA completo y no hay fallos.

### Capa nativa de skills

[`lib/skills/`](lib/skills/) implementa un registro determinista de capacidades con contratos de evidencia, riesgo y auditoría. El ejecutor aplica fail-closed: sin evidencia verificada no hay éxito, el riesgo alto exige revisión humana y cualquier credencial detectada en la salida bloquea el resultado.

| Skill | Federación | Función |
|---|---|---|
| `governance.readiness-scorecard` | SOVEREIGNTY | Traduce el marcador a porcentajes verificados, techo y bloqueos |
| `governance.evidence-gate` | ETHICS | Exige fuente verificada y localizable antes de aceptar una afirmación |
| `security.secret-boundary` | SOVEREIGNTY | Detecta credenciales de alta confianza sin reexponer el valor |
| `communication.presentation-outline` | EDUCATION | Convierte hechos con fuente en un guion que marca lo no verificado |

La adopción se documenta en [`docs/production/adopted-capabilities.md`](docs/production/adopted-capabilities.md). No se copiaron binarios, paquetes ni registros de sesión de terceros.

### Plantilla de entorno y presentación ejecutiva

- `npm run env:check` contrasta `.env.example` con las variables que el código lee: falla si alguna queda indocumentada y, con `--strict`, si la plantilla acumula claves sin uso.
- `npm run presentation:build` genera [`docs/presentation/tamv-executive-brief.html`](docs/presentation/tamv-executive-brief.html) y su versión Markdown desde el marcador y la evidencia de despliegue. `npm run presentation:check` falla si el guion queda desactualizado.

### Superficies documentadas cableadas en esta revisión

- `verifyRuntimeProvenance()` está implementado en `lib/governance/runtime-provenance.ts` y servido por `GET /api/v1/governance/provenance`. Devuelve siempre `verified: false` y `status: "not-integrated"`: no hay firma, anclaje externo, sello de tiempo de confianza, PQC efectivo ni certificación.
- El catálogo semilla HCU de `data/seed/hcu-graph.json` tiene un lector estricto en `lib/hcu/seed-catalog.ts` y un resumen público en `GET /api/v1/hcu/seed`. Sólo expone conteos, digest y limitaciones; no aplica la hipótesis a la base de datos ni la presenta como medición.
- TAMV Pass tiene un consumidor offline en `POST /api/v1/tamv-pass/verify`: valida un bearer contra un JWKS público configurado en el servidor, sin red. La audiencia y el emisor son configuración del servidor, nunca parámetros de la petición. No constituye certificación externa ni autorización de producción.
- `pnpm evidence:pack` genera un manifiesto local de TPVA con digests de archivos verificados y estados `not_available`; no firma, no usa KMS/HSM, no sube artefactos y no declara `VERIFIED`.
- El vínculo OAuth de GitHub usa PKCE S256. El verificador viaja únicamente en una cookie HttpOnly y se enlaza al `state` en la columna existente `state_hash`, sin cambios de esquema.
- `public/openapi.yaml` cubre los GET públicos implementados y una prueba rechaza cualquier ruta GET sin clasificar como pública o privada.
- `pnpm counts:derive` deriva el inventario de código fuente; no sustituye la ejecución de pruebas ni la evidencia de despliegue.
- El contrato de escritura ambigua (`lib/governance/ambiguous-write.ts`, `migrations/0009_ambiguous_write_recovery.sql`) define digest canónico, clasificación de replay, máquina de estados y ledger append-only. Sus pruebas R1/R2 son de referencia: no hay verificación end-to-end contra una base viva ni un servicio desplegado.
- `GET /api/v1/governance/operations/{id}` y `GET /api/v1/governance/operations/by-idempotency-key/{key}` son lectores internos de sólo lectura. Exigen `Authorization: Bearer $TAMV_EVOLUTION_API_TOKEN` y `DATABASE_URL`; responden 503 si falta configuración, se excede el presupuesto o el registro no valida. No crean, transicionan ni reintentan operaciones.
- `pnpm security:secrets`, `pnpm audit:gaps` y `pnpm governance:ledger-check` son comprobaciones fail-closed de frontera de secretos, enlaces/assets/rutas y consistencia del ledger; sus resultados locales no sustituyen staging ni producción.
- `pnpm db:preflight:0008` es un perfil opt-in que verifica, en modo de sólo lectura, las once tablas y las columnas críticas creadas por `0008` después de aplicarla. El preflight previo sigue sin exigirla para no bloquear su aplicación inicial.

La verificación visual e interactiva en navegador —incluidos teclado, reduced-motion, 320 px, filtros, copia, descarga y mailto— sigue pendiente cuando el viewport nativo no está disponible.

## Membresías y pagos

### Formación y apoyo

- Plan individual documentado: **MXN 229/mes por usuario**.
- Plan business documentado: **MXN 699/mes por organización**.
- Formación: cinco módulos prácticos con progreso para usuarios autenticados.
- El plan business está ligado al usuario contratante y al nombre de organización; no se declaran seats, invitaciones ni transferencia de acceso a empleados como implementados.
- `/apoyar` muestra un estado transparente cuando no hay proveedor configurado; no simula pagos ni solicita datos bancarios.
- Los enlaces de AI Lounge son referencias de descubrimiento, no prueba de pase, patrocinio, afiliación o autorización.
- ROR es una meta institucional futura; un identificador ROR no equivale a constitución legal ni verificación criptográfica.

Antes de activar cobros, revisa el [runbook de membresías](docs/production/membership-billing-runbook.md).

## Pruebas visuales y Meticulous

La integración con Meticulous está preparada como complemento para reproducción de sesiones y regresiones visuales/DOM. No sustituye tests, typecheck, seguridad ni validación de despliegue.

- [Guía de integración](docs/qa/METICULOUS-INTEGRATION.md)
- [Workflow manual](.github/workflows/meticulous-agent-swarm.yml)

No se afirma que Meticulous esté conectado, que el recorder esté instalado o que exista una ejecución satisfactoria.

## Licenciamiento híbrido y derechos

La propuesta distingue capas que no se aplican automáticamente al mismo activo:

| Capa | Instrumento | Estado |
|---|---|---|
| Software original público | Apache-2.0 | `LICENSE` existe; el alcance por activo requiere revisión |
| Documentación narrativa original en `docs/**` y Markdown de proyecto | CC BY 4.0 | No cubre código, datasets, imágenes ni material de terceros |
| Datasets públicos seleccionados | ODbL 1.0 | Reservada para datasets revisados y autorizados |
| Activos privados enumerados | Borrador de licencia privada TAMV | No aprobado ni firmado |
| Marca y afiliación | Política y autorizaciones separadas | Borrador pendiente de verificación |
| Datos personales | Avisos y contratos de tratamiento | No los resuelve una licencia de software |

Referencias:

- [Mapa de licencias](LICENSES/README.md)
- [Estado de licenciamiento](docs/governance/licensing-status.md)
- [Plan de implementación](docs/legal/LICENSING-IMPLEMENTATION-PLAN.md)
- [Registro de activos](docs/legal/asset-register.csv)

El registro inicial está marcado `UNREVIEWED` y no prueba titularidad. La licencia privada no puede revocar retroactivamente derechos concedidos válidamente bajo Apache-2.0. CC BY no debe usarse para software. ODbL no autoriza por sí sola divulgar datos personales.

El CLA de colaboración `TAMV-CLA-1.0.0` ofrece el código original bajo Apache-2.0 y la documentación narrativa original bajo CC BY 4.0. Los datasets requieren una revisión de licencia específica; no se presupone ODbL. No existe evidencia para afirmar AGPL en el core ni aceptaciones CLA autenticadas de personas reales.

**Revisión profesional pendiente:** la política final, la cadena de titularidad, los contratos de contribución, la protección de datos, las condiciones de membresía y los derechos de marca requieren asesoría jurídica cualificada en México antes de adoptarse como vinculantes.

## Limitaciones conocidas

- La validación CI, el despliegue productivo y las operaciones externas no se dan por verificados por este README.
- La configuración productiva de Better Auth, secretos, cookies y orígenes requiere evidencia del entorno.
- Migraciones, backup/restauración, rate limits y billing requieren staging y configuración autorizados.
- Los conectores académicos e institucionales conservan estados separados de catálogo, contrato, adaptador y verificación.
- HCU y Atlas no constituyen modelos causales validados ni un gemelo territorial productivo.
- TPVA Fase 1 no equivale a certificación externa; sus fases posteriores tienen estados independientes.
- La unificación nativa no emite firmas, no resuelve aprobaciones humanas y no crea un flujo de auditor externo.
- Los listados públicos de Hugging Face son descubrimiento: no evalúan, adoptan, licencian ni verifican repositorios.
- Los patrones del cuaderno se implementan como módulos nativos propios, no como productos externos adoptados; las cifras y capacidades de terceros siguen siendo referencias atribuidas a esa fuente, sin integración, prueba en producción ni verificación externa.
- No se declaran seats empresariales, comunidad multiusuario persistente, memoria durable de IA ni agentes en producción sin evidencia específica.
- Las métricas de rendimiento y uso no se declaran sin observación real.
- La revisión visual e interactiva completa sigue pendiente.
- Las referencias privadas a Isabella, Horizon y activos no públicos se reportan como **referencia privada omitida** y no se incorporan a este repositorio.

La hoja de ruta y las dependencias de cierre están en [`docs/roadmap/module-completion-matrix-2026-11.md`](docs/roadmap/module-completion-matrix-2026-11.md).

## Seguridad de secretos y activos visuales

La auditoría de límites de secretos del 28 de noviembre de 2026 documenta el estado de evidencia y los controles de código observados. La lectura de variables de Vercel no estuvo disponible durante esa revisión; por ello no se afirma ni una filtración confirmada ni ausencia de filtraciones.

- [Auditoría de límites de secretos y activos](docs/audit/2026-11-28-secret-boundary-and-assets-audit.md)
- [Workflow de escaneo histórico de secretos](.github/workflows/secret-scan.yml)
- [Inventario y procedencia de imágenes del hub](docs/audit/hub-images-mapping.md)

![Diagrama accesible de límites de confianza: navegador público, rutas de servidor, gestor de secretos y servicios externos. Es un esquema conceptual, no evidencia de la configuración desplegada.](public/security/tamv-secret-boundaries.svg)

**Regla operativa:** no guardar valores reales en Git, `NEXT_PUBLIC_*`, documentación, capturas o logs. Si una credencial pudo exponerse, rotarla en el proveedor propietario, revocar la anterior, actualizar consumidores y revisar actividad antes de cerrar el incidente.

## Contribuir

Consulta [`CONTRIBUTING.md`](CONTRIBUTING.md) antes de abrir un pull request.

- Explica el problema, reproducción y criterio de aceptación.
- Añade pruebas relevantes y reporta sólo resultados ejecutados.
- Documenta cambios de API, migraciones, variables de entorno y riesgos.
- Identifica origen, licencia y versión de materiales externos.
- No subas secretos, credenciales, datos personales ni activos sin autorización de publicación.
- No afirmes certificación, afiliación, titularidad o cumplimiento sin evidencia verificable.
- Mantén alineadas las versiones en español e inglés cuando ambas existan.

## Investigación, contacto y seguridad

Conserva URL canónica, identificador, fecha de consulta, versión inspeccionada, licencia y estado de revisión para cada fuente. Distingue títulos localizados de textos completos efectivamente revisados.

No publiques vulnerabilidades explotables, tokens, datos personales ni registros privados en issues públicos. Usa el mecanismo privado de reporte de vulnerabilidades de GitHub si está habilitado, o un canal institucional verificado. No asumas que un reporte fue recibido sin confirmación explícita.

Las descripciones, estados de madurez, integraciones, licencias y métricas deben interpretarse respecto del commit, el entorno y la evidencia concreta. Este README no sustituye contratos, licencias completas, avisos de privacidad, documentación de terceros ni una auditoría independiente.

**Proyecto impulsado con colaboración de tecnología latinoamericana TAMV ONLINE NETWORK Orgullosamente Realmontenses.**
