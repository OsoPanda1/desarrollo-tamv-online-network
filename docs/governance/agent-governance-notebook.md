# Cuaderno de gobernanza para agentes de IA — referencia consolidada

Este documento incorpora al repositorio el contenido del cuaderno titulado **«Documento Integral del Cuaderno: Kit de Gobernanza para Agentes de IA»** aportado para esta revisión. Es una **fuente editorial proporcionada por el usuario**, no un informe de auditoría, no un contrato, no una verificación independiente y no una declaración de adopción por TAMV Online Network.

Las cifras, licencias, capacidades y estados de herramientas de terceros se reproducen como **afirmaciones del cuaderno**, no como hechos comprobados en este repositorio. No se añadieron dependencias, servicios, llamadas de red, claves, credenciales ni integraciones a partir de esta referencia.

## 1. Razón de ser y principio transversal

Los agentes que invocan herramientas, consultan bases de datos, navegan la web, escriben código o interactúan con correo, CRM y sistemas financieros tienen un radio de impacto comparable al de un rol IAM mal acotado. El cuaderno identifica estos riesgos:

- **Inyección de prompts y agencia excesiva:** instrucciones hostiles en salidas de herramientas no confiables o acciones irreversibles fuera del alcance previsto.
- **Costos no acotados:** bucles de agentes y llamadas costosas sin controles presupuestarios.
- **Brechas de auditoría:** imposibilidad de reconstruir qué hizo un agente y por qué.
- **Presión regulatoria y madurez operativa:** referencias al Reglamento (UE) 2024/1689, NIST AI RMF, OCDE, UNESCO, OWASP Agentic AI Top 10 y el uso cotidiano de asistentes de código.

El enfoque del cuaderno es la **gobernanza en tiempo de ejecución**: aplicación de políticas, trazabilidad, control de acceso, gestión de costos, evidencia de cumplimiento y seguridad de agentes. No sustituye la investigación teórica sobre alineación ni la ética general.

Principio transversal: **declaración, diseño y ejecución verificada son estados distintos**. Una entrada de catálogo, una regla ilustrativa, un diagrama conceptual o un borrador normativo no equivalen a integración activa, certificación externa, firma productiva ni dictamen jurídico. Este criterio coincide con la escala usada en [operational-unification.md](operational-unification.md): **Declarado → Implementado → Probado → Desplegado → Verificado externamente**.

## 2. Ecosistema citado por el cuaderno

### 2.1 Microsoft Agent Governance Toolkit (AGT)

Según el cuaderno, AGT es una capa de gobernanza en producción con núcleo de política de baja latencia (menos de 0.1 ms p99), anillos de ejecución `Ring 0–3`, registros de auditoría tipo Merkle y cobertura declarada de 10/10 del OWASP Agentic AI Top 10. Se describe disponible para Python, .NET y Rust, con integraciones para LangChain, CrewAI, AutoGen y Google ADK, además de ejecución atestada por hardware vía cMCP y la incorporación de ScopeBlind protect-mcp.

También se reportan licencia MIT, más de 6.6k estrellas y 1.1k forks en GitHub y documentación en varios idiomas, incluido español. **Todos esos datos son reportados por el cuaderno; no fueron verificados ni adoptados aquí.**

### 2.2 Herramientas, gateways y controles

| Referencia | Descripción reportada en el cuaderno |
|---|---|
| **Agenthof** (Apache-2.0, Go) | Plano de control configurado en límites de modelo, herramienta/MCP y ejecución; inyecta credenciales por llamada, aplica mínimos privilegios y registra acciones y rechazos en un ledger encadenado por hash. |
| **Operational Memory Gates** (MIT) | 21 compuertas mecánicas previas al código: 20 rechazan con salida distinta de cero y 1 aconseja. |
| **Praesidia** | Plano de control propietario para acciones de agentes y MCP, con permisos, aprobaciones humanas y registros de decisión firmados; SDK y verificador abiertos. |
| **Proofpane** | Gateway de gobernanza en tiempo de ejecución con compuertas de política, redacción DLP y auditoría encadenada verificable offline; daemon propietario y arquitectura de referencia pública bajo CC BY 4.0. |
| **Provenza** (Apache-2.0) | Plano autohospedado con agente de endpoint, extensión de navegador y logs DNS/proxy; políticas por equipo y agente, aprobaciones humanas, kill switch y ledger con puntos de control Merkle firmados. |
| **Recued** (AGPL-3.0) | Servidor autohospedado entre agentes y correo, calendario, archivos y CRM; contrato MCP de herramientas permitidas, compuerta registrada y aprobación del propietario para escrituras o eliminaciones. |
| **Regulus** | Plano de cumplimiento para Google ADK con 10 normativas y 6 marcos como perfiles `BasePlugin`, sobres de auditoría encadenados y adaptadores GRC. |
| **SealRun** | Verificación de bytes exactos contra un manifiesto firmado, diario encadenado y anclaje opcional en BSV; Python estándar y vista previa de investigación. |
| **SEMAPRAX** (Apache-2.0) | Lenguaje experimental v0.2 pre-alfa con identidades semánticas estables, reproducción independiente de evidencia de parches y límites explícitos de capacidad y autoridad. |
| **ScopeBlind protect-mcp** | Gateway MCP con políticas Cedar vía WASM, recibos Ed25519, autoridad de gasto ciega al emisor mediante VOPRF y seguimiento multi-agente; fusionado en AGT según el cuaderno. |
| **Sentience Governor** | Gobernanza local-first y de código abierto que evalúa acciones observadas frente a alcance, política y objetivo, con evidencia local; bloqueo y corrección de rumbo son oferta comercial separada. |
| **Squelette** | Gobernanza a nivel de repositorio: cada ítem declara rutas permitidas, la compuerta pre-commit rechaza cambios fuera de ellas y las decisiones humanas quedan en el repositorio. |
| **sofagent** (MIT) | Arnés abierto con flujos por ontología, 28 reglas de auditoría sobre git diffs, historial firmado con HMAC y herramientas MCP de agregación. |
| **Speakeasy** | Plano de control empresarial para acceso, políticas y auditabilidad en agentes, servidores MCP y Skills. |
| **TrinityGuard** | Marco multi-agente con defensa en tres capas para detectar y prevenir comportamientos inseguros. |

### 2.3 Plantillas, índices y guías

- **AI Governance Templates:** cuatro plantillas de pymes en cuatro versiones: política de uso aceptable de IA, registro de herramientas, cuestionario de proveedores y playbook de respuesta a incidentes.
- **AI Agent Security Disclosure Index:** índice mensual de Agentic Solutions LLC con método, libro de códigos y CSV de totales bajo CC BY 4.0. Registra declaraciones públicas, sin verificación independiente de cumplimiento.
- **Guía de agentes de uso de computadora en formularios web:** sesiones aisladas, contraseñas fuera del chat, aprobación del paso exacto de envío o pago, sin reintentos automáticos ante pagos ambiguos y detención ante controles anti-bot.

Estos materiales son referencias de lectura del cuaderno. No forman parte del runtime ni del proceso de cumplimiento de este repositorio.

## 3. Taxonomía del índice *Awesome AI Agent Governance*

El cuaderno organiza el ecosistema en:

1. Estándares internacionales, marcos regulatorios y guías industriales.
2. Toolkits de código abierto, herramientas gratuitas y soluciones empresariales.
3. Gobernanza de Claude Code y MCP.
4. Motores de políticas y autorización.
5. Auditoría, observabilidad y control de costos.
6. Seguridad, red-teaming y modelos de amenazas.
7. Gobernanza de modelos y datos.
8. Patrones de arquitectura agéntica, guías gubernamentales e institucionales, aprendizaje y listas relacionadas.

Esta taxonomía se conserva como índice bibliográfico. No implica que TAMV implemente todas las categorías.

## 4. Fundamentos para flujos de código y asistentes de IA

El bloque *Governance Foundation* describe prácticas para estructurar trabajo modular y trazable:

- Plantilla `.archon/active/architecture.md`, seguimiento de dependencias a nivel de archivo en `DEPENDENCIES.md` y reglas por IDE como `.cursorrules`, `CLAUDE.md` o `GEMINI.md`.
- Posturas de calidad `prototype`, `production` y `enterprise` que condicionan las compuertas. TAMV ya usa estas tres posturas en la tarjeta validada por `lib/governance/unified-card.ts`; **no por ello adoptó las demás prácticas del cuaderno**.
- Arquitectura basada en Skills con 29 habilidades bajo demanda y divulgación progresiva: revisión de diseño, UX/UI, depuración, preparación de despliegue, capa de verdad, mapa de memoria humana, auditoría de AI-washing, ingesta con MarkItDown MCP, alcance, accesibilidad, SEO/GEO, selector de color, revisión experta y panel de funcionalidades. El cuaderno reporta una reducción de huella de contexto del 80 % (8.6 KB frente a 42 KB).
- 21 comandos slash de Claude Code: `/debug`, `/design-review`, `/ux-review`, `/ship-readiness`, `/code-review`, `/scope-check`, `/expert-review`, `/geo-optimize`, `/seo-check`, `/accessibility`, `/reflect`, `/handoff`, `/plan-tasks`, `/color-scheme`, `/rollback`, `/dashboard`, `/constitution`, `/memory-map`, `/washing-audit`, `/truth-layer` y `/markitdown`.
- Continuidad operativa: extracción previa de tareas, *Context Handoff* en sesiones largas, compatibilidad con distintos asistentes y optimización GEO en siete fases.

Salvo las posturas ya presentes en la tarjeta de gobernanza, estos elementos se registran como prácticas descritas, no como funcionalidades de este repositorio.

## 5. Correspondencia con TAMV Online Network

### 5.1 Origen y corazón heptafederado

El cuaderno describe TAMV Online Network como iniciativa mexicana independiente originada en Mineral del Monte, Hidalgo. Reporta como autor fundacional a Edwin Oswaldo Castillo Trejo / Anubis Villaseñor y los identificadores públicos ORCID `0009-0008-5050-1539`, ISNI `0000000531699229` y el perfil `@tamvonline` en AI Lounge. Estos datos se conservan **como declaración del cuaderno**; no prueban titularidad, afiliación ni verificación externa en esta revisión.

El modelo nuclear se organiza en siete federaciones: **01 Cognición, 02 Identidad, 03 Bóveda, 04 Gobernanza, 05 Persistencia, 06 Territorio y 07 Educación y cultura**. La inclusión en el atlas o catálogo documenta relaciones conceptuales o entradas de catálogo; no demuestra despliegue activo ni interoperabilidad automática.

El ámbito de Cognición comprende `isabella-ai-tina`, Isabella AI, TINA y TINA/IKES como descripción de revisión de fuentes, incertidumbre explícita, evaluación de impacto y obligación de reparación. El Inspector C.R.O.W.N. y el router de intención se documentan como demostraciones locales fail-closed y reglas deterministas: sin invocar Isabella ni C.R.O.W.N., sin LLM, sin consultar BookPI, sin persistir intención, sin ejecutar acciones y sin router semántico de producción conectado.

Principio de autoridad agéntica: **la capacidad de un agente no equivale a autoridad, ejecución, evidencia válida ni permiso de producción**. Este principio se aplica en la capa nativa mediante evaluación previa al efecto y `default-deny`.

### 5.2 Marco soberano, TPVA y estándar de integridad

La ruta `/soberania-digital` contiene `TAMV-SD-AI v1.0`, declarado como borrador público: ocho principios, cinco capas, ciclo *gobernar, mapear, medir y gestionar*, ocho métodos, ocho controles, seis compromisos decoloniales, nueve pasos de auditoría, ocho reglas de acceso, referencias normativas, glosario, limitaciones, mapa de implementación y bibliografía bilingüe local.

El protocolo de solicitud o aviso de auditoría externa genera un borrador en memoria, copiable o descargable, con `mailto:` de sólo asunto. No envía, abre casos, asigna auditores, concede permisos ni persiste formularios. El protocolo completo exige identidad, mandato, independencia, conflictos, alcance, versión, criterios, confidencialidad, minimización, acceso temporal de mínimo privilegio, supervisión, registro, hallazgos, respuesta, remediación, re-prueba, apelación y revocación.

TPVA Fase 1 cubre contrato de recibo, esquema JSON, canonicalización, hash SHA-256, validación estricta, verificador offline fail-closed, vectores y pruebas. `VERIFIED`, `WITH NOTES`, `FAILED`, `UNVERIFIED` y `REVOKED` son estados de evidencia interna, no sellos externos. Empaquetado, KMS/HSM, persistencia append-only, API pública, UI pública y federación conservan estados independientes.

El evaluador de `/estandar` y CEV verifica forma e integridad; no sustituye revisión jurídica, auditoría independiente ni autorización humana. Los hashes, firmas, registros append-only y la hash-chain LGS aportan integridad sobre los bytes o la secuencia consultada, sin probar autoría, verdad, firma productiva ni anclaje externo.

### 5.3 Plataforma, superficies y API

La revisión descrita por el cuaderno usa Next.js 16.4.6, React 19.3.1, TypeScript 7.0.2, pnpm 12.16.1, PostgreSQL con `pg` y Drizzle, Better Auth, Zod, AI SDK 7, Tailwind 4 y pruebas `node:test`. El inventario derivado con `pnpm counts:derive` registra 50 páginas, 73 rutas API, 86 archivos de prueba y nueve migraciones numeradas del `0001` al `0009`; la ejecución local registró 598 pruebas correctas. Son conteos observados en este árbol, no métricas de producción ni garantía de ejecución futura.

Las superficies abarcan inicio y guía, identidad y territorio, investigación, gobernanza, ecosistema técnico, formación y participación, portal y cuenta, e institucional. Las rutas protegidas requieren sesión y autorización; una URL accesible no concede permisos.

La API pública descrita incluye health, investigación, researchers, HCU, exportaciones, ecosistema y metadatos de GitHub, Hugging Face, provenance, evidencia y federación. La ruta `POST /api/v1/evidence/receipts/verify` del cuaderno se registra aquí con su estado real: verificación CEV stateless de forma e integridad; ver [README.md](../../README.md) y [`public/openapi.yaml`](../../public/openapi.yaml). El puente federado queda deshabilitado sin URL HTTPS configurada.

### 5.4 Territorio, HCU y LATAMV

RDM Digital se describe como gemelo territorial previsto con cuatro dimensiones: D1 espacial, D2 temporal, D3 de observación y D4 de evidencia y política, vinculado a `visitarealdelmonte`. No está en vivo y no hay acceso desde el panel a cámaras, sensores, despacho de incidentes ni datos personales.

El Observatorio HCU usa un grafo público respaldado por PostgreSQL con visualización, simulador y lectura alternativa. Sus métricas y posiciones son codificaciones descriptivas, no predicciones causales ni validación científica. El `graph.js` institucional estático es documental y no se sincroniza automáticamente.

La matriz LATAMV cubre ocho áreas: gestión de riesgo, supervisión humana, transparencia, trazabilidad, gobernanza de datos, integridad de evidencia, sesgo y equidad, y seguridad, con EU, US, CN y LATAM como matriz de revisión estructurada, no dictamen jurídico.

### 5.5 Colaboración gobernada y límites reales

El marco de contribuciones contempla identidad interna `did:tamv:collab`, CLA versionado, concesiones por rutas y vigencia, revisiones independientes, escaneo heurístico, webhook de GitHub y evidencia de migración y promoción. Estado documentado en la revisión descrita:

- `migrations/0008_collaboration_governance.sql` existe pero no está aplicada; al ejecutarse siembra nueve proyectos, con Isabella Terminus V6 en `pilot` y los otros ocho en `paused`.
- El webhook de GitHub debe instalarse y configurarse fuera del repositorio; no está instalado.
- No hay evidencia de aceptaciones CLA autenticadas por personas reales.
- Las APIs de migración y promoción registran evidencia; no ejecutan SQL ni despliegues.
- El billing de membresías está deshabilitado por defecto, sin pagos simulados.
- Las categorías del libro mayor de sostenibilidad son propuestas de gobernanza, no asignaciones auditadas ni prueba de gasto.

La política final, cadena de titularidad, contratos de contribución, protección de datos, condiciones de membresía y derechos de marca requieren asesoría jurídica cualificada en México antes de adoptarse como vinculantes.

## 6. Matriz integrada para un despliegue de agentes

| Capa | Controles del cuaderno | Verificación necesaria en TAMV |
|---|---|---|
| Identidad, privilegios y alcance | Mínimo privilegio, credenciales por llamada, contratos MCP explícitos, rutas por ítem y deny-by-default. | Confirmar autenticación productiva con `BETTER_AUTH_URL` y `BETTER_AUTH_SECRET`, permisos efectivos y alcance de rutas antes de operar. |
| Evaluación y aprobaciones | Políticas de baja latencia, anillos de ejecución, gateways, kill switch y aprobación humana en escrituras, envíos o pagos. | Verificar comportamiento fail-closed real; las demos locales y el router determinista desconectado no son controles productivos. |
| Trazabilidad e integridad | Ledgers append-only, hash-chain, Merkle, recibos canónicos y verificadores offline. | Distinguir integridad de la cadena o recibo de certificación externa, firma productiva o validación jurídica. |
| Cumplimiento, código y operación | EU AI Act, NIST AI RMF, OCDE, UNESCO, TAMV-SD-AI v1.0, compuertas de código, Skills bajo demanda y runbooks. | Validar migraciones, conectores, rate limits y revisión legal según jurisdicción y postura `prototype`, `production` u `enterprise`. |

## 7. Adopción de patrones, no de productos

El cuaderno se implementa **forjando sus patrones como código propio** en `lib/governance/agent-runtime/`. No se añaden las librerías ni los servicios citados: se adopta el comportamiento verificable, no el nombre comercial. Esto evita acumular dependencias que no podrían operarse.

| Patrón citado | Implementación nativa | Estado real |
|---|---|---|
| Anillos de ejecución, compuertas y gate previo al efecto | `governed-tool-runner.ts` y `decisionTransform` de degradación controlada | Implementado y probado localmente; sin métrica p99 ni motor externo. |
| Mínimo privilegio y contratos de herramientas/rutas | `capability-contract.ts` | Contrato estricto `tamv-agent-capability/v1`; no concede permisos de producto. |
| Credenciales por llamada | `credential-broker.ts` | Sólo por proveedor inyectado; sin proveedor, la herramienta se deniega. Nunca se serializa el material. |
| Kill switch y aprobación humana | `kill-switch.ts`, `CAP-HUMAN-APPROVAL` | Halted por defecto; `resume()` es memoria, no firma ni aprobación real. |
| Auditoría encadenada y Merkle | `decision-log.ts` y `lib/lgs/merkle.ts` | Reutiliza LGS; no crea un segundo ledger ni anclaje externo. |
| Redacción DLP en la ruta | `redaction.ts` | Heurística acotada; no es DLP certificado. |
| Control de costos | `budget-meter.ts` | Llamadas y costo estimado en memoria; no paga ni factura. |
| Router de intención determinista | `intent-router.ts` | Seis intenciones fijas; sin LLM, red ni persistencia. |
| Posturas de calidad | `unified-card.ts` | `prototype`, `production` y `enterprise` ya existentes. |
| Recibos offline | `decision-receipt.ts` | `tamv-governance-decision/v1`; no es TPVA, CEV ni atestación SLSA. |

Reglas que permanecen:

1. Las cifras y capacidades de terceros siguen atribuidas al cuaderno; no se añade evidencia externa nueva con este documento.
2. La precedencia no cambia: LATAMV 2.0 es el suelo default-deny; una transformación de runtime sólo puede degradar, nunca convertir `DENY` en `ALLOW`.
3. No se implementan ZK, quórum criptográfico real, auto-sanación, pasaporte soberano, negociación jurisdiccional, Ed25519, KMS/HSM, PQC, timestamp fiable, no-repudio ni SLSA runtime.
4. No se modifica `supabase/migrations/`, `drizzle/`, Xclusive, BOOKPI ni datos privados de Isabella o Horizon. Las referencias privadas se reportan como **referencia privada omitida**.
5. No se añade red en runtime, ni descarga de pesos o filas de datasets, ni inferencia, ni cobros, ni despliegue. El único efecto posible es una función inyectada por el llamador y sólo tras un veredicto `ALLOW`.
6. Marca institucional: **TAMV ONLINE NETWORK** (sin renombrar).

## 8. Trazabilidad de esta incorporación

- Fecha de incorporación: 30 de noviembre de 2026.
- Origen: texto proporcionado por el usuario en la conversación de trabajo; sin URL canónica ni versión externa verificada adjunta.
- Estado: **Declarado** como fuente, **Implementado** como documento Markdown y como módulos TypeScript nativos, y **Probado** localmente con `tests/agent-governance-runtime.test.mjs`.
- No **Desplegado** como servicio de agentes y no **Verificado externamente**. Los controles no constituyen certificación ni cumplimiento.

**Proyecto impulsado con colaboración de tecnología latinoamericana TAMV ONLINE NETWORK Orgullosamente Realmontenses.**
