# 01. Taxonomía general del ecosistema TAMV Online Network

## 1.1 Definición operativa

En el corpus actual, **TAMV Online Network** se presenta como una plataforma en evolución para investigación, colaboración, gobernanza y preservación de evidencia digital. [INTERNO, I-01]

La enciclopedia utiliza “ecosistema TAMV” para designar el conjunto formado por:

1. la aplicación principal de este repositorio;
2. sus módulos y runtimes internos;
3. los artefactos auxiliares `tamv-msr` y `govcard_unified`;
4. la superficie institucional estática `WEBINSTITUCIONAL-TAMVONLINE`;
5. repositorios externos catalogados mediante el contrato de federación;
6. documentación, investigación y evidencia asociada.

La existencia de una relación en el catálogo no implica integración de runtime. [INTERNO, I-04, I-17]

## 1.2 Arquitectura tripartita declarada por la fuente V3

La fuente V3 formula el ecosistema en tres planos conceptuales: (1) discurso e investigación/ciencia abierta; (2) infraestructura criptográfica; (3) metaverso XR y economía territorial. Esta tripartición es un marco de organización declarado por la fuente, no una afirmación de que cada plano esté conectado o desplegado como unidad operativa. Los componentes y sus límites verificables se registran individualmente en los capítulos 03, 09 y 12.

## 1.3 Taxonomía funcional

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

### Límite importante

Este mapa es el **mapa canónico del repositorio para el portado actual**, no una prueba de que todos los documentos históricos de TAMV hayan utilizado las mismas siete categorías. El propio registro de reconciliación conserva seis mapas históricos incompatibles. [INTERNO, I-03]

## 1.3 Capas de conocimiento

El ecosistema se organiza en cinco capas epistemológicas:

### Capa A — Fuente primaria de proyecto

Código, pruebas, migraciones, OpenAPI, esquemas, archivos de datos y contratos.

**Valor:** mayor prioridad para determinar comportamiento actual.

### Capa B — Documentación normativa interna

Contratos, políticas, runbooks, arquitectura y reglas de liberación.

**Valor:** define intención y límites, pero no sustituye evidencia de ejecución.

### Capa C — Registro histórico

Auditorías fechadas, snapshots, informes de portado y documentación de ramas antiguas.

**Valor:** conserva trazabilidad temporal.

### Capa D — Investigación externa

Artículos, marcos, normas, bibliotecas y estándares.

**Valor:** fundamenta conceptos, no prueba automáticamente el cumplimiento de TAMV.

### Capa E — Declaración/roadmap

Propuestas, objetivos, experimentos, roadmaps y catálogos de ideas.

**Valor:** evidencia de intención; no de disponibilidad.

## 1.4 Relación núcleo ↔ subproyecto

La relación correcta es:

**catálogo → contrato → adaptador → prueba de integración → despliegue verificado**

El registro de ecosistema define estos estados. [INTERNO, I-17]

No debe transformarse una línea directa en:

**catálogo → integración automática**

## 1.5 Soberanía digital como línea conceptual

La investigación interna relaciona TAMV con soberanía digital, infraestructura comunitaria, ciencia abierta, gobernanza territorial y autonomía tecnológica. [INTERNO, I-14]

La literatura localizada sostiene que soberanía digital no equivale simplemente a poseer infraestructura; también involucra autoridad, datos, gobernanza y relaciones de dependencia. [EXTERNO: https://doi.org/10.16921/chasqui.v1i149.4628; https://doi.org/10.1038/s41597-020-0486-7]

Por tanto:

> “TAMV es soberano” no debe presentarse como un hecho externo certificado.

La formulación admisible es:

> “TAMV define una línea de trabajo orientada a soberanía digital, con mecanismos documentados de gobernanza, procedencia y aislamiento; el grado de soberanía operativa debe evaluarse por entorno y evidencia.”

## 1.6 Territorio

Las fuentes del proyecto sitúan el ecosistema en Real del Monte / Mineral del Monte, Hidalgo, México, y describen RDM Digital como una línea territorial. [INTERNO, I-14, I-03]

**[NO CONSTA EN FUENTES]** una sincronización en tiempo real de sensores, cámaras o un gemelo 4D operativo conectado al repositorio principal.

La interfaz de soberanía declara explícitamente que no existe un feed público BookPI conectado y que el catálogo no certifica servicios conectados. [INTERNO, I-24]

## 1.7 Investigación y ciencia abierta

El repositorio trata la procedencia y los identificadores persistentes como elementos de publicación y trazabilidad. La evidencia editorial interna recomienda usar DOI, ORCID, ROR, FAIR, CARE, TRUST y procedencia reproducible como marcos complementarios. [INTERNO, I-14]

La literatura externa respalda FAIR como principios de gestión y reutilización de datos, CARE como marco de gobierno de datos indígenas y TRUST como principios para repositorios confiables. Ninguno de ellos certifica la implementación de TAMV. [EXTERNO]

## 1.8 Gobernanza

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

## 1.9 Metadatos y descubrimiento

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

## 1.10 Taxonomía de afirmaciones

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

