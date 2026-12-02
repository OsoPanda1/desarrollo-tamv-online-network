# 00. Prefacio institucional y metodología de compilación

## 0.1 Propósito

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

## 0.2 Corpus auditado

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

## 0.3 Fuente V3 incorporada en esta edición

Se incorporó el archivo aportado `Enciclopedia_Conocimiento_Nativo_TAMV_Online_Network_V3_Canonica.docx`, 15 páginas, versión declarada V3.0, diciembre de 2026. SHA-256 del archivo recibido: `d6318c4bc3c8a4849512802a98af9f8937a529df15b95ae74acd9b34fe076284`. El commit de origen del DOCX [NO CONSTA EN FUENTES]. Sus métricas de ingeniería, pruebas y migraciones se conservan en `09-auditoria-fuente-v3-y-registro-afirmaciones.md` como declaraciones históricas hasta que se localice el corte que las generó.

La fuente contiene una taxonomía de federaciones distinta del mapa canónico local. Ambas se conservan; la matriz candidata del capítulo 10 no se considera decisión de mapeo aprobada.

## 0.4 Fuentes internas utilizadas

### I-01 — README
`README.md`: entrada del repositorio, límites de estado, mapa de código y enlaces a contratos principales.

### I-02 — Índice documental
`docs/README.md`: jerarquía de autoridad y convenciones de mantenimiento.

### I-03 — Reconciliación de federaciones
`docs/architecture/federation-reconciliation.md`: mapa heptafederado vigente del portado y seis variantes históricas.

### I-04 — Contrato de federación del ecosistema
`docs/architecture/ecosystem-federation-v1.md`: inventario de repositorios relacionados, estados de integración y reglas de interoperabilidad.

### I-05 — Referencia técnica
`docs/overview/technical-reference.md`: módulos, arquitectura, APIs, seguridad, operaciones y limitaciones.

### I-06 — Reconciliación HCU
`docs/architecture/hcu-reconciliation.md`: relación entre el hub HCU histórico y el modelo HCU del repositorio.

### I-07 — Unificación operacional
`docs/governance/operational-unification.md`: decisiones sobre evidencia, no interoperabilidad automática y estado de capacidades.

### I-08 — Capacidades adoptadas
`docs/production/adopted-capabilities.md`: qué capacidades fueron trasladadas desde materiales analizados y qué fue rechazado.

### I-09 — Readiness
`docs/production/readiness-scorecard.md`: marcador reproducible de preparación; no sustituye la evidencia de ejecución.

### I-10 — Investigaciones abiertas
`docs/research/open-investigations-register.md`: protocolo G0–G6, estados de madurez y reglas de no sobreafirmación.

### I-11 — Inventario de compatibilidad
`docs/research/TAMV-REPOSITORY-COMPATIBILITY-INVENTORY-v1.md`: repositorios vinculados, compatibilidad, licencias y límites de integración.

### I-12 — Manifest del runtime web
`package.json`: versión, package manager, runtime y dependencias JS/TS declaradas.

### I-13 — Runtime Python auxiliar
`tamv-msr/requirements.txt` y `requirements-dev.txt`: dependencias de la implementación Python auxiliar.

### I-14 — Evidencia editorial
`docs/research/SECTION_EVIDENCE_AND_CITATIONS.md`: reglas de procedencia editorial y referencias externas.

### I-15 — Piloto de colaboración
`docs/collaboration/piloto.md`: estados declarados de proyectos del seed de colaboración.

### I-16 — Migraciones
`migrations/*.sql` y `docs/database/migrations.md`: esquema versionado y límites sobre aplicación de cambios.

### I-17 — Registro de ecosistema
`lib/ecosystem/registry.ts`: catálogo programático y estados `catalogued`, `contracted`, `adapter_implemented`, `verified`.

### I-18 — MSR
`lib/msr/`, `lib/msr/v2/`, `docs/architecture/msr-v2.md` y `tamv-msr/`: recibos, ledger, pruebas Merkle y rutas auxiliares.

### I-19 — Isabella
`lib/isabella/`, `lib/isabella-agent.ts`, `docs/architecture/isabella-native-ml-runtime.md`: runtime Isabella, modelos, herramientas y límites.

### I-20 — Gobernanza
`lib/governance/`, `docs/governance/`: runtime gobernado, políticas, decisiones y evidencia.

### I-21 — HCU
`lib/hcu/`, `data/seed/hcu-graph.json`, `components/hcu/`: modelo y semilla HCU.

### I-22 — Superficie soberana
`components/tamv-sovereign-console.tsx`: representación pública del corazón heptafederado y advertencias explícitas de integración.

## 0.4 Fuentes externas y académicas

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

## 0.5 Convención de atribución

Cada afirmación relevante debe poder reducirse a esta forma:

**Afirmación → fuente → clase de fuente → estado de madurez → limitación.**

Ejemplo:

> “El repositorio usa un modelo heptafederado.”  
> **Fuente:** `docs/architecture/federation-reconciliation.md` + código de interfaz pública.  
> **Clase:** [INTERNO]/[DECLARADO].  
> **Estado:** ESPECIFICADO e IMPLEMENTADO como representación pública.  
> **Limitación:** el mapa fue elegido como canónico para el portado y no demuestra que sea el único mapa histórico de TAMV.

## 0.6 Regla de ausencia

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



## Memoria autoral e histórica

La enciclopedia incorpora el capítulo [13. Éxodo Brutal — Manifiesto de TAMV Online Network para Latinoamérica](13-exodo-brutal-manifiesto-latinoamericano.md) para preservar la motivación humana, cultural y latinoamericana del proyecto. El texto se clasifica como testimonio y declaración programática: su valor histórico no sustituye la evidencia técnica y sus cifras citadas requieren verificación primaria independiente. La procedencia del archivo recibido queda registrada en el propio capítulo mediante SHA-256.
