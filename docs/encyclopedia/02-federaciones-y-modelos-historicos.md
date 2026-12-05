# 02. Federaciones, mapas históricos y correspondencia pendiente

## 1. Dictamen editorial

Las fuentes internas coinciden en el uso del concepto heptafederado, pero documentan mapas distintos para sus siete federaciones. La nota de reconciliación elige uno para el portado del repositorio y transcribe seis variantes históricas. No existe en el corpus revisado una tabla que establezca correspondencias verificadas entre todos los mapas. No deben fusionarse por semejanza de nombres.

## 2. Mapa A: áreas canónicas del portado

Fuente: documento de reconciliación de federaciones, enlazado al arreglo federationAreas del sitio institucional del repositorio.

1. Identidad y confianza.
2. Conocimiento e investigación.
3. Gobernanza y responsabilidad.
4. Inteligencia artificial.
5. Aprendizaje y academia.
6. Economía y participación.
7. Territorio y comunidad.

La fuente señala que es el mapa utilizado en las vistas del hub. Es el mapa canónico **para ese portado**, no una prueba de ejecución federada ni una resolución de todas las discrepancias históricas.

## 3. Seis mapas históricos preservados en la nota de reconciliación

### Mapa histórico 1 — “Ecosistema TAMV - Manifiesto y Estructura Final”, sección II
1. Capa Fundacional (propósito y principios éticos).
2. Capa Estructural (ontología y taxonomías).
3. Capa de Conocimiento (documentación).
4. Capa Narrativa (identidad y territorio).
5. Capa Económica (modelos de negocio y finanzas).
6. Capa Técnica (código, Zero-Trust, orquestación).
7. Capa de Alianza – Isabella (kernel de IA ética y gobernanza).

### Mapa histórico 2 — “MANUAL DOCUMENTAL MAESTRO Y BLUEPRINT INTEGRAL DE ISABELLA VILLASEÑOR AI™ & TAMV ONLINE”, sección 3
1. Mesh / CITEMESH.
2. Identidad.
3. Educación / UTAMV.
4. Transaccional / BookPI.
5. Cognitivo / Isabella + KEC + EOCT.
6. Cultural / DreamSpaces.
7. Logística / Turismo / Comercio.

### Mapa histórico 3 — “Informe Estratégico: Ecosistema TAMV Online y la Arquitectura de Soberanía Digital YUN”, sección 2
1. Comercio local.
2. Turismo y cultura.
3. Academia.
4. Gobierno local.
5. Tecnología.
6. Comunidad.
7. Metaverso / XR.

### Mapa histórico 4 — OSF “TAMV Paradigm & RDM Digital Hub”, sección I.2
1. Identidad.
2. Memoria y Patrimonio.
3. Turismo.
4. Economía.
5. Gemelos Digitales.
6. IA Colectiva / C.R.O.W.N.
7. Resiliencia PQC.

### Mapa histórico 5 — “DOCUMENTO MAESTRO DE AUTORÍA CANÓNICA (ROOT CANON) — TAMV ONLINE NETWORK™”, sección 3
1. Identidad.
2. Mentoría.
3. Economía.
4. Territorio.
5. Criptografía.
6. Ética.
7. Soberanía.

### Mapa histórico 6 — “Soberanía TAMV”, árbol de ISABELLA CERO, sección 8.3
1. Ontológica — ISNI.
2. Constitucional — DOI.
3. Plataforma — PLAT / MD-X4.
4. Económica y Ledger — DATA / BookPI & MSR.
5. Cognitiva — AI / Isabella & TINA.
6. Inmersiva — XR / HyperRender X4 & DreamSpaces.
7. Territorial — SOT / RDM Hub & LITLE.

La fuente dice que el análisis de arquitectura tenía un encabezado “cinco mapas distintos”, aunque enumera seis. Se registra como inconsistencia editorial de la fuente transcrita. Los documentos de origen citados procedían de Drive; sus archivos completos no forman parte del corpus Git inspeccionado aquí. Por ello, esta enciclopedia reproduce la transcripción documentada y no acredita una nueva lectura independiente de esos originales.

## 4. Regla de no equivalencia

La similitud nominal no prueba identidad conceptual ni técnica. “Identidad” puede designar una capa ontológica en un documento, una función de login en otro y un registro de miembro en un tercero. Antes de declarar equivalencia se requiere una decisión versionada que compare propósito, autoridad, objetos, datos, interfaces, responsables y pruebas.

Por tanto:
- las seis variantes se conservan como historia;
- las interfaces deben mencionar qué mapa usan;
- ningún mapeo se completa de forma silenciosa;
- no se declara una “federación” como servicio operacional sin contratos, permisos, separación de fallos, pruebas y despliegue verificable.

## 5. HCU: seis dominios históricos, no un mapa de siete federaciones

La fuente de reconciliación HCU histórico documenta seis dominios en data seed:
1. IA y Cognición: cinco átomos; edu es provisional.
2. Economía Soberana: cinco átomos; trab es provisional.
3. Gobernanza: cuatro átomos.
4. Clima y Biosfera: cuatro átomos.
5. Salud y Vida: cuatro átomos.
6. Seguridad: cuatro átomos.

El registro contiene 26 átomos y 8 hiperaristas. Ω Core es un agregado virtual, no otro dominio. Los valores X/Y/Z, pesos y escenarios son hipótesis declaradas de los prototipos, no mediciones independientes ni predicciones causales calibradas. La semilla explica que no se había aplicado a la base de datos en el entorno documentado. También señala que las etiquetas en inglés no estaban completas.

El área “Economía y participación” del mapa de referencia es un placeholder documental sin átomos cuantificados. No participa en las simulaciones hasta que se definan indicadores revisados.

**Pregunta abierta Q1:** la correspondencia entre los seis dominios HCU históricos y las siete áreas de la gobernanza continúa sin resolución. No se proporciona una tabla de equivalencia en esta enciclopedia.

## 6. Requisitos para resolver la discrepancia

1. Aprobar una versión del mapa de gobernanza y definir sus usos.
2. Determinar si los otros seis mapas son versiones sucesivas, taxonomías de diferentes capas o modelos alternativos.
3. Documentar para cada área propósito, fronteras, owner, objetos y datos bajo custodia, controles, interfaces, indicadores y proceso de apelación.
4. Definir, sólo tras revisión responsable, si el HCU se vincula a las siete áreas; crear esquema, versionado, justificación y pruebas negativas.
5. Publicar la decisión como ADR o contrato nuevo, conservando esta historia y sin reescribir retrospectivamente los mapas anteriores.

## 7. Modelo de datos para registrar mapas y correspondencias

Para que la reconciliación sea verificable, cada mapa debe registrarse como un objeto con identidad propia y no como una lista de nombres. El registro mínimo propuesto es:

```json
{
  "mapId": "map-a-portal",
  "title": "Áreas canónicas del portado",
  "sourceId": "S-002",
  "sourceLocator": "docs/architecture/federation-reconciliation.md",
  "version": "2026-12-01",
  "status": "declared",
  "items": [
    { "order": 1, "label": "Identidad y confianza", "purpose": "…", "owner": null }
  ],
  "boundaries": "Qué incluye y qué excluye",
  "evidence": ["ruta o commit que usa este mapa"],
  "limitations": "Lo que la fuente no permite concluir",
  "supersedes": null,
  "supersededBy": null,
  "reviewedAt": "2026-12-03"
}
```

Una correspondencia entre dos mapas debe ser una relación explícita, con método y estado, no una coincidencia de texto. Cada enlace registra `fromMap`, `fromItem`, `toMap`, `toItem`, `relation` (`equivalent`, `overlaps`, `subsumes`, `disjoint`, `unknown`), `rationale`, `evidence` y `reviewer`. La relación `unknown` es un resultado válido y debe conservarse cuando no hay base para decidir.

## 8. Matriz de conflictos conocidos entre mapas

| Par de mapas | Solapamiento aparente | Diferencia decisiva | Estado de la relación |
|---|---|---|---|
| Mapa A ↔ Mapa histórico 1 | Ambos incluyen identidad, conocimiento y economía | El histórico 1 organiza **capas** (fundacional, estructural, narrativa); el Mapa A organiza **áreas** de portado | `overlaps`, no `equivalent` |
| Mapa histórico 2 ↔ Mapa histórico 3 | Ambos mencionan educación y comercio/turismo | El mapa 2 parte de infraestructura (mesh, identidad, BookPI); el 3 parte de sectores de uso | `overlaps` parcial |
| Mapa histórico 4 ↔ Mapa A | Ambos contienen identidad, economía y territorio | El mapa 4 añade gemelos digitales y resiliencia PQC; el Mapa A no | `overlaps` parcial |
| Mapa histórico 5 ↔ Mapa histórico 6 | Ambos incluyen identidad, economía y territorio | El 5 es doctrinal (ética, soberanía); el 6 es de capas técnicas (ISNI, DOI, MD-X4) | `disjoint` a nivel de unidad |
| HCU histórico (6 dominios) ↔ Mapa A (7 áreas) | Coinciden en gobernanza, economía y seguridad | El HCU mide átomos y dominios temáticos; el Mapa A organiza superficies de producto | `unknown` (Q1 abierta) |

La tabla no crea la correspondencia que declara ausente; sólo hace visible qué preguntas siguen abiertas y qué evidencia falta para cerrarlas.

## 9. Caso de estudio: por qué “YUN” no se fusiona con “CROWN”

Las fuentes usan “YUN” para una arquitectura de soberanía digital y “CROWN” para una familia de políticas y evaluación de decisiones. Comparten el lenguaje de gobernanza, pero no consta que compartan esquema, runtime, autoridad ni datos. Fusionarlas produciría una afirmación más fuerte que la evidencia disponible: sugeriría que existe un único motor de gobernanza cuando lo documentado son artefactos separados.

La regla aplicada es: **misma palabra no implica mismo sistema**. Se mantienen dos entradas, se documenta el posible solapamiento y se exige una decisión versionada —con contratos, tablas y pruebas— antes de unificarlas. Este mismo criterio se aplica a Isabella/TINA/Terminus, LITLE/LITTLE, Atlas/Core Kodex/Heptafederate y RDM Digital/Realito AI/LDTOCS.

## 10. Criterios de cierre de este capítulo

- [ ] Cada mapa tiene `mapId`, fuente y limitaciones registradas.
- [ ] Las correspondencias usan relaciones tipadas y no “equivalencias” implícitas.
- [ ] La pregunta Q1 (HCU ↔ siete áreas) tiene una decisión publicada o permanece marcada como abierta.
- [ ] Ninguna interfaz muestra un mapa sin indicar cuál usa.
- [ ] Los originales de Drive que no se pudieron releer se citan como transcripción, no como fuente primaria reexaminada.
- [ ] La decisión de reconciliación se publica como ADR y no reescribe la historia.
