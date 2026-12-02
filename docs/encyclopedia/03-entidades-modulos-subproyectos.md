# 03. Entidades, módulos y subproyectos

## 3.1 Núcleo de aplicación

### TAMV Online Network — aplicación principal

**Función:** plataforma web Next.js con APIs, componentes visuales, persistencia PostgreSQL/Drizzle, autenticación Better Auth, investigación, gobernanza, comunidad, membresías y superficies HCU.

**Fuentes:** `README.md`, `package.json`, `docs/overview/technical-reference.md`.

**Estado:** IMPLEMENTADO en código.

**No demostrado por esta entrada:** producción activa, disponibilidad continua o equivalencia con todos los servicios externos.

## 3.2 Módulos funcionales internos

| Módulo | Responsabilidad documentada | Estado de código |
|---|---|---|
| `lib/auth*` | autenticación, sesiones y configuración | IMPLEMENTADO |
| `lib/identifiers` | manejo de identificadores | IMPLEMENTADO |
| `lib/governance` | políticas, decisiones, runtime gobernado, recuperación | IMPLEMENTADO |
| `lib/isabella` | runtime Isabella, modelos, native ML y API | IMPLEMENTADO |
| `lib/isabella-agent.ts` | agente web/configuración de modelo y tools | IMPLEMENTADO |
| `lib/msr` | ledger y MSR piloto | IMPLEMENTADO |
| `lib/msr/v2` | recibos, checkpoints, Merkle, verificación y estado | IMPLEMENTADO |
| `lib/evidence` | recibos y evidencia | IMPLEMENTADO |
| `lib/research` | consultas, procedencia, revisión y workflow | IMPLEMENTADO |
| `lib/standard` | canonización, evaluación y taxonomía del estándar | IMPLEMENTADO |
| `lib/hcu` | modelo, presupuesto y semilla HCU | IMPLEMENTADO |
| `lib/lgs` | acceso, auditoría, ciclo de vida, Merkle y riesgo | IMPLEMENTADO |
| `lib/skills` | contratos, registry, output gates y packs | IMPLEMENTADO |
| `lib/tamv-pass` | emisión/verificación de tokens TAMV Pass | IMPLEMENTADO / desactivable |
| `lib/billing` | planes, entitlement, Stripe y orden de eventos | IMPLEMENTADO |
| `lib/collaboration` | CLA, contribuciones, OAuth, GitHub y workflows | IMPLEMENTADO en código; piloto externo no demostrado |
| `lib/ecosystem` | catálogo e integración federada | IMPLEMENTADO como catálogo/adaptadores; integración depende del estado |
| `lib/rate-limit` | límites de uso | IMPLEMENTADO |
| `lib/social-relay*` | relay social y publicación | IMPLEMENTADO |
| `lib/visuals` | catálogo visual y superficies | IMPLEMENTADO |
| `lib/architecture/quantum-readiness.ts` | frontera de preparación cuántica | IMPLEMENTADO como evaluación/contrato, no como hardware cuántico |
| `lib/huggingface` | snapshots de evidencia/datasets | IMPLEMENTADO como integración documental |
| `lib/account-policy` | políticas de cuenta y consentimiento | IMPLEMENTADO |
| `lib/operations` | funciones de operación | IMPLEMENTADO |

**Fuentes:** árbol Git, `docs/overview/technical-reference.md`, `docs/README.md`.

## 3.3 Superficies web principales

El App Router contiene, entre otras, las siguientes superficies:

`/origenes`, `/quienes-somos`, `/arquitectura`, `/atlas`, `/hcu`, `/isabella`, `/gobernanza`, `/investigacion`, `/investigadores`, `/fuentes`, `/desarrolladores`, `/ecosistema`, `/portal`, `/auditoria-creator`, `/membresias`, `/apoyar`, `/institucionalizacion`, `/utamv`, `/excelencia`, `/comunidad`, `/foro`, `/proyectos`, `/soberania-digital`, `/guia` y rutas de autenticación.

[INTERNO]

La existencia de una ruta no demuestra que todas sus dependencias externas estén configuradas.

## 3.4 Isabella

### Definición

Isabella es el subsistema de IA/orquestación de TAMV documentado en `lib/isabella` y `lib/isabella-agent.ts`.

### Capacidades documentadas

- configuración de modelo vía `TAMV_ISABELLA_MODEL`;
- integración con Vercel AI Gateway;
- tools de lectura;
- runtime de modelo;
- módulos `argus`, `kernel`, `lumen`, `mnemos`, `orion`, `sophia`;
- native ML experimental.

[INTERNO]

### Native ML

La documentación declara un primer conjunto de aprendizaje binario con gates de aprobación, revisión y seguridad. También declara como pendientes:

- aislamiento completo por tenant;
- evaluación CROWN autenticada;
- persistencia de eventos de entrenamiento y aprobaciones en un ledger auditado;
- benchmarks reproducibles;
- evaluación de fuga de datos y adversarialidad;
- federación real de entrenamiento;
- integración productiva del router.

[INTERNO, I-19]

**Conclusión:** native ML está en fase de diseño/implementación temprana; no debe describirse como ML federado de producción.

## 3.5 MSR

### MSR piloto

`lib/msr/ledger.ts` y el paquete `tamv-msr/` implementan un ledger y API auxiliares con conceptos de firmas Ed25519, guard rules, reparación y BookPI.

### MSR v2

`lib/msr/v2/` implementa:

- receipts;
- canonicalización;
- idempotencia;
- policy;
- estado;
- checkpointing;
- Merkle;
- verificación.

### Checkpoints

El helper de checkpoints usa un máximo de 500 hojas y árboles Merkle deterministas. [INTERNO]

El checkpoint local **no** implica:

- firma externa;
- testigo independiente;
- anclaje RFC3161;
- transacción EVM;
- ERC-4337 paymaster;
- consenso distribuido.

[INTERNO, I-18]

## 3.6 HCU

El HCU es un observatorio y simulador exploratorio con perfiles de grafo separados:

- `public-graph-v1`: grafo público leído desde la base de datos y, en simulación autenticada, el modelo privado del usuario;
- `federations-v1`: perfil de código `data/seed/hcu-federation-model.json`, validado por `lib/hcu/federation-model.ts`, con los siete dominios canónicos, 21 átomos provisionales y 21 relaciones sintéticas;
- `data/seed/hcu-graph.json`: snapshot histórico independiente de seis dominios, 26 átomos y ocho hiperaristas.

La federación **Economía y participación** tiene tres átomos de simulación dedicados: canales de participación económica, distribución trazable de valor y sostenibilidad de aportaciones. Las relaciones, X/Y/Z y los coeficientes del perfil nuevo son supuestos sintéticos de instrumentación, no valores observados, métricas financieras, calibración científica ni prueba de integración operativa.

El perfil `federations-v1` puede seleccionarse en el simulador y consultarse mediante `/api/v1/hcu/graph?profile=federations-v1`. La entrada del modelo y la huella del grafo identifican el perfil. El archivo es de solo lectura y **no se ha aplicado a la base de datos** mediante este cambio.

La correspondencia semántica entre los seis dominios históricos y las siete federaciones sigue abierta; no se realiza una falsa expansión de la semilla histórica. HCU no es un sistema de predicción causal validado.

[INTERNO, I-06; `docs/architecture/hcu-reconciliation.md`]

## 3.7 Gobernanza y runtime de agentes

El runtime de `lib/governance/agent-runtime` contiene:

- budget meter;
- capability contract;
- credential broker;
- governed tool runner;
- intent router;
- kill switch;
- redaction;
- estado de procedencia.

La investigación interna recomienda mantener la autoridad determinista fuera del modelo y aplicar mínimo privilegio y fail-closed. [INTERNO, I-20; EXTERNO: https://doi.org/10.1145/3605764.3623985]

## 3.8 LATAMV

`lib/governance/latamv-v2.ts` implementa un evaluador local de políticas y un catálogo de reglas.

El código y la documentación lo presentan como política local; no constituye por sí mismo una autoridad regulatoria.

[INTERNO]

## 3.9 TAMV Pass

TAMV Pass implementa un intercambio de sesión por token con JWT RS256 y JWKS público configurado.

La documentación declara que el protocolo es propio y no OIDC.

[INTERNO]

No debe describirse como “estándar OIDC de TAMV”.

## 3.10 LGS

El módulo `lib/lgs` contiene controles de acceso, cadena de auditoría, ciclo de vida, Merkle y motor de riesgo.

Existe también documentación de preparación para producción.

El componente visual duplicado `components/lgs/lgs-private-spec.tsx` fue eliminado en el saneamiento por ausencia de referencias; la especificación vigente se encuentra en la variante `lgs-private-specification.tsx`. [INTERNO]

## 3.11 Skills

El registry de skills y sus packs de evidence, Isabella, presentation, readiness y secret-boundary forman una capa de conocimiento/contratos reutilizable.

Su existencia no certifica que todas las skills estén activas en producción.

## 3.12 Billing y membresías

El repositorio contiene:

- planes;
- checkout;
- entitlements;
- firmas;
- integración Stripe;
- componentes de membership.

La documentación exige distinguir rutas de checkout de transacciones reales y configuración real del proveedor.

**Estado:** IMPLEMENTADO en código; **EN PRODUCCIÓN:** [NO CONSTA EN FUENTES].

## 3.13 Collaboration

El módulo de colaboración incluye:

- OAuth GitHub con PKCE;
- contribuciones;
- CLA;
- repositorios;
- webhooks;
- revisiones;
- promoción.

El seed de migración 0008 declara un proyecto Isabella en `pilot` y ocho proyectos `paused`, pero la propia documentación indica que el piloto no se considera iniciado mientras la migración, webhook y aceptaciones reales no estén verificadas.

[INTERNO, I-15, I-16]

## 3.14 Ecosystem Federation

El registro contiene estos repositorios catalogados:

| Entidad | Rol | Estado de integración |
|---|---|---|
| `tamvonline-weboficial.com` | portal institucional, identidad y metadata | catalogued |
| `WEBINSTITUCIONAL-TAMVONLINE` | sitio institucional estático | catalogued |
| `tamv-core-atlas` | Atlas de discovery/normalización | catalogued |
| `heptafederate-heart-3f66f855` | shell heptafederado / Core Kodex | catalogued |
| `metodo4l` | currículo UTAMV | catalogued |
| `litle-atlas-suite` | literatura/evidencia | catalogued |
| `litle-verified-trust` | propuesta de capa de confianza | catalogued |

[INTERNO, I-04, I-17]

## 3.15 Iniciativas y proyectos documentales

Un snapshot histórico del hub presenta once fichas:

### Core
- MD-X4 / MD-X5
- BookPI

### Active — etiquetas del snapshot, no certificaciones externas
- Isabella Villaseñor AI
- TAMV OS
- UTAMV Campus Online
- RDM Digital Hub
- TAMV Creator Intelligence
- Play & Go

### Alpha — etiquetas del snapshot
- Atlas Transcendence
- LITLE
- Xclusive

[INTERNO, I-03]

La nomenclatura debe conservarse como snapshot histórico y no confundirse con `integrationState`.

## 3.16 Proyectos de colaboración

El seed de colaboración contempla nueve proyectos:

- Isabella Terminus V6;
- Método 4L;
- Aegis;
- RDM Digital;
- Atlas TAMV;
- Litle;
- Xclusive;
- TAMV Intelligence Creator;
- Play and Go.

La tabla de pilotaje define Isabella como `pilot` y los demás como `paused`, pero la documentación aclara que este estado procede de la siembra y que el piloto no está iniciado sin evidencia adicional.

[INTERNO, I-15]

## 3.17 Iniciativas que no deben confundirse

- **RDM Digital**: iniciativa territorial catalogada; no equivale a un gemelo 4D conectado.
- **Método 4L**: método documentado; no constituye por sí mismo acreditación legal o académica.
- **VETRA**: aparece como parte del ecosistema institucional catalogado; [NO CONSTA EN FUENTES] evidencia suficiente de una federación VETRA productiva en este repositorio.
- **LITLE Verified Trust**: registrado como capa propuesta; no debe presentarse como trust fabric validada.
- **Heptafederate Heart**: repo catalogado; no fusionado ni demostrado como integración total.
- **MD-X4**: referencia arquitectónica histórica y funcional; no usar su sola mención como prueba de despliegue.
- **C.R.O.W.N. / YUN**: términos de gobernanza; no afirmar servicios independientes de producción sin evidencia.

