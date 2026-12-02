# 10. Taxonomía heptafederada dual y matriz de correspondencia

**Versión documental:** 1.0.0  
**Corte:** 2026-12-01  
**Fuentes:** `docs/architecture/federation-reconciliation.md`, edición V3 del DOCX recibido y `docs/encyclopedia/02-arquitectura-heptafederada-y-variantes.md`.

## 10.1 Por qué existen dos mapas

La fuente V3 contiene una heptafederación declarativa identificada como F01–F07. El repositorio canónico conserva otro mapa de siete áreas elegido para el portado y la estructura funcional actual. Ambas taxonomías tienen siete elementos, pero **la igualdad del número de elementos no prueba identidad de significado, alcance, código, responsabilidades ni implementación**.

La enciclopedia V4 conserva ambas en registros separados. No renombra F01–F07 de V3 para que coincidan por posición con R1–R7 del repositorio. No combina federaciones ni afirma una reconciliación no respaldada por una decisión aprobada.

## 10.2 Taxonomía declarativa de la fuente V3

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

## 10.3 Mapa de referencia canónico del repositorio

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

## 10.4 Matriz de correspondencia candidata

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

## 10.5 Por qué F07 no puede asignarse automáticamente a R5

La parte “Educación” de F07 es semánticamente próxima a “Aprendizaje y academia”. La parte “Resiliencia PQC” concierne a criptografía, identidad, transporte, gestión de claves y despliegue de infraestructura; atraviesa más de un área. Asignar todo F07 a R5 reduciría indebidamente el alcance de PQC. Crear una octava federación para acomodarlo contradiría el mapa de siete áreas sin una decisión arquitectónica explícita.

La solución documental es registrar dos relaciones candidatas —educación ↔ R5 y resiliencia PQC ↔ controles transversales— y someterlas a aprobación. No se altera el mapa canónico por inferencia.

## 10.6 Procedimiento para convertir candidatas en decisiones aprobadas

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

## 10.7 Relación con HCU

El perfil `federations-v1` de HCU proporciona un dominio de simulación por cada una de las siete áreas R1–R7. Esta relación es directa dentro del perfil de código. No significa que las áreas R1–R7 sean equivalentes a las federaciones homónimas o numeradas en el documento V3. La semántica histórica entre las taxonomías permanece pendiente.

En particular, HCU F6 “Economía y participación” es la sexta área del mapa canónico del repositorio; no debe renombrarse “F03 Economía y Activos” para que coincida con el orden V3.

## 10.8 Registro de decisión

| Campo | Estado al corte |
|---|---|
| Mapa canónico del repositorio | Determinado para el portado; siete áreas R1–R7 |
| Taxonomía declarativa del DOCX V3 | Preservada como fuente V3 F01–F07 |
| Crosswalk semántico V3 ↔ repositorio | Propuesto, no aprobado |
| Mapeo de seis dominios HCU históricos ↔ siete áreas | Abierto |
| Perfil HCU que cubre las siete áreas del repositorio | Implementado como simulación sintética provisional |
| Interoperabilidad productiva entre federaciones | [NO CONSTA EN FUENTES] hasta prueba de integración y entorno |

**Conclusión:** TAMV conserva una heptafederación como principio, pero la genealogía de mapas no es uniforme. La enciclopedia hace la diferencia auditable, sin fingir que número, etiqueta y código basten para demostrar equivalencia.