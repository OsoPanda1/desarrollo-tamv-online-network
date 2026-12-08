<div align="center">

# TAMV ONLINE NETWORK
## MANUSCRITO DE INVESTIGACIÓN

### Gobernanza federada, evidencia computable y evaluación responsable de la ciencia abierta en América Latina

#### Una arquitectura sociotécnica de siete federaciones para el ecosistema TAMV Online Network, con un marco de licenciamiento híbrido para la protección documental, académica y técnica

**Edwin Oswaldo Castillo Trejo**  
*(firma de autor: Anubis Villaseñor)*

ORCID: [https://orcid.org/0009-0008-5050-1539](https://orcid.org/0009-0008-5050-1539)

TAMV Online Network · Real del Monte, Hidalgo, México

**Manuscrito de investigación · Versión 2.0 · 8 de diciembre de 2026**

*Propuesta arquitectónica y marco conceptual; no certificación ni validación experimental independiente.*

</div>

---

## Nota de versión

Esta versión 2.0 sustituye a la versión 1.0 del 8 de diciembre de 2026. Conserva la arquitectura conceptual F1–F7, el modelo L0–L10/P0–P10 y la compuerta *fail-closed*, pero introduce siete cambios sustantivos:

1. **Inventario ORCID verificado.** Se consultó la API pública de ORCID el 8 de diciembre de 2026 y se recuperaron **33 grupos de obras** del perfil `0009-0008-5050-1539`. La versión 1.0 declaraba que no había sido posible extraer el inventario; esa limitación se corrige y se sustituye por un conteo con fecha, método y límites.
2. **Marco de licenciamiento híbrido TAMV (THLF).** Se integra un capítulo completo sobre protección documental, académica y técnica, construido a partir de los instrumentos que el repositorio ya contiene (`LICENSE`, `LICENSE-DOCS`, `LICENSES.md`, licencia privada, CLA, SBOM) y de la literatura sobre compatibilidad de licencias, doble licenciamiento, marcas y gestión de licencias de código abierto.
3. **Escala de evidencia E0–E7.** Se reemplaza la enumeración informal de estados por una escala ordinal explícita, con regla de no elevación y separación entre *estado de la afirmación* y *nivel de evidencia*.
4. **Pluralidad de mapas heptafederados.** Se reconoce que el corpus TAMV conserva **seis mapas históricos distintos** de siete federaciones y que no existe una correspondencia verificada entre ellos. El mapa F1–F7 de este manuscrito se presenta como un **mapa funcional normativo**, no como la descripción de una red desplegada ni como el mapa canónico único.
5. **Anexo de evidencia del artefacto.** Se documenta el estado observado del repositorio y del despliegue al 8 de diciembre de 2026, incluyendo resultados locales, bloqueo de CI por facturación, antigüedad del build en producción y endpoints en *fail-closed*.
6. **Correcciones bibliográficas y de licenciamiento.** Se corrigen metadatos verificables (por ejemplo, Chestek 2012/2013 y Li et al. 2025) y se elimina la formulación de «blindaje» absoluto. La protección se describe como arquitectura por capas, verificable y limitada.
7. **Declaraciones editoriales completas.** Se añaden contribuciones CRediT, conflicto de interés, financiamiento, ética, disponibilidad de datos/código, uso de IA y licencia del propio manuscrito.

La versión 2.0 no afirma que TAMV esté certificado, auditado externamente, desplegado con el código actual ni validado empíricamente a escala multiinstitucional. Aplica su propio marco al propio manuscrito y al artefacto que describe; esa es, precisamente, su principal contribución de honestidad epistemológica.

---

## Ficha editorial

| Campo | Contenido |
|---|---|
| Tipo de documento | Manuscrito de investigación; propuesta arquitectónica y marco conceptual |
| Versión | 2.0 |
| Fecha de cierre | 8 de diciembre de 2026 |
| Idioma | Español (resumen y palabras clave también en inglés) |
| Autor | Edwin Oswaldo Castillo Trejo (Anubis Villaseñor) |
| Identificador de autor | ORCID 0009-0008-5050-1539 |
| Afiliación declarada | TAMV Online Network, Real del Monte, Hidalgo, México |
| Licencia del manuscrito | CC BY 4.0, salvo materiales de terceros y marcas |
| Repositorio de referencia | `OsoPanda1/desarrollo-tamv-online-network`, rama `main`, commit `2061aa6` al cierre |
| Estado de revisión | Sin revisión por pares externa; sin dictamen jurídico; sin auditoría independiente |
| Conflictos de interés | El autor es fundador y arquitecto principal de TAMV Online Network |
| Financiamiento | Sin financiamiento externo declarado para esta versión |
| Disponibilidad | Repositorio público; evidencia local y de producción documentada en el Apéndice H |
| Uso de IA | Asistencia de redacción y edición; responsabilidad humana sobre el contenido (véase «Declaraciones») |

> **Advertencia de alcance.** Este documento no es asesoría jurídica, no certifica licencias, no acredita titularidad, no demuestra seguridad, no sustituye una auditoría criptográfica ni una revisión por pares, y no declara producción operativa. Las referencias legales se ofrecen como marco de análisis; su aplicación requiere revisión profesional en la jurisdicción correspondiente.

---

## Resumen

Los sistemas de evaluación de la ciencia, la tecnología y la innovación (CTI) deben reconocer una pluralidad de productos, idiomas, misiones institucionales y contribuciones sociales sin reducir la calidad científica a indicadores únicos ni delegar decisiones normativas en sistemas algorítmicos opacos. Este artículo presenta una arquitectura conceptual de gobernanza federada para TAMV Online Network, una iniciativa tecnológica de origen territorial en México que articula ciencia abierta, memoria comunitaria, software, infraestructura digital e inteligencia artificial gobernada. La propuesta organiza siete federaciones funcionales (F1–F7), once escalas de agregación institucional y territorial (L0–L10) y once estados de madurez de evidencia (P0–P10). Define una separación de dominios entre capacidad, autoridad, ejecución, evidencia, aprendizaje y producción; una compuerta de autorización *fail-closed*; y un registro de procedencia que puede apoyarse en canonicalización, hashes, firmas digitales, encadenamiento de eventos y checkpoints de Merkle.

La versión 2.0 añade un **marco de licenciamiento híbrido** (THLF) que articula, por capas y por activo, Apache-2.0 para software, CC BY 4.0 para documentación, ODbL 1.0 para bases de datos seleccionadas, una licencia privada para módulos excluidos, una política separada de marca y afiliación, y una capa académica y técnica de prioridad, procedencia y sellado. El marco se grounded en la literatura sobre compatibilidad de licencias, doble licenciamiento, marcas en código abierto y gestión de licencias, y se somete a las mismas reglas de evidencia que la arquitectura técnica.

La contribución no consiste en afirmar que la descentralización, la criptografía o una licencia garantizan por sí mismas la verdad, la justicia o la inmutabilidad. Consiste en especificar condiciones verificables para que las afirmaciones sobre un activo, una decisión automatizada, una métrica o un régimen de derechos puedan inspeccionarse, reproducirse y cuestionarse. Se propone un sistema multidimensional de evaluación que distingue impacto académico, reutilización técnica, incidencia socioterritorial, apertura, calidad de evidencia y madurez de licenciamiento. Se examinan los límites del modelo: interoperabilidad normativa, costes operativos, protección de datos, sesgos de representación, gobierno de las reglas, pluralidad de mapas federados y ausencia actual de evaluación empírica multiinstitucional publicada en este manuscrito. Se presenta un protocolo de validación con hipótesis falsables, métricas, pruebas de seguridad, recuperación y reproducibilidad. La arquitectura se considera una hipótesis de diseño evaluable, no una solución empíricamente demostrada.

**Palabras clave:** ciencia abierta; evaluación responsable de la investigación; gobernanza federada; inteligencia artificial gobernada; procedencia digital; integridad criptográfica; licenciamiento híbrido; soberanía tecnológica; América Latina.

---

## Abstract

Research assessment systems should recognize diverse research outputs, languages, institutional missions, and social contributions without reducing scientific quality to a single indicator or delegating normative decisions to opaque algorithmic systems. This article presents a conceptual federated-governance architecture for TAMV Online Network, a territorially rooted Mexican technology initiative connecting open science, community memory, software, digital infrastructure, and governed artificial intelligence. The proposal organizes seven functional federations (F1–F7), eleven institutional and territorial aggregation levels (L0–L10), and eleven evidence and asset-maturity states (P0–P10). It specifies a separation of domains—capability, authority, execution, evidence, learning, and production—a fail-closed authorization gate, and a provenance record that may rely on canonicalization, cryptographic hashes, digital signatures, event chaining, and Merkle checkpoints.

Version 2.0 adds a **hybrid licensing framework** (THLF) that composes, by layer and by asset, Apache-2.0 for software, CC BY 4.0 for documentation, ODbL 1.0 for selected databases, a private licence for excluded modules, a separate trademark and affiliation policy, and an academic and technical layer for priority, provenance, and sealing. The framework is grounded in the literature on licence compatibility, dual licensing, trademarks in open source, and licence management, and is subjected to the same evidence rules as the technical architecture.

The contribution does not claim that decentralization, cryptography, or a licence alone guarantees truth, fairness, or immutability. Rather, it specifies verifiable conditions under which claims about an asset, an automated decision, a metric, or a rights regime can be inspected, reproduced, and challenged. A multidimensional assessment model is proposed to distinguish academic impact, technical reuse, socio-territorial contribution, openness, evidence quality, and licensing maturity. The paper also examines limitations involving regulatory interoperability, operational cost, data protection, representational bias, rule governance, the plurality of federated maps, and the absence of published multi-institutional empirical validation in this manuscript. A validation protocol is provided with falsifiable hypotheses, metrics, security tests, recovery scenarios, and reproducibility requirements. The architecture is treated as an evaluable design hypothesis rather than an empirically demonstrated solution.

**Keywords:** open science; responsible research assessment; federated governance; governed artificial intelligence; digital provenance; cryptographic integrity; hybrid licensing; technological sovereignty; Latin America.

---

## 1. Introducción

### 1.1 El problema: evaluar sin reducir

La evaluación de la ciencia, la tecnología y la innovación no es una operación neutral de conteo. Los indicadores, los sistemas de indexación y los criterios de reconocimiento influyen en qué productos se consideran valiosos, qué idiomas reciben visibilidad, qué comunidades pueden participar y cómo se distribuyen recursos. La literatura sobre circuitos científicos periféricos ha mostrado que la circulación del conocimiento está estructurada por desigualdades institucionales y geográficas, mientras que los principios de evaluación responsable recomiendan contextualizar las métricas y no utilizarlas como sustitutos automáticos del juicio experto (Beigel, 2014; Hicks et al., 2015; Vessuri et al., 2014).

En América Latina existe una tradición relevante de comunicación científica cooperativa y de acceso abierto no comercial. Sin embargo, la apertura de los textos no garantiza por sí misma la apertura de los metadatos, la interoperabilidad de los activos digitales, la preservación a largo plazo ni la capacidad de las comunidades para verificar cómo se producen los indicadores. La Recomendación de la UNESCO sobre Ciencia Abierta subraya la equidad, la diversidad, la colaboración, la transparencia y la sostenibilidad de las infraestructuras como condiciones para ampliar los beneficios sociales de la ciencia (UNESCO, 2021). Los principios FAIR añaden que los objetos deben ser encontrables, accesibles, interoperables y reutilizables, sin confundir accesibilidad con apertura irrestricta cuando existen restricciones legítimas (Wilkinson et al., 2016). Los principios CARE recuerdan, además, que la apertura debe coexistir con el beneficio colectivo, la autoridad para controlar, la responsabilidad y la ética, especialmente en datos indígenas y comunitarios (Carroll et al., 2020).

La incorporación de inteligencia artificial introduce una segunda capa de riesgo. Los modelos pueden apoyar la clasificación, la búsqueda, la desambiguación y la síntesis, pero también pueden reproducir sesgos de corpus, producir explicaciones insuficientes o ser conectados a herramientas con privilegios excesivos (Bender et al., 2021). La gobernanza requiere separar la capacidad de producir una recomendación de la autoridad para aprobar una acción. La integridad de una salida algorítmica no deriva de su apariencia convincente, sino de la procedencia de los datos, la versión del sistema, las reglas aplicadas, los resultados de las pruebas y la posibilidad de revisión.

Una tercera capa, con frecuencia ausente de los debates sobre ciencia abierta, es la **capa de derechos**. Un repositorio puede ser técnicamente accesible y, al mismo tiempo, contener activos cuya titularidad no está aclarada, materiales de terceros con licencias incompatibles, datos personales sin base jurídica o documentación canónica sujeta a restricciones. La apertura técnica no equivale a permiso jurídico. La evaluación responsable de la ciencia abierta debe, por tanto, incluir una evaluación de licenciamiento y procedencia tan rigurosa como la evaluación de métricas o de calidad metodológica.

### 1.2 El caso TAMV Online Network

TAMV Online Network es una iniciativa tecnológica de origen territorial en Real del Monte, Hidalgo, México, que articula ciencia abierta, memoria comunitaria, software, infraestructura digital e inteligencia artificial gobernada. Sus repositorios públicos documentan una aplicación institucional, contratos de API, gobernanza, pruebas y recibos verificables; también advierten que la presencia de código no demuestra por sí sola despliegue ni validación de producción (TAMV Online Network, s. f.-a). La documentación pública de Isabella AI distingue, a su vez, evaluación, planificación y ejecución, y evita atribuir autoridad autónoma al sistema (TAMV Online Network, s. f.-b; s. f.-c). Estas declaraciones se toman como evidencia documental de diseño, no como certificación independiente de funcionamiento.

El ecosistema presenta una particularidad relevante para este artículo: **no tiene una sola licencia**. El repositorio principal declara Apache-2.0 para software original, CC BY 4.0 para documentación narrativa, ODbL 1.0 reservada para bases de datos individualmente identificadas y una licencia privada en borrador para activos excluidos (TAMV Online Network, s. f.-d). Además, conserva una copia vendoreada de Terminus V6 cuyo `LICENSE` es propietario y declara «todos los derechos reservados», aunque esa copia está excluida del build de Next.js y del contexto Docker. Esta convivencia de instrumentos no es un defecto accidental: es el objeto empírico del marco de licenciamiento híbrido que este manuscrito propone. También es una fuente de riesgos que deben nombrarse con precisión.

### 1.3 Preguntas de investigación

- **RQ1.** ¿Cómo puede diseñarse una arquitectura federada de gobernanza y procedencia digital que permita producir métricas de CTI auditables y contextuales, con IA subordinada a políticas explícitas y supervisión humana, sin sacrificar la autonomía de los nodos ni la protección de datos?
- **RQ2.** ¿Qué condiciones formales hacen que una compuerta de autorización sea *fail-closed* y qué evidencia se requiere para afirmar que una acción fue autorizada, ejecutada y registrada?
- **RQ3.** ¿Cómo se relacionan los niveles de agregación territorial (L) y los estados de madurez de evidencia (P) sin confundir contexto con calidad ni promedio con agregación válida?
- **RQ4.** ¿Qué arquitectura de licenciamiento híbrido permite proteger activos documentales, académicos y técnicos de un ecosistema abierto sin convertir la protección en enclaustramiento ni en una promesa de «blindaje» legal absoluto?
- **RQ5.** ¿Qué protocolo de evaluación permitiría que equipos independientes refutaran las afirmaciones de la arquitectura y del régimen de licencias?

### 1.4 Objetivos

**Objetivo general.** Formalizar una arquitectura conceptual de siete federaciones para TAMV Online Network, integrar un marco de licenciamiento híbrido por capas y especificar un protocolo reproducible para evaluar su coherencia, seguridad, interoperabilidad, gobernanza de derechos y utilidad para la evaluación responsable de productos científicos, tecnológicos y socioterritoriales.

**Objetivos específicos.**

1. Delimitar las responsabilidades funcionales de las federaciones F1–F7 y sus relaciones, distinguiéndolas de los mapas históricos de dominio.
2. Definir las dimensiones de agregación territorial e institucional (L0–L10) y los estados de evidencia (P0–P10), evitando que sean confundidos con una certificación automática de calidad.
3. Especificar controles *fail-closed* que separen capacidad, autoridad, ejecución, evidencia, aprendizaje y producción.
4. Proponer métricas multidimensionales con definiciones, denominadores, ventanas temporales y límites de interpretación.
5. Formalizar una arquitectura de licenciamiento híbrido con reglas de precedencia, compatibilidad, titularidad y enforcement.
6. Establecer hipótesis falsables y un plan de evaluación técnica, jurídica y sociotécnica que pueda ser ejecutado por equipos independientes.

### 1.5 Contribuciones declaradas

La contribución principal es un marco de diseño que conecta gobernanza, procedencia, evaluación responsable y derechos. Sus contribuciones específicas son:

- **C1. Topología federada funcional.** Un mapa F1–F7 de funciones de gobernanza, explícitamente distinto de los mapas de dominio y de cualquier red desplegada.
- **C2. Modelo explícito de madurez y evidencia.** Una escala E0–E7 y un modelo P0–P10 con reglas de no elevación y trazabilidad de agregados.
- **C3. Compuerta de autorización formalizable.** Una definición booleana con semántica de decisión, estados de reparación y escalamiento humano.
- **C4. Esquema de procedencia verificable.** Un modelo de evento canónico con hashes, firmas, Merkle, sellos de tiempo y mapeo a estándares.
- **C5. Métricas multidimensionales.** Un vector de evaluación con denominadores, ventanas y límites, más dos índices nuevos: madurez de licenciamiento (IML) y procedencia de evidencia (IPE).
- **C6. Marco de licenciamiento híbrido TAMV (THLF).** Una arquitectura de siete capas con procedimiento de decisión, matriz de compatibilidad, régimen de contribuciones y mapa de enforcement.
- **C7. Protocolo de validación y evidencia reflexiva.** Hipótesis falsables, escenarios de prueba, criterios de aceptación y un anexo que aplica el marco al propio artefacto.

No se afirma que estas contribuciones hayan alcanzado validación empírica externa. La contribución C7 es, en sí misma, una invitación a refutarlas.

### 1.6 Estados epistémicos y regla de no elevación

Este manuscrito distingue entre el **estado de una afirmación** y el **nivel de evidencia** que la respalda.

**Estado de la afirmación:** `verdadera`, `falsa`, `indeterminada`, `refutada`, `no aplicable`.

**Nivel de evidencia (E):**

| Nivel | Nombre | Definición operativa |
|---|---|---|
| E0 | Inexistente | No hay declaración, especificación, código ni artefacto. |
| E1 | Declarado | El proyecto afirma la capacidad, sin especificación ni artefacto verificable. |
| E2 | Especificado | Existe un contrato, esquema, política o diseño con criterios de aceptación. |
| E3 | Implementado | Existe código o instrumento versionado en un commit identificable. |
| E4 | Probado localmente | Existe una ejecución reproducible en un entorno declarado, con resultados y fallos publicados. |
| E5 | Verificado independientemente | Un tercero sin control sobre el desarrollo reprodujo el resultado. |
| E6 | Desplegado y operativo | El artefacto funciona en el entorno objetivo, con monitoreo y evidencia de disponibilidad. |
| E7 | Certificado/acreditado | Un organismo competente certifica un alcance específico, con vigencia y registro público. |

**Regla de no elevación.** Ninguna afirmación puede subir de nivel sin un artefacto nuevo que lo justifique. Un test que pasa es E4, no E6. Un despliegue es E6, no E7. Una firma válida demuestra integridad respecto de una clave, no veracidad del contenido. Un DOI demuestra registro, no revisión por pares. Una licencia concede permisos, no certifica titularidad ni compatibilidad.

### 1.7 Estructura

La sección 2 presenta el marco conceptual y el trabajo relacionado. La sección 3 describe la metodología y la escala de evidencia. La sección 4 formaliza las federaciones F1–F7. La sección 5 define L0–L10 y P0–P10. La sección 6 especifica la gobernanza constitucional y la compuerta *fail-closed*. La sección 7 desarrolla la procedencia y la evidencia computable. La sección 8 integra el marco de licenciamiento híbrido. La sección 9 propone las métricas. La sección 10 examina el modelo económico. La sección 11 aborda seguridad, privacidad y datos. La sección 12 presenta el protocolo de evaluación. La sección 13 documenta la evidencia del artefacto al cierre. Las secciones 14–17 discuten, limitan, agendan y concluyen. Los apéndices contienen diagramas, plantillas y matrices.

---

## 2. Marco conceptual y trabajo relacionado

### 2.1 Evaluación responsable de la investigación

DORA recomienda evaluar la investigación por sus méritos y contribuciones, y no inferir automáticamente la calidad de un trabajo individual a partir de métricas de una revista (DORA, 2013). El Manifiesto de Leiden sostiene que la evaluación cuantitativa debe apoyar —no sustituir— el juicio cualitativo experto; que los evaluados deben poder verificar los datos; y que los indicadores han de reconocer diferencias disciplinares y revisarse periódicamente (Hicks et al., 2015). Los Principios de Hong Kong añaden criterios de integridad, transparencia, revisión por pares y diversidad de contribuciones (Moher et al., 2020). La Coalición para el Avance de la Evaluación de la Investigación (CoARA, 2022) y la Declaración de Barcelona sobre Información de Investigación Abierta (2024) refuerzan la necesidad de infraestructuras abiertas y de criterios contextualizados.

Estos principios implican que una arquitectura de métricas debe exponer tanto sus fuentes como sus límites y permitir la impugnación de resultados. TAMV no debe convertir la actividad digital en una clasificación total de investigadores. Lecturas, descargas, bifurcaciones de código, citas, adopción territorial y formación son señales distintas; ninguna de ellas equivale aisladamente a calidad científica, beneficio social o impacto causal. Las métricas propuestas se presentan como un perfil de evidencia, no como un puntaje único para contratación, financiación o promoción.

### 2.2 Ciencia abierta, FAIR, CARE y justicia epistémica

Los principios FAIR se refieren a la gestión de datos y metadatos para facilitar su hallazgo, acceso, interoperabilidad y reutilización. No exigen que todos los datos sean públicos sin condiciones (Wilkinson et al., 2016). Los principios CARE añaden que la apertura debe respetar el beneficio colectivo, la autoridad para controlar, la responsabilidad y la ética, en particular cuando están involucrados pueblos indígenas y comunidades locales (Carroll et al., 2020). La Recomendación de la UNESCO sobre Ciencia Abierta (2021) integra equidad, diversidad, colaboración, transparencia y sostenibilidad.

En una infraestructura comunitaria, la gobernanza debe distinguir datos abiertos, datos con acceso controlado, datos personales, información comercial y conocimiento sujeto a protocolos culturales o comunitarios. La apertura responsable exige reglas de acceso, licencias, consentimiento, retención y mecanismos de corrección. La justicia epistémica —en el sentido de reconocer la autoridad y los saberes de comunidades históricamente subrepresentadas— no se satisface con publicar datos sin contexto ni con extraer conocimiento sin retorno.

### 2.3 Infraestructura regional latinoamericana

América Latina cuenta con una infraestructura relevante de comunicación científica cooperativa: SciELO, Redalyc, LA Referencia, CLACSO, AmeliCA y el ecosistema de Open Journal Systems, entre otros. Esta infraestructura ha sostenido el acceso abierto no comercial y la visibilidad de revistas regionales, pero enfrenta tensiones de sostenibilidad, interoperabilidad de metadatos, preservación digital y dependencia de infraestructuras globales (Babini & Rovelli, 2020; Aguado-López & Becerril-García, 2021). La evaluación de la ciencia abierta en la región debe considerar estas asimetrías y no importar acríticamente indicadores diseñados para otros circuitos.

TAMV se posiciona en este contexto no como sustituto de esas infraestructuras, sino como un experimento de arquitectura que intenta conectar repositorio, gobernanza, procedencia, IA y licenciamiento. Su utilidad dependerá de la interoperabilidad real con identificadores persistentes (DOI, ORCID, ROR), esquemas de metadatos y sistemas institucionales.

### 2.4 Inteligencia artificial gobernada

El sistema debe tratar la IA como componente analítico sujeto a políticas, no como autoridad final. La literatura sobre riesgos de modelos lingüísticos advierte que los sistemas pueden reproducir sesgos de datos, ocultar costes sociales y producir resultados difíciles de evaluar (Bender et al., 2021). El marco ético de AI4People destaca principios como beneficencia, no maleficencia, autonomía, justicia y explicabilidad (Floridi et al., 2018). El NIST AI Risk Management Framework propone gobernar, mapear, medir y gestionar riesgos, sin convertirse en una certificación de conformidad (NIST, 2023).

En TAMV, estos principios se traducen en controles verificables: permisos del lado servidor, listas de herramientas permitidas, límites de datos, registro de decisiones, revisión humana y capacidad de detener una operación. La IA puede recomendar, clasificar o preparar acciones; no puede concederse autoridad a sí misma. La separación entre capacidad y autoridad es un invariante, no una preferencia de diseño.

### 2.5 Procedencia e integridad

Una función hash criptográfica permite detectar cambios respecto de un contenido de referencia cuando se conserva una huella confiable. Una firma digital permite verificar que una clave privada autorizada firmó un mensaje; no demuestra que el contenido firmado sea verdadero ni que la persona detrás de la clave actuara correctamente. Un árbol de Merkle facilita pruebas de inclusión respecto de una raíz; no garantiza por sí solo la disponibilidad del archivo, la independencia del operador ni la resistencia a la colusión. Un registro encadenado puede evidenciar alteraciones internas, pero requiere controles de acceso, respaldos, anclajes externos o testigos independientes para elevar las garantías contra un administrador malicioso.

Los estándares relevantes incluyen W3C PROV para describir entidades, actividades y agentes (W3C, 2013); SLSA para procedencia de build (OpenSSF, 2023); in-toto para metadatos de cadena de suministro (in-toto, s. f.); Sigstore para firma y transparencia (Sigstore, s. f.); y C2PA para procedencia de contenido multimedia (C2PA, s. f.). La adopción de estos estándares debe ser verificable y no meramente declarativa.

### 2.6 Licenciamiento híbrido: conceptos y literatura

La expresión «licenciamiento híbrido» no designa una licencia única ni una etiqueta jurídica universal. Designa una **composición de instrumentos con alcances distintos** sobre activos distintos, gobernada por reglas de precedencia y compatibilidad. La literatura relevante se organiza en cinco cuerpos:

1. **Compatibilidad de licencias y arquitecturas heterogéneas.** Germán y Hassan (2009) muestran que la compatibilidad debe analizarse a nivel de componente y de arquitectura, no solo mediante un archivo `LICENSE` raíz. Alspaugh, Asuncion y Scacchi (2009–2012) documentan patrones de integración y riesgos en sistemas con licencias heterogéneas.
2. **Doble licenciamiento y modelos comerciales.** Välimäki (2002) y Comino y Manenti (2011) describen la lógica del doble licenciamiento: una licencia abierta y una licencia comercial alternativa. La viabilidad depende de la titularidad suficiente sobre cada contribución y de la capacidad de segmentar el mercado.
3. **Automatización y cumplimiento.** Kapitsaki et al. (2017) y Li et al. (2025) analizan la automatización de la compatibilidad mediante SPDX y los costes ocultos de la gestión de licencias. La automatización produce evidencia y alertas, no una conclusión jurídica infalible.
4. **Marcas y código abierto.** Chestek (2012) distingue los derechos sobre el código de los derechos sobre la marca: compartir el código no autoriza a compartir la marca ni a sugerir afiliación.
5. **Contribuciones y cadena de titularidad.** La literatura comparativa sobre DCO y CLA muestra que los acuerdos de contribución cumplen funciones distintas. Un DCO documenta la procedencia; un CLA puede conceder derechos adicionales, pero requiere explicación y aceptación expresa.

A ello se suman los instrumentos normativos: la Convención de Berna (protección automática, sin formalidades), el Tratado de la OMPI sobre Derecho de Autor (medidas tecnológicas), el Acuerdo sobre los ADPIC, la Ley Federal del Derecho de Autor de México, la Ley Federal de Protección a la Propiedad Industrial, la legislación mexicana de datos personales y, cuando aplique, el Reglamento General de Protección de Datos de la Unión Europea y la Directiva sobre derechos de autor en el mercado único digital.

### 2.7 Vacío de investigación

La literatura sobre ciencia abierta ha estudiado métricas, repositorios, preservación e interoperabilidad. La literatura sobre licencias ha estudiado compatibilidad, doble licenciamiento y cumplimiento. La literatura sobre gobernanza de IA ha estudiado riesgos, auditoría y supervisión humana. Sin embargo, es escasa la investigación que **integra las tres capas** en un mismo artefacto: un régimen de derechos que gobierna qué puede hacerse con un activo, una arquitectura de procedencia que permite verificarlo y un modelo de evaluación que reconoce esa gobernanza como parte de la calidad. Este manuscrito propone esa integración como hipótesis de diseño y ofrece un protocolo para evaluarla.

---

## 3. Metodología

### 3.1 Enfoque

El trabajo se formula como Investigación de Diseño en Sistemas de Información (Design Science Research, DSR), enfoque apropiado para construir y evaluar artefactos que atienden problemas relevantes de sistemas de información (Hevner et al., 2004; Peffers et al., 2007). Para evitar una sobredeclaración metodológica, se distingue entre las actividades realizadas en este manuscrito y las actividades propuestas para etapas posteriores.

En esta versión se desarrolla: (1) análisis conceptual del problema; (2) formalización de requisitos; (3) especificación del artefacto; (4) revisión documental de repositorios públicos, marcos de referencia e instrumentos de licencia; (5) verificación local de un subconjunto de artefactos; y (6) diseño de un protocolo de evaluación futura. No se presentan experimentos de carga ejecutados, pruebas comparativas independientes ni resultados de adopción institucional. Por tanto, los hallazgos son de coherencia conceptual, análisis documental y verificación local acotada, no de eficacia empírica.

### 3.2 Fuentes y fecha de corte

Se utilizaron:

- El manuscrito base v1.0 proporcionado por el autor.
- Los README públicos de `desarrollo-tamv-online-network`, `ISABELLA-VERSION-TERMINUS-V6` e `isabella-ai-tina`.
- Los instrumentos de licencia del repositorio: `LICENSE`, `LICENSE-DOCS`, `LICENSES.md`, `LICENSES/README.md`, `LICENSES/TAMV-PRIVATE-LICENSE-DRAFT.md`, `lib/collaboration/cla.ts`.
- La documentación de licenciamiento: `docs/legal/RESEARCH-SYNTHESIS-HYBRID-LICENSING.md`, `docs/legal/LICENSING-IMPLEMENTATION-PLAN.md`, `docs/legal/LICENSING-VALIDATION-TRACKER.md`, `docs/legal/asset-register.csv`.
- La documentación de arquitectura: `docs/architecture/isabella-unified-model.md`, `docs/standards/etia-v1.md`, `docs/governance/manual-integridad-editorial.md`, `docs/architecture/federation-reconciliation.md`.
- El perfil ORCID público `0009-0008-5050-1539`, consultado mediante la API `pub.orcid.org/v3.0` el 8 de diciembre de 2026.
- La API pública de GitHub para metadatos de los repositorios, consultada el 8 de diciembre de 2026.
- El sitio público `https://desarrollo-tamv-online-network.vercel.app`, consultado en modo de solo lectura el 8 de diciembre de 2026.
- Literatura académica y estándares citados en las referencias.

La consulta a la API de ORCID recuperó **33 grupos de obras**. Ese número es un conteo de grupos de `work-summary`, no necesariamente de publicaciones únicas: ORCID agrupa versiones y duplicados. No se verificó la revisión por pares de cada obra ni la exactitud de cada metadato. Los README constituyen documentación autodeclarada por el proyecto; no sustituyen una auditoría externa, una inspección completa de cada commit o una ejecución independiente de las pruebas.

### 3.3 Criterio de honestidad epistemológica

Se adopta la distinción:

> **DECLARADO ≠ ESPECIFICADO ≠ IMPLEMENTADO ≠ PROBADO ≠ VERIFICADO INDEPENDIENTEMENTE ≠ DESPLEGADO ≠ CERTIFICADO.**

Cada capacidad recibe un estado separado por entorno y versión. Un test local no demuestra disponibilidad en producción; un hash no demuestra veracidad; una firma válida no demuestra autoridad normativa; un despliegue no equivale a certificación; una métrica calculada no demuestra causalidad social; una licencia no demuestra titularidad ni compatibilidad.

### 3.4 Procedimiento de análisis de licenciamiento

Para cada activo se aplica el siguiente procedimiento de nueve pasos:

1. **Delimitar el activo y su frontera.** Archivo, directorio, dataset, modelo, documento, marca o servicio; distinguir código, documentación, datos, contenido de terceros y metadatos.
2. **Identificar titulares y cadena de titularidad.** Autoría, cesiones, contribuciones, empleadores, contratistas, obras por encargo y material de terceros.
3. **Identificar la licencia entrante.** SPDX cuando exista; texto completo, versión y avisos; dependencias directas y transitivas.
4. **Identificar el modo de distribución saliente.** Fuente, binario, SaaS, uso interno, agregación, derivado o mera interacción por red.
5. **Evaluar compatibilidad.** Obra combinada, derivada, agregada o servicio; obligaciones de atribución, copyleft, patentes, marcas y avisos.
6. **Revisar derechos conexos.** Marcas, patentes, secretos industriales, derechos morales, derechos de bases de datos y derechos de imagen.
7. **Revisar datos y comunidad.** Datos personales, datos sensibles, consentimiento, base jurídica, protocolos culturales, CARE y restricciones contractuales.
8. **Registrar la decisión.** Activo, versión, evidencia, licencia saliente, excepciones, responsable, fecha y revisión próxima.
9. **Marcar y contener.** Si algún elemento es desconocido o contradictorio, el activo se marca `UNREVIEWED — DO NOT DISTRIBUTE` y se excluye de builds y publicaciones hasta resolverlo.

Este procedimiento es una herramienta de gobernanza, no un dictamen jurídico. Su valor es hacer explícitos los supuestos y bloquear la distribución cuando faltan derechos.

### 3.5 Límites metodológicos y sesgos

- **Sesgo de autoría.** El autor es fundador de TAMV. La afiliación se declara y se mitiga parcialmente con la separación de estados de evidencia, la inclusión de resultados negativos y la invitación a evaluación independiente.
- **Sesgo documental.** Los README y la documentación del proyecto son autodeclaraciones. Se contrastaron con el código, los tests, la API de GitHub, la API de ORCID y el sitio público, pero no con una auditoría externa.
- **Sesgo de selección bibliográfica.** La revisión no es sistemática. Se priorizaron fuentes primarias, estándares y literatura directamente relevante; no se realizó un metaanálisis.
- **Sesgo temporal.** El estado del artefacto cambia con cada commit. La evidencia de la sección 13 corresponde al commit `2061aa6` y al 8 de diciembre de 2026.
- **Sesgo jurisdiccional.** El análisis legal se centra en México y en instrumentos internacionales; no cubre todas las jurisdicciones donde el software puede desplegarse.

### 3.6 Consideraciones éticas

Esta versión no involucra seres humanos, datos personales de terceros ni experimentos con comunidades. La evidencia de producción se obtuvo mediante consultas HTTP de solo lectura a endpoints públicos. No se accedió a bases de datos de producción, secretos, credenciales ni datos personales. Cualquier piloto futuro con participantes humanos o datos comunitarios requerirá consentimiento informado, revisión ética y un acuerdo de gobernanza de datos.

---

## 4. Arquitectura federada: las siete federaciones funcionales

### 4.1 Principio de federación

Una federación no es una jerarquía de subordinación ni una marca compartida. Es un **acuerdo entre dominios autónomos** que conservan su autoridad sobre sus activos y aceptan un conjunto mínimo de contratos comunes: identificadores, esquemas de eventos, reglas de autorización, obligaciones de evidencia y mecanismos de salida. La federación permite que un nodo comunitario, una institución académica, un servicio técnico y una unidad de gobernanza colaboren sin que ninguno de ellos pueda reescribir unilateralmente las reglas de los demás.

Este principio tiene consecuencias de diseño:

1. **Autoridad local sobre los datos.** Cada federación conserva la titularidad y la custodia de los datos que le corresponden; la federación no absorbe la soberanía del nodo.
2. **Contratos explícitos y versionados.** La interoperabilidad se define por esquema, no por confianza implícita.
3. **Evidencia obligatoria en la frontera.** Un nodo que afirma haber ejecutado una operación debe poder presentar un recibo verificable, no una captura de pantalla.
4. **Salida garantizada.** Cualquier nodo puede retirarse conservando sus datos y su identidad, con obligaciones de exportación y de revocación claramente definidas.
5. **Prohibición de elevación silenciosa.** Ninguna federación puede ampliar su autoridad por el hecho de operar una infraestructura compartida.

### 4.2 Mapa funcional F1–F7

El mapa que se presenta a continuación es un **mapa funcional normativo**: describe qué funciones de gobernanza deben existir y cómo se relacionan. No describe una red desplegada, no agota las áreas de referencia del repositorio y no se declara como el mapa canónico único del ecosistema (véase §4.3).

| Federación | Función de gobernanza | Artefactos típicos | Salida verificable | Lo que no hace |
|---|---|---|---|---|
| **F1. Identidad y confianza** | Establecer quién es un agente, qué credenciales posee y qué puede afirmar | ORCID, ROR, DID/claves, credenciales verificables, registro de afiliaciones | Prueba de identidad y de afiliación con vigencia y revocación | No certifica la calidad científica ni la veracidad de una obra |
| **F2. Conocimiento e investigación** | Organizar obras, metadatos, versiones y citas | Repositorio, esquemas de metadatos, DOI, RO-Crate, registros de obras | Ficha de obra con procedencia, licencia y estado de revisión | No sustituye la revisión por pares ni la validación metodológica |
| **F3. Gobernanza y responsabilidad** | Definir reglas, autorizar acciones, registrar decisiones y resolver apelaciones | Políticas, compuerta *fail-closed*, ledger de decisiones, comités | Decisión motivada, con autoridad, alcance y vía de impugnación | No ejecuta operaciones técnicas por sí misma |
| **F4. Inteligencia artificial** | Proveer capacidades analíticas sujetas a política y supervisión humana | Modelos, clasificadores, agentes, herramientas permitidas, *guardrails* | Salida etiquetada, con versión, límites y trazas | No concede autoridad, no aprueba acciones, no se autoevalúa como suficiente |
| **F5. Aprendizaje y academia** | Formar, evaluar y acreditar competencias y contribuciones | Programas, rúbricas, portafolios, credenciales de aprendizaje | Evidencia de aprendizaje y de evaluación con criterios públicos | No emite títulos oficiales sin reconocimiento de la autoridad competente |
| **F6. Economía y participación** | Sostener el ecosistema mediante aportaciones, membresías y servicios | Contabilidad, membresías, presupuestos, contratos de servicio | Registro financiero auditable y reglas de distribución | No compra titularidad de código, estatus institucional ni aceptación de proyectos |
| **F7. Territorio y comunidad** | Gobernar la relación con el territorio, la memoria y las comunidades | Protocolos comunitarios, datos culturales, acuerdos de retorno | Consentimiento, reglas de acceso y evidencia de beneficio comunitario | No convierte conocimiento comunitario en datos abiertos por defecto |

La numeración F1–F7 es una convención de este manuscrito. Coincide con el mapa canónico de áreas de referencia del repositorio —identidad y confianza; conocimiento e investigación; gobernanza y responsabilidad; inteligencia artificial; aprendizaje y academia; economía y participación; territorio y comunidad— pero **no debe confundirse con otras enumeraciones históricas** que usan los mismos identificadores para contenidos distintos.

### 4.3 Pluralidad de mapas heptafederados

El corpus TAMV conserva al menos seis mapas históricos de «siete federaciones», producidos en momentos y con propósitos diferentes. La documentación de reconciliación los transcribe sin fusionarlos. Tres ejemplos muestran la magnitud de la divergencia:

| Mapa histórico | F1 | F2 | F3 | F4 | F5 | F6 | F7 |
|---|---|---|---|---|---|---|---|
| Manifiesto de estructura final | Capa fundacional | Capa estructural | Capa de conocimiento | Capa narrativa | Capa económica | Capa técnica | Alianza / Isabella |
| Manual Maestro | Mesh / CITEMESH | Identidad | Educación / UTAMV | Transaccional / BookPI | Cognitivo / Isabella | Cultural / DreamSpaces | Logística / turismo / comercio |
| Informe YUN | Comercio local | Turismo y cultura | Academia | Gobierno local | Tecnología | — | — |

Estas listas no son variantes de una misma taxonomía: responden a preguntas distintas (capas de un documento, componentes de una plataforma, sectores de un territorio). Presentarlas como un único mapa «oficial» sería un acto de reconciliación no demostrado.

Por ello se adoptan tres reglas:

1. **Ningún mapa histórico se declara canónico por antigüedad ni por autoría.** La reconciliación requiere un mapeo versionado, con justificación y pruebas de consistencia.
2. **El mapa F1–F7 de este manuscrito es funcional y normativo.** Sirve para asignar responsabilidades de gobernanza, no para describir la topología de despliegue.
3. **La correspondencia entre áreas de referencia y federaciones es explícita.** Cuando se requiera una correspondencia con otro mapa, se publicará como tabla de mapeo separada, con versión y estado de revisión.

La existencia de mapas divergentes no es un defecto que se oculte: es un dato de gobernanza. Un ecosistema que conserva su historia de reconciliación puede auditar cómo cambió de criterio; uno que la borra pierde la capacidad de explicar sus propias decisiones.

### 4.4 Contratos de federación

Cada federación expone un contrato mínimo compuesto por cinco elementos:

- **Capacidades declaradas.** Operaciones que la federación ofrece, con versión y estado de madurez (P0–P10).
- **Esquema de entrada y salida.** Tipos, campos obligatorios, errores y códigos de rechazo.
- **Requisitos de autorización.** Qué credencial, rol o política se exige para cada operación.
- **Obligaciones de evidencia.** Qué recibo, traza o atestación debe producirse y conservarse.
- **Política de datos y licencia.** Qué datos se comparten, bajo qué base jurídica y con qué instrumento de derechos.

Un contrato sin obligaciones de evidencia es una promesa; un contrato sin política de datos es una fuga potencial. La federación solo acepta contratos que incluyan ambos.

### 4.5 Límites del modelo federado

La federación no elimina los problemas de poder. Un nodo que opera la infraestructura común, que controla el registro de identidad o que financia la mayor parte del presupuesto conserva una capacidad de influencia desproporcionada. El diseño debe compensarla con:

- separación de funciones entre quien propone, quien aprueba, quien ejecuta y quien audita;
- publicación de reglas y de sus cambios;
- vías de apelación con plazo y responsable;
- presupuestos y contratos visibles;
- mecanismos de salida que no dependan del consentimiento del nodo dominante.

Sin estas compensaciones, «federación» sería solo una palabra para describir una plataforma centralizada con vocabulario distribuido.

---

## 5. Escalas de agregación y madurez: L0–L10 y P0–P10

### 5.1 Por qué dos escalas distintas

Un error frecuente en los sistemas de indicadores es confundir **dónde ocurre un fenómeno** con **qué tan maduro es el artefacto que lo produce**. Un piloto municipal (nivel territorial local) puede estar altamente maduro; una plataforma nacional (nivel territorial amplio) puede ser solo un prototipo. Si ambas dimensiones se colapsan en un solo número, se pierde la información necesaria para decidir.

Por eso se separan:

- **L (nivel de agregación):** escala institucional o territorial del sujeto observado.
- **P (madurez del activo o capacidad):** estado de desarrollo y evidencia del artefacto.
- **E (nivel de evidencia de una afirmación):** fuerza de la prueba que respalda un enunciado concreto (§1.6).

### 5.2 Escala L0–L10

| Nivel | Sujeto | Ejemplo de unidad de análisis | Riesgo típico de interpretación |
|---|---|---|---|
| L0 | Persona | Investigador, estudiante, contribuyente | Convertir actividad individual en ranking de mérito |
| L1 | Equipo o proyecto | Grupo de trabajo, repositorio | Atribuir al equipo el resultado de una persona |
| L2 | Organización | Asociación, empresa, laboratorio | Suponer personería jurídica no constituida |
| L3 | Nodo comunitario | Colectivo, nodo territorial | Extraer conocimiento sin retorno |
| L4 | Municipio | Real del Monte y otros | Generalizar a partir de un caso |
| L5 | Región subnacional | Estado, corredor regional | Agregar heterogeneidades no comparables |
| L6 | País | México | Importar indicadores de otro circuito |
| L7 | Región transnacional | América Latina | Tratar la región como bloque homogéneo |
| L8 | Red global | Ecosistema internacional | Confundir visibilidad con calidad |
| L9 | Ecosistema federado | Conjunto de federaciones TAMV | Presentar el diseño como red desplegada |
| L10 | Escala civilizatoria | Bienes comunes digitales | Declaraciones universalistas sin evidencia |

**Regla de agregación.** No se promedian niveles L distintos como si fueran la misma unidad. Un indicador de L4 no se suma con uno de L8 para producir un «total TAMV». Cuando se requiera una vista agregada, se publica como **perfil por nivel**, con el denominador y la cobertura de cada nivel explícitos.

### 5.3 Escala P0–P10

| Estado | Nombre | Definición operativa | Evidencia mínima |
|---|---|---|---|
| P0 | Idea | Propuesta sin especificación | Ninguna |
| P1 | Especificado | Contrato, esquema o política con criterios de aceptación | Documento versionado |
| P2 | Prototipo | Implementación exploratoria, no integrada | Código en rama, sin pruebas de aceptación |
| P3 | Implementado | Código integrado en un commit identificable | Revisión de código y pruebas unitarias |
| P4 | Probado | Ejecución reproducible en entorno declarado | Resultados y fallos publicados |
| P5 | Integrado | Funciona dentro del sistema completo | Pruebas de integración |
| P6 | Piloto | Uso controlado con usuarios o datos reales | Acuerdo, alcance y evaluación |
| P7 | Desplegado | Disponible en el entorno objetivo | Evidencia de despliegue y monitoreo básico |
| P8 | Operativo | Disponible con objetivos de servicio y soporte | SLO, alertas, respuesta a incidentes |
| P9 | Auditado externamente | Revisión independiente de un alcance definido | Informe de tercero |
| P10 | Certificado/acreditado | Certificación vigente por organismo competente | Registro público y alcance |

**Regla del componente más débil.** La madurez de un sistema compuesto no supera la de su componente crítico menos maduro. Un sistema con autenticación en P8 y cifrado en P2 no es un sistema P8. Se publica como **vector de madurez**, no como un valor único.

### 5.4 Relación entre E y P

E y P responden a preguntas distintas:

- **E** responde: «¿qué tan fuerte es la evidencia de esta afirmación?».
- **P** responde: «¿qué tan maduro es este activo o capacidad?».

Una capacidad puede estar en P7 (desplegada) y, sin embargo, una afirmación concreta sobre ella puede tener E1 (solo declarada). Por ejemplo: un endpoint puede estar desplegado (P7) mientras la afirmación «cumple OWASP API Top 10» sigue en E1 si no existe una evaluación publicada. Mezclar ambos ejes produce dos errores simétricos: inflar la evidencia por el hecho de desplegar, o infravalorar un activo maduro porque su documentación es pobre.

---

## 6. Gobernanza constitucional y compuerta *fail-closed*

### 6.1 El invariante de separación

Todo el modelo descansa en una distinción que no admite atajos:

> **CAPACIDAD ≠ AUTORIDAD ≠ EJECUCIÓN ≠ EVIDENCIA ≠ APRENDIZAJE ≠ PRODUCCIÓN.**

- **Capacidad:** el sistema *puede* calcular, clasificar o recomendar.
- **Autoridad:** una política y un responsable humano *conceden* permiso para actuar.
- **Ejecución:** la operación se realiza y se registra.
- **Evidencia:** existe un recibo verificable de lo ocurrido.
- **Aprendizaje:** el sistema actualiza criterios a partir de resultados.
- **Producción:** el artefacto opera en el entorno objetivo con soporte.

La IA puede contribuir a la capacidad y al aprendizaje. No puede concederse autoridad a sí misma, no puede declarar su propia ejecución como evidencia suficiente y no puede promover un artefacto a producción.

### 6.2 Definición formal de la compuerta

Sea una acción `a` solicitada por un agente `g` sobre un recurso `r` en un contexto `c`. La compuerta de autorización `G` se define como:

```
G(a, g, r, c) = P(a, r, c) ∧ A(g, a, r) ∧ E(a, c) ∧ V(a, c)
```

donde:

- `P` = la acción está permitida por una política vigente para el recurso y el contexto.
- `A` = el agente posee la autoridad y el alcance necesarios, verificados del lado servidor.
- `E` = existe la evidencia previa exigida por la política (por ejemplo, aprobación humana o prueba de integridad).
- `V` = la acción es reversible o existe un plan de reversión aceptado.

Si cualquiera de los cuatro términos es falso, el resultado es **DENY** por defecto. La compuerta no «falla abierta» ante un error de configuración: un error se trata como ausencia de permiso.

### 6.3 Estados de decisión

La compuerta no produce solo dos resultados. Distingue cuatro estados, cada uno con una consecuencia operativa:

| Estado | Significado | Consecuencia |
|---|---|---|
| `ALLOW` | Los cuatro términos son verdaderos | Se ejecuta y se emite recibo |
| `DENY` | Al menos un término es falso de forma definitiva | Se rechaza, se registra el motivo y no se reintenta automáticamente |
| `REPAIR` | La acción es admisible pero falta un requisito subsanable | Se devuelve una lista de reparaciones; no se ejecuta hasta completarlas |
| `ESCALATE` | La decisión excede la autoridad del agente | Se deriva a un responsable humano con plazo y traza |

La distinción entre `DENY` y `REPAIR` evita dos patologías: el rechazo opaco que no explica cómo corregir, y el reintento silencioso que convierte un fallo de configuración en una acción ejecutada.

### 6.4 Separación de funciones

Ninguna operación crítica debe concentrar las cuatro funciones en el mismo actor:

1. **Proponente:** solicita la acción y aporta el contexto.
2. **Aprobador:** verifica política, autoridad y evidencia; concede o niega.
3. **Ejecutor:** realiza la operación técnica.
4. **Auditor:** revisa el recibo y detecta divergencias.

En sistemas pequeños, una misma persona puede desempeñar más de un rol, pero la **traza debe registrar qué rol ejerció en cada paso**. La concentración de roles no se prohíbe; se hace visible para que pueda evaluarse el riesgo.

### 6.5 Registro de decisiones y apelación

Toda decisión produce un evento canónico con, al menos: identificador de la acción, agente, recurso, contexto, política aplicada y su versión, términos evaluados, estado resultante, motivo, evidencia adjunta, sello de tiempo y firma. El registro es **append-only** y admite correcciones por eventos compensatorios, no por borrado.

La apelación es parte del diseño: un agente afectado por un `DENY` debe poder solicitar revisión, aportar evidencia nueva y recibir una respuesta motivada dentro de un plazo. Sin apelación, la compuerta se convierte en un poder sin contrapeso.

### 6.6 Flujo de ejemplo

Considérese una operación de aprobación de un modelo de aprendizaje automático en el runtime Isabella. El flujo mínimo es:

1. El proponente solicita `approve(model_id)` y adjunta métricas de validación.
2. El aprobador verifica que el modelo pertenece a la política vigente, que las métricas superan el umbral y que existe revisión humana registrada.
3. Si falta la revisión humana, la compuerta devuelve `REPAIR` con la lista de requisitos.
4. Si el agente no tiene el rol de aprobador, devuelve `ESCALATE`.
5. Si todo se cumple, el ejecutor aplica el cambio y el auditor recibe el recibo.

Este flujo es deliberadamente más lento que una llamada directa. La lentitud es el precio de la trazabilidad; su justificación es que las decisiones irreversibles no deben optimizarse por latencia.

### 6.7 Anticorrupción del modelo

Se identifican cinco amenazas internas al propio mecanismo de gobernanza:

- **Auto-concesión:** un componente se asigna autoridad a sí mismo. Mitigación: la autoridad se verifica contra una fuente externa al componente.
- **Evidencia circular:** el sistema usa su propia salida como prueba de su corrección. Mitigación: separar la fuente de evidencia del objeto evaluado.
- **Reintento silencioso:** un fallo se reintenta hasta que «pasa». Mitigación: el reintento requiere un evento explícito y un nuevo contexto.
- **Deriva de política:** la política cambia sin versión ni registro. Mitigación: versionado y *hash* de la política aplicada en cada decisión.
- **Captura del auditor:** quien audita depende de quien ejecuta. Mitigación: independencia del auditor y publicación de conflictos.

---

## 7. Procedencia y evidencia computable

### 7.1 Qué prueba y qué no prueba la criptografía

La integridad criptográfica es una herramienta poderosa y frecuentemente malinterpretada. Conviene fijar sus límites antes de describir el mecanismo:

| Propiedad | Lo que demuestra | Lo que **no** demuestra |
|---|---|---|
| Función hash | Que un contenido coincide con una huella, salvo colisión | Que el contenido sea verdadero, útil o esté autorizado |
| Firma digital | Que una clave privada firmó un mensaje | Que el firmante tuviera autoridad o actuara correctamente |
| Árbol de Merkle | Que un elemento pertenece a una raíz publicada | Que el archivo esté disponible o que el operador sea honesto |
| Registro encadenado | Que no hubo alteración interna sin detección | Que no hubo omisión, colusión o reescritura del consenso |
| Sello de tiempo | Que un dato existía en un instante dado | Que el dato fuera correcto en ese instante |
| Credencial verificable | Que un emisor emitió una afirmación y que no fue revocada | Que la afirmación sea verdadera |

Estas distinciones no son pesimismo técnico: son la condición para que la evidencia sea interpretable. Un sistema que confunde «hash válido» con «hecho verificado» produce una falsa sensación de rigor.

### 7.2 Evento canónico

La unidad mínima de procedencia es un **evento canónico**: una estructura serializada de forma determinista, con un esquema versionado y un conjunto de campos obligatorios.

```json
{
  "schema": "tamv.provenance.event/1",
  "event_id": "uuid",
  "occurred_at": "RFC3339",
  "actor": { "id": "string", "role": "string", "credential": "string|null" },
  "action": { "type": "string", "subject": "string", "parameters_digest": "sha256:..." },
  "policy": { "id": "string", "version": "string", "digest": "sha256:..." },
  "evidence": [ { "kind": "string", "digest": "sha256:...", "uri": "string|null" } ],
  "prev_event_digest": "sha256:...|null",
  "signature": { "alg": "string", "key_id": "string", "value": "base64" }
}
```

La canonicalización debe especificarse (por ejemplo, JSON Canónico o una serialización determinista documentada) para que dos implementaciones independientes calculen el mismo *digest*. Sin canonicalización, el mismo objeto produce hashes distintos y la verificación se vuelve dependiente de la implementación.

### 7.3 Cadena de eventos y checkpoints

Cada evento referencia el *digest* del evento anterior, formando una cadena. Periódicamente se calcula una **raíz de Merkle** sobre un lote de eventos y se publica como *checkpoint*. La raíz permite:

- verificar la inclusión de un evento sin revelar el lote completo;
- detectar la reescritura de un segmento de la cadena;
- anclar el estado en un medio externo (publicación, sello de tiempo, registro de transparencia).

El checkpoint no sustituye la custodia. Un atacante con control total del registro puede reescribir la cadena y recalcular las raíces; la defensa consiste en **anclajes externos** y **testigos independientes** que conserven copias de las raíces. Sin al menos un anclaje fuera del control del operador, la garantía contra un administrador malicioso es limitada.

### 7.4 Mapeo a estándares

El modelo se alinea con estándares existentes en lugar de inventar un vocabulario cerrado:

| Necesidad | Estándar | Uso en TAMV |
|---|---|---|
| Describir entidades, actividades y agentes | W3C PROV | Vocabulario para el evento y sus relaciones |
| Procedencia de build | SLSA | Niveles de garantía del pipeline |
| Metadatos de cadena de suministro | in-toto | Atestaciones y verificación de pasos |
| Firma y transparencia | Sigstore / Rekor | Firma de artefactos y registro de transparencia |
| Procedencia de contenido | C2PA | Medios con manifiesto de origen y edición |
| Credenciales | W3C Verifiable Credentials | Afiliaciones, roles y revocación |
| Empaquetado de investigación | RO-Crate | Datos, código y contexto en un solo paquete |
| Identificadores | ORCID, ROR, DOI, Handle | Personas, organizaciones y obras |

La alineación es declarativa hasta que exista una implementación verificable. La sección 13 documenta qué partes están implementadas y cuáles permanecen en nivel E1–E2.

### 7.5 Recibo de evidencia

Un **recibo de evidencia** es la representación verificable de que una operación ocurrió bajo una política. Debe permitir que un consumidor independiente responda, sin confiar en el productor:

1. ¿Quién emitió el recibo y con qué clave?
2. ¿Qué acción se realizó sobre qué recurso?
3. ¿Qué política y versión se aplicaron?
4. ¿Qué evidencia se adjuntó y cuál es su *digest*?
5. ¿El recibo pertenece a una cadena íntegra y a un *checkpoint* publicado?
6. ¿La clave sigue vigente o fue revocada?

La verificación se realiza del lado del consumidor. Un *badge* enviado por el navegador o una captura de pantalla no son evidencia; son afirmaciones sobre evidencia.

### 7.6 Límites operativos

- **Disponibilidad.** Un *digest* prueba integridad, no que el contenido siga accesible. Se requiere replicación y política de retención.
- **Gestión de claves.** La firma vale lo que vale la custodia de la clave. Rotación, revocación y separación de funciones son obligatorias.
- **Colusión.** Varios testigos que comparten operador no son independientes. La independencia debe documentarse.
- **Escala.** Encadenar todos los eventos puede ser costoso. Se requiere muestreo, agregación por lotes y políticas de retención diferenciadas.
- **Privacidad.** Un registro inmutable puede inmortalizar datos personales. La minimización y el derecho de supresión deben resolverse en el diseño, no después.

---

## 8. Marco de licenciamiento híbrido TAMV (THLF)

### 8.1 Definición

El **Marco de Licenciamiento Híbrido TAMV** (TAMV Hybrid Licensing Framework, THLF) es una arquitectura de derechos **por activo**, no una licencia universal. Su tesis es simple y exigente:

> Un ecosistema que mezcla software, documentación, datos, marcas, contenidos comunitarios y modelos no puede describirse con un solo instrumento sin mentir sobre alguno de ellos.

El THLF no crea derechos que el titular no posea. Organiza los instrumentos existentes, define reglas de precedencia, hace explícitas las exclusiones y conecta cada activo con evidencia de titularidad, licencia entrante, licencia saliente y obligaciones.

### 8.2 Las siete capas

El repositorio documenta cinco capas; este manuscrito las extiende a siete para cubrir dos dimensiones que la práctica revela como críticas: los datos personales/comunitarios y la evidencia académica/técnica.

| Capa | Instrumento | Alcance | Exclusión explícita |
|---|---|---|---|
| **1. Software público** | Apache-2.0 | Código fuente original expresamente incluido | Marcas, activos privados, dependencias de terceros |
| **2. Documentación y obras editoriales** | CC BY 4.0 | Texto, diagramas y materiales editoriales con derechos despejados | Software, datos personales, obras de terceros, contenido privado |
| **3. Datos públicos seleccionados** | ODbL 1.0 | Solo datasets identificados con manifiesto y revisión | Datos personales, marcas, contenido no revisado |
| **4. Activos privados** | Licencia privada TAMV (borrador) | Módulos, especificaciones y *know-how* enumerados en anexo firmado | Código ya publicado bajo Apache-2.0; derechos de terceros |
| **5. Identidad y afiliación** | Política de marca + términos de membresía | Nombres, logotipos, perfiles, credenciales, servicios | Licencia de software o de datos personales |
| **6. Datos personales y comunitarios** | Base jurídica + consentimiento + protocolos | Datos de personas y conocimiento comunitario | Apertura por defecto; licencia abierta sobre datos personales |
| **7. Evidencia académica y técnica** | Metadatos, DOI/ORCID, recibos, SBOM | Prioridad, procedencia, sellado, trazabilidad | No concede derechos de explotación comercial por sí misma |

La capa 7 no es una licencia de propiedad intelectual en sentido estricto: es una **capa de evidencia y atribución** que acompaña a las anteriores. Su función es que la prioridad, la autoría y la procedencia sean verificables sin alterar el régimen de derechos del activo subyacente.

### 8.3 Reglas de precedencia

El THLF establece un orden de decisión que evita la suma automática de licencias:

1. **Aviso específico del activo.** Un aviso por archivo o directorio prevalece solo para el activo que identifica y solo si quien lo emite tiene autoridad.
2. **Instrumento de la capa.** Si no hay aviso específico, se aplica el instrumento de la capa a la que pertenece el activo.
3. **Licencia de terceros.** Los materiales de terceros conservan su licencia; el THLF no los relicencia.
4. **Exclusión por incertidumbre.** Si la titularidad o la licencia es incierta, el activo se marca `UNREVIEWED — DO NOT DISTRIBUTE`.
5. **Datos personales.** Ninguna capa autoriza el tratamiento de datos personales sin base jurídica, transparencia y medidas de seguridad.
6. **Prevalencia de la ley.** Ningún instrumento del THLF prevalece sobre normas imperativas o derechos irrenunciables.

Estas reglas se aplican en el orden indicado. La capa no «se suma» a otra: se selecciona el instrumento aplicable y se documentan las obligaciones resultantes.

### 8.4 Procedimiento de decisión por activo

Para cada activo se ejecuta un procedimiento de nueve pasos, ya introducido en §3.4. Su salida es una ficha con los siguientes campos mínimos:

| Campo | Contenido |
|---|---|
| `asset_id` | Identificador estable |
| `path_or_scope` | Archivo, directorio, dataset, marca o servicio |
| `category` | software, documentación, datos, marca, contenido, modelo, servicio |
| `title_holder` | Titular probado y evidencia de la cadena de titularidad |
| `inbound_license` | Licencia entrante en SPDX o «desconocida» |
| `outbound_license` | Licencia saliente decidida |
| `obligations` | Atribución, avisos, copyleft, patentes, marcas |
| `personal_data` | Sí/no y base jurídica |
| `third_party` | Sí/no y licencia de origen |
| `status` | `CLEARED`, `RESTRICTED`, `UNREVIEWED` |
| `reviewer` | Responsable y fecha |
| `next_review` | Fecha de revisión |

Un activo sin ficha no se publica, no entra al build y no se distribuye. La ausencia de ficha es un estado de bloqueo, no un estado neutro.

### 8.5 Matriz de compatibilidad

La compatibilidad no se decide por el nombre de la licencia, sino por el modo de combinación y de distribución. La siguiente matriz es orientativa y **no sustituye una revisión jurídica**:

| Activo entrante → saliente | Apache-2.0 | CC BY 4.0 | ODbL 1.0 | Privada TAMV |
|---|---|---|---|---|
| **Código MIT/BSD/ISC** | Compatible con avisos | No aplica (software) | No aplica | Solo si el contrato lo permite |
| **Código Apache-2.0** | Compatible | No aplica | No aplica | No se puede cerrar retroactivamente |
| **Código GPL/AGPL** | Incompatible en obra combinada | No aplica | No aplica | Incompatible salvo análisis específico |
| **Documentación CC BY 4.0** | No aplica | Compatible con atribución | No aplica | Solo con permiso del autor |
| **Documentación CC BY-SA** | No aplica | Requiere compartir igual | No aplica | Incompatible con cierre |
| **Datos ODbL** | No aplica | No aplica | Compatible con atribución y *share-alike* | Requiere revisión |
| **Datos con derechos de *sui generis*** | No aplica | No aplica | Posible tras revisión | Requiere autorización |
| **Marca registrada** | No cubierta por licencia de código | No cubierta | No cubierta | Instrumento separado |

Tres advertencias:

- **Agregación no es derivación.** Distribuir Apache-2.0 junto a GPL en un mismo medio puede ser agregación; integrarlos en una obra combinada es otra cosa. La frontera depende del acoplamiento.
- **SaaS no es distribución.** Algunas licencias (AGPL) tratan el uso por red como distribución; otras no. El modo de despliegue cambia el análisis.
- **Compatibilidad ≠ cumplimiento.** Que dos licencias sean compatibles no exime de cumplir obligaciones de aviso, atribución o patentes.

### 8.6 Régimen de contribuciones: DCO y CLA

El repositorio contiene un acuerdo de colaborador (`TAMV-CLA-1.0.0`) que combina elementos de DCO y de CLA. El THLF distingue ambas funciones:

- **DCO (Developer Certificate of Origin).** El contribuyente certifica que tiene derecho a enviar la contribución y que acepta su distribución bajo la licencia del proyecto. Documenta procedencia; no concede derechos adicionales.
- **CLA (Contributor License Agreement).** Puede conceder al proyecto derechos adicionales (por ejemplo, relicenciar o sublicenciar). Requiere explicación, aceptación expresa y una justificación concreta.

La recomendación es **DCO como base** y CLA **solo si se necesita una concesión adicional específica**, por ejemplo para sostener un modelo de doble licenciamiento. Un CLA genérico sin necesidad identificada agrega fricción y riesgo de captura.

El texto actual del CLA declara que el código original se ofrece bajo Apache-2.0 y la documentación narrativa bajo CC BY 4.0, y que los datasets requieren revisión específica. Esa declaración es coherente con el THLF, pero su aceptación electrónica y su archivo probatorio deben verificarse antes de tratarla como evidencia (nivel E3 como máximo hasta entonces).

**Riesgo de relicenciamiento.** Un titular no puede relicenciar contribuciones ajenas sin permiso. Si el proyecto acepta contribuciones bajo DCO y luego pretende cambiar a una licencia privada, necesita una concesión suficiente o el consentimiento de los contribuyentes. El THLF prohíbe presentar un cambio de licencia como si fuera una decisión unilateral del fundador cuando existen contribuciones de terceros.

### 8.7 Marca, afiliación y denominaciones

La literatura sobre marcas en código abierto distingue con claridad los derechos sobre el código de los derechos sobre el signo (Chestek, 2012). Compartir el código no autoriza a usar la marca, a sugerir afiliación ni a presentar un derivado como oficial.

El THLF establece:

- **Denominaciones reservadas.** «TAMV», «TAMV Online Network», «Isabella Villaseñor», «TINA», «Génesis Ω∞», «Kaos Audio System» y los signos asociados no se conceden por la licencia de software ni por la licencia de documentación.
- **Uso nominativo permitido.** Se permite la referencia descriptiva («basado en», «compatible con») siempre que no induzca a confusión ni sugiera patrocinio.
- **Prohibición de afiliación implícita.** Un derivado no puede presentarse como «oficial» sin autorización escrita.
- **Separación de membresía.** Una membresía no compra titularidad de código, estatus institucional ni aceptación de proyectos.
- **Registro pendiente.** No se afirma que las denominaciones estén registradas ante autoridad alguna sin evidencia documental.

### 8.8 Datos personales y conocimiento comunitario

La capa 6 es la más delicada porque no se resuelve con una licencia. Se requieren, como mínimo:

- **Base jurídica** para el tratamiento (consentimiento, contrato, interés legítimo u otra prevista por la ley aplicable).
- **Aviso de privacidad** con finalidades, retención, destinatarios y derechos.
- **Minimización** y limitación de finalidad.
- **Medidas de seguridad** proporcionales al riesgo.
- **Derechos de acceso, rectificación, cancelación y oposición** con procedimiento y plazo.
- **Protocolos comunitarios** cuando el conocimiento pertenece a un pueblo o colectivo, con autoridad para decidir sobre su circulación (CARE).

La apertura no es el valor supremo cuando hay derechos de terceros. Un dataset puede ser técnicamente publicable y jurídicamente restringido; en ese caso prevalece la restricción.

### 8.9 SBOM y evidencia de release

Cada release debe producir, como mínimo:

1. **SBOM** en SPDX o CycloneDX, con dependencias directas y transitivas.
2. **Lista de licencias** y avisos requeridos.
3. **Procedencia de build** (SLSA o equivalente) con commit, builder y materiales.
4. **Resultados de pruebas** con entorno, versión y fallos.
5. **Ficha de activos** con estado `CLEARED`/`RESTRICTED`/`UNREVIEWED`.
6. **Recibo de release** firmado y anclado.

Sin estos artefactos, un release es una afirmación, no una evidencia. La mera existencia de un workflow de SBOM no equivale a un SBOM generado y verificado; la sección 13 documenta este punto con el estado real del CI.

### 8.10 Amenazas al régimen de licencias

| Amenaza | Descripción | Mitigación |
|---|---|---|
| **Relicenciamiento indebido** | Cambiar la licencia de contribuciones ajenas | DCO/CLA, registro de contribuyentes, revisión |
| **Licencia entrante incompatible** | Incorporar GPL en una obra que se distribuye como Apache-2.0 | Escaneo de licencias, allowlist, revisión por componente |
| **Licencia lavada** | Reemplazar avisos de terceros por un aviso propio | Preservar NOTICE, verificar cabeceras |
| **Copia propietaria oculta** | Mantener un directorio con licencia propietaria dentro de un repo abierto | Exclusión explícita del build, documentación de la frontera |
| **Datos personales abiertos** | Publicar un dataset con datos identificables | Revisión de privacidad, anonimización, base jurídica |
| **Marca apropiada** | Usar el nombre del proyecto para un derivado | Política de marca, uso nominativo, vigilancia |
| **Evidencia fabricada** | Presentar un SBOM o recibo no verificado | Verificación del consumidor, anclaje, auditoría |

El caso de `services/isabella/` es instructivo: contiene 1 947 archivos rastreados con una `LICENSE` propietaria («todos los derechos reservados»), pero está excluido de `tsconfig.json` (`exclude: ["node_modules", "services"]`) y de `.dockerignore`. Esa exclusión es una medida de contención, no una resolución de derechos. El activo sigue presente en el repositorio público y su licencia sigue siendo propietaria; la frontera debe documentarse y revisarse, no darse por resuelta.

### 8.11 Enforcement

El THLF se aplica con controles automatizados y humanos:

- **Puerta de licencias en CI:** falla si aparece una licencia no permitida o un activo `UNREVIEWED` en el build.
- **Allowlist de dependencias:** cada dependencia nueva requiere revisión de licencia y de seguridad.
- **Verificación de avisos:** el build conserva `LICENSE`, `NOTICE` y avisos de terceros.
- **Ficha de activo obligatoria:** sin ficha, el activo no se publica.
- **Revisión humana de excepciones:** toda excepción se registra con responsable y fecha.

La automatización produce alertas; la decisión jurídica es humana. Un *script* que «aprueba» una licencia no sustituye la revisión.

### 8.12 Lo que el marco no hace

Para evitar la sobredeclaración, se enumera explícitamente:

- **No certifica titularidad.** Una ficha acredita que se revisó, no que el titular sea indiscutible.
- **No certifica compatibilidad.** La matriz es orientativa; la conclusión requiere análisis jurídico.
- **No concede derechos sobre marcas ni datos personales.**
- **No sustituye una auditoría de seguridad ni una revisión por pares.**
- **No garantiza que el código desplegado corresponda al código licenciado.**
- **No produce «blindaje legal completo».** La protección es por capas, verificable y limitada; su eficacia depende de la cadena de titularidad y del cumplimiento efectivo.

La expresión «blindaje» se usa en este manuscrito solo como metáfora de defensa en profundidad, nunca como garantía jurídica absoluta.

---

## 9. Métricas multidimensionales

### 9.1 Principios

El sistema de métricas se diseña contra cuatro patologías conocidas:

1. **Reduccionismo:** un solo número que sustituye el juicio.
2. **Goodhart:** un indicador que se convierte en objetivo y deja de medir lo que pretendía.
3. **Opacidad:** métricas sin denominador, ventana o fuente.
4. **Captura:** métricas que favorecen al operador de la infraestructura.

Por ello se adopta un **vector de evaluación**, no un *score* único. Cada dimensión se publica con definición, fórmula, denominador, ventana temporal, fuente y límites de interpretación.

### 9.2 Dimensiones

| Dimensión | Pregunta | Ejemplos de señal | Límite |
|---|---|---|---|
| **D1. Impacto académico** | ¿La obra circula y se discute en circuitos académicos? | Citas, revisiones, indexación, DOI | No mide calidad ni originalidad |
| **D2. Reutilización técnica** | ¿El código se usa, se bifurca o se integra? | Descargas, *forks*, dependencias, issues | Popularidad ≠ corrección |
| **D3. Incidencia socioterritorial** | ¿Hay beneficio verificable en el territorio? | Adopción local, formación, acuerdos | Difícil de atribuir causalmente |
| **D4. Apertura** | ¿Qué puede reutilizarse y bajo qué condiciones? | Licencias, metadatos, datos, APIs | Apertura ≠ ausencia de restricciones legítimas |
| **D5. Calidad de evidencia** | ¿Qué tan fuerte es la prueba de las afirmaciones? | Nivel E, reproducibilidad, auditoría | Declarar E no es alcanzar E |
| **D6. Madurez de licenciamiento (IML)** | ¿El régimen de derechos está inventariado y aplicado? | Cobertura de fichas, SBOM, avisos | No certifica titularidad |
| **D7. Procedencia de evidencia (IPE)** | ¿La evidencia es verificable por un tercero? | Recibos, firmas, anclajes | Integridad ≠ veracidad |

### 9.3 Índice de madurez de licenciamiento (IML)

El IML es una escala ordinal de 0 a 6 que resume el estado de gobernanza de derechos de un activo o de un release. No es un promedio: se calcula por **nivel alcanzado** y se reporta con el nivel más bajo de los componentes críticos.

| Nivel | Criterio |
|---|---|
| IML-0 | Sin identificación de licencia ni de titular |
| IML-1 | Licencia declarada, sin inventario de activos |
| IML-2 | Inventario parcial con lagunas declaradas |
| IML-3 | Inventario completo de activos del release |
| IML-4 | SBOM y avisos verificados; compatibilidad revisada |
| IML-5 | Revisión jurídica documentada del release |
| IML-6 | Auditoría externa de licenciamiento con vigencia |

**Regla.** El IML de un release es el mínimo de sus componentes críticos. Un release con SBOM completo (IML-4) pero con un activo `UNREVIEWED` en el build es IML-2, porque la laguna domina.

### 9.4 Índice de procedencia de evidencia (IPE)

El IPE mide la capacidad de un tercero para verificar una afirmación sin confiar en el productor.

| Nivel | Criterio |
|---|---|
| IPE-0 | Afirmación sin artefacto |
| IPE-1 | Artefacto disponible, sin integridad verificable |
| IPE-2 | Artefacto con *digest* publicado |
| IPE-3 | Recibo firmado por el productor |
| IPE-4 | Recibo encadenado y anclado externamente |
| IPE-5 | Verificación reproducible por un tercero independiente |
| IPE-6 | Auditoría continua con testigos independientes |

**Regla.** El IPE de una afirmación no puede superar el nivel de su eslabón más débil. Un recibo firmado (IPE-3) sobre un artefacto sin *digest* verificable es IPE-1.

### 9.5 Denominadores, ventanas y límites

Toda métrica publicada debe especificar:

- **Universo:** qué se cuenta y qué se excluye.
- **Denominador:** población de referencia.
- **Ventana:** periodo y fecha de corte.
- **Fuente:** sistema de origen y método de extracción.
- **Cobertura:** porcentaje de la población con datos completos.
- **Incertidumbre:** intervalos o limitaciones conocidas.

Una tasa sin denominador es una anécdota; una tendencia sin ventana es una impresión.

### 9.6 Antídotos contra Goodhart

- **Múltiples indicadores por dimensión**, con interpretación conjunta.
- **Revisión cualitativa** obligatoria antes de cualquier decisión.
- **Publicación de resultados negativos** y de casos fallidos.
- **Rotación y revisión periódica** de los indicadores.
- **Prohibición de uso punitivo** de un indicador aislado para contratación, financiación o promoción.
- **Auditoría del propio sistema de métricas**, no solo de los evaluados.

---

## 10. Modelo económico y sostenibilidad

### 10.1 El problema de sostenibilidad

Un ecosistema de infraestructura abierta enfrenta una tensión estructural: el valor que produce es colectivo, pero el costo de operarlo es concreto. Servidores, revisión legal, auditoría, soporte, formación y mantenimiento de dependencias requieren financiamiento. Si el modelo de ingresos contradice la promesa de apertura, la gobernanza se vuelve retórica; si el modelo depende de extraer valor de las comunidades, reproduce las asimetrías que dice combatir.

El THLF introduce una restricción adicional: **la sostenibilidad no puede financiarse vendiendo derechos que no se poseen ni revirtiendo licencias ya concedidas.** Un proyecto que relicencia contribuciones ajenas para financiarse destruye la confianza que necesita para sobrevivir.

### 10.2 Fuentes de ingreso compatibles

| Fuente | Compatibilidad con el THLF | Condición |
|---|---|---|
| Membresías y aportaciones | Alta | No compran titularidad, estatus ni aceptación de proyectos |
| Servicios profesionales (integración, soporte, formación) | Alta | Se prestan sobre el código abierto sin cerrarlo |
| Financiamiento público o filantrópico | Alta | Sujeto a reglas de transparencia y de conflicto de interés |
| Formación y certificación de competencias | Media | La certificación no debe implicar aval científico no demostrado |
| Licencia comercial de módulos privados | Media | Requiere titularidad suficiente y separación clara |
| Patrocinio con visibilidad de marca | Media | No debe sugerir control editorial ni científico |
| Venta de datos personales | **Incompatible** | Contradice la capa 6 y la base jurídica |
| Venta de posiciones en rankings | **Incompatible** | Destruye la independencia de las métricas |

La tabla no es una lista de ingresos existentes: es un marco de compatibilidad. Este manuscrito no declara ingresos, contratos ni sostenibilidad financiera verificada.

### 10.3 Doble licenciamiento

El doble licenciamiento —una licencia abierta más una licencia comercial alternativa— es una estrategia documentada en la literatura (Välimäki, 2002; Comino & Manenti, 2011). Su viabilidad depende de tres condiciones:

1. **Titularidad suficiente.** El licenciante debe poder conceder ambas licencias sobre todo el código. Las contribuciones de terceros bajo DCO no lo permiten sin una concesión adicional.
2. **Segmentación real.** Debe existir un segmento dispuesto a pagar por condiciones que la licencia abierta no ofrece (por ejemplo, soporte, garantías, integración o excepción de copyleft).
3. **Legitimidad comunitaria.** La comunidad debe percibir que la versión abierta es completa y no una versión deliberadamente limitada para forzar la compra.

Riesgos:

- **Resentimiento y bifurcación.** Si la comunidad considera que el modelo es extractivo, puede bifurcar el proyecto.
- **Complejidad de cumplimiento.** Dos regímenes aumentan la carga de auditoría.
- **Confusión de marca.** Los usuarios pueden no distinguir la versión abierta de la comercial.
- **Captura del roadmap.** Las prioridades pueden desplazarse hacia clientes de pago.

El THLF no adopta el doble licenciamiento como política general. Lo admite **solo para activos privados enumerados** y con revisión jurídica, no para el software ya publicado bajo Apache-2.0.

### 10.4 Economía de la gobernanza

La gobernanza tiene costos que suelen omitirse:

- **Inventario y SBOM:** herramientas, tiempo de revisión, mantenimiento.
- **Revisión legal:** contratos, licencias, privacidad, marcas.
- **Auditoría:** interna y externa.
- **Operación de CI/CD:** cómputo, almacenamiento, seguridad de la cadena de suministro.
- **Respuesta a incidentes:** disponibilidad, guardia, comunicación.
- **Formación:** personal y comunidad.

Un presupuesto que financia el desarrollo pero no la gobernanza produce sistemas que funcionan y no pueden demostrarse. El THLF exige que el costo de gobernanza se presupueste como parte del producto, no como un gasto opcional.

### 10.5 Distribución de valor

Se proponen tres principios:

1. **Retorno comunitario.** Una parte del excedente se destina a las comunidades cuyo conocimiento o territorio sostiene el ecosistema, con mecanismos decididos por ellas.
2. **Transparencia presupuestaria.** Publicación de ingresos y egresos agregados, con protección de datos personales y de contratos confidenciales.
3. **Compensación de trabajo.** El mantenimiento, la revisión y la moderación son trabajo; su invisibilidad es una forma de extracción.

### 10.6 Límites

Este apartado es normativo, no descriptivo. No se afirma que TAMV tenga un modelo de ingresos operativo, ni contratos firmados, ni sostenibilidad financiera demostrada. La sección 13 documenta únicamente lo observable en el repositorio y en el despliegue.

---

## 11. Seguridad, privacidad y gobernanza de datos

### 11.1 Modelo de amenazas

El modelo de amenazas se organiza en seis superficies:

| Superficie | Amenaza | Control mínimo |
|---|---|---|
| **Autenticación** | Suplantación, robo de sesión, credenciales débiles | OAuth/OIDC, *Bearer* verificado del lado servidor, rotación |
| **Autorización** | Acceso a objetos de otros usuarios, escalada de privilegios | Comprobación por recurso, roles, *deny by default* |
| **Entrada** | Inyección, deserialización, *prompt injection* | Validación de esquema, listas permitidas, aislamiento |
| **Salida** | Fuga de datos, SSRF, exfiltración | Listas de destino, límites, redacción |
| **Cadena de suministro** | Dependencia comprometida, *typosquatting* | SBOM, bloqueo de versiones, firma, revisión |
| **Operación** | Configuración insegura, secretos expuestos | Gestión de secretos, *least privilege*, monitoreo |

### 11.2 Correspondencia con OWASP API Security Top 10

Sin afirmar cumplimiento, el diseño se orienta por las categorías de OWASP API Security Top 10 (2023):

- **API1: Broken Object Level Authorization.** Cada acceso a un recurso verifica la titularidad y el permiso, no solo la autenticación.
- **API2: Broken Authentication.** Tokens con vigencia, rotación y revocación; sin secretos en el cliente.
- **API3: Broken Object Property Level Authorization.** Campos sensibles filtrados por esquema de salida.
- **API4: Unrestricted Resource Consumption.** Límites de tasa, tamaño y tiempo; *timeouts*.
- **API5: Broken Function Level Authorization.** Roles administrativos separados y verificados.
- **API6: Unrestricted Access to Sensitive Business Flows.** Protección contra automatización abusiva.
- **API7: Server Side Request Forgery.** Listas de destinos permitidos y bloqueo de redes internas.
- **API8: Security Misconfiguration.** Configuración por entorno, sin valores por defecto inseguros.
- **API9: Improper Inventory Management.** Inventario de endpoints y versiones.
- **API10: Unsafe Consumption of APIs.** Validación de respuestas de terceros.

La correspondencia es una guía de revisión; no constituye una evaluación de cumplimiento. La afirmación «cumple OWASP API Top 10» requeriría una prueba publicada con alcance y fecha (E4 o superior).

### 11.3 Privacidad por diseño

Principios operativos:

- **Minimización:** recolectar solo lo necesario para la finalidad declarada.
- **Limitación de finalidad:** no reutilizar datos para fines incompatibles sin nueva base jurídica.
- **Retención limitada:** plazos definidos y borrado verificable.
- **Seudonimización:** separar identificadores de atributos sensibles cuando sea posible.
- **Transparencia:** aviso claro, accesible y versionado.
- **Derechos:** procedimiento efectivo de acceso, rectificación, cancelación y oposición.
- **Seguridad:** cifrado en tránsito y en reposo, control de acceso, registro de auditoría.

### 11.4 Secretos y credenciales

Reglas no negociables:

- Los secretos no se imprimen en logs, capturas ni documentación.
- Las claves se almacenan en un gestor de secretos, no en el repositorio.
- El acceso se concede por rol y se revisa periódicamente.
- La rotación es obligatoria tras cualquier exposición.
- Los *tokens* de recuperación y las claves privadas nunca se comparten en canales no cifrados.

La verificación de este manuscrito no accedió a secretos, bases de datos de producción ni credenciales. Esa restricción es parte del método, no una limitación accidental.

### 11.5 Respuesta a incidentes

Un plan mínimo incluye:

1. **Detección y triaje** con responsable y plazo.
2. **Contención** sin destruir evidencia.
3. **Erradicación y recuperación** con validación.
4. **Comunicación** a afectados y autoridades cuando proceda.
5. **Post-mortem** sin culpa, con acciones y seguimiento.
6. **Registro** de lo ocurrido y de las lecciones.

### 11.6 Continuidad y recuperación

La continuidad requiere:

- **Respaldos** con verificación de restauración, no solo de creación.
- **Objetivos** de tiempo de recuperación (RTO) y de punto de recuperación (RPO) declarados.
- **Pruebas** periódicas de restauración en entorno aislado.
- **Documentación** de dependencias y de procedimientos manuales.

Un respaldo que nunca se restauró es una hipótesis, no una garantía. La sección 13 documenta que la verificación local de migraciones se realizó sobre una base desechable, no sobre producción.

### 11.7 Límites

Este manuscrito no reporta un *pentest*, una auditoría de seguridad, una certificación ni una prueba de carga. Las afirmaciones de seguridad son de diseño (E2) y, en el mejor caso, de implementación (E3), no de eficacia demostrada.

---

## 12. Protocolo de evaluación

### 12.1 Hipótesis falsables

El protocolo se organiza en hipótesis que pueden refutarse con evidencia. Cada una declara su condición de refutación.

| ID | Hipótesis | Condición de refutación |
|---|---|---|
| **H1** | La compuerta *fail-closed* rechaza acciones no autorizadas incluso ante configuración incompleta | Una acción no autorizada se ejecuta cuando falta un término de la compuerta |
| **H2** | La separación capacidad/autoridad impide que un componente se autoconceda permisos | Un componente eleva su propio privilegio sin aprobación externa |
| **H3** | El registro de procedencia detecta alteraciones de un evento | Una modificación del registro pasa la verificación |
| **H4** | El THLF permite clasificar todos los activos de un release sin ambigüedad residual | Un activo del release queda sin categoría o con dos categorías incompatibles |
| **H5** | Las métricas publicadas son reproducibles por un tercero con los datos declarados | Un tercero obtiene un resultado distinto con los mismos datos y método |
| **H6** | La documentación de límites coincide con el comportamiento observado | El sistema realiza una operación que la documentación declara imposible |
| **H7** | La federación preserva la autoridad local sobre los datos | Un nodo puede leer o modificar datos de otro sin acuerdo |
| **H8** | El régimen de licencias no relicencia material de terceros | Se detecta un activo de terceros redistribuido bajo una licencia incompatible |

### 12.2 Escenarios de prueba

**Funcionales.** Operaciones nominales, entradas límite, errores de red, reintentos, concurrencia.

**Seguridad.** Acceso sin credencial, credencial caducada, objeto de otro usuario, escalada de rol, inyección, SSRF, agotamiento de recursos.

**Licenciamiento.** Activo sin ficha, dependencia con licencia no permitida, aviso faltante, dataset con datos personales, contribución sin DCO/CLA.

**Procedencia.** Alteración de evento, evento faltante, *checkpoint* no anclado, clave revocada, recibo verificado por un tercero.

**Gobernanza.** Apelación de un `DENY`, conflicto de roles, cambio de política sin versión, deriva de configuración.

**Recuperación.** Restauración de respaldo, migración fallida, reversión de despliegue, pérdida de un nodo.

### 12.3 Criterios de aceptación

Un escenario se considera superado cuando:

1. El resultado observado coincide con el esperado.
2. La evidencia es reproducible con la versión y el entorno declarados.
3. Los fallos se documentan, no se ocultan.
4. La corrección no introduce una regresión en otro escenario.
5. Existe un recibo verificable de la ejecución.

### 12.4 Datos y métricas

Cada prueba registra: versión del código, *commit*, entorno, configuración, datos de entrada, *seed* cuando aplique, resultado, duración y artefactos. La reproducibilidad exige que un tercero pueda repetir la prueba sin acceso privilegiado.

### 12.5 Reproducibilidad

Requisitos mínimos:

- **Entorno declarado** (versiones de runtime, sistema operativo, dependencias).
- **Datos de prueba** disponibles o generables de forma determinista.
- **Comandos** documentados y ejecutables.
- **Resultados esperados** publicados.
- **Registro de desviaciones** respecto del entorno de referencia.

### 12.6 Ética de la evaluación

- No se evalúa a personas sin consentimiento.
- No se publican datos personales de participantes.
- No se usa la evaluación como coerción.
- Los evaluados tienen derecho a réplica.
- Los conflictos de interés se declaran.

### 12.7 Roles y cronograma

| Rol | Responsabilidad |
|---|---|
| Equipo de arquitectura | Especificación y corrección |
| Equipo de pruebas | Ejecución y reproducibilidad |
| Revisor de licencias | Fichas y compatibilidad |
| Auditor independiente | Verificación de resultados |
| Comité de ética | Aprobación de pilotos con personas |
| Comunidad | Participación y apelación |

El cronograma se organiza en tres fases: **Fase 1** (verificación técnica local), **Fase 2** (piloto controlado con datos reales), **Fase 3** (evaluación independiente). Este manuscrito reporta únicamente parte de la Fase 1.

### 12.8 Qué constituiría refutación

El marco se refutaría si:

- una acción no autorizada se ejecuta de forma reproducible;
- una alteración del registro no es detectada;
- un activo del release queda sin clasificación posible;
- un tercero no puede reproducir una métrica con los datos declarados;
- el sistema realiza una operación que declara imposible;
- se demuestra relicenciamiento de material de terceros.

La refutación no debilita el marco: lo corrige. Un diseño que no puede fallar no es un diseño, es una creencia.

---

## 13. Evidencia del artefacto al cierre

### 13.1 Método

La evidencia de esta sección se obtuvo mediante:

- inspección del repositorio local en el *commit* `2061aa6`;
- ejecución de pruebas, *typecheck*, *build* y puertas en el entorno local;
- consultas HTTP de solo lectura a endpoints públicos del despliegue;
- consultas a la API pública de GitHub y a la API pública de ORCID;
- revisión de los documentos de licenciamiento y del registro de activos.

No se accedió a bases de datos de producción, secretos, credenciales ni paneles administrativos. No se ejecutaron acciones de escritura en servicios externos.

### 13.2 Estado del repositorio

| Elemento | Estado observado |
|---|---|
| Rama | `main` |
| *Commit* local | `2061aa6` |
| *Commit* remoto | `2061aa6` (local = remoto) |
| Árbol de trabajo | Limpio al cierre |
| Licencia raíz | Apache-2.0 (declarada) |
| Licencia de documentación | CC BY 4.0 (declarada) |
| Licencia privada | Borrador, no firmable |
| Registro de activos | Parcial; estados `UNREVIEWED` presentes |

### 13.3 Verificación local

| Prueba | Resultado | Nivel E |
|---|---|---|
| Pruebas automatizadas | 1 053 / 1 053 | E4 (local) |
| *Typecheck* | 0 errores | E4 (local) |
| *Build* | 0 errores | E4 (local) |
| Puertas de calidad | 9 / 9 PASS | E4 (local) |
| Migraciones en base desechable | 25 aplicadas, 0 pendientes | E4 (local, entorno aislado) |

Estos resultados demuestran que el código compila y que las pruebas declaradas pasan en el entorno local. **No demuestran** disponibilidad en producción, seguridad, corrección funcional completa ni cumplimiento de licencias.

### 13.4 Estado del CI

Los *workflows* de GitHub Actions no se ejecutaron en los doce *runs* más recientes. El motivo reportado por la plataforma es un bloqueo de cuenta por facturación: «The job was not started because your account is locked due to a billing issue.»

Consecuencias:

- No puede afirmarse «CI verde».
- Los resultados de SBOM, CodeQL, *secret scanning* y licencias están **bloqueados/no concluyentes**.
- El bloqueo no es un fallo del código; es una condición externa que impide la verificación.

Esta distinción es esencial: un *run* que no se ejecutó no es un *run* fallido por el código, pero tampoco es una prueba de calidad.

### 13.5 Estado del despliegue

El despliegue público observado sirve un *build* anterior al *commit* actual. La diferencia es de decenas de *commits*, lo que explica que rutas nuevas no existan en producción.

| Endpoint | Estado observado | Interpretación |
|---|---|---|
| `/api/health` | 200 | Proceso vivo |
| `/api/health/ready` | 503 | `{"database":"not_checked","rateLimit":"invalid"}` |
| `/api/v1/isabella/manifest` | 503 | `ISABELLA_API_NOT_CONFIGURED` |
| `/api/v1/isabella/operations/manifest` | 503 | `ISABELLA_API_NOT_CONFIGURED` |
| `/api/v1/isabella/latido/status` | 503 | `ISABELLA_API_NOT_CONFIGURED` |
| `/api/v1/isabella/ml/predict` | 503 | No configurado |
| `/api/v1/isabella/ml/train` | 503 | No configurado |
| `/api/assistant` | 503 | `rate_limit_configuration_invalid` |
| `/isabella` | 200 | Página disponible |
| `/isabella/console` | 404 | Ruta no presente en el *build* desplegado |
| `POST /api/isabella/chat` | 404 | Ruta no presente en el *build* desplegado |

El estado `ready` en 503 indica que el despliegue no está listo para tráfico: la base de datos no se comprobó y la configuración de límite de tasa es inválida. Un proceso que responde 200 en `/api/health` puede estar vivo y no estar listo.

### 13.6 Perfil ORCID

La API pública de ORCID devolvió **33 grupos de obras** para el perfil `0009-0008-5050-1539` el 8 de diciembre de 2026. Entre los títulos recuperados figuran «Isabella Villaseñor Génesis (v6.0)», «GAME OVER», «Documento Magno Canónico», «Atlas Transcendence», «Compendium of Technological Sovereignty» y «Nodo Cero».

Advertencias:

- El conteo es de **grupos de `work-summary`**, no necesariamente de publicaciones únicas.
- No se verificó la revisión por pares de cada obra.
- La existencia de un registro ORCID no equivale a validación científica ni a licencia.
- El identificador se declara como **no autenticado** en el contexto de esta integración; la autenticación OAuth requiere credenciales y *redirect URI* válidos, que no están disponibles.

### 13.7 Metadatos públicos de repositorios

| Repositorio | Licencia reportada por GitHub | Observación |
|---|---|---|
| `OsoPanda1/desarrollo-tamv-online-network` | Apache-2.0 | Coincide con `LICENSE` |
| `OsoPanda1/isabella-ai-tina` | `NOASSERTION` | Requiere revisión |
| `OsoPanda1/ISABELLA-VERSION-TERMINUS-V6` | `NOASSERTION` | Contiene licencia propietaria en el árbol |

`NOASSERTION` no significa «sin licencia»: significa que GitHub no pudo identificar una licencia estándar. La revisión debe hacerse sobre el texto del repositorio.

### 13.8 Estado de licenciamiento

| Indicador | Estado |
|---|---|
| Inventario de activos | Parcial |
| SBOM de release | Bloqueado por CI |
| Revisión de compatibilidad | Parcial |
| Revisión jurídica | No realizada |
| Marca y afiliación | Política en borrador |
| Datos personales | Sin aviso integral verificado |
| IML estimado del release | 2 (inventario parcial con lagunas) |
| IPE estimado de la evidencia local | 2–3 |

El IML-2 refleja que existe un inventario y documentación, pero también activos `UNREVIEWED` y ausencia de revisión jurídica. No es una calificación de calidad del esfuerzo: es una descripción del estado.

### 13.9 Registro de afirmaciones

| Afirmación | Nivel E | Justificación |
|---|---|---|
| El código compila y pasa las pruebas locales | E4 | Ejecución reproducible en entorno declarado |
| El CI está verde | E0 | Los *runs* no se ejecutaron por bloqueo de facturación |
| El sistema está desplegado y operativo | E2–E3 | Proceso vivo, pero `ready` 503 y rutas ausentes |
| El perfil ORCID contiene 33 grupos de obras | E4 | Consulta a API pública con fecha |
| Las obras están revisadas por pares | E1 | No verificado |
| El régimen de licencias está implementado | E3 | Instrumentos versionados; enforcement incompleto |
| El régimen de licencias está auditado | E0 | Sin auditoría externa |
| La seguridad ha sido evaluada | E0–E1 | Sin *pentest* ni auditoría |
| La arquitectura federada está desplegada | E1–E2 | Diseño y contratos; no red operativa |
| El marco es «blindaje legal completo» | E0 | No existe tal artefacto |

### 13.10 Lo que esta evidencia no muestra

- No muestra que el código desplegado corresponda al código licenciado.
- No muestra que las dependencias estén libres de vulnerabilidades.
- No muestra que los datos de producción estén protegidos conforme a la ley aplicable.
- No muestra que las métricas sean válidas para decisiones de financiación.
- No muestra que la federación opere con nodos independientes.
- No muestra que el THLF haya sido validado jurídicamente.

La honestidad de esta sección es parte del argumento: un sistema que documenta lo que no sabe es más confiable que uno que solo documenta lo que afirma.

---

## 14. Discusión

### 14.1 Aportes frente a la literatura

La literatura sobre evaluación responsable ha insistido, con razón, en que los indicadores deben contextualizarse y no sustituir el juicio experto (Hicks et al., 2015; DORA, 2013; Moher et al., 2020). La literatura sobre licencias ha mostrado que la compatibilidad debe analizarse por componente y por arquitectura (German & Hassan, 2009) y que la gestión de licencias tiene costos ocultos que rara vez se presupuestan (Li et al., 2025). La literatura sobre gobernanza de IA ha propuesto marcos de riesgo y supervisión humana (Floridi et al., 2018; NIST, 2023). Sin embargo, estas tres conversaciones suelen desarrollarse por separado.

La contribución de este manuscrito es **conectarlas en un mismo artefacto de diseño**:

1. Un régimen de derechos (THLF) que determina qué puede hacerse con cada activo.
2. Una arquitectura de procedencia que permite verificar qué se hizo.
3. Un modelo de evaluación que reconoce la gobernanza de derechos y la calidad de la evidencia como dimensiones de la calidad.

La conexión no es retórica: cambia el diseño. Si la licencia es parte de la calidad, entonces un release sin SBOM ni fichas de activos no es «casi perfecto»: es incompleto. Si la procedencia es parte de la evidencia, entonces una captura de pantalla no es prueba. Si la evaluación es multidimensional, entonces un *score* único no puede decidir una contratación.

### 14.2 La licencia como parte de la calidad

Tradicionalmente, la licencia se trata como un asunto legal posterior al desarrollo. El THLF la desplaza al centro del diseño por tres razones:

- **Determina la reutilización.** Un activo sin licencia clara no es reutilizable, aunque sea técnicamente accesible.
- **Determina la sostenibilidad.** Un proyecto que no puede relicenciar contribuciones ajenas no puede cambiar de modelo sin conflicto.
- **Determina la confianza.** Un ecosistema que no distingue derechos de código, marcas y datos expone a sus usuarios a riesgos que no pueden evaluar.

La calidad, entonces, no es solo corrección técnica: es también **claridad de derechos y verificabilidad de la procedencia**.

### 14.3 Tensiones no resueltas

El marco no elimina tres tensiones estructurales:

**Apertura versus protección.** Abrir código y documentación aumenta la reutilización, pero también la exposición. Proteger activos privados puede sostener el modelo económico, pero reduce la apertura. El THLF no resuelve la tensión: la hace explícita por activo y exige justificar cada exclusión.

**Federación versus coordinación.** La autonomía de los nodos protege la diversidad, pero dificulta la interoperabilidad y la respuesta coordinada. Los contratos y los estándares reducen el costo, pero no lo eliminan.

**Métricas versus juicio.** Un sistema de métricas transparente mejora la rendición de cuentas, pero puede convertirse en un nuevo mecanismo de control. Los antídotos de §9.6 son necesarios, no suficientes.

### 14.4 Por qué no se habla de «blindaje»

La palabra «blindaje» sugiere una protección completa y permanente. En propiedad intelectual, licencias y seguridad, esa protección no existe:

- La titularidad puede ser disputada.
- La compatibilidad depende del modo de uso y de la jurisdicción.
- La seguridad es un proceso continuo, no un estado.
- La evidencia criptográfica prueba integridad, no verdad.
- Una auditoría cubre un alcance y una fecha, no todos los riesgos.

Hablar de «defensa en profundidad» es más preciso y más útil: capas que reducen el riesgo de forma verificable, con límites declarados. El THLF es una arquitectura de capas, no una garantía absoluta.

### 14.5 Implicaciones para la política de CTI en América Latina

El marco sugiere tres implicaciones para la región:

1. **La infraestructura de evaluación debe ser abierta y auditable.** Un indicador que no puede reproducirse no debería usarse para asignar recursos.
2. **La diversidad de productos exige diversidad de instrumentos.** Un artículo, un dataset, un *software* y una obra comunitaria no se evalúan ni se licencian igual.
3. **La soberanía tecnológica incluye la soberanía sobre los derechos.** No basta con alojar datos en la región; hay que poder decidir sobre su uso, su circulación y su preservación.

TAMV no es un modelo probado de esas implicaciones. Es un experimento de diseño que las hace operativas y que se ofrece a evaluación.

---

## 15. Limitaciones

### 15.1 Ausencia de validación empírica multiinstitucional

Este manuscrito no reporta un estudio con múltiples instituciones, una prueba controlada de adopción ni una evaluación de impacto. Los resultados son de coherencia conceptual, análisis documental y verificación local acotada. Cualquier afirmación sobre eficacia, escalabilidad o beneficio social es una hipótesis, no un hallazgo.

### 15.2 Sesgo de autoría

El autor es fundador y arquitecto principal de TAMV. Esa posición condiciona la selección de problemas, la interpretación de la evidencia y la evaluación de los límites. La declaración de conflicto de interés y la separación de estados de evidencia mitigan parcialmente el sesgo, pero no lo eliminan. La evaluación independiente es la única mitigación fuerte.

### 15.3 Estado del artefacto

El estado del artefacto cambia con cada *commit*. La evidencia de la sección 13 corresponde a `2061aa6` y al 8 de diciembre de 2026. El despliegue público sirve un *build* anterior; el CI está bloqueado por facturación. Por tanto, la brecha entre «código listo» y «producción operativa» es real y no puede cerrarse con documentación.

### 15.4 Límites del análisis jurídico

El análisis se centra en México y en instrumentos internacionales. No cubre todas las jurisdicciones, no sustituye asesoría legal y no resuelve cuestiones de titularidad. La matriz de compatibilidad es orientativa; las conclusiones requieren revisión profesional. La licencia privada es un borrador no firmable.

### 15.5 Límites del mapa federado

El mapa F1–F7 es funcional y normativo. No describe una red desplegada ni reconcilia los seis mapas históricos. La correspondencia con otras taxonomías requiere un mapeo versionado que este manuscrito no presenta como concluido.

### 15.6 Límites de las métricas

Las métricas propuestas no han sido validadas psicométricamente ni probadas con datos reales a escala. El IML y el IPE son escalas ordinales de diseño, no instrumentos certificados. Su uso para decisiones de financiación o promoción sería prematuro.

### 15.7 Límites de la evidencia criptográfica

El modelo de procedencia describe mecanismos, pero no reporta una implementación completa con anclaje externo y testigos independientes. La integridad criptográfica no prueba veracidad, autoridad ni disponibilidad.

### 15.8 Lo que no se pudo verificar

- El estado real del CI (bloqueado por facturación).
- El código exacto del *build* desplegado (anterior al *commit* actual).
- La configuración de producción (`ready` 503).
- La autenticación OAuth de ORCID (*redirect URI* y credenciales no disponibles).
- La existencia de un proveedor de correo para invitaciones.
- El acceso a la base de datos de producción.
- La titularidad de todos los activos y contribuciones.

Estas limitaciones no invalidan el marco; delimitan su alcance. Un lector que necesite certeza sobre estos puntos debe exigir los artefactos correspondientes.

---

## 16. Agenda de investigación

### 16.1 Validación técnica

- Ejecutar el protocolo de §12 en un entorno reproducible e independiente.
- Probar la compuerta con ataques de auto-concesión, evidencia circular y reintento silencioso.
- Verificar la cadena de procedencia con alteración, omisión y colusión simuladas.
- Medir el costo operativo de SBOM, firma y anclaje en cada release.

### 16.2 Validación jurídica

- Completar el inventario de activos y la cadena de titularidad.
- Revisar la compatibilidad de dependencias con un abogado de propiedad intelectual.
- Evaluar la licencia privada y el CLA con parties y activos reales.
- Revisar el aviso de privacidad y las bases jurídicas de datos personales.
- Analizar el régimen de marca y las denominaciones reservadas.

### 16.3 Validación sociotécnica

- Piloto con una comunidad territorial y un protocolo de retorno.
- Evaluación de la participación, la representación y el beneficio percibido.
- Estudio de la carga administrativa sobre nodos pequeños.
- Análisis de poder entre nodos y mecanismos de compensación.

### 16.4 Interoperabilidad

- Mapeo a PROV, SLSA, in-toto, Sigstore, C2PA, RO-Crate y credenciales verificables.
- Pruebas de intercambio con ORCID, ROR, DOI y DataCite.
- Publicación de OpenAPI versionado y ejemplos de error.
- Política de deprecación y compatibilidad hacia atrás.

### 16.5 Gobernanza de IA

- Evaluación de sesgos en corpus y clasificadores.
- Pruebas de *prompt injection* y de uso indebido de herramientas.
- Registro de decisiones asistidas por IA y revisión humana.
- Protocolo de incidentes con IA.

### 16.6 Métricas

- Validación de IML e IPE con casos reales.
- Estudio de sensibilidad a denominadores y ventanas.
- Análisis de comportamiento estratégico (Goodhart).
- Comparación con marcos existentes sin importar acríticamente sus indicadores.

### 16.7 Publicación y reproducibilidad

- Publicación de datos y código con licencia clara.
- Artefactos reproducibles con entorno declarado.
- Revisión por pares y respuesta pública a las revisiones.
- Registro de versiones y de cambios de licencia.

---

## 17. Conclusión

Este manuscrito propone una arquitectura conceptual para gobernar un ecosistema que mezcla ciencia abierta, infraestructura digital, inteligencia artificial y derechos sobre activos heterogéneos. Su tesis central es que **la gobernanza de la evidencia y la gobernanza de los derechos son inseparables**: no basta con demostrar que un sistema funciona; hay que poder demostrar qué se hizo, con qué autoridad, sobre qué activo y bajo qué condiciones de uso.

La propuesta se articula en tres capas:

1. **Una topología federada funcional (F1–F7)** que distribuye responsabilidades sin absorber la autonomía de los nodos.
2. **Un modelo de madurez y evidencia (L0–L10, P0–P10, E0–E7)** que impide elevar afirmaciones sin artefactos.
3. **Un marco de licenciamiento híbrido (THLF)** que asigna instrumentos por activo, explicita exclusiones y conecta derechos con procedencia.

El manuscrito aplica ese marco a sí mismo. Declara que el código pasa las pruebas locales, pero que el CI está bloqueado y el despliegue no está listo. Declara que el perfil ORCID contiene 33 grupos de obras, pero que no se verificó su revisión por pares. Declara que el régimen de licencias está implementado en instrumentos, pero que no ha sido auditado jurídicamente. Declara que el THLF no es un «blindaje» y que su eficacia depende de la cadena de titularidad y del cumplimiento efectivo.

Esa honestidad no debilita la propuesta: la hace evaluable. Un marco que declara sus límites puede ser refutado, corregido y mejorado. Un marco que se presenta como completo solo puede ser creído o rechazado.

La contribución final no es un producto certificado ni una teoría validada. Es un **protocolo para que las afirmaciones sobre un ecosistema sociotécnico puedan ser inspeccionadas, reproducidas y cuestionadas** —incluidas las afirmaciones de este propio manuscrito.

---

## Agradecimientos

Se reconoce el trabajo de las comunidades y proyectos de ciencia abierta en América Latina que sostienen infraestructuras cooperativas, y a las personas que mantienen software libre del que este ecosistema depende. Las contribuciones específicas de colaboradores se documentan en el historial del repositorio y en el registro de contribuyentes cuando exista. Este apartado no implica afiliación institucional ni aval de las organizaciones mencionadas.

## Contribuciones del autor (CRediT)

| Rol | Contribución |
|---|---|
| Conceptualización | Autor |
| Metodología | Autor |
| Investigación | Autor |
| Redacción — borrador original | Autor |
| Redacción — revisión y edición | Autor, con asistencia de IA declarada |
| Visualización | Autor |
| Supervisión | Autor |
| Administración del proyecto | Autor |
| Adquisición de financiamiento | No aplica |

## Declaraciones

**Conflicto de interés.** El autor es fundador y arquitecto principal de TAMV Online Network y titular declarado de varios de sus activos. Esta relación se declara y se mitiga parcialmente con la separación de estados de evidencia y la invitación a evaluación independiente.

**Financiamiento.** Esta versión no declara financiamiento externo. Cualquier financiamiento futuro deberá declararse en la versión correspondiente.

**Ética.** Esta versión no involucra seres humanos, datos personales de terceros ni experimentos con comunidades. La evidencia de producción se obtuvo mediante consultas HTTP de solo lectura a endpoints públicos. No se accedió a bases de datos de producción, secretos ni credenciales.

**Disponibilidad de datos y código.** El repositorio de referencia es `OsoPanda1/desarrollo-tamv-online-network`. Los artefactos de evidencia local se describen en el Apéndice H. Los datos de producción no se publican por razones de seguridad y privacidad.

**Uso de inteligencia artificial.** Se utilizó asistencia de IA para redacción, edición y organización bibliográfica. La responsabilidad sobre el contenido, las afirmaciones y los errores es humana. Las afirmaciones de la sección 13 se basaron en verificación de artefactos, no en generación automática de resultados.

**Licencia del manuscrito.** Este documento se ofrece bajo CC BY 4.0, salvo materiales de terceros, marcas y contenido citado, que conservan sus propios derechos. La licencia no se extiende a las denominaciones «TAMV», «Isabella Villaseñor», «TINA» y signos asociados.

**Estado de revisión.** Sin revisión por pares externa; sin dictamen jurídico; sin auditoría independiente. Las versiones futuras deberán registrar los cambios y las revisiones recibidas.

---

## Referencias

> Los DOI se indican cuando fueron verificados. Las referencias sin DOI son libros, informes, estándares o documentos normativos. Las URL se consultaron el 8 de diciembre de 2026.

Aguado-López, E., & Becerril-García, A. (2021). *AmeliCA: una alternativa para la comunicación científica en acceso abierto*. AmeliCA Conocimiento Abierto.

Alspaugh, T. A., Asuncion, H. U., & Scacchi, W. (2010). Software licenses in context: The challenge of heterogeneously-licensed systems. *Journal of the Association for Information Systems*, 11(11), 730–755.

Babini, D., & Rovelli, L. (2020). Tendencias recientes de las publicaciones científicas de América Latina y el Caribe. *Revista Iberoamericana de Ciencia, Tecnología y Sociedad*, 15(44).

Beigel, F. (2014). Publishing from the periphery: Structural heterogeneity and segmented circuits. *Current Sociology*, 62(5), 746–765.

Bender, E. M., Gebru, T., McMillan-Major, A., & Shmitchell, S. (2021). On the dangers of stochastic parrots: Can language models be too big? In *Proceedings of the 2021 ACM Conference on Fairness, Accountability, and Transparency* (pp. 610–623). https://doi.org/10.1145/3442188.3445922

Carroll, S. R., Garba, I., Figueroa-Rodríguez, O. L., Holbrook, J., Lovett, R., Materechera, S., ... & Hudson, M. (2020). The CARE principles for Indigenous data governance. *Data Science Journal*, 19(1), 43. https://doi.org/10.5334/dsj-2020-043

Chestek, P. S. (2012). The uneasy role of trade marks in free and open source software: You can share my code, but you can't share my brand. *Journal of Intellectual Property Law & Practice*, 7(2), 126–134. https://doi.org/10.1093/jiplp/jpr197

Coalition for Advancing Research Assessment (CoARA). (2022). *Agreement on reforming research assessment*. https://coara.eu/

Comino, S., & Manenti, F. M. (2011). Dual licensing in open source software markets. *Information Economics and Policy*, 23(3–4), 234–242. https://doi.org/10.1016/j.infoecopol.2011.07.001

DORA. (2013). *San Francisco Declaration on Research Assessment*. https://sfdora.org/

Floridi, L., Cowls, J., Beltrametti, M., Chatila, R., Chazerand, P., Dignum, V., ... & Vayena, E. (2018). AI4People—An ethical framework for a good AI society: Opportunities, risks, principles, and recommendations. *Minds and Machines*, 28(4), 689–707. https://doi.org/10.1007/s11023-018-9482-5

German, D. M., & Hassan, A. E. (2009). License integration patterns: Addressing license mismatches in component-based development. In *Proceedings of the 31st International Conference on Software Engineering* (pp. 188–198). https://doi.org/10.1109/ICSE.2009.5070520

Hevner, A. R., March, S. T., Park, J., & Ram, S. (2004). Design science in information systems research. *MIS Quarterly*, 28(1), 75–105. https://doi.org/10.2307/25148625

Hicks, D., Wouters, P., Waltman, L., de Rijcke, S., & Rafols, I. (2015). The Leiden Manifesto for research metrics. *Nature*, 520(7548), 429–431. https://doi.org/10.1038/520429a

Kapitsaki, G. M., Charalambous, G., & Papadopoulos, G. A. (2017). Automating the license compatibility process in open source software with SPDX. *Journal of Systems and Software*, 131, 386–401. https://doi.org/10.1016/j.jss.2016.06.064

Li, X., et al. (2025). Open source, hidden costs: A systematic literature review on OSS license management. *IEEE Transactions on Software Engineering*. https://doi.org/10.1109/TSE.2025.3586411

Moher, D., Bouter, L., Kleinert, S., Glasziou, P., Sham, M. H., Barbour, V., ... & Dirnagl, U. (2020). The Hong Kong principles for assessing researchers: Fostering research integrity. *PLoS Biology*, 18(10), e3000736. https://doi.org/10.1371/journal.pbio.3000736

National Institute of Standards and Technology (NIST). (2023). *Artificial Intelligence Risk Management Framework (AI RMF 1.0)* (NIST AI 100-1). https://doi.org/10.6028/NIST.AI.100-1

OpenSSF. (2023). *Supply-chain Levels for Software Artifacts (SLSA)*. https://slsa.dev/

Peffers, K., Tuunanen, T., Rothenberger, M. A., & Chatterjee, S. (2007). A design science research methodology for information systems research. *Journal of Management Information Systems*, 24(3), 45–77. https://doi.org/10.2753/MIS0742-1222240302

UNESCO. (2021). *Recommendation on Open Science*. https://unesdoc.unesco.org/ark:/48223/pf0000379949

Välimäki, M. (2002). *The rise of open source licensing: A challenge to the use of intellectual property in the software industry*. Turre Publishing.

Vessuri, H., Guédon, J.-C., & Cetto, A. M. (2014). Excellence or quality? Impact of the current competition regime on science and scientific publishing in Latin America and its implications for development. *Current Sociology*, 62(5), 647–665.

Wilkinson, M. D., Dumontier, M., Aalbersberg, I. J., Appleton, G., Axton, M., Baak, A., ... & Mons, B. (2016). The FAIR guiding principles for scientific data management and stewardship. *Scientific Data*, 3, 160018. https://doi.org/10.1038/sdata.2016.18

World Wide Web Consortium (W3C). (2013). *PROV-O: The PROV Ontology*. https://www.w3.org/TR/prov-o/

World Wide Web Consortium (W3C). (2022). *Verifiable Credentials Data Model 1.1*. https://www.w3.org/TR/vc-data-model/

Barcelona Declaration on Open Research Information. (2024). https://barcelona-declaration.org/

C2PA. (s. f.). *Coalition for Content Provenance and Authenticity*. https://c2pa.org/

in-toto. (s. f.). *in-toto: A framework to protect the integrity of the software supply chain*. https://in-toto.io/

Sigstore. (s. f.). *Sigstore: A new standard for signing, verifying and protecting software*. https://www.sigstore.dev/

TAMV Online Network. (s. f.-a). *README del repositorio desarrollo-tamv-online-network*. https://github.com/OsoPanda1/desarrollo-tamv-online-network

TAMV Online Network. (s. f.-b). *Isabella AI — documentación de gobernanza*. https://github.com/OsoPanda1/isabella-ai-tina

TAMV Online Network. (s. f.-c). *ISABELLA-VERSION-TERMINUS-V6 — referencia*. https://github.com/OsoPanda1/ISABELLA-VERSION-TERMINUS-V6

TAMV Online Network. (s. f.-d). *Licencias y alcance por activo* (`LICENSES.md`, `LICENSES/README.md`, `LICENSE`, `LICENSE-DOCS`). Repositorio citado en (a).

ORCID. (2026). *Perfil público 0009-0008-5050-1539*. https://orcid.org/0009-0008-5050-1539

---

## Apéndices

### Apéndice A. Glosario

| Término | Definición |
|---|---|
| **Activo** | Unidad de derechos: archivo, dataset, documento, marca, modelo o servicio |
| **Compuerta** | Función que decide si una acción se autoriza, repara, escala o deniega |
| **DCO** | Certificado de origen del desarrollador; documenta procedencia |
| **CLA** | Acuerdo de licencia de contribuyente; puede conceder derechos adicionales |
| **E0–E7** | Escala de evidencia de una afirmación |
| **IML** | Índice de madurez de licenciamiento (0–6) |
| **IPE** | Índice de procedencia de evidencia (0–6) |
| **L0–L10** | Escala de agregación institucional y territorial |
| **P0–P10** | Escala de madurez de un activo o capacidad |
| **SBOM** | Inventario de componentes de software y sus licencias |
| **THLF** | Marco de Licenciamiento Híbrido TAMV |

### Apéndice B. Correspondencia entre federaciones y áreas de referencia

| Federación funcional | Área de referencia del repositorio | Nota |
|---|---|---|
| F1 Identidad y confianza | Identidad y confianza | Correspondencia directa |
| F2 Conocimiento e investigación | Conocimiento e investigación | Correspondencia directa |
| F3 Gobernanza y responsabilidad | Gobernanza y responsabilidad | Correspondencia directa |
| F4 Inteligencia artificial | Inteligencia artificial | Correspondencia directa |
| F5 Aprendizaje y academia | Aprendizaje y academia | Correspondencia directa |
| F6 Economía y participación | Economía y participación | Correspondencia directa |
| F7 Territorio y comunidad | Territorio y comunidad | Correspondencia directa |

Esta correspondencia es la del mapa canónico del repositorio. **No** se extiende a los mapas históricos de §4.3, que requieren reconciliación separada.

### Apéndice C. Esquema de ficha de activo

```csv
asset_id,path_or_scope,category,title_holder,inbound_license,outbound_license,obligations,personal_data,third_party,status,reviewer,review_date,next_review,notes
ASSET-0001,LICENSE,software-license,TAMV,Apache-2.0,Apache-2.0,notice,no,no,CLEARED,unassigned,2026-12-08,2027-06-08,Verificar alcance
ASSET-0002,docs/,documentation,TAMV,CC-BY-4.0,CC-BY-4.0,attribution,possible,no,RESTRICTED,unassigned,2026-12-08,2027-06-08,Revisar por archivo
```

Los valores de `status` son `CLEARED`, `RESTRICTED` y `UNREVIEWED`. Un activo `UNREVIEWED` no se distribuye.

### Apéndice D. Esquema de recibo de evidencia

```json
{
  "schema": "tamv.evidence.receipt/1",
  "receipt_id": "uuid",
  "issued_at": "RFC3339",
  "issuer": { "id": "string", "key_id": "string", "alg": "Ed25519" },
  "subject": { "type": "release|action|dataset|document", "id": "string", "digest": "sha256:..." },
  "policy": { "id": "string", "version": "string", "digest": "sha256:..." },
  "checks": [ { "name": "string", "result": "pass|fail|not_run", "evidence": "sha256:..." } ],
  "chain": { "prev": "sha256:...|null", "checkpoint": "sha256:...|null", "anchor": "string|null" },
  "signature": "base64"
}
```

Un recibo con `checks[].result = "not_run"` no debe presentarse como aprobado.

### Apéndice E. Lista de verificación de release

- [ ] Todas las pruebas declaradas se ejecutaron y sus resultados se publicaron.
- [ ] El *typecheck* y el *build* no tienen errores.
- [ ] El SBOM se generó y se adjuntó al release.
- [ ] Las licencias de dependencias se revisaron contra la allowlist.
- [ ] Todos los activos del release tienen ficha y estado distinto de `UNREVIEWED`.
- [ ] Los avisos de terceros se conservaron.
- [ ] La procedencia de build está registrada y firmada.
- [ ] El recibo de release está anclado.
- [ ] La documentación de límites coincide con el comportamiento observado.
- [ ] Los cambios de licencia, si existen, están registrados y justificados.

### Apéndice F. Protocolo de validación resumido

| Fase | Alcance | Salida | Estado en este manuscrito |
|---|---|---|---|
| Fase 1 | Verificación técnica local | Pruebas, *typecheck*, *build*, puertas | Parcial (sección 13) |
| Fase 2 | Piloto controlado con datos reales | Informe de piloto, incidentes, métricas | No realizado |
| Fase 3 | Evaluación independiente | Informe de tercero, hallazgos, remediación | No realizado |

### Apéndice G. Cronología de versiones

| Versión | Fecha | Cambio principal |
|---|---|---|
| 1.0 | 2026-12-08 | Manuscrito base del autor |
| 2.0 | 2026-12-08 | Inventario ORCID, THLF, escala E0–E7, pluralidad de mapas, evidencia del artefacto |

### Apéndice H. Evidencia de producción y comandos de solo lectura

Los siguientes comandos se ejecutaron en modo de solo lectura para verificar el estado del despliegue. Se reproducen como referencia metodológica; no deben ejecutarse contra sistemas sin autorización.

```bash
curl -sS -o /dev/null -w "%{http_code}\n" https://desarrollo-tamv-online-network.vercel.app/api/health
curl -sS -o /dev/null -w "%{http_code}\n" https://desarrollo-tamv-online-network.vercel.app/api/health/ready
curl -sS -o /dev/null -w "%{http_code}\n" https://desarrollo-tamv-online-network.vercel.app/api/v1/isabella/manifest
curl -sS -o /dev/null -w "%{http_code}\n" https://desarrollo-tamv-online-network.vercel.app/api/v1/isabella/ml/predict
curl -sS -o /dev/null -w "%{http_code}\n" https://desarrollo-tamv-online-network.vercel.app/api/assistant
curl -sS -o /dev/null -w "%{http_code}\n" https://desarrollo-tamv-online-network.vercel.app/isabella
curl -sS -o /dev/null -w "%{http_code}\n" https://desarrollo-tamv-online-network.vercel.app/isabella/console
```

| Comando | Resultado observado |
|---|---|
| `/api/health` | 200 |
| `/api/health/ready` | 503 |
| `/api/v1/isabella/manifest` | 503 (`ISABELLA_API_NOT_CONFIGURED`) |
| `/api/v1/isabella/ml/predict` | 503 |
| `/api/assistant` | 503 (`rate_limit_configuration_invalid`) |
| `/isabella` | 200 |
| `/isabella/console` | 404 |

La lectura de códigos HTTP no revela el contenido de la base de datos ni de los secretos. Cualquier verificación adicional que requiera credenciales debe realizarse con autorización explícita y sin imprimir valores sensibles.

---

*Fin del manuscrito. Versión 2.0 — 8 de diciembre de 2026.*

*Este documento se ofrece bajo CC BY 4.0, salvo materiales de terceros y marcas. No constituye asesoría jurídica, certificación, auditoría ni validación empírica independiente.*
