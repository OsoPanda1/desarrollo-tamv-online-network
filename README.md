# TAMV Online Network

**Infraestructura digital soberana para investigación, memoria territorial y evidencia verificable.**

TAMV Online Network — *Tecnología Avanzada Mexicana Versátil · Territorio Autónomo de Memoria Viva* — es una iniciativa mexicana independiente que conecta investigación, software, comunidades digitales y memoria territorial viva. Este repositorio contiene la aplicación institucional bilingüe, sus contratos API, la capa de gobernanza y evidencia, las migraciones, las pruebas y la documentación técnica.

> **Límite de estado:** la presencia de código o documentación no demuestra por sí sola que una función esté desplegada, configurada o validada en producción. Cada afirmación de este README se contrasta con el commit, la prueba o la observación que la respalda. El estado completo del corte está en la [auditoría de estado del repositorio](docs/audits/repository-audit-2026-12-04.md).

---

## 1. Qué es TAMV

TAMV es una plataforma en evolución para **investigar, colaborar, gobernar y preservar evidencia digital** sin separar el conocimiento de su procedencia. No es sólo un sitio web: es un conjunto de capas que intentan que una afirmación institucional, un dato de investigación o un recibo técnico puedan rastrearse hasta su fuente y su estado real.

En una sola frase:

> Un laboratorio abierto de infraestructura digital que trata la evidencia, la gobernanza y la memoria territorial como partes del mismo sistema.

### Lo que TAMV no es

- **No es una blockchain descentralizada.** MSR v2 implementa recibos y checkpoints locales; no hay consenso distribuido, testigos independientes ni anclaje externo.
- **No es una inteligencia artificial consciente.** Isabella es una capa determinista de recuperación, síntesis y decisión acotada; la guía generativa es un componente separado y dependiente de configuración.
- **No es una certificación ni una acreditación.** El marcador interno mide lo que el repositorio puede probar de sí mismo; no sustituye una auditoría externa.
- **No es una plataforma de cobro activa.** Los planes están documentados, pero Stripe y las aprobaciones legales permanecen desactivados.
- **No es un proyecto terminado.** Es un sistema con capacidades implementadas, capacidades probadas en local y capacidades que siguen bloqueadas por infraestructura, CI o aprobaciones.

---

## 2. Por qué existe

TAMV nace en **Real del Monte / Mineral del Monte, Hidalgo, México**, como una iniciativa independiente de tecnología, investigación y memoria territorial. Su fundador y arquitecto principal es **Edwin Oswaldo Castillo Trejo**, con la firma creativa **Anubis Villaseñor**.

El diagnóstico que motiva el proyecto es concreto:

- Gran parte de la tecnología que se produce en América Latina se diseña, financia y evalúa fuera de los territorios que la usan.
- La innovación local suele medirse con métricas importadas que no capturan memoria, procedencia, lengua ni capacidad comunitaria.
- Las instituciones públicas y los equipos pequeños carecen de infraestructura accesible para gobernar datos, demostrar integridad y publicar evidencia sin depender de un proveedor que opaque el proceso.
- La conversación sobre IA, evidencia y soberanía digital suele quedarse en declaraciones; falta infraestructura que separe lo declarado de lo probado.

TAMV intenta responder a ese vacío con una plataforma que no promete autonomía por decreto: la construye como capacidad verificable, módulo por módulo.

---

## 3. Qué busca

### Misión

Convertir conocimiento, tecnología e identidad territorial en herramientas **examinables, mantenibles y útiles** para las personas a las que sirven.

### Visión

Una red digital soberana e interoperable en la que las personas puedan descubrir conocimiento, colaborar en tecnología e inspeccionar la evidencia detrás de las afirmaciones operativas, **sin sustituir pruebas por promesas**.

### Principios operativos

1. **Territorio antes que espectáculo.** La tecnología debe producir capacidad útil en las comunidades que la inspiran.
2. **Evidencia antes que afirmación.** Se separan los estados declarado, especificado, implementado, probado, desplegado y revisado externamente.
3. **La autoridad tiene límites.** Las acciones privilegiadas requieren autorización del servidor, política aplicable y supervisión humana.
4. **Apertura responsable.** Se publica cuando hay derechos y condiciones adecuadas; privacidad, seguridad y protocolos culturales pueden exigir acceso limitado.
5. **Interoperabilidad por contrato.** Compartir nombre o enlazar dominios no crea integración; cada puente requiere contrato, autorización, procedencia, idempotencia y pruebas.
6. **Mejora basada en evidencia.** Una falla repetida debe terminar en causa raíz, corrección verificable y prueba de regresión.
7. **Sostenibilidad transparente.** Las cuotas no se presentan como inversión, empleo, acreditación ni financiamiento garantizado.

---

## 4. Cómo intenta lograrlo

TAMV organiza su propuesta en capas que se conectan por contratos, no por narrativa.

### 4.1 Experiencia institucional bilingüe

Una aplicación Next.js con navegación por audiencias (público general, investigadores, desarrolladores, instituciones y empresas), en español e inglés. Incluye portada, guía práctica, atlas territorial, HCU, investigación, gobernanza, formación, membresías, comunidad, foro y hub de soberanía digital.

La interfaz no es un folleto: cada sección declara qué muestra, qué no prueba y qué depende de un sistema vivo.

### 4.2 Investigación y participación

Proyectos, publicaciones, perfiles opt-in, propuestas, consentimiento, evidencias, reenvío, apelación y moderación con controles de servidor. La investigación se publica con fuente, fecha, licencia y método; un registro es un puntero a evidencia, no una prueba de revisión por pares.

### 4.3 Gobernanza ejecutable

La gobernanza no vive sólo en un PDF. `lib/governance/` implementa:

- **LATAMV 2.0** como evaluador local determinista con suelo *default-deny*.
- **ClaimGuard** para bloquear afirmaciones prematuras de verificación, certificación o cumplimiento.
- **LGS** como cadena de auditoría con hash encadenado y gates de ciclo de vida.
- **Runtime de agentes gobernados** con contratos de capacidad, router de intención, kill switch, broker de credenciales, medidor de presupuesto y ejecutor que sólo actúa con veredicto `ALLOW`.

El gate nunca convierte un `DENY` en `ALLOW`. La capa no firma, no persiste, no llama a red ni concede autorización productiva.

### 4.4 Evidencia verificable (MSR v2)

MSR v2 es una biblioteca y superficie HTTP para emitir y verificar recibos:

- Canonicalización JCS y separación de dominio.
- Firmas Ed25519 y conjuntos de firmas.
- Merkle, checkpoints locales y pruebas de inclusión.
- Recibos `MSR-RECEIPT-V2` verificables sin consultar la base de datos.
- Políticas versionadas, máquina de estados con evidencia, idempotencia y errores RFC 9457.
- Vectores reproducibles en `docs/specs/msr-v2-test-vectors/`.

No es una blockchain. Los checkpoints son locales; no hay anclaje EVM, testigos independientes, RFC 3161, ML-DSA/SLH-DSA ni consenso distribuido.

### 4.5 IA local y acotada

`lib/isabella/` implementa cinco módulos deterministas, sin LLM externo y sin red:

| Módulo | Función |
|---|---|
| **ORION** | Recuperación sobre corpus versionado, con citas y vacíos declarados. |
| **SOPHIA** | Síntesis extractiva que separa hechos, interpretaciones y especulación. |
| **ARGUS** | Simulación heurística de impacto; no predicción. |
| **MNEMOS** | Memoria canónica con hash; efímera en proceso. |
| **LUMEN** | Gobernanza fail-closed sobre datos, riesgo y consentimiento. |

El corpus es reproducible (12 documentos versionados) y se valida con `npm run isabella:corpus:check`. La guía generativa de la web es un componente separado, con herramientas de solo lectura y dependencia de configuración de modelo y credenciales.

### 4.6 API pública y federación

Un contrato OpenAPI documenta 27 rutas: salud, investigación, HCU, exportaciones, ecosistema, procedencia, evidencia, estándar, logros, observabilidad, TAMV Pass, foro, catálogo público de celdas y grafo público de conocimiento. El catálogo de ecosistema distingue `catalogued`, `contracted`, `adapter_implemented`, `contract_tested` y `verified`.

Un endpoint documentado no es un endpoint desplegado. La federación se activa sólo con URL HTTPS verificada y contratos explícitos.

### 4.7 Colaboración gobernada

Identidad interna, CLA versionado, concesiones por rutas y vigencia, revisiones, escaneo heurístico, webhook GitHub y evidencia de migración/promoción. Foro comunitario y social relay.

Las APIs de migración y promoción **sólo registran evidencia**; no ejecutan SQL ni despliegues. La migración `0008_collaboration_governance.sql` existe, pero no está aplicada; el webhook no está instalado y no hay aceptaciones CLA autenticadas de personas reales.

### 4.8 HCU y visualización territorial

El Observatorio HCU ofrece un grafo público declarativo con visualización interactiva, simulador y lectura alternativa. El `graph.js` del sitio estático es documental y **no se sincroniza automáticamente** con la aplicación. Las posiciones y métricas son codificaciones descriptivas: no son predicciones causales ni validación científica independiente. La persistencia PostgreSQL del grafo no está verificada en el despliegue observado.

### 4.9 Membresías y pagos

Los planes están documentados: **MXN 229/mes individual** y **MXN 699/mes business**. La página [`/apoyar`](https://desarrollo-tamv-online-network.vercel.app/apoyar) muestra un estado transparente cuando no hay proveedor de pagos y no simula transacciones ni solicita datos bancarios. El apoyo institucional se documenta por separado del billing.

El cobro permanece **desactivado** hasta cumplir las puertas legales, fiscales, de reembolso y técnicas. La existencia de rutas de checkout no demuestra que Stripe esté configurado ni que se hayan completado pagos reales.

---

## 5. Qué está implementado y es reproducible

Conteos del árbol actual, no de cifras históricas:

| Artefacto | Cantidad |
|---|---:|
| Páginas (`app/**/page.tsx`) | 59 |
| Route Handlers (`app/**/route.ts`) | 99 |
| Archivos TypeScript de dominio (`lib/`) | 165 |
| Componentes (`components/`) | 113 |
| Migraciones SQL versionadas | 20 |
| Archivos de prueba | 121 |
| Documentos Markdown | 161 |
| Rutas en OpenAPI | 26 |
| Documentos del corpus Isabella | 12 |
| Registros BibTeX de soberanía digital | 364 |

### Última validación local registrada — corte 2026-12-03 (histórica; no valida el commit actual)

| Comando | Resultado local |
|---|---|
| `npm test` | 760 pruebas, 760 aprobadas, 0 fallos |
| `npm run typecheck` | Sin errores |
| `npm run build` | Build de producción correcto |
| `npm run env:check` | 79 variables documentadas, 78 leídas, 0 sin documentar, 0 sin uso |
| `npm run isabella:corpus:check` | Corpus actualizado, 12 documentos |
| `npm run docs:encyclopedia:check` | 7 pruebas aprobadas |
| `npm run deploy:verify:check` | Evidencia de despliegue válida |

Estos resultados son **locales e históricos**: corresponden al árbol de trabajo del 2026-12-03, no al commit actual ni a la rama de correcciones de esta auditoría. No equivalen a CI remoto verde. El corte actual contiene cambios posteriores y requiere volver a ejecutar todas las puertas.

### Comandos base

```bash
pnpm install --frozen-lockfile
pnpm env:check
pnpm test
pnpm typecheck
pnpm build
```

Comandos de dominio:

```bash
pnpm db:preflight          # lectura, sin aplicar cambios
pnpm db:migrate:plan       # plan de migraciones
pnpm deploy:verify         # comprobación HTTP en vivo
pnpm deploy:verify:check   # valida la evidencia versionada sin red
pnpm readiness:scorecard   # regenera el marcador
pnpm isabella:corpus:check
pnpm msr:v2:vectors:check
pnpm security:secrets
pnpm audit:gaps -- --strict
```

---

## 6. Qué está desplegado y verificado

`docs/production/deployment-verification.json` registra una **observación puntual**:

| Campo | Valor |
|---|---|
| URL | `https://desarrollo-tamv-online-network.vercel.app` |
| Commit observado | `b062e18e1091569a1b304b2c75ef524f0dd1c752` |
| Fecha | `2026-12-04T03:14:48.510Z` |
| Comprobaciones | 11 de 11 aprobadas, 1 aviso |
| Resultado | `ok: true` |

Comprobado:

- Evidencia de build servida y commit confirmado.
- `GET /api/health` → HTTP 200, `status=ok`.
- `GET /api/health/ready` → HTTP 503, `not_ready` (base de datos no configurada; aviso).
- `GET /` → 200.
- `GET /gobernanza` → 200.
- `GET /arquitectura` → 200.
- `GET /arquitectura/cuantica` → 200.
- `GET /isabella` → 200.
- `GET /estandar` → 200.
- `GET /auditoria-creator` → 200.
- `GET /soberania-digital` → 200.

Lo desplegado y observado es una **superficie HTTP pública**. No se observó base de datos conectada, readiness 200, escritura, autenticación real, pagos, ORCID, foro o social relay contra PostgreSQL.

La evidencia registrada se refiere a `b062e18`; no cubre los cambios documentales posteriores ni debe extrapolarse a ellos.

---

## 7. Qué no está verificado o sigue bloqueado

| Elemento | Estado | Qué falta |
|---|---|---|
| CI verde sobre el SHA candidato | **No verificado** | Los runs recientes fallan o quedan en cola sin pasos/logs accesibles; no se ha confirmado la causa raíz. |
| Migraciones aplicadas | **No verificadas** | Falta acceso al ledger PostgreSQL, preflight, plan y digest revisado para las migraciones pendientes. No aplicar por inferencia. |
| Readiness 200 | **No verificado en el commit actual** | La última evidencia registrada corresponde a `b062e18` y no demuestra el estado del despliegue actual. |
| Restauración de backup | **Desconocido** | Simulacro con fechas, tamaños y conteos. |
| Alertas en producción | **Desconocido** | Alerta de prueba recibida por una persona de guardia. |
| Smoke test en staging | **Desconocido** | Salida JSON contra un staging identificado. |
| Aprobaciones legales de cobro | **Desconocido** | Revisión jurídica, fiscal y de reembolsos firmada. |
| Rollback e incidentes | **Declarado** | Simulacro medido y contactos publicados. |
| ORCID operativo | **Bloqueado** | Retorno real, callback registrado y persistencia. |
| Colaboración gobernada operativa | **Bloqueado** | Migración 0008 aplicada, webhook instalado y CLA aceptados. |
| MSR v2 en producción | **No verificado** | Migraciones 0013/0015 aplicadas y pruebas contra PostgreSQL. |
| Verificación externa | **Ausente** | Dictamen o certificación de un tercero. |

### El marcador de preparación

El marcador reproducible publica:

- **65 % verificado** en el repositorio.
- **15 % declarado**, sin ejecución comprobable.
- **20 % desconocido**, dependiente de sistemas vivos.
- **0 % ausente**.
- **Techo condicional:** 80 % si cada elemento declarado se confirma con evidencia de ejecución.
- **Estimación heurística:** 72,5 % (convención del proyecto, no una medición).

El 100 % exigiría CI verde, migraciones aplicadas, restauración de backup probada, alertas probadas, smoke tests en staging y producción, y aprobaciones legales firmadas. **No se edita el marcador para convertir documentación en verificación.**

---

## 8. Por qué importa y qué aporta al ecosistema tecnológico global

TAMV no afirma que la industria ya haya adoptado su modelo. Afirma que el repositorio implementa y expone a revisión un conjunto de mecanismos poco frecuentes en proyectos de su escala:

### 8.1 Trazabilidad de estados de evidencia

La mayoría de los proyectos mezcla “tenemos la función” con “la función está probada y desplegada”. TAMV separa explícitamente **declarado, especificado, implementado, probado, desplegado y revisado externamente**. Esa disciplina es reusable por cualquier institución que necesite publicar afirmaciones sin inflarlas.

### 8.2 Gobernanza ejecutable, no decorativa

LATAMV 2.0, ClaimGuard, LGS y el runtime de agentes convierten reglas en gates que pueden bloquear una acción. El enfoque *default-deny* y el kill switch son un patrón aplicable a IA institucional, automatización de políticas y sistemas de decisión.

### 8.3 Recibos verificables sin blockchain

MSR v2 demuestra que se puede ofrecer verificabilidad criptográfica —Ed25519, JCS, Merkle, verificación offline— sin prometer consenso distribuido ni anclaje externo. Es una alternativa sobria para auditoría, trazabilidad y evidencia portable en contextos con recursos limitados.

### 8.4 IA local acotada y auditable

Isabella separa recuperación, síntesis, simulación, memoria y gobernanza en módulos deterministas, con citas y vacíos declarados. Frente a la IA generativa opaca, ofrece un patrón de **IA que declara sus límites** y deja la decisión final a un gate humano.

### 8.5 Memoria territorial como infraestructura

El HCU y el Atlas conectan conocimiento, proyectos, fuentes y territorio en un grafo exploratorio. No es un gemelo digital validado ni un modelo causal, pero sí un intento de tratar la memoria situada como dato estructurado y no como folclore.

### 8.6 Contratos abiertos y reproducibilidad

OpenAPI, vectores de prueba, scripts deterministas, lockfile, corpus reproducible y evidencia de build con SHA-512. La reproducibilidad no es un adorno: es la condición para que un tercero pueda verificar lo que el proyecto dice.

### 8.7 Diseño bilingüe y contexto latinoamericano

La plataforma está construida en español e inglés, con navegación por audiencias, consentimiento de analítica y una narrativa institucional que no depende de una traducción posterior. Es un ejemplo de infraestructura pensada desde el territorio y no sólo adaptada a él.

### 8.8 Sostenibilidad con puertas legales

Los planes de membresía existen, pero el cobro está desactivado hasta que haya revisión jurídica, fiscal y de reembolsos. Es una postura incómoda y correcta: **no monetizar antes de poder rendir cuentas**.

> **Alcance de esta sección:** estos son aportes de diseño verificables en el repositorio. No son una medición de impacto, una adopción sectorial ni una certificación. Su valor global depende de que terceros los revisen, los critiquen y los reutilicen.

---

## 9. Para quién es

- **Investigadoras e investigadores** que necesitan publicar resultados con procedencia, licencia y estado de verificación.
- **Comunidades y territorios** que quieren preservar memoria y datos sin cederlos a una plataforma opaca.
- **Desarrolladores** que buscan contratos API, vectores de prueba y patrones de gobernanza reutilizables.
- **Instituciones públicas y organizaciones pequeñas** que necesitan infraestructura de evidencia sin montar un equipo completo.
- **Auditores y críticos** que quieren inspeccionar qué está implementado, qué está probado y qué sigue siendo una promesa.

---

## 10. Mapa del repositorio

| Ruta | Responsabilidad |
|---|---|
| `app/` | Páginas y Route Handlers del App Router. |
| `components/` | Shell institucional, navegación, visualizaciones, portal y evidencia. |
| `lib/` | Dominio, autenticación, gobernanza, persistencia, verificación, IA local y servicios. |
| `migrations/` | Migraciones PostgreSQL versionadas e inmutables una vez aplicadas. |
| `scripts/` | Validación, auditoría, generación de evidencia y operaciones controladas. |
| `tests/` | Contratos, unidad, integración local y regresión. |
| `docs/` | Especificaciones, arquitectura, auditoría, operación, legal y enciclopedia. |
| `WEBINSTITUCIONAL-TAMVONLINE/` | Sitio estático institucional con activos y pipeline propio. |
| `govcard_unified/` | Arnés Python de gobernanza, separado del runtime Next.js. |
| `tamv-msr/` | Implementación auxiliar del nodo MSR piloto. |
| `public/` | OpenAPI, bibliografía, evidencia de build y activos públicos. |
| `data/` | Corpus Isabella, semillas HCU, memoria operativa y bibliografía. |

### Stack declarado

- **Runtime:** Node.js 22 o superior; `pnpm@12.16.1` como gestor fijado.
- **Aplicación:** Next.js 16.4.6 (App Router), React 19.3.1 y TypeScript 7.0.2.
- **Datos:** PostgreSQL con Drizzle ORM; migraciones SQL versionadas.
- **Identidad y validación:** Better Auth, Zod, `jose` y `node:crypto`.
- **IA:** AI SDK 7 para la guía generativa; Isabella local no depende de un LLM externo.

Las versiones exactas se leen de `package.json` y del lockfile; esta lista no implica que cada integración esté activa en el despliegue.

---

## 11. Documentación canónica

- [Índice de documentación](docs/README.md).
- [Referencia técnica detallada](docs/overview/technical-reference.md).
- [Estado integral del repositorio — corte 2026-12-03](docs/audits/repository-state-2026-12-03.md).
- [Auditoría de repositorio — corte 2026-12-01](docs/audits/repository-audit-2026-12-01.md).
- [Marcador de preparación](docs/production/readiness-scorecard.md).
- [Gates vivos pendientes](docs/production/live-gates-runbook.md).
- [Verificación de despliegue](docs/production/deployment-verification.md).
- [Puertas de liberación de seguridad](docs/security/release-gates.md).
- [Contrato OpenAPI](public/openapi.yaml) y [guía de API](docs/api/public-api-quickstart.md).
- [MSR v2](docs/architecture/msr-v2.md) y [API transaccional](docs/architecture/msr-v2-transactional-api.md).
- [Contrato TPVA Receipt v1](docs/specs/tpva-receipt-v1.md) y [vectores](docs/specs/tpva-test-vectors/README.md).
- [Enciclopedia de Conocimiento Nativo](docs/encyclopedia/README.md).
- [Migraciones de base de datos](docs/database/migrations.md).
- [Licenciamiento](LICENSES.md).

---

## 12. Estado del release

| Dimensión | Estado |
|---|---|
| Aplicación y documentación | Implementadas |
| Suite local | 760/760 en el corte |
| Typecheck y build local | Correctos |
| Despliegue observado | `b062e18`, 11/11 comprobaciones HTTP |
| Readiness | 503 (base de datos no configurada) |
| CI remoto | Bloqueado por facturación |
| Migraciones aplicadas | No verificadas |
| Cobros | Desactivados |
| ORCID | Sin retorno real |
| Auditoría externa | Ausente |
| PQC | No implementada |
| Consenso distribuido | No implementado |
| Marcador | 65 % verificado / 80 % techo / 72,5 % heurístico |

**Conclusión:** el proyecto es serio en su ambición y honesto en sus límites. Lo que funciona hoy es una base institucional, documental y de gobernanza reproducible; lo que falta exige infraestructura viva, CI, staging, backup, alertas y aprobaciones. Ese es el trabajo pendiente, no un detalle retórico.

---

## 13. Seguridad, licencias y contribución

### Seguridad

Nunca se comprometen secretos ni claves privadas. Consulta [SECURITY.md](SECURITY.md) y ejecuta:

```bash
pnpm security:secrets
```

Si una credencial pudo exponerse, rótala en el proveedor, revoca la anterior, actualiza consumidores y revisa actividad. No publiques vulnerabilidades explotables, tokens, datos personales ni registros privados en issues públicos.

### Licencias

- **Licencia del código:** Apache-2.0 en `LICENSE`, aplicable al software original.
- **Documentación narrativa original:** CC BY 4.0 en `LICENSE-DOCS`.
- **Licenciamiento híbrido en revisión:** ODbL 1.0 sólo para bases de datos públicas con manifiesto individual y revisión de procedencia; la licencia privada TAMV permanece en borrador y no se anuncia como vigente.
- **Activos de terceros, marca y datos personales:** conservan sus propios términos y requieren revisión específica.

La separación de licencias no constituye una auditoría jurídica de cada archivo ni autoriza material de terceros. Consulta [LICENSES.md](LICENSES.md), el [estado de licenciamiento](docs/governance/licensing-status.md) y el [plan jurídico](docs/legal/LICENSING-IMPLEMENTATION-PLAN.md). Las notas de trabajo no equivalen a una opinión legal.

### Contribuir

Lee [CONTRIBUTING.md](CONTRIBUTING.md), [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) y el [índice documental](docs/README.md). Explica el problema, la reproducción y el criterio de aceptación; añade pruebas; documenta cambios de API, migraciones, variables de entorno y riesgos; identifica origen, licencia y versión de materiales externos. No afirmes certificación, afiliación, titularidad ni cumplimiento sin evidencia.

---

## 14. Una nota final

TAMV no pide que se crea en su narrativa. Pide que se inspeccione su evidencia.

La ambición es global: demostrar que una iniciativa latinoamericana puede construir infraestructura de investigación, gobernanza y evidencia con estándares comparables a los mejores proyectos internacionales. La disciplina es local: cada afirmación debe poder ejecutarse, rastrearse o corregirse.

**Proyecto impulsado con colaboración de tecnología latinoamericana TAMV ONLINE NETWORK. Orgullosamente Realmontenses.**

---

## Knowledge base and public-source provenance

The repository includes a governed knowledge base for public information about TAMV: [source registry](docs/knowledge-base/source-registry.json), [coverage ledger](docs/knowledge-base/coverage-ledger.json), [ingestion policy](docs/knowledge-base/ingestion-policy.md), [project encyclopedia](docs/knowledge-base/tamv-project-encyclopedia.md), and [initial public-web reconnaissance](docs/knowledge-base/initial-reconnaissance-2026-12-04.md), [canonical entity registry](docs/knowledge-base/entity-registry.json), and [conflict register](docs/knowledge-base/conflict-register.json).

The first registry baseline contains 27 discovered source entries spanning project websites and blogs, GitHub repositories, public profiles, research identifiers and public distribution listings. **Registered does not mean captured, rights-cleared, reviewed or indexed.** The coverage ledger intentionally records those gaps. Full-content snapshots are stored only where licensing, permission and security checks permit them.

Validate the machine-readable registry and coverage ledger, then preview the source list without network access:

```bash
pnpm knowledge:validate
pnpm knowledge:ingest --dry-run
```

The metadata collector uses the checked-in source allowlist, checks each site's `robots.txt`, limits response sizes and timeouts, keeps requests sequential, and writes item-level metadata with an observed-response SHA-256 fingerprint. Its default mode does **not** retain page bodies. Full-content retention requires an explicit flag and a source whose license state and capture mode have been approved. Review the first real crawl source by source before committing generated snapshots.

The policy explicitly rejects the claim that every byte on the public internet has been archived. Instead, it requires measurable coverage, item-level provenance, SHA-256 hashes, rights review, conflict tracking and explicit reporting of inaccessible or unreviewed sources.

