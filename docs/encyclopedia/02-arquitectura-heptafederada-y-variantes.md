# 02. Arquitectura heptafederada, genealogía de mapas y reconciliación

## 2.1 El modelo heptafederado

El corpus coincide en una propiedad general: TAMV se describe como **heptafederado**, es decir, organizado alrededor de siete federaciones o áreas. [INTERNO, I-03]

Sin embargo, el mismo corpus demuestra que **los nombres y significados de esas siete federaciones no han sido estables históricamente**.

Esto es una contradicción documental real y debe preservarse como tal.

## 2.2 Mapa canónico vigente del repositorio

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

### Condición de canonicidad

La documentación declara que este mapa fue elegido como canónico **por decisión de portado**, no porque sea el único mapa respaldado por todos los documentos históricos. [INTERNO]

## 2.3 Seis mapas históricos conservados

### Variante histórica 1 — Manifiesto de estructura final

1. Capa Fundacional
2. Capa Estructural
3. Capa de Conocimiento
4. Capa Narrativa
5. Capa Económica
6. Capa Técnica
7. Capa de Alianza — Isabella

[INTERNO, I-03]

### Variante histórica 2 — Manual Maestro

1. Mesh / CITEMESH
2. Identidad
3. Educación / UTAMV
4. Transaccional / BookPI
5. Cognitivo / Isabella + KEC + EOCT
6. Cultural / DreamSpaces
7. Logística / Turismo / Comercio

[INTERNO, I-03]

### Variante histórica 3 — Informe YUN

1. Comercio local
2. Turismo y cultura
3. Academia
4. Gobierno local
5. Tecnología
6. Comunidad
7. Metaverso / XR

[INTERNO, I-03]

### Variante histórica 4 — OSF / RDM Digital Hub

1. Identidad
2. Memoria y Patrimonio
3. Turismo
4. Economía
5. Gemelos Digitales
6. IA Colectiva / C.R.O.W.N.
7. Resiliencia PQC

[INTERNO, I-03]

### Variante histórica 5 — ROOT CANON

1. Identidad
2. Mentoría
3. Economía
4. Territorio
5. Criptografía
6. Ética
7. Soberanía

[INTERNO, I-03]

### Variante histórica 6 — Soberanía TAMV / árbol de ISABELLA CERO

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

## 2.4 Decisión de reconciliación

La documentación prohíbe inferir equivalencias solo por similitud semántica.

Ejemplo incorrecto:

> “Identidad” del mapa histórico = “Identidad y confianza” del mapa actual.

No es admisible salvo que exista una decisión de mapeo versionada, justificada y atribuida.

## 2.5 HCU: seis dominios históricos y cobertura de siete federaciones

El HCU del hub histórico conserva **seis dominios**, 26 átomos y ocho hiperaristas, más el nodo agregado Ω Core. La semilla original `data/seed/hcu-graph.json` permanece separada y no ha sido reescrita.

Para que ninguna federación canónica quede fuera de la simulación, el repositorio incorpora un perfil independiente `federations-v1` en `data/seed/hcu-federation-model.json`: **siete dominios, 21 átomos provisionales y 21 relaciones sintéticas**. El dominio F6, **Economía y participación**, ya dispone de tres átomos de modelo —canales de participación económica, distribución trazable de valor y sostenibilidad de aportaciones— y relaciones internas e inter-federación.

Esto resuelve la **cobertura de simulación** de las siete áreas canónicas; no resuelve ni inventa una equivalencia uno a uno entre los seis dominios históricos y las siete federaciones.

**6 dominios históricos HCU ≠ 7 federaciones TAMV; perfil separado de simulación = 7 dominios canónicos.**

Los 21 átomos y 21 relaciones son parámetros sintéticos y provisionales, no mediciones independientes, indicadores empíricos ni prueba de integración federada en producción. El perfil no se ha aplicado a la base de datos. [INTERNO, I-06; `docs/architecture/hcu-reconciliation.md`]

## 2.6 Modelos HCU y estados epistemológicos

El hub histórico define fórmulas por nodo para incertidumbre, potencial, coherencia, tensión y estados dinámicos. El motor actual del repositorio está versionado como `tamv-hcu-exploratory-v3`; admite `federations-v1` y `public-graph-v1` como perfiles de grafo separados, calcula resúmenes agregados de incertidumbre/potencial/coherencia y no reproduce íntegramente la dinámica por nodo ni las reglas de estado de error del hub histórico.

La reconciliación documenta expresamente que:

- los valores del hub histórico son hipótesis declaradas de prototipos;
- los valores X/Y/Z del nuevo perfil son parámetros sintéticos y todos los átomos están marcados provisionales;
- los escenarios históricos A/B/C y `baseline` / `conservative` / `collaborative` del motor actual no son equivalentes numéricamente ni semánticamente.

[INTERNO, I-06]

## 2.7 MD-X4, BookPI, Isabella y RDM

Las fuentes históricas vinculan:

- MD-X4 con el kernel/plataforma;
- BookPI con ledger/procedencia;
- Isabella/TINA con la capa cognitiva;
- RDM Hub con la capa territorial;
- LITLE con la trazabilidad/literatura según el documento histórico.

[INTERNO, I-03]

Estas relaciones son **genealogía documental**. No deben transformarse en afirmaciones de despliegue integrado si el registro actual de integración no lo demuestra.

## 2.8 Heptafederate Heart

El registro de ecosistema cataloga `heptafederate-heart-3f66f855` como “Core Kodex/Heptafederate application shell and Atlas workspace”.

Estado actual del core:

**catalogued**

No existe evidencia en el contrato de federación de una fusión de código ni de una interoperabilidad total validada.

[INTERNO, I-04, I-17]

## 2.9 C.R.O.W.N. y YUN

C.R.O.W.N. y YUN aparecen en la documentación de gobernanza y en material histórico como conceptos de control/gobernanza.

La enciclopedia no los trata como servicios independientes desplegados.

**[NO CONSTA EN FUENTES]** una evidencia suficiente para afirmar un servicio productivo separado llamado “C.R.O.W.N.” o “YUN” dentro del entorno de producción actual.

## 2.10 Regla editorial

Toda futura documentación que cambie el nombre de una federación debe:

1. indicar la fuente;
2. declarar el corte temporal;
3. indicar si reemplaza o coexiste con un mapa anterior;
4. actualizar el registro de reconciliación;
5. no borrar el mapa histórico.

