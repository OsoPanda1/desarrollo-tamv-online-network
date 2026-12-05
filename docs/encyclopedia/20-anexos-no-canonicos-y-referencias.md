# 20. Citas, referencias y anexos de investigación no canónicos

> **Estado:** no canónico. Este capítulo reúne material de investigación heredado, íntegro, para trazabilidad. Ninguna afirmación aquí es canónica salvo que se integre en un capítulo 00–17 tras revisión contra el registro de evidencia.

## 20.0 Índice de anexos

- [20.1](#20-1) `00-prefacio-y-metodologia.md`
- [20.2](#20-2) `01-taxonomia-ecosistema.md`
- [20.3](#20-3) `02-arquitectura-heptafederada-y-variantes.md`
- [20.4](#20-4) `03-entidades-modulos-subproyectos.md`
- [20.5](#20-5) `04-librerias-estandares-referencias.md`
- [20.6](#20-6) `05-matriz-trazabilidad-evidencia.md`
- [20.7](#20-7) `06-guia-consulta-usuarios.md`
- [20.8](#20-8) `07-estado-madurez-y-glosario.md`
- [20.9](#20-9) `08-inventario-fisico-corpus.md`
- [20.10](#20-10) `09-auditoria-fuente-v3-y-registro-afirmaciones.md`
- [20.11](#20-11) `10-taxonomia-heptafederada-y-matriz-correspondencia.md`
- [20.12](#20-12) `11-doctrina-verificacion-operativa.md`
- [20.13](#20-13) `16-arquitectura-multiuniverso.md`

## 20.1 Anexo heredado: `00-prefacio-y-metodologia.md`

> Material no canónico conservado íntegro. Los encabezados se desplazaron dos niveles para anidarlo.

### 00. Prefacio institucional y metodología de compilación

#### 0.1 Propósito

La **Enciclopedia de Conocimiento Nativo de TAMV Online Network** convierte un corpus fragmentado de especificaciones, arquitectura, código, auditorías, investigación, librerías y registros de desarrollo en una estructura de consulta común.

El objetivo no es crear una narrativa publicitaria. El objetivo es permitir que una persona usuaria, investigadora, desarrolladora o evaluadora pueda responder:

- qué es TAMV según las fuentes;
- qué componentes existen realmente en el repositorio;
- qué partes son arquitectura o propuesta;
- qué partes están implementadas;
- qué partes han sido validadas;
- qué integraciones siguen siendo solo catalogadas;
- qué afirmaciones tienen respaldo externo;
- qué contradicciones siguen abiertas.

#### 0.2 Corpus auditado

El corte anterior consignó 960 archivos y 136 bajo `docs/`. Tras añadir los capítulos de procedencia V3, taxonomía paralela, doctrina de verificación y HCU, el árbol Git consultado en la rama de trabajo contiene **969 archivos**, **140 paths bajo `docs/`** y **14 documentos en `docs/encyclopedia/`**. Estos números son recuentos de path en un SHA concreto; no representan madurez, cobertura ni calidad. [INTERNO]

Conteo de rutas del árbol Git más reciente consultado (snapshot `17de2e3e9c0848762a18487c4a0342c9d5076005`):

- `app/`: 152 archivos;
- `lib/`: 157;
- `components/`: 110;
- `docs/`: 140;
- `tests/`: 111;
- `public/`: 90;
- `WEBINSTITUCIONAL-TAMVONLINE/`: 77;
- `scripts/`: 28;
- `tamv-msr/`: 23;
- `govcard_unified/`: 16;
- `migrations/`: 15 archivos SQL;
- `docs/encyclopedia/`: 14 archivos.

Estos conteos son propiedades del árbol auditado, no indicadores de calidad ni de madurez. [INTERNO]

#### 0.3 Fuente V3 incorporada en esta edición

Se incorporó el archivo aportado `Enciclopedia_Conocimiento_Nativo_TAMV_Online_Network_V3_Canonica.docx`, 15 páginas, versión declarada V3.0, diciembre de 2026. SHA-256 del archivo recibido: `d6318c4bc3c8a4849512802a98af9f8937a529df15b95ae74acd9b34fe076284`. El commit de origen del DOCX [NO CONSTA EN FUENTES]. Sus métricas de ingeniería, pruebas y migraciones se conservan en `09-auditoria-fuente-v3-y-registro-afirmaciones.md` como declaraciones históricas hasta que se localice el corte que las generó.

La fuente contiene una taxonomía de federaciones distinta del mapa canónico local. Ambas se conservan; la matriz candidata del capítulo 10 no se considera decisión de mapeo aprobada.

#### 0.4 Fuentes internas utilizadas

##### I-01 — README
`README.md`: entrada del repositorio, límites de estado, mapa de código y enlaces a contratos principales.

##### I-02 — Índice documental
`docs/README.md`: jerarquía de autoridad y convenciones de mantenimiento.

##### I-03 — Reconciliación de federaciones
`docs/architecture/federation-reconciliation.md`: mapa heptafederado vigente del portado y seis variantes históricas.

##### I-04 — Contrato de federación del ecosistema
`docs/architecture/ecosystem-federation-v1.md`: inventario de repositorios relacionados, estados de integración y reglas de interoperabilidad.

##### I-05 — Referencia técnica
`docs/overview/technical-reference.md`: módulos, arquitectura, APIs, seguridad, operaciones y limitaciones.

##### I-06 — Reconciliación HCU
`docs/architecture/hcu-reconciliation.md`: relación entre el hub HCU histórico y el modelo HCU del repositorio.

##### I-07 — Unificación operacional
`docs/governance/operational-unification.md`: decisiones sobre evidencia, no interoperabilidad automática y estado de capacidades.

##### I-08 — Capacidades adoptadas
`docs/production/adopted-capabilities.md`: qué capacidades fueron trasladadas desde materiales analizados y qué fue rechazado.

##### I-09 — Readiness
`docs/production/readiness-scorecard.md`: marcador reproducible de preparación; no sustituye la evidencia de ejecución.

##### I-10 — Investigaciones abiertas
`docs/research/open-investigations-register.md`: protocolo G0–G6, estados de madurez y reglas de no sobreafirmación.

##### I-11 — Inventario de compatibilidad
`docs/research/TAMV-REPOSITORY-COMPATIBILITY-INVENTORY-v1.md`: repositorios vinculados, compatibilidad, licencias y límites de integración.

##### I-12 — Manifest del runtime web
`package.json`: versión, package manager, runtime y dependencias JS/TS declaradas.

##### I-13 — Runtime Python auxiliar
`tamv-msr/requirements.txt` y `requirements-dev.txt`: dependencias de la implementación Python auxiliar.

##### I-14 — Evidencia editorial
`docs/research/SECTION_EVIDENCE_AND_CITATIONS.md`: reglas de procedencia editorial y referencias externas.

##### I-15 — Piloto de colaboración
`docs/collaboration/piloto.md`: estados declarados de proyectos del seed de colaboración.

##### I-16 — Migraciones
`migrations/*.sql` y `docs/database/migrations.md`: esquema versionado y límites sobre aplicación de cambios.

##### I-17 — Registro de ecosistema
`lib/ecosystem/registry.ts`: catálogo programático y estados `catalogued`, `contracted`, `adapter_implemented`, `verified`.

##### I-18 — MSR
`lib/msr/`, `lib/msr/v2/`, `docs/architecture/msr-v2.md` y `tamv-msr/`: recibos, ledger, pruebas Merkle y rutas auxiliares.

##### I-19 — Isabella
`lib/isabella/`, `lib/isabella-agent.ts`, `docs/architecture/isabella-native-ml-runtime.md`: runtime Isabella, modelos, herramientas y límites.

##### I-20 — Gobernanza
`lib/governance/`, `docs/governance/`: runtime gobernado, políticas, decisiones y evidencia.

##### I-21 — HCU
`lib/hcu/`, `data/seed/hcu-graph.json`, `components/hcu/`: modelo y semilla HCU.

##### I-22 — Superficie soberana
`components/tamv-sovereign-console.tsx`: representación pública del corazón heptafederado y advertencias explícitas de integración.

#### 0.4 Fuentes externas y académicas

El corpus incluye literatura y documentación externa localizada mediante Undermind y mantenida además en `public/research/soberania-digital/search-papers.bib`.

Referencias de base utilizadas para esta enciclopedia:

- Wilkinson et al., FAIR: https://doi.org/10.1038/sdata.2016.18 [EXTERNO]
- Carroll et al., CARE: https://doi.org/10.5334/dsj-2020-043 [EXTERNO]
- Lin et al., TRUST: https://doi.org/10.1038/s41597-020-0486-7 [EXTERNO]
- Soiland-Reyes et al., RO-Crate: https://doi.org/10.3233/DS-210053 [EXTERNO]
- Abdelnabi et al., indirect prompt injection: https://doi.org/10.1145/3605764.3623985 [EXTERNO]
- Debenedetti et al., prompt injection by design: https://doi.org/10.1109/SaTML68715.2026.00040 [EXTERNO]
- Kasparian, platform cooperativism in Argentina: https://doi.org/10.1080/02692171.2024.2433443 [EXTERNO]
- Guerra González et al., soberanía digital latinoamericana: https://doi.org/10.16921/chasqui.v1i149.4628 [EXTERNO]
- Välimäki, dual licensing: https://doi.org/10.2139/SSRN.1261644 [EXTERNO]
- Chestek, trademarks in FOSS: https://doi.org/10.1093/JIPLP/JPR197 [EXTERNO]
- Engelhardt, contributor agreements: https://doi.org/10.2966/SCRIP.100213.149 [EXTERNO]
- Dobson & Fernandez, Indigenous data/Web3: https://doi.org/10.3389/frma.2023.1160566 [EXTERNO]
- Al-kfairy et al., metaverse ethics: https://doi.org/10.1109/ACCESS.2025.3564498 [EXTERNO]
- Kim et al., LLM agents acting on-chain: https://doi.org/10.1016/j.icte.2026.09.014 [EXTERNO]
- Sanches et al., social technology in Latin America: https://doi.org/10.1111/isj.12566 [EXTERNO]

NIST AI RMF 1.0: https://www.nist.gov/itl/ai-risk-management-framework [EXTERNO]. WCAG 2.2: https://www.w3.org/TR/WCAG22/ [EXTERNO]. OpenAPI: https://spec.openapis.org/oas/latest.html [EXTERNO]. W3C PROV: https://www.w3.org/TR/prov-overview/ [EXTERNO]. SLSA: https://slsa.dev/spec/ [EXTERNO]. Verifiable Credentials: https://www.w3.org/TR/vc-data-model/ [EXTERNO].

#### 0.5 Convención de atribución

Cada afirmación relevante debe poder reducirse a esta forma:

**Afirmación → fuente → clase de fuente → estado de madurez → limitación.**

Ejemplo:

> “El repositorio usa un modelo heptafederado.”  
> **Fuente:** `docs/architecture/federation-reconciliation.md` + código de interfaz pública.  
> **Clase:** [INTERNO]/[DECLARADO].  
> **Estado:** ESPECIFICADO e IMPLEMENTADO como representación pública.  
> **Limitación:** el mapa fue elegido como canónico para el portado y no demuestra que sea el único mapa histórico de TAMV.

#### 0.6 Regla de ausencia

Cuando el corpus no permite sostener una afirmación, la enciclopedia no debe rellenar el hueco con conocimiento general.

Usar literalmente:

**[NO CONSTA EN FUENTES]**

Esto aplica especialmente a:

- certificaciones;
- despliegues productivos;
- legalidad o constitución jurídica;
- propiedad de contribuciones;
- firmas o testigos independientes;
- sincronización de repositorios;
- funcionamiento de sensores o gemelos territoriales;
- resultados experimentales;
- métricas de impacto;
- equivalencia entre términos históricos;
- acreditación académica.



#### Memoria autoral e histórica

La enciclopedia incorpora el capítulo [13. Éxodo Brutal — Manifiesto de TAMV Online Network para Latinoamérica](14-exodo-brutal-manifiesto-latinoamericano.md) para preservar la motivación humana, cultural y latinoamericana del proyecto. El texto se clasifica como testimonio y declaración programática: su valor histórico no sustituye la evidencia técnica y sus cifras citadas requieren verificación primaria independiente. La procedencia del archivo recibido queda registrada en el propio capítulo mediante SHA-256.

---

## 20.2 Anexo heredado: `01-taxonomia-ecosistema.md`

> Material no canónico conservado íntegro. Los encabezados se desplazaron dos niveles para anidarlo.

### 01. Taxonomía general del ecosistema TAMV Online Network

#### 1.1 Definición operativa

En el corpus actual, **TAMV Online Network** se presenta como una plataforma en evolución para investigación, colaboración, gobernanza y preservación de evidencia digital. [INTERNO, I-01]

La enciclopedia utiliza “ecosistema TAMV” para designar el conjunto formado por:

1. la aplicación principal de este repositorio;
2. sus módulos y runtimes internos;
3. los artefactos auxiliares `tamv-msr` y `govcard_unified`;
4. la superficie institucional estática `WEBINSTITUCIONAL-TAMVONLINE`;
5. repositorios externos catalogados mediante el contrato de federación;
6. documentación, investigación y evidencia asociada.

La existencia de una relación en el catálogo no implica integración de runtime. [INTERNO, I-04, I-17]

#### 1.2 Arquitectura tripartita declarada por la fuente V3

La fuente V3 formula el ecosistema en tres planos conceptuales: (1) discurso e investigación/ciencia abierta; (2) infraestructura criptográfica; (3) metaverso XR y economía territorial. Esta tripartición es un marco de organización declarado por la fuente, no una afirmación de que cada plano esté conectado o desplegado como unidad operativa. Los componentes y sus límites verificables se registran individualmente en los capítulos 03, 09 y 12.

#### 1.3 Taxonomía funcional

| Dominio | Núcleo actual | Responsabilidad documentada |
|---|---|---|
| Identidad y confianza | auth, identifiers, tamv-pass, LGS | identidad, acceso, referencias y controles |
| Conocimiento e investigación | research, evidence, standard, fuentes públicas | investigación, procedencia, publicación y evaluación |
| Gobernanza y responsabilidad | governance, LATAMV, decision log, runtime gobernado | políticas, decisiones, límites y control |
| Inteligencia artificial | Isabella, intent router, model gateway, native ML | orquestación IA y capacidades cognitivas |
| Aprendizaje y academia | UTAMV, Método 4L catalogado, learning lab | formación, rutas de aprendizaje y academia |
| Economía y participación | billing, memberships, collaboration, community | membresías, participación y cooperación |
| Territorio y comunidad | HCU, RDM Digital como iniciativa catalogada, comunidad | territorio, memoria, visualización y comunidad |

**Origen:** mapa canónico de siete áreas de referencia adoptado en el portado del hub y expuesto por las superficies públicas. [INTERNO, I-03, I-14]

##### Límite importante

Este mapa es el **mapa canónico del repositorio para el portado actual**, no una prueba de que todos los documentos históricos de TAMV hayan utilizado las mismas siete categorías. El propio registro de reconciliación conserva seis mapas históricos incompatibles. [INTERNO, I-03]

#### 1.3 Capas de conocimiento

El ecosistema se organiza en cinco capas epistemológicas:

##### Capa A — Fuente primaria de proyecto

Código, pruebas, migraciones, OpenAPI, esquemas, archivos de datos y contratos.

**Valor:** mayor prioridad para determinar comportamiento actual.

##### Capa B — Documentación normativa interna

Contratos, políticas, runbooks, arquitectura y reglas de liberación.

**Valor:** define intención y límites, pero no sustituye evidencia de ejecución.

##### Capa C — Registro histórico

Auditorías fechadas, snapshots, informes de portado y documentación de ramas antiguas.

**Valor:** conserva trazabilidad temporal.

##### Capa D — Investigación externa

Artículos, marcos, normas, bibliotecas y estándares.

**Valor:** fundamenta conceptos, no prueba automáticamente el cumplimiento de TAMV.

##### Capa E — Declaración/roadmap

Propuestas, objetivos, experimentos, roadmaps y catálogos de ideas.

**Valor:** evidencia de intención; no de disponibilidad.

#### 1.4 Relación núcleo ↔ subproyecto

La relación correcta es:

**catálogo → contrato → adaptador → prueba de integración → despliegue verificado**

El registro de ecosistema define estos estados. [INTERNO, I-17]

No debe transformarse una línea directa en:

**catálogo → integración automática**

#### 1.5 Soberanía digital como línea conceptual

La investigación interna relaciona TAMV con soberanía digital, infraestructura comunitaria, ciencia abierta, gobernanza territorial y autonomía tecnológica. [INTERNO, I-14]

La literatura localizada sostiene que soberanía digital no equivale simplemente a poseer infraestructura; también involucra autoridad, datos, gobernanza y relaciones de dependencia. [EXTERNO: https://doi.org/10.16921/chasqui.v1i149.4628; https://doi.org/10.1038/s41597-020-0486-7]

Por tanto:

> “TAMV es soberano” no debe presentarse como un hecho externo certificado.

La formulación admisible es:

> “TAMV define una línea de trabajo orientada a soberanía digital, con mecanismos documentados de gobernanza, procedencia y aislamiento; el grado de soberanía operativa debe evaluarse por entorno y evidencia.”

#### 1.6 Territorio

Las fuentes del proyecto sitúan el ecosistema en Real del Monte / Mineral del Monte, Hidalgo, México, y describen RDM Digital como una línea territorial. [INTERNO, I-14, I-03]

**[NO CONSTA EN FUENTES]** una sincronización en tiempo real de sensores, cámaras o un gemelo 4D operativo conectado al repositorio principal.

La interfaz de soberanía declara explícitamente que no existe un feed público BookPI conectado y que el catálogo no certifica servicios conectados. [INTERNO, I-24]

#### 1.7 Investigación y ciencia abierta

El repositorio trata la procedencia y los identificadores persistentes como elementos de publicación y trazabilidad. La evidencia editorial interna recomienda usar DOI, ORCID, ROR, FAIR, CARE, TRUST y procedencia reproducible como marcos complementarios. [INTERNO, I-14]

La literatura externa respalda FAIR como principios de gestión y reutilización de datos, CARE como marco de gobierno de datos indígenas y TRUST como principios para repositorios confiables. Ninguno de ellos certifica la implementación de TAMV. [EXTERNO]

#### 1.8 Gobernanza

La gobernanza interna se expresa mediante:

- políticas deterministas;
- registros de decisión;
- runtime de herramientas gobernadas;
- control de capacidades;
- kill switch;
- redacción de datos;
- presupuestos;
- rutas de recuperación;
- estados de evidencia.

[INTERNO, I-05, I-20]

La arquitectura no debe describirse como “autónoma” en el sentido de autoridad irrestricta: el diseño documentado favorece la autoridad determinista externa al modelo. [INTERNO, I-20; EXTERNO: https://doi.org/10.1145/3605764.3623985]

#### 1.9 Metadatos y descubrimiento

El contrato de federación define un catálogo de repositorios y una superficie de metadatos públicos de solo lectura. El adaptador de GitHub valida identidad del repositorio, tamaño de respuesta, tiempo de espera y esquema. [INTERNO, I-04]

Un resultado `metadata_available` solo prueba que GitHub devolvió metadatos públicos para el repositorio esperado. No prueba:

- despliegue;
- build correcto;
- sesión compartida;
- sincronización de datos;
- licencia para reutilización;
- equivalencia de código;
- identidad federada.

[INTERNO, I-04]

#### 1.10 Taxonomía de afirmaciones

| Etiqueta | Uso |
|---|---|
| [HECHO-REPO] | visible en el commit inspeccionado |
| [CONTRATO] | previsto por un contrato o especificación |
| [PRUEBA] | cubierto por una prueba concreta |
| [HISTÓRICO] | válido para un corte/commit anterior |
| [DECLARADO] | dicho por el propio proyecto |
| [PROPUESTA] | roadmap o diseño |
| [EXTERNO] | fundamentado en fuente externa |
| [NO CONSTA EN FUENTES] | no sustentado por el corpus |

---

## 20.3 Anexo heredado: `02-arquitectura-heptafederada-y-variantes.md`

> Material no canónico conservado íntegro. Los encabezados se desplazaron dos niveles para anidarlo.

### 02. Arquitectura heptafederada, genealogía de mapas y reconciliación

#### 2.1 El modelo heptafederado

El corpus coincide en una propiedad general: TAMV se describe como **heptafederado**, es decir, organizado alrededor de siete federaciones o áreas. [INTERNO, I-03]

Sin embargo, el mismo corpus demuestra que **los nombres y significados de esas siete federaciones no han sido estables históricamente**.

Esto es una contradicción documental real y debe preservarse como tal.

#### 2.2 Mapa canónico vigente del repositorio

El mapa adoptado para el portado actual es:

| # | Área de referencia | Lectura |
|---|---|---|
| 1 | Identidad y confianza | identidad, confianza, PIDs y acceso |
| 2 | Conocimiento e investigación | investigación, fuentes, evidencia y metadatos |
| 3 | Gobernanza y responsabilidad | políticas, autoridad, auditoría y responsabilidad |
| 4 | Inteligencia artificial | Isabella, agentes y capacidades cognitivas |
| 5 | Aprendizaje y academia | formación, UTAMV y desarrollo de capacidades |
| 6 | Economía y participación | membresías, cooperación, billing y participación |
| 7 | Territorio y comunidad | HCU, memoria territorial y comunidad |

**Fuente primaria:** `docs/architecture/federation-reconciliation.md`, que atribuye este mapa a `federationAreas` de `components/tamv-institutional-site.tsx`. [INTERNO]

##### Condición de canonicidad

La documentación declara que este mapa fue elegido como canónico **por decisión de portado**, no porque sea el único mapa respaldado por todos los documentos históricos. [INTERNO]

#### 2.3 Seis mapas históricos conservados

##### Variante histórica 1 — Manifiesto de estructura final

1. Capa Fundacional
2. Capa Estructural
3. Capa de Conocimiento
4. Capa Narrativa
5. Capa Económica
6. Capa Técnica
7. Capa de Alianza — Isabella

[INTERNO, I-03]

##### Variante histórica 2 — Manual Maestro

1. Mesh / CITEMESH
2. Identidad
3. Educación / UTAMV
4. Transaccional / BookPI
5. Cognitivo / Isabella + KEC + EOCT
6. Cultural / DreamSpaces
7. Logística / Turismo / Comercio

[INTERNO, I-03]

##### Variante histórica 3 — Informe YUN

1. Comercio local
2. Turismo y cultura
3. Academia
4. Gobierno local
5. Tecnología
6. Comunidad
7. Metaverso / XR

[INTERNO, I-03]

##### Variante histórica 4 — OSF / RDM Digital Hub

1. Identidad
2. Memoria y Patrimonio
3. Turismo
4. Economía
5. Gemelos Digitales
6. IA Colectiva / C.R.O.W.N.
7. Resiliencia PQC

[INTERNO, I-03]

##### Variante histórica 5 — ROOT CANON

1. Identidad
2. Mentoría
3. Economía
4. Territorio
5. Criptografía
6. Ética
7. Soberanía

[INTERNO, I-03]

##### Variante histórica 6 — Soberanía TAMV / árbol de ISABELLA CERO

| # | Federación | Capa técnica asociada |
|---|---|---|
| 1 | Ontológica | ISNI |
| 2 | Constitucional | DOI |
| 3 | Plataforma | PLAT / MD-X4 |
| 4 | Económica y Ledger | DATA / BookPI & MSR |
| 5 | Cognitiva | AI / Isabella & TINA |
| 6 | Inmersiva | XR / HyperRender X4 & DreamSpaces |
| 7 | Territorial | SOT / RDM Hub & LITLE |

[INTERNO, I-03]

#### 2.4 Decisión de reconciliación

La documentación prohíbe inferir equivalencias solo por similitud semántica.

Ejemplo incorrecto:

> “Identidad” del mapa histórico = “Identidad y confianza” del mapa actual.

No es admisible salvo que exista una decisión de mapeo versionada, justificada y atribuida.

#### 2.5 HCU: seis dominios históricos y cobertura de siete federaciones

El HCU del hub histórico conserva **seis dominios**, 26 átomos y ocho hiperaristas, más el nodo agregado Ω Core. La semilla original `data/seed/hcu-graph.json` permanece separada y no ha sido reescrita.

Para que ninguna federación canónica quede fuera de la simulación, el repositorio incorpora un perfil independiente `federations-v1` en `data/seed/hcu-federation-model.json`: **siete dominios, 21 átomos provisionales y 21 relaciones sintéticas**. El dominio F6, **Economía y participación**, ya dispone de tres átomos de modelo —canales de participación económica, distribución trazable de valor y sostenibilidad de aportaciones— y relaciones internas e inter-federación.

Esto resuelve la **cobertura de simulación** de las siete áreas canónicas; no resuelve ni inventa una equivalencia uno a uno entre los seis dominios históricos y las siete federaciones.

**6 dominios históricos HCU ≠ 7 federaciones TAMV; perfil separado de simulación = 7 dominios canónicos.**

Los 21 átomos y 21 relaciones son parámetros sintéticos y provisionales, no mediciones independientes, indicadores empíricos ni prueba de integración federada en producción. El perfil no se ha aplicado a la base de datos. [INTERNO, I-06; `docs/architecture/hcu-reconciliation.md`]

#### 2.6 Modelos HCU y estados epistemológicos

El hub histórico define fórmulas por nodo para incertidumbre, potencial, coherencia, tensión y estados dinámicos. El motor actual del repositorio está versionado como `tamv-hcu-exploratory-v3`; admite `federations-v1` y `public-graph-v1` como perfiles de grafo separados, calcula resúmenes agregados de incertidumbre/potencial/coherencia y no reproduce íntegramente la dinámica por nodo ni las reglas de estado de error del hub histórico.

La reconciliación documenta expresamente que:

- los valores del hub histórico son hipótesis declaradas de prototipos;
- los valores X/Y/Z del nuevo perfil son parámetros sintéticos y todos los átomos están marcados provisionales;
- los escenarios históricos A/B/C y `baseline` / `conservative` / `collaborative` del motor actual no son equivalentes numéricamente ni semánticamente.

[INTERNO, I-06]

#### 2.7 MD-X4, BookPI, Isabella y RDM

Las fuentes históricas vinculan:

- MD-X4 con el kernel/plataforma;
- BookPI con ledger/procedencia;
- Isabella/TINA con la capa cognitiva;
- RDM Hub con la capa territorial;
- LITLE con la trazabilidad/literatura según el documento histórico.

[INTERNO, I-03]

Estas relaciones son **genealogía documental**. No deben transformarse en afirmaciones de despliegue integrado si el registro actual de integración no lo demuestra.

#### 2.8 Heptafederate Heart

El registro de ecosistema cataloga `heptafederate-heart-3f66f855` como “Core Kodex/Heptafederate application shell and Atlas workspace”.

Estado actual del core:

**catalogued**

No existe evidencia en el contrato de federación de una fusión de código ni de una interoperabilidad total validada.

[INTERNO, I-04, I-17]

#### 2.9 C.R.O.W.N. y YUN

C.R.O.W.N. y YUN aparecen en la documentación de gobernanza y en material histórico como conceptos de control/gobernanza.

La enciclopedia no los trata como servicios independientes desplegados.

**[NO CONSTA EN FUENTES]** una evidencia suficiente para afirmar un servicio productivo separado llamado “C.R.O.W.N.” o “YUN” dentro del entorno de producción actual.

#### 2.10 Regla editorial

Toda futura documentación que cambie el nombre de una federación debe:

1. indicar la fuente;
2. declarar el corte temporal;
3. indicar si reemplaza o coexiste con un mapa anterior;
4. actualizar el registro de reconciliación;
5. no borrar el mapa histórico.

---

## 20.4 Anexo heredado: `03-entidades-modulos-subproyectos.md`

> Material no canónico conservado íntegro. Los encabezados se desplazaron dos niveles para anidarlo.

### 03. Entidades, módulos y subproyectos

#### 3.1 Núcleo de aplicación

##### TAMV Online Network — aplicación principal

**Función:** plataforma web Next.js con APIs, componentes visuales, persistencia PostgreSQL/Drizzle, autenticación Better Auth, investigación, gobernanza, comunidad, membresías y superficies HCU.

**Fuentes:** `README.md`, `package.json`, `docs/overview/technical-reference.md`.

**Estado:** IMPLEMENTADO en código.

**No demostrado por esta entrada:** producción activa, disponibilidad continua o equivalencia con todos los servicios externos.

#### 3.2 Módulos funcionales internos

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

#### 3.3 Superficies web principales

El App Router contiene, entre otras, las siguientes superficies:

`/origenes`, `/quienes-somos`, `/arquitectura`, `/atlas`, `/hcu`, `/isabella`, `/gobernanza`, `/investigacion`, `/investigadores`, `/fuentes`, `/desarrolladores`, `/ecosistema`, `/portal`, `/auditoria-creator`, `/membresias`, `/apoyar`, `/institucionalizacion`, `/utamv`, `/excelencia`, `/comunidad`, `/foro`, `/proyectos`, `/soberania-digital`, `/guia` y rutas de autenticación.

[INTERNO]

La existencia de una ruta no demuestra que todas sus dependencias externas estén configuradas.

#### 3.4 Isabella

##### Definición

Isabella es el subsistema de IA/orquestación de TAMV documentado en `lib/isabella` y `lib/isabella-agent.ts`.

##### Capacidades documentadas

- configuración de modelo vía `TAMV_ISABELLA_MODEL`;
- integración con Vercel AI Gateway;
- tools de lectura;
- runtime de modelo;
- módulos `argus`, `kernel`, `lumen`, `mnemos`, `orion`, `sophia`;
- native ML experimental.

[INTERNO]

##### Native ML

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

#### 3.5 MSR

##### MSR piloto

`lib/msr/ledger.ts` y el paquete `tamv-msr/` implementan un ledger y API auxiliares con conceptos de firmas Ed25519, guard rules, reparación y BookPI.

##### MSR v2

`lib/msr/v2/` implementa:

- receipts;
- canonicalización;
- idempotencia;
- policy;
- estado;
- checkpointing;
- Merkle;
- verificación.

##### Checkpoints

El helper de checkpoints usa un máximo de 500 hojas y árboles Merkle deterministas. [INTERNO]

El checkpoint local **no** implica:

- firma externa;
- testigo independiente;
- anclaje RFC3161;
- transacción EVM;
- ERC-4337 paymaster;
- consenso distribuido.

[INTERNO, I-18]

#### 3.6 HCU

El HCU es un observatorio y simulador exploratorio con perfiles de grafo separados:

- `public-graph-v1`: grafo público leído desde la base de datos y, en simulación autenticada, el modelo privado del usuario;
- `federations-v1`: perfil de código `data/seed/hcu-federation-model.json`, validado por `lib/hcu/federation-model.ts`, con los siete dominios canónicos, 21 átomos provisionales y 21 relaciones sintéticas;
- `data/seed/hcu-graph.json`: snapshot histórico independiente de seis dominios, 26 átomos y ocho hiperaristas.

La federación **Economía y participación** tiene tres átomos de simulación dedicados: canales de participación económica, distribución trazable de valor y sostenibilidad de aportaciones. Las relaciones, X/Y/Z y los coeficientes del perfil nuevo son supuestos sintéticos de instrumentación, no valores observados, métricas financieras, calibración científica ni prueba de integración operativa.

El perfil `federations-v1` puede seleccionarse en el simulador y consultarse mediante `/api/v1/hcu/graph?profile=federations-v1`. La entrada del modelo y la huella del grafo identifican el perfil. El archivo es de solo lectura y **no se ha aplicado a la base de datos** mediante este cambio.

La correspondencia semántica entre los seis dominios históricos y las siete federaciones sigue abierta; no se realiza una falsa expansión de la semilla histórica. HCU no es un sistema de predicción causal validado.

[INTERNO, I-06; `docs/architecture/hcu-reconciliation.md`]

#### 3.7 Gobernanza y runtime de agentes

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

#### 3.8 LATAMV

`lib/governance/latamv-v2.ts` implementa un evaluador local de políticas y un catálogo de reglas.

El código y la documentación lo presentan como política local; no constituye por sí mismo una autoridad regulatoria.

[INTERNO]

#### 3.9 TAMV Pass

TAMV Pass implementa un intercambio de sesión por token con JWT RS256 y JWKS público configurado.

La documentación declara que el protocolo es propio y no OIDC.

[INTERNO]

No debe describirse como “estándar OIDC de TAMV”.

#### 3.10 LGS

El módulo `lib/lgs` contiene controles de acceso, cadena de auditoría, ciclo de vida, Merkle y motor de riesgo.

Existe también documentación de preparación para producción.

El componente visual duplicado `components/lgs/lgs-private-spec.tsx` fue eliminado en el saneamiento por ausencia de referencias; la especificación vigente se encuentra en la variante `lgs-private-specification.tsx`. [INTERNO]

#### 3.11 Skills

El registry de skills y sus packs de evidence, Isabella, presentation, readiness y secret-boundary forman una capa de conocimiento/contratos reutilizable.

Su existencia no certifica que todas las skills estén activas en producción.

#### 3.12 Billing y membresías

El repositorio contiene:

- planes;
- checkout;
- entitlements;
- firmas;
- integración Stripe;
- componentes de membership.

La documentación exige distinguir rutas de checkout de transacciones reales y configuración real del proveedor.

**Estado:** IMPLEMENTADO en código; **EN PRODUCCIÓN:** [NO CONSTA EN FUENTES].

#### 3.13 Collaboration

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

#### 3.14 Ecosystem Federation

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

#### 3.15 Iniciativas y proyectos documentales

Un snapshot histórico del hub presenta once fichas:

##### Core
- MD-X4 / MD-X5
- BookPI

##### Active — etiquetas del snapshot, no certificaciones externas
- Isabella Villaseñor AI
- TAMV OS
- UTAMV Campus Online
- RDM Digital Hub
- TAMV Creator Intelligence
- Play & Go

##### Alpha — etiquetas del snapshot
- Atlas Transcendence
- LITLE
- Xclusive

[INTERNO, I-03]

La nomenclatura debe conservarse como snapshot histórico y no confundirse con `integrationState`.

#### 3.16 Proyectos de colaboración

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

#### 3.17 Iniciativas que no deben confundirse

- **RDM Digital**: iniciativa territorial catalogada; no equivale a un gemelo 4D conectado.
- **Método 4L**: método documentado; no constituye por sí mismo acreditación legal o académica.
- **VETRA**: aparece como parte del ecosistema institucional catalogado; [NO CONSTA EN FUENTES] evidencia suficiente de una federación VETRA productiva en este repositorio.
- **LITLE Verified Trust**: registrado como capa propuesta; no debe presentarse como trust fabric validada.
- **Heptafederate Heart**: repo catalogado; no fusionado ni demostrado como integración total.
- **MD-X4**: referencia arquitectónica histórica y funcional; no usar su sola mención como prueba de despliegue.
- **C.R.O.W.N. / YUN**: términos de gobernanza; no afirmar servicios independientes de producción sin evidencia.

---

## 20.5 Anexo heredado: `04-librerias-estandares-referencias.md`

> Material no canónico conservado íntegro. Los encabezados se desplazaron dos niveles para anidarlo.

### 04. Catálogo de librerías, bibliotecas, estándares y referencias

#### 4.1 Dependencias JavaScript/TypeScript declaradas

Fuente primaria: `package.json`. [INTERNO]

| Dependencia | Versión declarada | Rol enciclopédico |
|---|---:|---|
| `next` | 16.4.6 | framework web/App Router |
| `react` | 19.3.1 | UI/runtime React |
| `react-dom` | 19.3.1 | renderizado React para web |
| `ai` | ^7.0.181 | SDK de IA/orquestación |
| `@ai-sdk/react` | ^4.0.186 | integración React con AI SDK |
| `better-auth` | ^1.7.28 | autenticación |
| `drizzle-orm` | ^0.45.4 | acceso ORM a PostgreSQL |
| `pg` | ^8.23.1 | cliente PostgreSQL |
| `jose` | 6.2.18 | JOSE/JWT/JWK/firmas |
| `zod` | ^4.6.7 | validación de esquemas |
| `lucide-react` | ^1.79.0 | iconografía |
| `clsx` | ^2.1.1 | composición de clases |
| `tailwind-merge` | ^3.7.1 | resolución de clases Tailwind |
| `class-variance-authority` | ^0.7.1 | variantes de componentes |
| `@base-ui/react` | ^1.9.0 | primitives UI |
| `@shadcn/react` | ^0.3.1 | componentes/primitives |
| `@vercel/analytics` | 2.0.1 | analítica |
| `@vercel/speed-insights` | ^2.1.0 | métricas de rendimiento |
| `tailwindcss` | ^4.3.5 | estilos |
| `@tailwindcss/postcss` | ^4.3.5 | integración Tailwind/PostCSS |
| `typescript` | 7.0.2 | compilación estática |
| `postcss` | ^8.5 | procesamiento CSS |
| `shadcn` | ^4.23.1 | tooling de componentes |
| `h264-mp4-encoder` | ^1.0.12 | codificación de vídeo auxiliar |

El catálogo distingue **dependencia declarada** de **uso observado exhaustivamente**. No se considera esta tabla una prueba de que cada paquete sea usado por todas las rutas ni de que esté configurado para producción.

#### 4.2 Dependencias Python auxiliares

Fuente: `tamv-msr/requirements.txt` y `requirements-dev.txt`. [INTERNO]

| Paquete | Versión | Rol |
|---|---:|---|
| cryptography | 50.0.1 | primitives criptográficas |
| starlette | 1.7.0 | servidor web ASGI |
| uvicorn | 0.54.0 | servidor ASGI |
| pytest | 9.1.1 | pruebas |
| httpx | sin pin | cliente HTTP para pruebas |

#### 4.3 Frameworks y estándares técnicos

| OpenAPI | contrato de API pública | estándar externo + archivo local |
| W3C PROV | procedencia | marco externo |
| RO-Crate | empaquetado de artefactos de investigación | literatura/estándar abierto |
| SLSA | procedencia de builds | SLSA 1.2 es la especificación aprobada consultada en el corte |
| W3C Verifiable Credentials | modelo de credenciales verificables | W3C Recommendation, VC Data Model 2.0 |
| WCAG 2.2 | accesibilidad web | W3C Recommendation |
| NIST AI RMF | gestión de riesgo de IA | marco externo; NIST indica que AI RMF 1.0 está en revisión |
| FAIR | datos interoperables/reutilizables | principios externos |
| CARE | gobierno comunitario/indígena de datos | principios externos |
| TRUST | custodia de repositorios | principios externos |
| SPDX | licenciamiento/SBOM | estándar externo |
| OWASP API Security | riesgos de API | guía externa |
| OpenSSF | seguridad de software | herramientas/marcos externos |

##### Versiones externas verificadas al 2026-12-01

- **OpenAPI Specification 3.2.1**, publicada el 10 de septiembre de 2026. (fuente oficial: https://spec.openapis.org/oas/latest.html)
- **W3C Verifiable Credentials Data Model 2.0**, Recommendation del 15 de mayo de 2025. (fuente oficial: https://www.w3.org/TR/vc-data-model/)
- **WCAG 2.2**, Recommendation; la publicación oficial mantiene el historial de actualizaciones y recomienda 2.2 como objetivo de conformidad vigente. (fuente oficial: https://www.w3.org/TR/wcag/)
- **SLSA 1.2**, especificación aprobada. (fuente oficial: https://slsa.dev/spec/v1.2/)
- **NIST AI RMF 1.0** continúa vigente mientras NIST informa que está siendo revisado; NIST también publicó en 2026 una nota conceptual para un perfil de IA confiable en infraestructura crítica. (fuente oficial: https://www.nist.gov/itl/ai-risk-management-framework)

Estas versiones describen el estado de las fuentes externas consultadas; no implican conformidad de TAMV con ninguna de ellas.

#### 4.4 Distinción crítica: estándar ≠ cumplimiento

El repositorio puede citar un estándar, implementar una parte del mismo o usarlo como guía sin cumplirlo integralmente.

Ejemplos:

- una referencia a SLSA no demuestra un nivel SLSA;
- una API OpenAPI no demuestra seguridad suficiente;
- una arquitectura con VC no demuestra confianza jurídica;
- una UI compatible con una pauta WCAG no demuestra conformidad completa;
- un runtime de IA inspirado en AI RMF no demuestra certificación NIST.

[INTERNO, I-14]

#### 4.5 Bibliografía académica prioritaria

##### Ciencia abierta, repositorios y procedencia

- Wilkinson et al. (2016), FAIR. https://doi.org/10.1038/sdata.2016.18
- Carroll et al. (2020), CARE. https://doi.org/10.5334/dsj-2020-043
- Lin et al. (2020), TRUST. https://doi.org/10.1038/s41597-020-0486-7
- Soiland-Reyes et al. (2021), RO-Crate. https://doi.org/10.3233/DS-210053

##### Gobernanza digital latinoamericana

- Guerra González, Suárez Estrada & Cerratto Pargman (2022). https://doi.org/10.16921/chasqui.v1i149.4628
- Kasparian (2024). https://doi.org/10.1080/02692171.2024.2433443

##### IA y seguridad de agentes

- Abdelnabi et al. (2023). https://doi.org/10.1145/3605764.3623985
- Debenedetti et al. (2025/2026 conference publication). https://doi.org/10.1109/SaTML68715.2026.00040
- NIST AI RMF 1.0. https://www.nist.gov/itl/ai-risk-management-framework

##### Web3, metaverso y datos indígenas

- Dobson & Fernandez (2023). https://doi.org/10.3389/frma.2023.1160566
- Al-kfairy et al. (2025). https://doi.org/10.1109/ACCESS.2025.3564498
- Kim et al. (2026). https://doi.org/10.1016/j.icte.2026.09.014

##### Licenciamiento y propiedad intelectual

- Välimäki (2002). https://doi.org/10.2139/SSRN.1261644
- Chestek (2012). https://doi.org/10.1093/JIPLP/JPR197
- Engelhardt (2013). https://doi.org/10.2966/SCRIP.100213.149

#### 4.6 Fuentes primarias del proyecto

El repositorio incluye además:

- `public/research/soberania-digital/search-papers.bib`;
- `CITATION.cff`;
- licencias `LICENSE`, `LICENSE-DOCS`, `LICENSES.md`;
- `LICENSES/CC-BY-4.0.md`;
- `LICENSES/ODbL-1.0.md`;
- borradores de licencia privada y política de marcas.

Estos materiales deben leerse según su naturaleza jurídica/documental. Una nota de trabajo o borrador de licencia no equivale a un contrato jurídico vigente.

#### 4.7 Reglas de reutilización

La investigación de licenciamiento mantenida en el corpus concluye que una arquitectura de licencias híbridas requiere cadena de titularidad y autoridad de relicenciamiento por contribución.

Por tanto:

- un repositorio público no implica permiso para copiar;
- un DCO no debe interpretarse automáticamente como concesión de relicenciamiento comercial;
- las marcas requieren control separado;
- las dependencias deben conservar sus propias licencias y avisos;
- la documentación puede tener una licencia distinta al código.

[INTERNO, I-14; EXTERNO: https://doi.org/10.2139/SSRN.1261644; https://doi.org/10.1093/JIPLP/JPR197]

---

## 20.6 Anexo heredado: `05-matriz-trazabilidad-evidencia.md`

> Material no canónico conservado íntegro. Los encabezados se desplazaron dos niveles para anidarlo.

### 05. Matriz de trazabilidad y evidencia

#### 5.1 Modelo de trazabilidad

Cada entidad debe poder recorrer la cadena:

**concepto → documento → código → prueba → entorno → evidencia**

Una cadena incompleta no debe presentarse como validación completa.

#### 5.2 Matriz principal

| Entidad / afirmación | Fuente interna principal | Código asociado | Prueba/evidencia | Estado máximo sustentado |
|---|---|---|---|---|
| Modelo heptafederado | `docs/architecture/federation-reconciliation.md` | componentes de atlas/sovereign console | contratos de UI | IMPLEMENTADO como modelo documental/visual |
| HCU histórico + perfil federativo | `docs/architecture/hcu-reconciliation.md` | `lib/hcu/model.ts`, `lib/hcu/federation-model.ts`, `data/seed/hcu-graph.json`, `data/seed/hcu-federation-model.json`, `/api/v1/hcu/graph?profile=federations-v1` | `tests/hcu-federation-model.test.mjs` y pruebas HCU | Cobertura de 7 dominios protegida por contratos; parámetros sintéticos, no calibración científica |
| Isabella | `docs/architecture/isabella-native-ml-runtime.md` | `lib/isabella` | tests Isabella | IMPLEMENTADO; producción depende de entorno |
| Isabella Gateway | `docs/development/ai-gateway-coding-agents.md` | `lib/isabella-agent.ts` | contrato de configuración | IMPLEMENTADO en código |
| MSR v2 | `docs/architecture/msr-v2.md` | `lib/msr/v2` | tests MSR | IMPLEMENTADO + validación acotada |
| Checkpoints Merkle | `docs/architecture/msr-v2-transactional-api.md` | `lib/msr/v2/checkpoints.ts` | tests Merkle | VALIDADO por las pruebas disponibles |
| TPVA | `docs/specs/tpva-receipt-v1.md` | `lib/standard`, `lib/evidence` | `tests/tpva-*` | IMPLEMENTADO/VALIDADO según contrato |
| TAMV Pass | `docs/security/TAMV-PASS-ARCHITECTURE.md` | `lib/tamv-pass` + rutas API | tests token/verifier | IMPLEMENTADO; activación depende de configuración |
| Gobernanza agéntica | `docs/governance/agent-governance-notebook.md` | `lib/governance/agent-runtime` | tests de contracts | IMPLEMENTADO en código |
| LATAMV | `docs/governance/latamv-v2-specification.md` | `lib/governance/latamv-v2.ts` | tests policy | IMPLEMENTADO como evaluación local |
| Ecosystem federation | `docs/architecture/ecosystem-federation-v1.md` | `lib/ecosystem` | tests de adaptadores | IMPLEMENTADO como catálogo/adaptador |
| Billing | `docs/production/membership-billing-runbook.md` | `lib/billing` | tests billing | IMPLEMENTADO en código; transacciones reales [NO CONSTA EN FUENTES] |
| Collaboration | `docs/collaboration/*` | `lib/collaboration` | tests OAuth/contract | IMPLEMENTADO; piloto real no demostrado |
| RDM Digital | `docs/architecture/federation-reconciliation.md`, docs de hub | componentes/rutas de proyectos | [NO CONSTA] integración territorial operativa | DECLARADO/CATALOGADO |
| Método 4L | `app/excelencia/page.tsx`, docs colaboración | catálogo externo | [NO CONSTA] acreditación | DECLARADO/CATALOGADO |
| LITLE | `lib/ecosystem/registry.ts`, docs de ecosistema | enlaces/catálogo | integración no verificada | CATALOGUED |
| VETRA | docs de ecosistema institucional | [NO CONSTA] implementación local equivalente | [NO CONSTA] | CATALOGUED/DECLARADO |
| MD-X4 | datos/arquitectura histórica | componentes/documentación | [NO CONSTA] despliegue independiente | DECLARADO/HISTÓRICO |
| C.R.O.W.N. | gobernanza + superficies | componentes de gobernanza | [NO CONSTA] servicio separado | DECLARADO/CONCEPTUAL |
| YUN | gobernanza + material histórico | [NO CONSTA] runtime separado | [NO CONSTA] | CONCEPTUAL/DECLARADO |

#### 5.3 Estado del catálogo de integraciones

El registro programático `lib/ecosystem/registry.ts` define:

| Estado | Significado |
|---|---|
| `catalogued` | se documenta el repositorio y su rol |
| `contracted` | existe interfaz versionada y propiedad de datos acordada |
| `adapter_implemented` | existe adaptador de código |
| `verified` | la integración pasó comprobaciones end-to-end registradas |

La enciclopedia conserva estos términos literalmente porque son más precisos que palabras genéricas como “integrado”. [INTERNO]

#### 5.4 Evidencia que no debe confundirse

##### Digest / hash

Demuestra relación de contenido con una huella.

No demuestra por sí solo:

- autoría;
- autenticidad jurídica;
- calidad;
- momento real de creación;
- aprobación de tercero.

##### Firma digital

Demuestra verificación criptográfica frente a una clave pública bajo un modelo de confianza.

No demuestra por sí sola que el contenido sea verdadero.

##### Merkle root

Demuestra inclusión/integridad relativa a un conjunto ordenado bajo la construcción concreta.

No equivale a:

- firma;
- timestamp externo;
- anclaje blockchain;
- consenso distribuido.

##### CI verde

Demuestra que el check concreto pasó.

No demuestra:

- seguridad absoluta;
- producción;
- funcionamiento externo;
- ausencia de deuda.

##### Catálogo

Demuestra que existe un registro descriptivo.

No demuestra conectividad.

#### 5.5 Evidence ladder

| Nivel | Evidencia mínima | Lectura |
|---|---|---|
| E0 | mención | idea o referencia |
| E1 | documento | especificación |
| E2 | código | implementación |
| E3 | prueba | validación acotada |
| E4 | integración | comportamiento entre sistemas |
| E5 | despliegue | entorno objetivo verificable |
| E6 | operación | observabilidad/uso sostenido |
| E7 | evaluación externa | revisión independiente |

El repositorio actual contiene múltiples E1–E3 y algunos puentes de E4 en forma de adaptadores, pero no debe etiquetar automáticamente el ecosistema completo como E5–E7.

#### 5.6 Registro de contradicciones

##### C-01 — Mapa de siete federaciones

**Estado:** RESUELTO SOLO PARA EL REPOSITORIO ACTUAL.

Se adopta el mapa de siete áreas de referencia como canónico del portado, conservando seis mapas históricos incompatibles.

##### C-02 — HCU histórico de 6 dominios vs 7 federaciones

**Estado:** PARCIALMENTE RESUELTO, CON ALCANCE DELIMITADO.

La cobertura del mapa canónico de siete federaciones queda implementada para simulación mediante `federations-v1`: 7 dominios, 21 átomos provisionales y 21 relaciones sintéticas en `data/seed/hcu-federation-model.json`. La federación F6 **Economía y participación** ya tiene estructura simulable.

**Sigue ABIERTO:** el mapeo semántico entre los seis dominios históricos de `data/seed/hcu-graph.json` y las siete federaciones. No se ha declarado equivalencia uno a uno ni aplicado ninguna de las dos semillas a la base de datos. Los nuevos valores son hipotéticos y no constituyen calibración empírica.

##### C-03 — EOCT

La página de gobernanza registra tres definiciones no reconciliadas.

**Estado:** ABIERTO.

##### C-04 — TIME-UP

La página de gobernanza registra dos definiciones no reconciliadas.

**Estado:** ABIERTO.

##### C-05 — Integración federada externa

Los repositorios relacionados están catalogados, pero el estado global es `catalogued`.

**Estado:** ABIERTO.

##### C-06 — Peso de fuentes tipográficas IBM Plex Sans

Los tres pesos WOFF2 identificados en `WEBINSTITUCIONAL-TAMVONLINE` comparten el mismo blob Git en el corte auditado, mientras CSS los declara como 400/500/600.

**Estado:** ABIERTO; requiere corrección de activos/licencias y validación visual.

[INTERNO, auditoría de saneamiento 2026-12-01]

#### 5.7 Validación académica

El corpus Undermind contiene búsquedas completas sobre:

- gobernanza comunitaria;
- procedencia y ciencia abierta;
- seguridad de agentes;
- interoperabilidad federada;
- soberanía digital latinoamericana;
- ética metaverso/Web3;
- licenciamiento híbrido.

Los resultados son útiles para fundamentación, pero cada búsqueda se declara en sus propios registros como síntesis basada en abstracts/metadatos cuando el texto completo no fue leído.

Por ello:

**bibliografía localizada ≠ revisión sistemática final**

---

## 20.7 Anexo heredado: `06-guia-consulta-usuarios.md`

> Material no canónico conservado íntegro. Los encabezados se desplazaron dos niveles para anidarlo.

### 06. Guía de consulta y uso

#### 6.1 Usuario general

##### Preguntas frecuentes

**¿Qué es TAMV Online Network?**

Una plataforma en evolución orientada a investigación, colaboración, gobernanza y preservación de evidencia digital. [INTERNO]

**¿TAMV es ya una infraestructura federada entre todos sus repositorios?**

No consta. El catálogo registra repositorios externos y establece estados de integración; la mayor parte del ecosistema externo se mantiene en `catalogued`. [INTERNO]

**¿Qué son las siete federaciones?**

Son el mapa de referencia actualmente utilizado por el repositorio: Identidad y confianza; Conocimiento e investigación; Gobernanza y responsabilidad; Inteligencia artificial; Aprendizaje y academia; Economía y participación; Territorio y comunidad.

**¿Ese mapa siempre fue igual?**

No. El corpus conserva seis variantes históricas diferentes.

**¿Isabella es una IA en producción?**

El repositorio contiene implementación y contratos de Isabella. El estado de producción de cualquier instancia concreta depende del entorno y de la evidencia de despliegue.

**¿Las federaciones F01–F07 de la enciclopedia V3 son las mismas que R1–R7 del repositorio?**

No se debe asumir equivalencia. La fuente V3 y el repositorio contienen mapas heptafederados diferentes. La enciclopedia registra una matriz candidata en el capítulo 10; ninguna fila se considera equivalencia aprobada hasta que exista una decisión arquitectónica versionada.

**¿El HCU es una predicción científica?**

No. La documentación lo presenta como un modelo exploratorio y conserva hipótesis y límites.

**¿El simulador HCU ya cubre las siete federaciones?**

Sí, mediante el perfil seleccionable `federations-v1`, con siete dominios, 21 átomos provisionales y 21 relaciones sintéticas. La federación F6 es Economía y participación. Estos valores permiten probar el motor y no son datos observados ni calibrados. La semilla histórica del hub conserva sus seis dominios y no se reescribe ni se fuerza a corresponder uno a uno con el mapa federativo. El perfil nuevo no se ha aplicado a la base de datos.

**¿MSR elimina el gas de blockchain?**

No. MSR v2 permite trabajo local/checkpointing y documenta límites explícitos; no equivale a un relayer/paymaster EVM activo.

#### 6.2 Creador / autor

Ruta recomendada:

`/origenes` → `/proyectos` → `/investigacion` → `/fuentes` → `/auditoria-creator`.

Consultar además:

- TPVA;
- OpenAPI;
- licencias;
- identificadores;
- evidencia de procedencia.

Regla: un DOI/ORCID/Zenodo/OSF demuestra un identificador o registro; no demuestra automáticamente peer review, impacto, legalidad, seguridad o producción.

#### 6.3 Investigador

Ruta recomendada:

1. `docs/encyclopedia/04-librerias-estandares-referencias.md`;
2. `docs/research/SECTION_EVIDENCE_AND_CITATIONS.md`;
3. `public/research/soberania-digital/search-papers.bib`;
4. registros Undermind correspondientes.

##### Pregunta metodológica central

Antes de citar un resultado, distinguir:

- fuente primaria;
- síntesis;
- metadato;
- hipótesis de proyecto;
- evidencia experimental;
- evaluación de tercero.

#### 6.4 Desarrollador

Ruta recomendada:

`README` → `docs/README.md` → referencia técnica → contrato específico → tests → runbook operativo.

Áreas prioritarias:

- API/OpenAPI;
- auth;
- governance;
- Isabella;
- MSR;
- HCU;
- ecosystem federation;
- migrations;
- release gates.

##### Regla

No modificar una API, migración o contrato suponiendo que el documento es la única fuente de verdad.

Comparar siempre con:

- código;
- schema;
- pruebas;
- migración;
- configuración.

#### 6.5 Integrador externo

Leer primero:

`docs/architecture/ecosystem-federation-v1.md`.

El flujo recomendado es:

1. catalogar;
2. acordar contrato;
3. definir ownership;
4. implementar adaptador;
5. probar integración;
6. verificar despliegue;
7. elevar estado.

No copiar repositorios ni compartir secretos antes de la revisión de compatibilidad y licencia.

#### 6.6 Responsable de gobernanza

Consultar:

- `docs/governance/`;
- `docs/security/`;
- `docs/research/open-investigations-register.md`;
- matriz de evidencia de esta enciclopedia.

Para agentes, verificar:

- identidad;
- capabilities;
- presupuesto;
- credenciales;
- herramienta;
- procedencia;
- kill switch;
- auditoría.

La literatura de seguridad de agentes recomienda controlar las autorizaciones fuera del modelo y no confiar exclusivamente en prompts o filtros textuales. [EXTERNO: https://doi.org/10.1145/3605764.3623985]

#### 6.7 Responsable de producto / operaciones

Consultar:

- readiness scorecard;
- release gates;
- deployment verification;
- membership billing;
- migration runbook;
- verificación Vercel.

Nunca leer un porcentaje histórico como estado actual sin comprobar:

- SHA;
- fecha;
- ejecución;
- entorno;
- logs.

#### 6.8 Protocolo de actualización de esta enciclopedia

Un cambio debe crear una actualización con:

**1. Identificación**

- fecha;
- commit;
- branch;
- autor/editor.

**2. Cambio conceptual**

- término;
- definición anterior;
- definición nueva;
- razón;
- fuentes.

**3. Cambio técnico**

- archivos;
- tests;
- migraciones;
- despliegue.

**4. Cambio epistemológico**

- pasa de propuesta → implementación;
- implementación → validación;
- validación → producción;
- o retrocede si la evidencia deja de estar disponible.

#### 6.9 Regla de navegación para usuarios

Las superficies públicas pueden presentar el ecosistema de forma intuitiva, pero la enciclopedia debe permanecer como referencia de alta precisión.

Cuando una interfaz simplifique una idea compleja, el lector debe poder llegar al documento primario en un máximo de dos saltos.

#### 6.10 Criterios de actualización continua

Una entrada debe revisarse cuando:

- cambia el contrato;
- cambia la nomenclatura;
- se elimina un módulo;
- cambia el estado de integración;
- se añade una migración;
- aparece nueva evidencia;
- una investigación contradice una afirmación;
- un proveedor cambia de versión relevante;
- una ley/estándar externo cambia.

No debe actualizarse solo por estética.

---

## 20.8 Anexo heredado: `07-estado-madurez-y-glosario.md`

> Material no canónico conservado íntegro. Los encabezados se desplazaron dos niveles para anidarlo.

### 07. Estado de madurez, límites y glosario maestro

#### 7.1 Estados de madurez

##### ESPECIFICADO

Existe una definición clara en un contrato o especificación.

##### IMPLEMENTADO

Existe una implementación en el commit auditado.

##### VALIDADO

Existe evidencia de una prueba, comprobación o ejecución para el alcance indicado.

##### INTEGRADO

Existe comunicación entre dos componentes/sistemas bajo un contrato verificable.

##### EN PRODUCCIÓN

Existe despliegue comprobado en el entorno objetivo.

##### EXTERNO-VERIFICADO

Existe revisión o evidencia independiente atribuible a un tercero.

Estos estados no son acumulativos automáticamente: una implementación puede no estar integrada; una integración puede no estar desplegada; un despliegue puede no tener evaluación externa.

#### 7.2.1 Vocabulario de la integración V3/HCU

##### Correspondencia candidata

Relación funcional propuesta entre términos de taxonomías diferentes. No debe usarse como equivalencia canónica ni integrarse a contratos sin decisión versionada y aprobada.

##### Heptafederación declarativa V3

Taxonomía F01–F07 presentada en el DOCX V3 (identidad, memoria, economía, XR, gobernanza/DAO, cognición, educación/PQC). Se conserva como fuente distinta al mapa canónico del repositorio.

##### Perfil HCU `federations-v1`

Modelo sintético con siete dominios, 21 átomos provisionales y 21 relaciones sintéticas. Permite probar cobertura de las siete áreas de referencia, pero no constituye correspondencia validada con los seis dominios del hub histórico ni implica siembra en la base de datos.

##### Nivel de verificación operativa

Uno de cinco niveles definidos en el capítulo 11: declarado, implementado, probado, desplegado y verificado externamente. Debe asignarse a una afirmación y alcance concretos, no al proyecto en bloque.

#### 7.3 Términos maestros

##### TAMV Online Network

Nombre del ecosistema/repositorio principal objeto de esta enciclopedia.

##### METAVERSO TAMV

Nombre histórico/identitario usado en materiales del ecosistema.

**Uso recomendado:** tratarlo como denominación conceptual/identitaria, no como prueba de un mundo virtual plenamente desplegado.

##### Heptafederado

Arquitectura de siete áreas/federaciones. Los nombres dependen del mapa temporal.

##### MD-X4

Referencia histórica y arquitectónica al núcleo/kernel/plataforma de TAMV.

##### MD-X5

Aparece junto a MD-X4 en el inventario histórico del hub.

##### BookPI

Ledger/registro de evidencia transaccional y procedencia dentro del vocabulario TAMV.

##### MSR

Módulo de recibos, ledger y gobernanza de eventos. El repositorio contiene una versión piloto y MSR v2.

##### Isabella

Subsistema de IA/orquestación y runtime de modelos de TAMV.

##### TINA

Nombre usado en el material histórico para una variante/entorno de Isabella.

##### C.R.O.W.N.

Término de gobernanza/control utilizado en materiales TAMV.

**Límite:** no asumir que equivale a un único servicio autónomo desplegado.

##### YUN

Marco/término histórico de gobernanza y soberanía.

**Límite:** [NO CONSTA EN FUENTES] evidencia de un servicio separado desplegado en el core actual.

##### LATAMV

Catálogo/política de gobernanza y evaluación orientado al contexto latinoamericano.

##### HCU

Modelo/observatorio de capacidades, relaciones y simulación exploratoria.

##### RDM Digital

Iniciativa territorial vinculada a Real del Monte / Mineral del Monte.

##### UTAMV

Línea educativa/académica del ecosistema.

##### Método 4L

Método documentado asociado a UTAMV; no debe presentarse automáticamente como acreditación académica o jurídica.

##### LITLE

Conjunto de referencias de literatura/evidencia y, en `litle-verified-trust`, una propuesta de capa de confianza.

##### VETRA

Nombre presente en el ecosistema institucional/catalogado.

**Límite:** la evidencia del core auditado no demuestra un runtime productivo VETRA.

##### Heptafederate Heart

Repositorio catalogado como shell/core workspace heptafederado.

##### TAMV Pass

Protocolo propio de intercambio de sesión/token con JWT/JWKS.

##### TPVA

Estándar interno de recibos/evidencia con canonicalización y verificación.

##### TQAF

Vocabulario interno de evaluación/rigor utilizado por la documentación.

##### TRI-E

Mecanismo de arbitraje/revisión mencionado por la documentación de excelencia.

##### EOCT

Término con tres definiciones no reconciliadas en la documentación actual.

**Estado:** ABIERTO.

##### TIME-UP

Término con dos definiciones no reconciliadas.

**Estado:** ABIERTO.

##### FAIR

Principios de datos encontrables, accesibles, interoperables y reutilizables.

##### CARE

Principios de gobernanza de datos con énfasis en beneficio colectivo, autoridad, responsabilidad y ética.

##### TRUST

Principios para repositorios digitales confiables.

##### PROV

Familia W3C de especificaciones para representar procedencia.

##### RO-Crate

Especificación para empaquetar datos, software y contexto de investigación.

##### SLSA

Marco para procedencia y niveles de seguridad de la cadena de software.

##### VC

Modelo W3C de credenciales verificables.

#### 7.3 Límite jurídico

La enciclopedia no es opinión legal.

Las fuentes de licenciamiento internas insisten en:

- cadena de titularidad;
- derechos de contribuyentes;
- políticas de marcas;
- revisión de dependencias;
- diferenciación entre código/documentación/datos;
- revisión jurídica por jurisdicción.

No debe utilizarse esta enciclopedia para afirmar constitución jurídica, propiedad exclusiva o licencias comerciales sin documentos vigentes que lo respalden.

#### 7.4 Límite científico

Una simulación, un hash, una prueba de software o un benchmark no convierten automáticamente una hipótesis en evidencia científica.

En HCU, la semilla histórica de seis dominios conserva valores declarados como hipótesis. El nuevo perfil `federations-v1` cubre en simulación las siete federaciones canónicas con 21 átomos provisionales y 21 relaciones sintéticas, sin aplicarse a la base de datos. La correspondencia semántica uno a uno entre los seis dominios históricos y las siete federaciones permanece abierta; cobertura operativa del nuevo perfil no significa equivalencia entre modelos.

#### 7.5 Límite de producción

La enciclopedia debe preferir:

> “implementado en el commit X”

frente a:

> “operativo en producción”

cuando no exista evidencia de despliegue.

#### 7.6 Límite de independencia

Una prueba del propio repositorio es evidencia interna.

No debe llamarse:

- auditoría independiente;
- certificación;
- certificación externa;
- evaluación de tercero

si fue ejecutada por el propio proyecto.

#### 7.7 Límite de interoperabilidad

Un repositorio catalogado no comparte por defecto:

- base de datos;
- sesión;
- secretos;
- permisos;
- identidad;
- eventos;
- estado de salud;
- transacciones.

La federación requiere contratos y evidencia.

#### 7.8 Glosario editorial de estados

| Término | Debe significar |
|---|---|
| catalogued | registro documental; sin conectividad implícita |
| contracted | interfaz y ownership definidos |
| adapter_implemented | adaptador en código |
| contract_tested | contrato probado |
| verified | integración verificada para el alcance declarado |
| prototype | diseño o implementación temprana |
| pilot | entorno de prueba controlado, no producción |
| paused | desarrollo/colaboración pausada |
| unverified | evidencia insuficiente |
| not-integrated | ruta existente sin integración activa |
| declared | declaración del proyecto |
| historical | válido solo para el corte correspondiente |

#### 7.9 Regla final de la enciclopedia

Una afirmación fuerte requiere evidencia fuerte.

Cuando la evidencia no alcanza:

**[NO CONSTA EN FUENTES]**

Cuando hay contradicción:

**[CONFLICTO DOCUMENTAL ABIERTO]**

Cuando un valor procede del proyecto:

**[DECLARADO POR EL PROYECTO]**

Cuando un resultado es histórico:

**[HISTÓRICO — NO PROYECTAR AL HEAD ACTUAL]**

---

## 20.9 Anexo heredado: `08-inventario-fisico-corpus.md`

> Material no canónico conservado íntegro. Los encabezados se desplazaron dos niveles para anidarlo.

### 08. Inventario físico del corpus documental y bibliográfico

**Corte histórico anterior:** `ecb94a013d954b6f6de5172cc940d9c004f9c181`  
**Corte de árbol más reciente consultado para esta edición:** `a5810684824a6c854c8716e3a77894f2404eb0a3`

Este capítulo no sustituye el contenido de los documentos. Su objetivo es demostrar que la consolidación de la enciclopedia parte de un inventario explícito y reproducible del corpus.

#### 8.1 Inventario cuantitativo

- Archivos totales del árbol Git más reciente consultado: **969**.
- Artefactos documentales por extensión/nombre en el inventario anterior: **131**; el recuento debe regenerarse desde el nuevo árbol para actualizar esa categoría sin ambigüedad.
- Archivos bajo `docs/`: **140**.
- Entradas bibliográficas detectadas en `public/research/soberania-digital/search-papers.bib`: **364**.
- Entradas con campo DOI detectado en ese BibTeX: **352**.

[INTERNO]

Las categorías se solapan deliberadamente: un archivo puede pertenecer simultáneamente al conjunto de documentación, configuración, evidencia o código.

#### 8.2 Recuentos de ruta reproducibles en el árbol reciente

Consulta del árbol Git recursivo del commit `a5810684824a6c854c8716e3a77894f2404eb0a3`, contando objetos de tipo `blob` y rutas por prefijo/patrón:

| Recuento de rutas | Resultado | Interpretación |
|---|---:|---|
| Todos los blobs del árbol | 969 | Archivos registrados en Git, no archivos generados en ejecución |
| Paths bajo `docs/` | 140 | Incluye documentación, auditorías, especificaciones y subcarpetas |
| Paths bajo `docs/encyclopedia/` | 14 | Doce capítulos, índice README y los capítulos de procedencia/taxonomía/doctrina/HCU incluidos en este corte |
| Archivos SQL bajo `migrations/` | 15 | Numeración del directorio llega a `0015`; verificar historial de cada base antes de aplicar migraciones |
| Archivos `app/api/**/route.*` | 87 | Conteo de archivos handler, no número contractual de operaciones HTTP |
| Archivos `app/**/page.*` | 52 | Conteo de archivos de página, no necesariamente número de rutas públicas únicas |

Estos conteos reemplazan el snapshot anterior para describir el árbol de la rama de trabajo, pero no convierten el branch en producción ni sustituyen una nueva ejecución de tests. El SHA consignado corresponde al momento de consulta y debe actualizarse si el árbol cambia.

#### 8.3 Fuentes documentales del repositorio

La siguiente lista es el inventario de archivos textuales/documentales localizado por extensión durante el corte. Se conserva como índice físico, no como clasificación de autoridad.

1. `.github/PULL_REQUEST_TEMPLATE.md`
2. `AGENTS.md`
3. `CODE_OF_CONDUCT.md`
4. `CONTRIBUTING.md`
5. `LICENSES.md`
6. `LICENSES/CC-BY-4.0.md`
7. `LICENSES/ODbL-1.0.md`
8. `LICENSES/README.md`
9. `LICENSES/TAMV-PRIVATE-LICENSE-DRAFT.md`
10. `LICENSES/TRADEMARK-AND-AFFILIATION-POLICY-DRAFT.md`
11. `README.md`
12. `SECURITY.md`
13. `UNIFICACION-HUB.md`
14. `WEBINSTITUCIONAL-TAMVONLINE/README.md`
15. `WEBINSTITUCIONAL-TAMVONLINE/i18n/glossary.md`
16. `WEBINSTITUCIONAL-TAMVONLINE/i18n/residue-allow.txt`
17. `WEBINSTITUCIONAL-TAMVONLINE/web/robots.txt`
18. `docs/LGS-PRODUCTION-READINESS.md`
19. `docs/OPERATIONS-0004-PUBLIC-RATE-LIMITS.md`
20. `docs/README.md`
21. `docs/api/public-api-quickstart.md`
22. `docs/architecture/ecosystem-federation-v1.md`
23. `docs/architecture/evidence-receipt-v1.md`
24. `docs/architecture/federation-contract.md`
25. `docs/architecture/federation-reconciliation.md`
26. `docs/architecture/github-public-metadata-adapter-v1.md`
27. `docs/architecture/hcu-observatory-v2.md`
28. `docs/architecture/hcu-reconciliation.md`
29. `docs/architecture/institutional-research-federation-v1.md`
30. `docs/architecture/isabella-native-ml-runtime.md`
31. `docs/architecture/msr-local-first-gasless.md`
32. `docs/architecture/msr-v2-http-verification.md`
33. `docs/architecture/msr-v2-transactional-api.md`
34. `docs/architecture/msr-v2.md`
35. `docs/architecture/tamv-unified-stack-functional-roadmap-2026-11-28.md`
36. `docs/audit/2026-11-23-production-deployment-memberships-audit.md`
37. `docs/audit/2026-11-23-tamv-html-hub-audit.md`
38. `docs/audit/2026-11-26-total-project-audit.md`
39. `docs/audit/2026-11-28-admin-bootstrap-rate-limit.md`
40. `docs/audit/2026-11-28-auth-abuse-rate-limiting.md`
41. `docs/audit/2026-11-28-founder-profile-and-release-readiness.md`
42. `docs/audit/2026-11-28-quality-gates-and-http-hardening.md`
43. `docs/audit/2026-11-28-release-readiness-assessment.md`
44. `docs/audit/2026-11-28-research-first-visual-system.md`
45. `docs/audit/2026-11-28-secret-boundary-and-assets-audit.md`
46. `docs/audit/2026-11-baseline.md`
47. `docs/audit/hub-images-mapping.md`
48. `docs/audits/repository-audit-2026-12-01.md`
49. `docs/collaboration/README.md`
50. `docs/collaboration/api.md`
51. `docs/collaboration/arquitectura.md`
52. `docs/collaboration/canonical-evidence-2026-11-29.md`
53. `docs/collaboration/operacion.md`
54. `docs/collaboration/piloto.md`
55. `docs/collaboration/seguridad.md`
56. `docs/database/migrations.md`
57. `docs/development/ai-gateway-coding-agents.md`
58. `docs/encyclopedia/00-prefacio-y-metodologia.md`
59. `docs/encyclopedia/01-taxonomia-ecosistema.md`
60. `docs/encyclopedia/02-arquitectura-heptafederada-y-variantes.md`
61. `docs/encyclopedia/03-entidades-modulos-subproyectos.md`
62. `docs/encyclopedia/04-librerias-estandares-referencias.md`
63. `docs/encyclopedia/05-matriz-trazabilidad-evidencia.md`
64. `docs/encyclopedia/06-guia-consulta-usuarios.md`
65. `docs/encyclopedia/07-estado-madurez-y-glosario.md`
66. `docs/encyclopedia/README.md`
67. `docs/evidence/README.md`
68. `docs/governance/agent-governance-notebook.md`
69. `docs/governance/ambiguous-write-recovery-v1.md`
70. `docs/governance/audit-2026-11-30-response.md`
71. `docs/governance/evolution-program.md`
72. `docs/governance/latamv-v2-specification.md`
73. `docs/governance/licensing-status.md`
74. `docs/governance/operational-unification.md`
75. `docs/history/unificacion-hub-2026-11-23.md`
76. `docs/institutional/charter-and-cooperation.md`
77. `docs/integration/identity-federation-contract.md`
78. `docs/integrations/chat-sdk-with-vercel-connect.md`
79. `docs/integrations/msr-api-proxy.md`
80. `docs/integrations/tamv-isabella-smoke-test.md`
81. `docs/integrations/vercel-connect-sdk.md`
82. `docs/legal/LICENSING-IMPLEMENTATION-PLAN.md`
83. `docs/legal/LICENSING-VALIDATION-TRACKER.md`
84. `docs/legal/RESEARCH-SYNTHESIS-HYBRID-LICENSING.md`
85. `docs/operations/vercel-connect-cost-optimization.md`
86. `docs/overview/technical-reference.md`
87. `docs/presentation/tamv-executive-brief.md`
88. `docs/production/adopted-capabilities.md`
89. `docs/production/deployment-verification.md`
90. `docs/production/membership-billing-runbook.md`
91. `docs/production/pnpm-lockfile-repair.md`
92. `docs/production/readiness-scorecard.md`
93. `docs/qa/METICULOUS-INTEGRATION.md`
94. `docs/research/MEDIA_DISTRIBUTION_AUDIT_V1.md`
95. `docs/research/MIND_MAPS_IMPLEMENTATION_V1.md`
96. `docs/research/SECTION_EVIDENCE_AND_CITATIONS.md`
97. `docs/research/TAMV-REPOSITORY-COMPATIBILITY-INVENTORY-v1.md`
98. `docs/research/TAMV-RESEARCH-TO-ENGINEERING-ROADMAP-v1.md`
99. `docs/research/open-investigations-register.md`
100. `docs/research/proof-drop-method-analysis-v1.md`
101. `docs/research/review-record-contract.md`
102. `docs/roadmap/README.md`
103. `docs/roadmap/module-completion-matrix-2026-11.md`
104. `docs/roadmap/phase-0-closure-runbook.md`
105. `docs/security-review/TPVA_MASTER_BLUEPRINT.md`
106. `docs/security/TAMV-PASS-ARCHITECTURE.md`
107. `docs/security/release-gates.md`
108. `docs/security/release-readiness.md`
109. `docs/security/triple-hardening-controls.md`
110. `docs/security/triple-hardening.md`
111. `docs/social-relay/README.md`
112. `docs/specs/tpva-receipt-v1.md`
113. `docs/specs/tpva-test-vectors/README.md`
114. `docs/standards/etia-v1.md`
115. `docs/strategy/developer-adoption-latam.md`
116. `docs/strategy/evidence-driven-research-to-production.md`
117. `docs/strategy/experience-growth-architecture.md`
118. `docs/strategy/institutional-legalization-and-ror-roadmap.md`
119. `docs/strategy/obsidian-operating-system-v1.md`
120. `docs/strategy/tamv-platform-excellence-roadmap.md`
121. `govcard_unified/README.md`
122. `public/.well-known/security.txt`
123. `public/research/soberania-digital/search-papers.bib`
124. `tamv-msr/README.md`
125. `tamv-msr/requirements-dev.txt`
126. `tamv-msr/requirements.txt`

#### 8.3 Bibliografía estructurada

La bibliografía académica del proyecto se mantiene en:

`public/research/soberania-digital/search-papers.bib`

El archivo BibTeX debe considerarse el registro estructurado de referencia para ese corpus. La enciclopedia no duplica todas sus fichas bibliográficas para evitar divergencia entre dos fuentes de citación.

En el momento del corte se detectaron **364 cite keys**:

`Cos24`, `Fil24`, `Rob24`, `Leh24`, `Cou19`, `Gue22`, `Fil23`, `Gro25`, `Sil25b`, `Gro25e`, `Ram26c`, `Mar26b`, `Tay25`, `Fra24c`, `Png22`, `Gro25b`, `Zam21`, `Viv25`, `Gro26`, `Gro25f`, `Cor25`, `Cou25`, `San25b`, `Par21b`, `Sri24`, `Poh20`, `Ric22`, `Est26`, `Mug24`, `Fel26`, `Rep25`, `Joh24b`, `Mon23`, `Val24`, `Vea23`, `Mor25b`, `Sch20b`, `Fra24b`, `Mar26c`, `Poh22`, `Yew26`, `Flo20`, `Sil25c`, `Poh24`, `Gar21b`, `Moh20`, `Ish26`, `Mus22`, `Cha25b`, `Arg26`, `Fis22`, `Ha26`, `Luc25b`, `Jia24`, `Seo21b`, `Avi22`, `Nan24`, `Ver21`, `Her25`, `Err26`, `Fel25`, `Bel26`, `Alf26`, `Yey25`, `Fil22b`, `Sav26`, `Mul23`, `Tre21`, `Sil25d`, `Wey25`, `Dan26b`, `Cas25d`, `Luc25`, `Bec21`, `Ver21b`, `Hao26`, `Leh24b`, `Adl24`, `Eke25`, `Car20`, `Mar25b`, `Sch25c`, `Cac26`, `And26`, `Jua26`, `Tre21b`, `Erm22`, `Set25`, `Gur20`, `Bec24`, `Hoe24`, `Rei20`, `Mic20b`, `Cas26`, `Scr20`, `Bal21`, `Lam24`, `Cos25`, `Var21`, `Rad21`, `And26b`, `Viv00`, `Fol26`, `Ruv25`, `Hum21`, `Gla22`, `Sil25e`, `Alv26`, `Fil23b`, `Bor24`, `Hum25`, `Gro25d`, `Ric23b`, `Tay20`, `Ish25c`, `Pen25b`, `Est22`, `Gro23b`, `Ric19`, `Biz23`, `Cou21`, `Pol24`, `Dig23`, `Gar24`, `Fra25`, `Val24b`, `Lem24`, `Mol26b`, `Dig26b`, `Ron24`, `Viv26`, `Sam21b`, `Bra24`, `Mal26`, `Kak20`, `Pur26`, `Set24`, `Med24`, `Sou25`, `Cal22`, `Agu21b`, `Yik21`, `Rib26`, `Onu26`, `Rob21`, `Tou25`, `Dut25`, `Rot25`, `Mil24`, `Set23`, `Vip25`, `Gua00`, `Ruh26`, `Su25`, `Bar21b`, `Aya24`, `Ish25b`, `Pap23b`, `Lan23`, `Tru26`, `Far22`, `Mun25`, `Mie25`, `Nem26`, `Wan26f`, `Her25b`, `Col24`, `Cha21`, `Bir20`, `Cha21b`, `Jan20`, `Seo21`, `Mon22b`, `Abr26`, `Gar26b`, `Tra26b`, `Sau26`, `Abi25`, `Mon20`, `Viv00b`, `Gal26`, `Far25b`, `Dje22`, `Pie25`, `Man20b`, `Bel22b`, `Gad26`, `Llo23`, `Ber26`, `Ada21`, `Alb26`, `Ado19`, `Car24`, `Eff25`, `Flo26`, `Mil19`, `Dut26`, `Cal25`, `Sua23`, `Cas26b`, `Sch26b`, `Her22b`, `Vie26`, `Mol24`, `Cor25b`, `Edw25`, `Sei25b`, `Egb26`, `Mur26`, `Agu21`, `Sob25`, `Hel23b`, `Lyn20b`, `Thu21`, `Kal22b`, `Leh22`, `She22`, `Chu26`, `Ros21`, `Kwa25`, `Rac16`, `Man26`, `Rad25`, `Wal20`, `Dun25`, `Din26`, `Cav25`, `Sil22`, `Gue22b`, `Gur23`, `Cab20`, `Tan22`, `Sam26b`, `Mon22`, `Aru19`, `Sil25`, `Bar24b`, `Hel23`, `Yey26`, `Leh22b`, `Hac14`, `Rob22b`, `Sou24`, `Mer25b`, `Isa23`, `Aze24`, `Boj25`, `Kum23`, `Pra22`, `Bro25`, `Can23`, `Tay17`, `Cur26`, `And22`, `Pas20`, `Mad00`, `Lef25`, `Can25`, `Mat21`, `Tir25`, `Oke26`, `Sal24`, `Oli24`, `Hud23`, `Nor22`, `Say25`, `Bed26`, `Car22`, `Var25`, `Fer26`, `Wal24`, `Smu21`, `Pau22`, `Por26`, `Vol21`, `Bad25b`, `Lui25c`, `Str22`, `Man22`, `Ban21b`, `Gen25`, `Sap26`, `Wor26`, `Mis25`, `Anw26`, `Hee18`, `Zha26f`, `Agu25`, `Yeu20`, `Mor23`, `Her26b`, `Sch22`, `Mil21`, `Roc25`, `Mel25`, `Med26b`, `Kal21`, `Kha24`, `Tor25`, `Sue26`, `Lop24`, `Hut24`, `Sua24`, `Oli26`, `Jia25`, `Gho25`, `Mir26`, `Bat26`, `Gal26b`, `Tso19`, `Kuk00`, `Has22`, `Fre26`, `Sin25`, `Gup25b`, `Yan26b`, `War26`, `Tim19`, `Lyn23`, `Zay26`, `Ver23`, `Pei24`, `Tre22`, `Amr20`, `Bos24`, `Ham25`, `Amr22`, `Cha25`, `Bel24`, `And25`, `Web23`, `Ver23b`, `Uru23`, `Lis21`, `Law23`, `Ism25`, `Gro16`, `Abu23`, `Rob22`, `Ali14`, `Bel22`, `Mur26b`, `Qad26`, `Con20`, `Avi25`, `Sha22`, `Hab22`, `Alv20`, `Men25`, `Cal17`, `Mil17`, `Ros24b`, `Maf23`, `Sch25b`, `Cou20b`, `O24`, `Ilb24`, `Val20`, `Gro25c`, `Lon24d`, `Por19`, `Can22`, `Qui25`, `Obr19`

#### 8.4 Regla para citas académicas

Antes de usar una referencia en una publicación:

1. localizar el `cite key`;
2. comprobar título, autoría, año y DOI/URL;
3. comprobar si el texto completo fue leído o si solo existe abstract/metadato;
4. clasificar el tipo de fuente;
5. declarar las limitaciones pertinentes;
6. evitar presentar una revisión de literatura localizada como revisión sistemática final.

#### 8.5 Fuentes no documentales

También forman parte del corpus de conocimiento:

- `package.json`;
- `pnpm-lock.yaml`;
- `migrations/*.sql`;
- `data/**/*.json`;
- `scripts/*.mjs`;
- `tests/*.test.mjs`;
- `CITATION.cff`;
- licencias;
- OpenAPI;
- activos estáticos y multimedia;
- configuraciones de tooling.

Estas fuentes deben ser consultadas cuando la afirmación dependa de comportamiento, versiones, compatibilidad, licenciamiento, estructura de datos o ejecución.

#### 8.6 Regla de exhaustividad

La enciclopedia no interpreta “documentación” como “solo Markdown”.

Una afirmación arquitectónica puede depender de:

**documento + código + fixture + prueba + migración + configuración**

Por ello, una revisión completa debe mantener el índice físico junto con el mapa semántico.

#### 8.7 Elementos deliberadamente no fusionados

No se consideran duplicados por simple similitud:

- auditorías fechadas;
- snapshots históricos;
- variantes de federaciones;
- documentos de diseño de versiones diferentes;
- fuente editable y copia pública;
- configuraciones MCP para consumidores distintos.

La deduplicación se aplica solamente cuando la función es redundante y la eliminación no destruye procedencia.

---

## 20.10 Anexo heredado: `09-auditoria-fuente-v3-y-registro-afirmaciones.md`

> Material no canónico conservado íntegro. Los encabezados se desplazaron dos niveles para anidarlo.

### 09. Auditoría de la fuente V3 y registro de afirmaciones

**Edición integrada:** Enciclopedia de Conocimiento Nativo V4.0  
**Corte editorial:** 2026-12-01 (America/Mexico_City)  
**Fuente primaria analizada:** `Enciclopedia_Conocimiento_Nativo_TAMV_Online_Network_V3_Canonica.docx`  
**SHA-256 del archivo recibido:** `d6318c4bc3c8a4849512802a98af9f8937a529df15b95ae74acd9b34fe076284`  
**Extensión fuente:** 15 páginas; versión impresa en cubierta: V3.0, diciembre de 2026.  
**Commit que originó el DOCX:** [NO CONSTA EN FUENTES].  
**Resultado de auditoría:** fuente incorporada; cifras y afirmaciones sujetas a su procedencia, no promovidas automáticamente a hechos actuales.

#### 9.1 Propósito y regla de preservación

Este capítulo conserva la fuente V3 como un testimonio documental de lo que el proyecto comunicó en esa edición. La integración a la enciclopedia añade trazabilidad y límites; no reescribe silenciosamente la fuente ni convierte sus declaraciones en evidencia independiente.

Se distinguen cuatro objetos:

1. **Afirmación de V3:** lo que el documento dice.
2. **Artefacto interno:** código, configuración, contrato, test o documento local que puede respaldarla.
3. **Estado de revisión:** lo observado al contrastar V3 con el repositorio en el corte declarado.
4. **Verificación externa:** registro, publicación o evaluación de un tercero consultado con alcance identificable.

Una frase puede estar correctamente transcrita de V3 y, aun así, no haber quedado verificada como estado actual.

#### 9.2 Metadatos y procedencia

| Campo | Valor | Tratamiento |
|---|---|---|
| Título | Enciclopedia de Conocimiento Nativo — TAMV Online Network | Transcripción de cubierta |
| Versión de la fuente | V3.0 | Versión declarada por la fuente |
| Fecha mostrada | Diciembre de 2026 | Mes declarado; no identifica un commit |
| Ámbito declarado | Técnico, público, académico y de auditoría | Propósito editorial |
| Repositorio citado | `OsoPanda1/desarrollo-tamv-online-network` | Identificador del proyecto |
| Hash del DOCX recibido | `d6318c4bc3c8a4849512802a98af9f8937a529df15b95ae74acd9b34fe076284` | Identifica el archivo recibido; no verifica las afirmaciones |
| Commit fuente | [NO CONSTA EN FUENTES] | No atribuir métricas a un SHA no indicado |

El hash reconoce exactamente el ejemplar V3 incorporado; no demuestra autoría legal, integridad histórica previa, exactitud factual ni publicación externa.

#### 9.3 Registro de métricas declaradas en V3

La tabla reproduce las cifras reportadas por el DOCX. La columna de estado evita tratarlas como recuento vigente sin reconstruir su corte.

| Métrica V3 | Valor reportado | Evidencia necesaria para promoverla |
|---|---:|---|
| Horas de ingeniería | Más de 23.100 | Bitácora auditable, periodo, método de cómputo y actividades incluidas |
| Archivos de página | 48 | Commit y comando de inventario reproducible |
| Rutas API | 63 | Commit y regla de conteo de rutas |
| Suites de pruebas | 57 | Inventario y definición de “suite” |
| Migraciones SQL | 8, numeradas 0001–0008 | Árbol histórico y tabla de migraciones del corte |
| Pruebas Node.js | 543 superadas | Logs, comando, runner, SHA y resultado |
| Pruebas Python | 12 superadas | Logs, comando, entorno, SHA y resultado |

**Clasificación:** [DECLARADO, fuente V3]. El DOCX no ofrece el SHA que produjo esos números ni logs adjuntos que permitan repetirlos. No deben citarse como contadores del árbol actual.

En la rama de trabajo de la enciclopedia, la evidencia de repositorio posterior registra un árbol mayor y una secuencia de migraciones que llega a `0015`. Eso no demuestra que los valores históricos fueran falsos: indica que corresponden a cortes distintos. El recuento actual debe regenerarse desde un SHA específico con comandos reproducibles antes de sustituir estas cifras en un resumen público.

#### 9.4 Stack tecnológico declarado y contraste requerido

V3 registra: Next.js 16.4.6, React 19.3.1, TypeScript 7.0.2, PostgreSQL, Drizzle ORM, Better Auth, Zod y AI SDK 7. En el repositorio, las versiones declaradas en `package.json` son evidencia interna para ese commit; por sí solas no prueban uso exhaustivo de cada paquete, configuración productiva, disponibilidad del servicio ni compatibilidad de cada ruta.

La regla de publicación es: “dependencia declarada” no equivale a “uso observado”, “integración funcional”, “despliegue” o “conformidad”.

#### 9.5 Arquitectura tripartita declarada por V3

V3 describe tres planos conceptuales:

| Plano declarado | Ejemplos mencionados en V3 | Límite de afirmación |
|---|---|---|
| Discursivo y ciencia abierta | Portal institucional, Zenodo, OSF, tesis/documentación | La presencia de registros no demuestra que todos los procesos estén sincronizados |
| Infraestructura criptográfica | DM-X4, CITEMESH, cifrado híbrido/PQC | Distinguir diseño, código, intercambio real y operación distribuida |
| Metaverso XR y economía | RDM Digital Hub 4D, FairSplit, Nubiwallet, UTAMV | No prueba por sí mismo sensores en vivo, pagos reales ni gemelo territorial conectado |

Esta tripartición se conserva como marco conceptual V3. Se complementa con el inventario técnico del repositorio, pero no sustituye un diagrama desplegado o contratos de integración.

#### 9.6 Afirmaciones funcionales y tratamiento requerido

| Afirmación V3 | Registro de esta enciclopedia | Regla para una publicación defendible |
|---|---|---|
| Isabella AI / TINA / IKES y módulos ORION, SOPHIA, ARGUS, MNEMOS, LUMEN | Arquitectura declarada; se verifican por separado los ficheros que existen en el commit actual | No afirmar ejecución conjunta, memoria persistente ni independencia de proveedor sin pruebas de runtime |
| LATAMV 2.0, C.R.O.W.N. y ClaimGuard | Marco y módulos de gobernanza presentes en documentación/código según sus rutas | No convertir el mapeo conceptual a EU AI Act, GDPR, ISO/IEC 42001 o NIST AI RMF en certificación legal |
| BookPI / MSR v2 | Implementación y pruebas acotadas en el repositorio | No afirmar inmutabilidad absoluta ni anclaje DLT multinodo si no hay anclaje externo y consenso operativo demostrados |
| TPVA v1 / CEV | Contratos y verificadores offline | No afirmar certificado externo jurídicamente vinculante |
| RDM Digital Hub 4D | Diseño y simulación/interfaz según alcance documentado | Sensores, cámaras, telemetría y gemelo vivo requieren fuente de dispositivo, fecha, conectividad, consentimiento y logs |
| TAMV Creator Intelligence / `tamv-pack` | V3 declara 41 habilidades y cita un DOI | Recontar el catálogo en el commit indicado; una firma/hash no prueba que la acción sea segura |
| FairSplit 85/5/10 | Regla declarada por V3 | No afirmar transacciones o distribución real sin evidencia de operación |
| `did:tamv:userId` | Identificador/propuesta propia según V3 | No presentarlo como método DID registrado por W3C |
| PQC | V3 cita Kyber-1024 y Dilithium-87 | Registrar el nombre y la versión exactos del artefacto criptográfico; no inferir conformidad por similitud de nombres |
| “543 Node.js + 12 Python” | Métrica histórica declarada | No equivale al estado de CI del nuevo SHA ni a cobertura total |

#### 9.7 Registros persistentes y publicaciones citadas por V3

Los siguientes identificadores se conservan como datos declarados en la fuente, pendientes de comprobar individualmente tanto la ficha externa como sus metadatos y archivos asociados:

| Registro indicado en V3 | URL estable de consulta | Estado de esta incorporación |
|---|---|---|
| DOI BookPI / CITEMESH: `10.5281/zenodo.19436662` | https://doi.org/10.5281/zenodo.19436662 | Declarado por la fuente; comprobar ficha y contenido |
| DOI Isabella AI: `10.5281/zenodo.20606361` | https://doi.org/10.5281/zenodo.20606361 | Declarado por la fuente; inspeccionar ficha, versión y archivos |
| OSF: `p68bc`; DOI `10.17605/OSF.IO/P68BC` | https://doi.org/10.17605/OSF.IO/P68BC | Declarado por la fuente; revisar proyecto y versión |
| Figshare: `10.6084/m9.figshare.32098846` | https://doi.org/10.6084/m9.figshare.32098846 | Declarado por la fuente; revisar ficha y archivos |
| TAMV Creator Intelligence: `10.5281/zenodo.24259962` | https://doi.org/10.5281/zenodo.24259962 | Declarado por la fuente; revisar ficha, versión y número de habilidades |
| ORCID: `0009-0008-5050-1539` | https://orcid.org/0009-0008-5050-1539 | Se conserva el ID citado; verificar ficha bibliográfica completa |
| ISNI: `0000-0005-3169-9229` | https://isni.org/isni/0000000531699229 | Se conserva el ID citado; adjuntar registro exportado o resultado concluyente |

Una página institucional que reproduce un DOI no sustituye la ficha del registrador. Una ficha DOI existente tampoco prueba por sí sola revisión por pares, validez científica, implementación de software o evaluación independiente.

#### 9.8 Marcos normativos y científicos

V3 cita EU AI Act, GDPR, ISO/IEC 42001, NIST AI RMF, RFC 8785, RFC 3161, Ed25519, LFPDPPP, FAIR, CARE, TRUST, RO-Crate, SPDX y OWASP. La bibliografía puede conservarse como marco de comparación, pero cada relación debe etiquetarse como **cita**, **inspiración conceptual**, **mapeo parcial**, **implementación verificada** o **evaluación independiente de conformidad**.

La presencia de una referencia en una tabla no permite inferir que el sistema satisface un requisito normativo.

#### 9.9 Deslinde de nomenclatura

V3 identifica otros repositorios u obras que usan “TAMV”, incluidos proyectos de visión artificial para impresoras 3D, forks relacionados con webcam, una implementación de KCP/ARQ y TAMV-I Test. Se preserva ese deslinde como afirmación documental del proyecto. Para publicaciones externas, cada repositorio debe enlazarse por URL canónica, autor/organización y descripción vigente, sin inferir relaciones más allá de lo que sus fuentes permiten.

#### 9.10 Registro de discrepancias V3 ↔ repositorio

| Tema | Fuente V3 | Estado del repositorio en el corte auditado | Resolución editorial |
|---|---|---|---|
| Mapa de federaciones | Identidad, memoria, economía, XR, gobernanza/DAO, cognición, educación/PQC | Mapa de referencia distinto: identidad/confianza, conocimiento/investigación, gobernanza/responsabilidad, IA, aprendizaje/academia, economía/participación, territorio/comunidad | Conservar ambas taxonomías; utilizar el capítulo 10 sin equivalencias implícitas |
| HCU | V3 no desarrolla la nueva semilla federativa | Semilla histórica de 6 dominios más perfil sintético de 7 dominios | Ver capítulo 17 y `docs/architecture/hcu-reconciliation.md` |
| Migraciones | 8 migraciones 0001–0008 | Rama de trabajo posterior llega a 0015 | Marcar cifra V3 como snapshot histórico |
| Métricas de pruebas | 543 Node.js y 12 Python | CI posterior no proporciona logs ejecutables del corte actual | No declararlas como resultado vigente de CI |
| Producción | Algunas filas de V3 usan “producción” o “integrado” | Living Testbed y varios gates externos abiertos | Exigir evidencia del entorno y commit por componente |

#### 9.11 Política de citas para uso académico

Antes de reutilizar una afirmación en artículo, solicitud de financiación, presentación institucional o due diligence:

1. Capturar la fuente primaria y su versión exacta.
2. Registrar el SHA del repositorio o la versión del registro.
3. Describir método, entorno y resultado cuando aplique.
4. Separar observaciones, supuestos, estimaciones y declaraciones.
5. Conservar resultados negativos y limitaciones.
6. Citar la ficha oficial; no atribuirle conclusiones que no evalúa.
7. No elevar el estatus epistemológico porque varias páginas repitan un texto de la misma fuente.

**Conclusión:** V3 es una fuente interna importante de la narrativa técnica e institucional de TAMV. Sus datos se conservan, pero sus métricas no se vuelven actuales ni sus declaraciones de madurez se vuelven independientes por incorporarlas a la enciclopedia.

---

## 20.11 Anexo heredado: `10-taxonomia-heptafederada-y-matriz-correspondencia.md`

> Material no canónico conservado íntegro. Los encabezados se desplazaron dos niveles para anidarlo.

### 10. Taxonomía heptafederada dual y matriz de correspondencia

**Versión documental:** 1.0.0  
**Corte:** 2026-12-01  
**Fuentes:** `docs/architecture/federation-reconciliation.md`, edición V3 del DOCX recibido y `docs/encyclopedia/02-arquitectura-heptafederada-y-variantes.md`.

#### 10.1 Por qué existen dos mapas

La fuente V3 contiene una heptafederación declarativa identificada como F01–F07. El repositorio canónico conserva otro mapa de siete áreas elegido para el portado y la estructura funcional actual. Ambas taxonomías tienen siete elementos, pero **la igualdad del número de elementos no prueba identidad de significado, alcance, código, responsabilidades ni implementación**.

La enciclopedia V4 conserva ambas en registros separados. No renombra F01–F07 de V3 para que coincidan por posición con R1–R7 del repositorio. No combina federaciones ni afirma una reconciliación no respaldada por una decisión aprobada.

#### 10.2 Taxonomía declarativa de la fuente V3

| Código fuente V3 | Denominación fuente | Responsabilidad declarada en V3 |
|---|---|---|
| F01 | Identidad Soberana | Credenciales no extractivas, seudónimos y reputación opt-in; menciona IDNVIDA, TAMV ID y `did:tamv:userId` |
| F02 | Memoria Verificable | Evidencia de decisiones, contratos y registros históricos; menciona BookPI, MSR v2, TPVA v1 y árboles Merkle/JCS |
| F03 | Economía y Activos | Transacciones P2P, monetización y microfinanzas; menciona FairSplit, Nubiwallet y TAMV Credits |
| F04 | Experiencias y Gemelos XR | XR, gemelos territoriales 4D y WebXR; menciona RDM Digital Hub y Three.js |
| F05 | Gobernanza y DAO | Evaluación axiológica, control de riesgos y supervisión humana; menciona LATAMV 2.0, C.R.O.W.N. y ClaimGuard |
| F06 | Inteligencia Cognitiva | Orquestación de IA, síntesis documental, moderación y habilidades; menciona Isabella, TINA/IKES y `tamv-pack` |
| F07 | Educación y Resiliencia PQC | Formación, conectividad mesh offline y criptografía poscuántica; menciona UTAMV, CITEMESH, Kyber-1024 y Dilithium-87 |

**Estado:** [DECLARADO, DOCX V3]. Las descripciones son la taxonomía de esa fuente, no prueba de que todas las capacidades se ejecuten integradas o estén desplegadas.

#### 10.3 Mapa de referencia canónico del repositorio

| Código de referencia | Denominación | Núcleo funcional usado por la enciclopedia |
|---|---|---|
| R1 | Identidad y confianza | auth, identifiers, tamv-pass, LGS |
| R2 | Conocimiento e investigación | research, evidence, standard y fuentes |
| R3 | Gobernanza y responsabilidad | governance, LATAMV, decision log y runtime gobernado |
| R4 | Inteligencia artificial | Isabella, intent router, model gateway y native ML |
| R5 | Aprendizaje y academia | UTAMV, Método 4L catalogado, learning lab |
| R6 | Economía y participación | billing, memberships, collaboration y community |
| R7 | Territorio y comunidad | HCU, RDM Digital como iniciativa catalogada, territorio y comunidad |

R1–R7 son etiquetas locales de esta enciclopedia; no se reinterpretan como los códigos F01–F07 de V3.

#### 10.4 Matriz de correspondencia candidata

La columna “candidata” propone por dónde comenzar una revisión funcional. **No constituye una decisión aprobada ni una equivalencia ontológica**.

| Código V3 | Área candidata del repositorio | Relación que podría revisarse | Estado |
|---|---|---|---|
| F01 Identidad Soberana | R1 Identidad y confianza | Credenciales, seudónimos, recuperación y acceso | Candidata parcial; revisar autoridad, alcance de identidad y estatus de `did:tamv:userId` |
| F02 Memoria Verificable | R2 Conocimiento e investigación; R3 Gobernanza y responsabilidad | Procedencia, evidencia, recibos y auditabilidad | Candidata transversal; no reducir memoria histórica a un solo ledger |
| F03 Economía y Activos | R6 Economía y participación | Participación económica, membresías, activos y distribución | Candidata parcial; las operaciones reales requieren evidencia de entorno |
| F04 Experiencias y Gemelos XR | R7 Territorio y comunidad | Datos territoriales, patrimonio, visualización y experiencia espacial | Candidata parcial; XR/4D no demuestra sensores conectados |
| F05 Gobernanza y DAO | R3 Gobernanza y responsabilidad | Políticas, evaluación de riesgo, supervisión, revisión y apelación | Candidata parcial; “DAO” no prueba gobernanza on-chain ni quórum distribuido |
| F06 Inteligencia Cognitiva | R4 Inteligencia artificial | Runtime, recuperación, síntesis, evaluación y control de agentes | Candidata parcial; no presupone ejecución conjunta de todos los módulos V3 |
| F07 Educación y Resiliencia PQC | R5 Aprendizaje y academia; infraestructura transversal de seguridad/identidad | Formación y capacidades de resiliencia criptográfica | Correspondencia partida propuesta; PQC no tiene una federación exclusiva en el mapa local |

#### 10.5 Por qué F07 no puede asignarse automáticamente a R5

La parte “Educación” de F07 es semánticamente próxima a “Aprendizaje y academia”. La parte “Resiliencia PQC” concierne a criptografía, identidad, transporte, gestión de claves y despliegue de infraestructura; atraviesa más de un área. Asignar todo F07 a R5 reduciría indebidamente el alcance de PQC. Crear una octava federación para acomodarlo contradiría el mapa de siete áreas sin una decisión arquitectónica explícita.

La solución documental es registrar dos relaciones candidatas —educación ↔ R5 y resiliencia PQC ↔ controles transversales— y someterlas a aprobación. No se altera el mapa canónico por inferencia.

#### 10.6 Procedimiento para convertir candidatas en decisiones aprobadas

Una correspondencia solo podrá promoverse a `approved` cuando el registro contenga:

1. identificador versionado de ambos mapas y hashes de sus fuentes;
2. responsables de las áreas y autoridad que aprueba;
3. definición de alcance, inclusiones y exclusiones;
4. matriz de conceptos, contratos y datos que pasan entre áreas;
5. tratamiento de responsabilidades compartidas y conflictos;
6. pruebas de adaptadores si el mapeo conlleva integración de software;
7. fecha, justificación, alternativas rechazadas y método de apelación;
8. criterio de reversión y control de versiones.

Hasta entonces, el estado será `candidate-proposed`, no `verified`.

#### 10.7 Relación con HCU

El perfil `federations-v1` de HCU proporciona un dominio de simulación por cada una de las siete áreas R1–R7. Esta relación es directa dentro del perfil de código. No significa que las áreas R1–R7 sean equivalentes a las federaciones homónimas o numeradas en el documento V3. La semántica histórica entre las taxonomías permanece pendiente.

En particular, HCU F6 “Economía y participación” es la sexta área del mapa canónico del repositorio; no debe renombrarse “F03 Economía y Activos” para que coincida con el orden V3.

#### 10.8 Registro de decisión

| Campo | Estado al corte |
|---|---|
| Mapa canónico del repositorio | Determinado para el portado; siete áreas R1–R7 |
| Taxonomía declarativa del DOCX V3 | Preservada como fuente V3 F01–F07 |
| Crosswalk semántico V3 ↔ repositorio | Propuesto, no aprobado |
| Mapeo de seis dominios HCU históricos ↔ siete áreas | Abierto |
| Perfil HCU que cubre las siete áreas del repositorio | Implementado como simulación sintética provisional |
| Interoperabilidad productiva entre federaciones | [NO CONSTA EN FUENTES] hasta prueba de integración y entorno |

**Conclusión:** TAMV conserva una heptafederación como principio, pero la genealogía de mapas no es uniforme. La enciclopedia hace la diferencia auditable, sin fingir que número, etiqueta y código basten para demostrar equivalencia.

---

## 20.12 Anexo heredado: `11-doctrina-verificacion-operativa.md`

> Material no canónico conservado íntegro. Los encabezados se desplazaron dos niveles para anidarlo.

### 11. Doctrina de verificación operativa, promoción de madurez y defensa ante pares

**Versión:** 1.0.0 · **Corte:** 2026-12-01  
**Fuentes internas:** DOCX V3 recibido; `docs/encyclopedia/README.md`; `docs/production/readiness-scorecard.md`; código, contratos, pruebas y gates del PR #89.

#### 11.1 Objeto y principio

La doctrina impide que un documento de arquitectura, un archivo de código, una prueba aislada, un despliegue o una publicación sean tratados como si demostraran lo mismo. Cada afirmación de madurez debe declarar el objeto exacto que se evalúa, versión, entorno y límites.

La doctrina de cinco niveles publicada en V3 se adopta como **escala común de verificación operativa**. Los estados técnicos del repositorio y los de integración federada siguen existiendo como ejes distintos; no se comprimen en una sola etiqueta.

#### 11.2 Cinco niveles de verificación operativa

| Nivel | Nombre | Criterios de entrada | Evidencia mínima | Qué no demuestra |
|---:|---|---|---|---|
| 1 | DECLARADO | Existe una afirmación, intención, modelo, manifiesto o requisito identificable | Fuente, versión, autoría/fecha declarada y límites | Que exista código o que una integración se ejecute |
| 2 | IMPLEMENTADO | Existe el artefacto en el commit indicado | Ruta, SHA, contrato/esquema/código y revisión estática | Que pase pruebas, funcione en su entorno o sea seguro |
| 3 | PROBADO | El comportamiento tiene prueba ejecutable reproducible | Comando, entorno, SHA, resultado, logs y alcance | Que se haya desplegado, cubra toda la superficie o sea científicamente válido |
| 4 | DESPLEGADO | La versión indicada se ejecuta en un entorno identificable | URL/ID de despliegue, commit, configuración, smoke tests y telemetría | Que sea conforme a normas o auditado por terceros |
| 5 | VERIFICADO EXTERNAMENTE | Existe evaluación independiente del alcance relevante | Identidad del tercero, informe firmado/verificable, método, fecha, versión, hallazgos y límites | Que una revisión limitada sea certificación universal ni que siga vigente tras cambios no evaluados |

El nivel se asigna por afirmación y alcance. Una función puede tener pruebas nivel 3 mientras el producto completo no tiene evidencia para ese nivel; el repositorio puede estar implementado sin que la versión candidata tenga un build exitoso.

#### 11.3 Ejes técnicos complementarios

##### Estado del artefacto

- **ESPECIFICADO:** existe contrato, diseño o decisión de arquitectura.
- **IMPLEMENTADO:** existe código o artefacto en el commit.
- **VALIDADO:** una comprobación concreta respalda el comportamiento señalado.
- **INTEGRADO:** se observa comunicación entre componentes bajo un contrato.
- **EN PRODUCCIÓN:** un entorno objetivo se ha comprobado operando.
- **EXTERNO-VERIFICADO:** existe evidencia atribuible a una evaluación independiente.

Son descriptores de estados de artefactos, no una promoción automática. Un módulo puede estar implementado pero no integrado; integrado pero no desplegado; desplegado sin auditoría externa.

##### Estado de federación externa

El registro de repositorios utiliza `catalogued`, `contracted`, `adapter_implemented`, `contract_tested` y `verified`. Describen integración entre sistemas; no son equivalentes a los cinco niveles generales. “Catalogued” no equivale a “implemented”, ni “verified” en un contrato equivale automáticamente a “externally verified” del producto completo.

##### Estado epistemológico de datos

Cada valor se clasifica por naturaleza, por ejemplo: observado/reproducible, derivado por método declarado, declarado por autor, supuesto sintético, provisional, en cuarentena o [NO CONSTA EN FUENTES]. Una medida numérica sintética no se eleva a observación por aparecer en una gráfica ni porque tenga un digest criptográfico.

#### 11.4 Contrato de promoción de nivel

Cada promoción debe emitir un registro con estos campos mínimos:

`claim_id`, `subject`, `version`, `commit_sha`, `environment`, `verification_level`, `evidence_refs[]`, `method`, `result`, `limitations[]`, `reviewer`, `verified_at`, `next_gate`.

##### Reglas obligatorias

1. **Incrementalidad:** una evidencia nueva debe respaldar el nivel nuevo y el mismo objeto/versión.
2. **Reproducibilidad:** los resultados deben poder repetirse con instrucciones y entorno identificados.
3. **No herencia:** un despliegue previo no valida un SHA posterior sin comparar artefactos.
4. **No promoción por bibliografía:** citar un estándar, DOI o biblioteca no acredita conformidad.
5. **No promoción por conteo:** más archivos o más tests no prueban calidad o seguridad por sí mismos.
6. **Evidencia negativa:** fallos, advertencias, cobertura incompleta y limitaciones se conservan.
7. **Independencia:** el autor no puede clasificar su propia afirmación como verificada externamente sin evaluación de tercero.
8. **Caducidad:** un cambio material invalida la aplicabilidad automática de la evidencia anterior.
9. **Integridad:** el hash identifica el artefacto; no demuestra la verdad semántica de su contenido.
10. **Segregación por entorno:** desarrollo, CI, staging y producción se registran como entornos distintos.

#### 11.5 Matriz mínima de evidencias exigibles

| Tipo de afirmación | Evidencia mínima | Evidencia insuficiente por sí sola |
|---|---|---|
| Existe función en código | Ruta y commit reproducibles | Captura o documento de visión |
| Test pasa | Log de test en SHA y entorno definidos | Nombre de un archivo de test |
| API funciona | Contrato, prueba de ruta y respuesta observada | OpenAPI sin ejecución |
| Integración funciona | Prueba de contrato entre extremos, credenciales y entorno identificados | Repositorio catalogado o enlace entre proyectos |
| Sistema está desplegado | Build/deployment ID, URL, smoke test y telemetría | PR abierto o check de Vercel fallido |
| Métrica científica es válida | Procedencia, método, datos, cálculo reproducible y evaluación apropiada | Parámetro sintético o DOI que solo archiva un documento |
| Cumplimiento legal/normativo | Evaluación del alcance y jurisdicción por persona competente | Mapa conceptual a NIST/ISO/EU AI Act/GDPR |
| Verificado externamente | Informe identificable, método y tercero independiente | Declaración del proyecto |

#### 11.6 Estado observado del PR de enciclopedia

En una consulta al PR #89, Meticulous Tests aparecía como éxito y Vercel como fallo asociado a `build-rate-limit`. Las ejecuciones de GitHub Actions reportaron fallos con `runner_id: 0` y pasos vacíos, sin logs accesibles que demostraran que los comandos principales se ejecutaron. Esta observación corresponde al SHA consultado; debe actualizarse contra el SHA candidato de liberación.

Por ello, no se afirma que CI completo haya pasado, que typecheck/build estén aprobados ni que el PR esté desplegado. Las validaciones estructurales del seed se describen como comprobaciones estáticas, no como suite de proyecto ejecutada. Tampoco deben copiarse las 543 pruebas Node.js y 12 pruebas Python reportadas por V3 como resultado actual de CI.

#### 11.7 Defensa ante revisión de pares

Cada capítulo sustantivo debe permitir reconstruir:

- **Proposición:** qué se afirma exactamente.
- **Alcance:** objeto y límites que cubre.
- **Fuente:** evidencia primaria y versión.
- **Método:** cómo se produjo la conclusión.
- **Reproducibilidad:** comando, entorno, datos y resultado cuando aplica.
- **Incertidumbre:** supuestos, variables no calibradas y datos ausentes.
- **Contraevidencia:** discrepancias y fallos conocidos.
- **Revisión:** quién revisó la afirmación y qué independencia tiene.
- **Cambio:** cómo afecta una nueva versión a la validez del resultado.

Una revisión de pares seria requiere facilitar el examen crítico; el título del documento no sustituye la evaluación.

#### 11.8 Texto institucional recomendado

> TAMV Online Network se documenta como un Living Testbed en evolución. La enciclopedia separa diseño, implementación, prueba, despliegue y verificación externa. Cada estado se atribuye a una versión y un alcance concretos. Las simulaciones sintéticas, integraciones catalogadas y mapeos normativos conceptuales no se presentan como operación productiva, calibración empírica ni certificación.

[INTERNO: DOCX V3 y enciclopedia del repositorio; el estado operativo depende del commit y entorno que acompañan cada evidencia.]

---

## 20.13 Anexo heredado: `16-arquitectura-multiuniverso.md`

> Material no canónico conservado íntegro. Los encabezados se desplazaron dos niveles para anidarlo.

### 16. Arquitectura multiuniverso de conocimiento abierto y verificable

**Versión:** 1.0.0  
**Fecha de corte de investigación:** 2026-12-03  
**Estado:** propuesta de arquitectura e implementación incremental; no constituye evidencia de que todas las capas estén desplegadas.  
**Ámbito:** TAMV Online Network, Enciclopedia, HCU, Isabella, BookPI/MSR, LATAMV/CROWN, RDM Digital y repositorios federados relacionados.

#### Resumen ejecutivo

TAMV puede evolucionar hacia un multiuniverso digital operativo si el término describe un sistema federado de espacios de conocimiento, modelos, comunidades, datos y simulaciones que se conectan mediante contratos verificables. No debe confundirse con una afirmación sobre universos físicos, computación cuántica real o una simulación completa de la realidad. La arquitectura defendible es un sistema multicapa, multigrafo y federado, con límites de confianza explícitos, procedencia, control de acceso, interoperabilidad y evaluación empírica.

La unidad central no es una promesa de capacidad, sino una afirmación o artefacto trazable: qué se afirma, quién lo declara, qué fuente lo respalda, qué transformación se aplicó, qué licencia rige su uso, qué pruebas se ejecutaron, qué incertidumbre permanece y qué revisión permitiría cambiar su estado.

La meta pública es que el conocimiento sea localizable, comprensible, reutilizable y cuestionable por investigadores, estudiantes, comunidades y desarrolladores. La apertura debe respetar derechos, consentimiento, privacidad, licencias y autoridad comunitaria; no significa publicar secretos, datos personales ni patrimonio sensible sin permiso.

#### 1. Qué significa «multiuniverso» en términos técnicos

En esta propuesta, cada «universo» es un espacio delimitado por un propósito, un modelo de datos, una política de confianza y una comunidad o sistema custodio. Ejemplos:

- **Universo documental:** enciclopedia, publicaciones, fuentes, notas de investigación y decisiones editoriales.
- **Universo técnico:** repositorios, módulos, dependencias, APIs, versiones, pruebas, artefactos y despliegues.
- **Universo de evidencia:** afirmaciones, citas, datasets, procedencia, revisiones, incertidumbre y conflictos.
- **Universo de gobernanza:** políticas, roles, decisiones, apelaciones, controles y cambios de reglas.
- **Universo territorial:** datos geográficos y comunitarios de Real del Monte y otros territorios, con custodias y licencias específicas.
- **Universo de simulación:** escenarios, parámetros, agentes, ejecuciones, salidas, sensibilidad e intervalos de incertidumbre.
- **Universo federado:** sistemas externos con identidad, APIs, licencias, contratos y niveles de confianza independientes.

La interoperabilidad conecta esos espacios sin borrar sus diferencias. Un grafo común no convierte automáticamente todas las fuentes en confiables, ni un identificador común concede permisos, ni una firma demuestra que el contenido firmado sea científicamente correcto.

#### 2. Fundamentos de investigación y decisiones derivadas

##### 2.1 FAIR, acceso abierto y reutilización responsable

Wilkinson et al. (2016) definen principios para que los datos y metadatos sean encontrables, accesibles, interoperables y reutilizables. FAIR no exige acceso irrestricto al contenido: contempla autenticación y autorización, y permite que los metadatos sigan disponibles cuando un dato debe restringirse. Por ello, TAMV debe separar descubrimiento público, condiciones de acceso y derecho de reutilización.

Aplicación: cada recurso debe tener identificador estable cuando proceda, metadatos ricos, licencia explícita, relaciones tipadas, procedencia y una ruta de acceso documentada. Si el contenido no es público, deben seguir siendo visibles sus metadatos permitidos y el procedimiento legítimo para solicitar acceso.

Referencia: Wilkinson et al. (2016), *The FAIR Guiding Principles*.

##### 2.2 CARE y autoridad comunitaria

Carroll et al. (2021) explican que CARE complementa FAIR al atender beneficio colectivo, autoridad para controlar, responsabilidad y ética. Una infraestructura latinoamericana no debe convertir la apertura técnica en apropiación automática de conocimiento comunitario o indígena.

Aplicación: documentar quién tiene autoridad para autorizar la publicación, qué consentimiento existe, qué restricciones culturales aplican, cómo se comparte el beneficio y cómo se solicita corrección o retiro. La comunidad debe poder limitar usos secundarios legítimamente, incluso si un recurso tiene metadatos públicos.

Referencia: Carroll et al. (2021), *Operationalizing the CARE and FAIR Principles*.

##### 2.3 Paquetes de investigación y procedencia

RO-Crate ofrece un modelo práctico para describir un paquete de investigación mediante metadatos JSON-LD y relaciones entre archivos, personas, organizaciones, licencias, workflows y resultados. El formato facilita intercambio y descubrimiento, pero no vuelve reproducible un experimento si faltan datos, dependencias, instrucciones o el entorno necesario.

Aplicación: publicar paquetes de investigación que incluyan fuente, versión, datos permitidos, código, dependencias, instrucciones, resultados y manifiesto de hashes. Asociar cada ejecución con el commit, configuración y artefactos usados; ejecutar el paquete en un entorno limpio cuando sea viable.

Referencia: Soiland-Reyes et al. (2021), *Packaging research artefacts with RO-Crate*.

##### 2.4 Validación de simulaciones

Collins, Koehler y Lynch (2024) describen métodos de apoyo a la validación de modelos basados en agentes, incluidos análisis de datos, comparación con datos empíricos, muestreo, análisis de sensibilidad, visualización, trazas causales y revisión por personas. No existe un único método que pruebe la validez de todo modelo para todo uso.

Aplicación: cada simulación HCU debe declarar propósito, sistema representado, límites, supuestos, variables, fuente de datos, calibración, métodos de validación, sensibilidad, versión del código y resultados. La geometría 3D y la apariencia inmersiva son formas de visualización; no son evidencia de causalidad ni de capacidad predictiva.

Referencia: Collins et al. (2024), *Methods That Support the Validation of Agent-Based Models*.

##### 2.5 Repositorios confiables y sostenibilidad

Los principios TRUST para repositorios (Lin et al., 2020) subrayan transparencia, responsabilidad, enfoque de usuario, sostenibilidad y tecnología. La sostenibilidad requiere mantenimiento, preservación, documentación, gestión de costes y responsabilidades claras; no se deduce del volumen de información ni de una suscripción.

Referencia: Lin et al. (2020), *The TRUST Principles for digital repositories*.

#### 3. Arquitectura lógica propuesta

La arquitectura se compone de capas con contratos explícitos. La implementación real debe declarar por capa qué existe, qué está probado y qué continúa pendiente.

| Capa | Objetos principales | Contrato verificable | Estado de partida / límite |
|---|---|---|---|
| 1. Publicación | Páginas, capítulos, datasets, medios, traducciones. | URI estable, licencia, metadatos, versión y enlaces de fuente. | La enciclopedia y varias superficies públicas existen en el repositorio; su publicación en producción requiere verificar el despliegue. |
| 2. Evidencia | Afirmaciones, citas, documentos, observaciones, revisiones. | Fuente, fecha, custodio, estado, alcance y limitaciones. | Hay registros documentales; deben reconciliarse con cada commit y ampliarse con fuentes nuevas. |
| 3. Grafo HCU | Dominios, átomos, aristas, relaciones y filtros. | Esquema versionado, tipos de relación, procedencia y reglas de consulta. | Existe visualización y modelo de grafo; la correspondencia entre taxonomías y la validez de hipótesis requiere decisiones y pruebas. |
| 4. Artefactos reproducibles | Código, datos permitidos, entorno, ejecución y salida. | Paquete exportable, hash, versiones, instrucciones y resultado repetible. | Propuesta de expansión; no asumir que todos los experimentos tienen paquetes reproducibles. |
| 5. Gobernanza | Políticas, decisiones, roles, aprobaciones, apelaciones. | Identidad del actor, política versionada, decisión y registro auditable. | Contratos y módulos parciales documentados; aplicación universal y despliegue deben probarse. |
| 6. Federación | Repositorios, APIs, identidades, catálogos remotos. | Contrato por servicio, scopes, límites, timeout y evidencia de salud. | El inventario de repositorios no prueba que sus runtimes estén integrados. |
| 7. Simulación y gemelos digitales | Estado, agentes, parámetros, escenarios y resultados. | Validación para propósito, sensibilidad, incertidumbre y reproducción. | Solo debe denominarse gemelo digital operacional cuando exista vínculo medido con el sistema real, sincronización y validación. |
| 8. Participación y sostenibilidad | Contribuciones, membresías, costes, decisiones y beneficios. | Reglas públicas, privacidad, costes medidos y métricas de servicio. | La propuesta de membresías no prueba ingresos ni sostenibilidad conseguida. |

##### 3.1 Modelo mínimo de conocimiento

Todo objeto debe tener, según corresponda:

- `id`: identificador estable o URI.
- `type`: tipo controlado (afirmación, fuente, artefacto, dataset, ejecución, política, entidad o relación).
- `title`, `description`, `language`: metadatos legibles.
- `createdAt`, `updatedAt`, `version`: fechas y versión.
- `license` y `accessPolicy`: licencia de reutilización y reglas de acceso separadas.
- `provenance`: fuente, creador declarado, proceso de transformación y artefactos antecesores.
- `evidenceStatus`: estado de evidencia delimitado y explicación.
- `integrity`: digest del contenido canónico y algoritmo.
- `relations`: relaciones tipadas con otros objetos.
- `review`: revisores, método, alcance, fecha y resultado, si existen.
- `limitations`: incertidumbres, datos ausentes y condiciones de validez.

No todos los objetos deben tener todos los campos; el perfil de cada tipo define cuáles son obligatorios. No se debe rellenar información desconocida con inferencias presentadas como hechos.

##### 3.2 Relaciones tipadas del grafo

Evitar enlaces genéricos cuando se conoce la semántica. El esquema inicial debe distinguir, al menos:

- `cites`: una publicación cita una fuente.
- `derivedFrom`: un artefacto se obtuvo de otro mediante un proceso.
- `implements`: un módulo implementa un requisito o contrato.
- `testedBy`: un requisito o artefacto cuenta con una prueba identificable.
- `deployedAs`: un commit se asocia a un despliegue con evidencia.
- `contradicts`: una afirmación contradice otra bajo un alcance explícito.
- `supersedes`: una versión reemplaza formalmente a otra.
- `governedBy`: un objeto está sujeto a una política.
- `derivedInRun`: un resultado se produjo en una ejecución concreta.
- `authorizedBy`: una publicación o reutilización fue autorizada por una entidad con autoridad documentada.

Las relaciones necesitan fuente y fecha cuando se trate de afirmaciones de conocimiento. Un enlace no debe crear confianza transitiva automática: si A cita B y B cita C, eso no significa que A haya verificado C.

#### 4. Regla de estado de evidencia

TAMV debe conservar la distinción explícita entre visión, documentación, código, prueba, despliegue y validación externa. Una máquina de estados mínima:

- **Propuesto:** idea, objetivo o hipótesis sin contrato aprobado.
- **Especificado:** requisitos y comportamiento esperados documentados.
- **Implementado:** código o contenido existe en un commit identificable.
- **Probado:** pruebas concretas se ejecutaron y su resultado se conservó.
- **Desplegado:** un entorno accesible sirve el commit o artefacto identificado.
- **Validado externamente:** una entidad independiente evaluó un alcance, método y resultado definidos.

La progresión no es automática. Una prueba puede fallar; un despliegue puede quedar obsoleto; una revisión externa puede tener alcance limitado. Un estado debe poder regresar a «bloqueado», «fallido», «desactualizado» o «retirado» sin borrar el historial.

#### 5. Integridad criptográfica: qué prueba y qué no

Una función hash permite detectar cambios respecto de un digest de referencia bajo sus supuestos criptográficos. Una firma puede vincular una clave a un mensaje firmado; un árbol de Merkle puede demostrar inclusión respecto de una raíz. Ninguna de estas técnicas demuestra por sí sola que una afirmación sea verdadera, que el autor tenga competencia, que la fecha sea confiable o que un experimento sea reproducible.

Por tanto, el ledger de eventos debe conservar el evento canónico, actor/identidad verificada, versión de política, digest, relación con el evento anterior, resultado de la operación y referencias a las pruebas. Los checkpoints deben ser verificables de forma independiente. El sistema debe probar manipulación, repetición, pérdida de conexión, reintentos, duplicados, restauración y discrepancias entre el ledger y el estado de negocio.

No desplegar una blockchain solo por usar la palabra «multiuniverso». Primero demostrar la necesidad frente a una base de datos transaccional, registro append-only, controles de acceso y checkpoints firmados. Añadir consenso distribuido solo si existe una amenaza y una gobernanza que lo requieran.

#### 6. Privacidad, acceso y publicación mundial

El principio editorial recomendado es máxima apertura compatible con derechos y seguridad:

- **Público por defecto** para documentación propia aprobada, software con licencia compatible, metadatos y resultados no sensibles.
- **Acceso condicionado** para datos personales, material comunitario sensible, expedientes sujetos a consentimiento o recursos con restricciones legales.
- **Privado** para secretos, credenciales, datos de autenticación, información de seguridad explotable y borradores cuya publicación no esté autorizada.
- Cada contribución externa debe registrar licencia, atribución, condiciones de redistribución y si el autor autorizó publicar el texto completo.
- Los resúmenes de obras ajenas no deben reemplazar el texto protegido; publicar enlaces, metadatos permitidos y síntesis originales con citas.
- Mantener mecanismo de corrección, solicitud de retiro y revisión de derechos, con preservación del registro de que una versión existió cuando sea legal y éticamente apropiado.

La membresía puede financiar hosting, curaduría, traducción, revisión, soporte y herramientas avanzadas; no debe convertirse en un mecanismo para ocultar el corpus público que ya se declara abierto. La privacidad y los derechos no se compran ni se anulan con un plan de pago.

#### 7. Incorporación de información externa

La ingesta de conocimiento debe funcionar como un pipeline controlado:

1. **Descubrir:** localizar literatura, normas, datasets, repositorios y casos de uso.
2. **Identificar:** resolver DOI, URL canónica, autores, fecha, versión y licencia.
3. **Deduplicar:** comparar DOI, título normalizado, autores, versión y contenido; conservar los alias y conflictos.
4. **Examinar derechos:** determinar si puede publicarse el texto, solo sus metadatos, un resumen o un enlace.
5. **Extraer:** separar citas literales, síntesis, resultados, método, limitaciones y preguntas no resueltas.
6. **Evaluar:** registrar diseño del estudio, contexto, calidad pertinente, sesgos y límites de generalización.
7. **Relacionar:** vincular fuentes a afirmaciones, componentes, requisitos, decisiones y pruebas.
8. **Proponer integración:** cada hallazgo genera una recomendación con prioridad, impacto, coste, riesgo, responsable y criterio de aceptación.
9. **Revisar:** revisión editorial/técnica y, cuando corresponda, revisión comunitaria.
10. **Publicar y versionar:** conservar el paquete de fuentes y el commit de la edición; no afirmar que el hallazgo está implementado hasta enlazar código y pruebas.

##### Registro de una fuente

Cada fuente debe conservar título original, autores según el registro editorial, año, venue, DOI/URL, fecha de consulta, disponibilidad de texto completo, licencia conocida, tipo de publicación, método, resultado relevante, limitaciones, tema TAMV, afirmaciones relacionadas y estado de revisión. Un resultado de búsqueda automática es una pista, no una fuente validada.

#### 8. Plan de implementación por fases

##### Fase 0 — Inventario y preservación

- Reconciliar la enciclopedia, registros JSON, bibliografía local, artefactos Zenodo/Figshare/OSF, repositorios relacionados y resultados de investigación.
- Mantener manifiestos de archivos y procedencia; no copiar repositorios completos a ciegas ni duplicar secretos, binarios innecesarios o contenido de terceros.
- Revisar licencias por artefacto, incluyendo código, datos, imágenes, vídeos, fuentes y dependencias.
- **Resultado de aceptación:** inventario con estado, responsable, licencia, versión, enlace, relación con TAMV y brechas.

##### Fase 1 — Portal público de conocimiento

- Mantener el lector de enciclopedia, navegación por capítulos, búsqueda y enlaces de fuente.
- Publicar metadatos de las fuentes, metodología de revisión, fecha de corte, limitaciones y registro de cambios.
- Añadir exportaciones abiertas derivadas de una fuente canónica: JSON, BibTeX/RIS y paquetes de investigación cuando proceda.
- **Resultado de aceptación:** prueba automatizada de enlaces, esquemas, referencias, licencias declaradas y correspondencia de capítulos.

##### Fase 2 — Grafo de evidencia navegable

- Modelar nodos y relaciones tipadas; incluir afirmaciones contradictorias y fuentes que no se pudieron verificar.
- Cada nodo muestra procedencia, estado, licencia y relaciones; el usuario puede recorrer «afirmación → fuente → requisito → código → prueba → despliegue».
- **Resultado de aceptación:** API/consulta reproducible, exportación, pruebas de integridad y límites de acceso.
- No confundir el HCU visual con un grafo de conocimiento completo hasta que su esquema y persistencia se hayan implementado.

##### Fase 3 — Laboratorio de experimentos reproducibles

- Versionar datasets permitidos, código, entorno, semillas aleatorias, parámetros, outputs y método.
- Generar paquetes RO-Crate o perfil equivalente y asociarlos a commit/digest.
- Ejecutar pruebas limpias en CI y publicar resultados con límites y archivos de salida.
- **Resultado de aceptación:** un tercero puede repetir un experimento con instrucciones publicadas y comparar outputs bajo tolerancias explícitas.

##### Fase 4 — Simulación HCU y gemelos digitales

- Definir qué sistema real representa cada modelo, quién custodia los datos, frecuencia de actualización y finalidad.
- Añadir calibración, validación empírica cuando sea posible, análisis de sensibilidad, escenarios extremos y cuantificación de incertidumbre.
- Etiquetar claramente datos observados, hipótesis, valores sintéticos y simulaciones.
- **Resultado de aceptación:** informe de validación reproducible y decisión de aptitud para un propósito acotado.
- Si no hay enlace medido y continuo con el sistema real, denominarlo modelo/simulador, no gemelo digital operativo.

##### Fase 5 — Federación gradual

- Empezar con catálogos y adaptadores de solo lectura.
- Definir contratos OpenAPI/versiones, identidad de emisor, scopes, timeout, idempotencia, límites de tasa, errores y observabilidad.
- Verificar cada runtime remoto de forma independiente; un registro de repositorios no demuestra salud del servicio.
- **Resultado de aceptación:** pruebas de contrato y smoke tests por entorno, con registros por commit y endpoints reales.

##### Fase 6 — Gobernanza comunitaria y sostenibilidad

- Definir quién propone, revisa, aprueba, ejecuta, apela y audita; publicar el proceso y sus conflictos de interés.
- Medir coste de infraestructura, mantenimiento, moderación, traducción, curaduría y soporte antes de fijar metas de sostenibilidad.
- Publicar métricas de uso y calidad con denominadores, ventanas temporales y metodología.
- **Resultado de aceptación:** costes medidos, políticas públicas, mecanismo de apelación y reporte de sostenibilidad sin prometer ingresos no realizados.

#### 9. Métricas verificables

| Área | Indicador | Definición exigida |
|---|---|---|
| Cobertura de procedencia | Porcentaje de afirmaciones públicas con fuente trazable | Numerador, denominador, exclusiones y corte temporal publicados. |
| Reutilización | Porcentaje de artefactos con licencia clara | No contar como reutilizable un recurso con licencia ausente o ambigua. |
| Reproducibilidad | Experimentos repetidos con éxito | Identificar versión, entorno, tolerancia y logs de cada repetición. |
| Calidad bibliográfica | Referencias cotejadas con registro primario | Separar DOI verificado, metadatos discrepantes y no encontrado. |
| Interoperabilidad | Integraciones con pruebas de contrato pasando | Medir servicios probados, no repositorios catalogados. |
| Seguridad | Hallazgos por severidad y tiempo de resolución | Incluir alcance de escaneo, falsos positivos y estado de cada hallazgo. |
| Accesibilidad | Flujos críticos conformes con criterios definidos | Registrar herramientas, pruebas manuales y excepciones. |
| Participación | Contribuciones con revisión y respuesta | Publicar definición de contribución y ventana temporal. |
| Sostenibilidad | Coste mensual medido por servicio | Distinguir coste real, proyección e ingreso efectivamente cobrado. |
| Impacto | Uso/beneficio documentado con método | No atribuir causalidad a visitas, seguidores o descargas sin diseño de evaluación. |

No asignar un porcentaje global de avance al «multiuniverso» sin definir componentes, ponderaciones, evidencia y fecha de corte. Los estados de cada componente deben poder inspeccionarse por separado.

#### 10. Riesgos y mitigaciones

- **Sobrecarga conceptual:** demasiados nombres para la misma función. *Mitigación:* glosario, taxonomía canónica y ADR para cambios.
- **Duplicación de fuentes:** copias divergentes. *Mitigación:* fuente canónica, manifiestos y pruebas de sincronización.
- **Falsa confianza criptográfica:** asumir que una firma prueba la verdad. *Mitigación:* mostrar por separado autenticidad, integridad, procedencia y calidad de evidencia.
- **Apertura perjudicial:** publicar datos sin consentimiento o licencia. *Mitigación:* revisión de derechos, CARE, controles de acceso y mecanismo de retiro.
- **Simulación persuasiva pero inválida:** visualizaciones inmersivas que sugieren causalidad. *Mitigación:* exponer supuestos, datos, incertidumbre y validación.
- **Federación nominal:** lista de repositorios presentada como red operativa. *Mitigación:* contratos y pruebas por servicio.
- **Dependencia de proveedores:** herramientas externas sin exportación. *Mitigación:* formatos abiertos, copias versionadas y plan de salida.
- **Crecimiento sin mantenimiento:** volumen de información sin curaduría. *Mitigación:* propietarios de módulos, política de revisión y presupuesto.
- **Afirmaciones infladas:** confundir propuesto con producción. *Mitigación:* máquina de estados de evidencia y gates de liberación.

#### 11. Criterios de aceptación para la siguiente etapa

La arquitectura no debe declararse operacional hasta que existan, al menos:

- [ ] Un esquema versionado para recursos y relaciones de evidencia.
- [ ] Un inventario deduplicado de repositorios y artefactos con licencias y estado.
- [ ] Una exportación pública verificable del catálogo y metadatos permitidos.
- [ ] Pruebas que validen las relaciones entre fuentes, afirmaciones, capítulos y rutas.
- [ ] Una demostración reproducible que incluya código, datos permitidos, entorno, instrucciones y salida.
- [ ] Un modelo de amenazas y pruebas negativas de autorización para recursos protegidos.
- [ ] Un informe de validación del simulador HCU, con incertidumbre y propósito delimitado.
- [ ] Pruebas de contrato por cada integración federada activa.
- [ ] Evidencia de despliegue ligada a commit, fecha y entorno.
- [ ] Revisión editorial de citas y licencias, más revisión comunitaria cuando corresponda.

#### 12. Bibliografía semilla

- Carroll, S. R., Herczog, E., Hudson, M., Russell, K., & Stall, S. (2021). Operationalizing the CARE and FAIR Principles for Indigenous data futures. *Scientific Data, 8*, 108. https://doi.org/10.1038/s41597-021-00892-0
- Collins, A. J., Koehler, M., & Lynch, C. J. (2024). Methods That Support the Validation of Agent-Based Models: An Overview and Discussion. *Journal of Artificial Societies and Social Simulation, 27*(1), 11. https://doi.org/10.18564/jasss.5258
- Lin, D. et al. (2020). The TRUST Principles for digital repositories. *Scientific Data, 7*, 144. https://doi.org/10.1038/s41597-020-0486-7
- Soiland-Reyes, S. et al. (2021). Packaging research artefacts with RO-Crate. *Data Science, 4*(2), 97–138. https://doi.org/10.3233/DS-210053
- Wilkinson, M. D. et al. (2016). The FAIR Guiding Principles for scientific data management and stewardship. *Scientific Data, 3*, 160018. https://doi.org/10.1038/sdata.2016.18
- Page, M. J. et al. (2021). The PRISMA 2020 statement: an updated guideline for reporting systematic reviews. *BMJ, 372*, n71. https://doi.org/10.1136/bmj.n71

La bibliografía es una selección inicial, no una revisión sistemática ni un aval a TAMV. Antes de una publicación académica formal deben verificarse metadatos editoriales, licencias, citas en el texto y pertinencia de cada fuente.

#### 13. Estado de esta propuesta

Este capítulo integra evidencia de investigación externa con requisitos de arquitectura y pruebas futuras. No afirma que TAMV ya tenga un grafo federado universal, un gemelo digital validado, una plataforma de experimentos reproducibles, una identidad federada completa ni una red de consenso distribuida. Cada capacidad debe acreditarse por código, pruebas, despliegue y, cuando corresponda, evaluación independiente.

#### 16.14 Aplicación al repositorio actual

La propuesta anterior no se implementa sola. Esta tabla conecta cada capa con artefactos observables del repositorio y declara el estado que corresponde a este corte. Ninguna fila se eleva a «desplegado» o «validado externamente» sin la evidencia específica.

| Capa propuesta | Artefactos observables en este repositorio | Estado en este corte | Brecha principal |
|---|---|---|---|
| Publicación | `app/enciclopedia/`, `docs/encyclopedia/`, `README.md`, `docs/README.md` | Código y contenido versionados; el sitio público sirve un SHA distinto al de esta edición | Verificar despliegue del commit que contiene la edición ampliada |
| Evidencia | `docs/encyclopedia/evidence/source-register.json`, `claims-register.json`, `docs/production/deployment-verification.json` | Registros estructurados y evidencia de despliegue puntual | Ampliar claims, reconciliar fuentes y repetir la verificación por SHA |
| Grafo HCU | `data/seed/hcu-graph.json`, `lib/hcu/`, `app/api/v1/hcu/*`, `components/hcu-*` | Semilla histórica con 6 dominios, 26 átomos y 8 hiperaristas; endpoints y visualización | Correspondencia con las siete áreas y validación empírica siguen abiertas |
| Artefactos reproducibles | `scripts/verify-deployment.mjs`, `scripts/build-isabella-corpus.mjs`, `docs/specs/tpva-test-vectors/` | Verificadores y vectores locales; no hay paquete RO-Crate | Falta un paquete de investigación exportable y repetido en entorno limpio |
| Gobernanza | `lib/governance/`, `docs/governance/latamv-v2-specification.md`, `docs/security/release-gates.md` | Contratos y evaluadores parciales | Aplicación obligatoria por ruta y pruebas negativas no generalizadas |
| Federación | `lib/ecosystem/`, `app/api/v1/ecosystem/`, `docs/architecture/ecosystem-federation-v1.md` | Catálogo y adaptador de metadatos | Salud de runtimes externos y contratos por servicio no verificados |
| Simulación y gemelos digitales | `lib/hcu/`, `app/api/v1/hcu/simulate/`, `docs/architecture/hcu-observatory-v2.md` | Simulador y observatorio descriptivo | Sin calibración empírica ni vínculo continuo con un sistema real |
| Participación y sostenibilidad | `app/api/billing/*`, `lib/billing/`, `docs/legal/`, `public-access-and-sustainability.md` | Código y documentación de membresías | Cobro productivo, conciliación y aprobaciones legales no demostrados |

##### 16.15 Regla de promoción de esta arquitectura

Para pasar de «propuesta» a «operacional», cada capa debe presentar: un contrato versionado, una implementación identificable por commit, pruebas reproducidas con su salida, un entorno de despliegue identificado y una revisión de límites. La ausencia de cualquiera de esos elementos mantiene la capa en estado especificado o implementado, nunca en producción validada.

Esta regla se aplica también a la propia enciclopedia: la edición 0.5.0 puede declarar que incorpora el capítulo 16 y que sus enlaces y registros pasan las pruebas documentales, pero no puede declarar que el multiuniverso esté desplegado ni que la arquitectura haya sido evaluada por un tercero.
