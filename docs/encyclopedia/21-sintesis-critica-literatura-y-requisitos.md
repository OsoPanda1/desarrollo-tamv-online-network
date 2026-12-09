# Suplemento B. Síntesis crítica de literatura para la enciclopedia TAMV

**Versión:** 1.0.0  
**Fecha de corte:** 2026-12-09  
**Tipo:** síntesis exploratoria de literatura; no equivale a revisión sistemática terminada ni a evaluación de TAMV.

## 1. Procedencia y alcance

Se completó una búsqueda profunda de literatura académica en Undermind el 9 de diciembre de 2026. La búsqueda produjo un informe de síntesis y 229 trabajos relevantes ordenados por pertinencia. El informe se basa en metadatos, resúmenes y texto completo cuando estuvo disponible; no todos los trabajos tienen PDF disponible ni todos fueron leídos íntegramente. Por tanto, este suplemento sintetiza hallazgos de la búsqueda y no debe describirse como una revisión sistemática registrada, exhaustiva o evaluada por pares.

[Ver búsqueda y reporte en Undermind](https://app.undermind.ai/projects/35383148-1cf7-4662-8e78-a2ce27051a53?path=%2Finvestigacion-abierta%2FTAMV%20encyclopedia%20evidence%20audit%20and%20socio-technical%20governance)

**Pregunta de investigación:** ¿qué modelos y estándares pueden ayudar a hacer una enciclopedia de proyecto versionada, interoperable y verificable, sin confundir procedencia, confianza, verdad, autoridad o implementación?

## 2. Síntesis crítica

### 2.1 La unidad de evidencia debe ser la afirmación, no solamente la página

Las referencias bibliográficas convencionales llevan al lector a una fuente, pero no necesariamente indican qué pasaje respalda la afirmación, qué método generó la evidencia, si hay evidencia contraria o cómo cambió la afirmación. Los modelos de micropublicaciones, SEPIO, nanopublicaciones y grafos de evidencia aportan patrones complementarios para representar afirmaciones atribuidas, evidencia, métodos, agentes, apoyo, desafío y procedencia.

**Implicación para TAMV:** cada afirmación técnica importante debe tener ID, versión, fuente localizada, evidencia de granularidad suficiente, estado de revisión, contraevidencia, responsable editorial y criterio de falsación. No se debe tratar un número de citas, una reputación institucional ni un puntaje de IA como veredicto automático. Registrar una relación de apoyo no demuestra que la evidencia sea correcta.

### 2.2 Los estándares son complementarios, no intercambiables

- **FAIR:** orienta findability, accessibility, interoperability y reuse. No exige que todo sea público, no es una tecnología y no certifica por sí mismo la calidad de los datos.
- **W3C PROV-O / PROV-DM:** representa entidades, actividades, agentes y relaciones de procedencia. No determina si una afirmación es verdadera.
- **JSON-LD / Schema.org / RO-Crate:** permiten intercambiar metadatos y empaquetar objetos de investigación con sus archivos y relaciones. Los perfiles de aplicación siguen siendo necesarios para lograr interpretaciones coherentes.
- **SHACL:** valida la estructura de grafos RDF frente a restricciones declaradas. Una validación correcta no equivale a validación epistemológica.
- **FAIR4RS y principios de citación de software:** apoyan identificación y citación de versiones, metadatos, procedencia y reutilización de software. Un DOI no garantiza que el código siga disponible ni que un resultado sea reproducible.
- **TRUST y POSI:** orientan transparencia, responsabilidad, sostenibilidad, control comunitario y preservación de infraestructuras. No son listas de funciones que se puedan marcar como cumplidas sin pruebas.

**Implicación para TAMV:** definir un perfil de metadatos mínimo, versionado y público; publicar sus vocabularios y reglas de validación; conservar el resultado del validador y su versión; separar la conformidad estructural de la revisión del contenido.

### 2.3 Apertura requiere gobernanza y soberanía comunitaria

Los principios CARE —beneficio colectivo, autoridad para controlar, responsabilidad y ética— advierten que interoperabilidad y apertura no deben anular derechos o autoridad de las comunidades. La investigación sobre ciencia abierta latinoamericana destaca infraestructura cooperativa, bibliodiversidad, multilingualidad y sostenibilidad no comercial como preocupaciones relevantes. Esos marcos son normativos y contextuales; no prueban que una organización concreta sea representativa, equitativa o sostenible.

**Implicación para TAMV:** documentar quién puede proponer, editar, aprobar, restringir, apelar y cambiar las reglas; definir procedimientos para conocimiento sensible o comunitario antes de publicar o permitir reutilización; registrar licencia y restricciones por recurso; apoyar contenido multilingüe y presupuestar traducción, curación, gobernanza y preservación.

### 2.4 Un foro comunitario necesita reglas, poderes y apelación explícitos

La literatura sobre gobernanza descentralizada distingue la distribución de autoridad entre plataforma, comunidad y usuario de la distribución técnica de servidores. La autonomía local puede permitir moderación contextual, pero también fragmentar responsabilidad o generar aplicación desigual. La autorregulación no equivale a ausencia de supervisión: necesita reglas, procedimientos, estructuras y rutas para cuestionar decisiones.

**Implicación para TAMV:** definir permisos de publicar/comentar, roles y alcance, separación entre poderes editoriales y administrativos, reporte y escalamiento, apelación, retención de registros de moderación y reglas de transparencia. Registrar decisiones relevantes sin exponer mensajes privados o personas vulnerables de forma innecesaria.

### 2.5 La evidencia criptográfica tiene límites precisos

Las cadenas hash, firmas y árboles de Merkle pueden hacer detectable una modificación bajo supuestos definidos y proporcionar pruebas de inclusión/consistencia. No demuestran que el evento original fuera verdadero, que todos los eventos se registraran, que el operador no omitiera datos antes del anclaje ni que una acción autorizada fuera legítima. El diseño de auditoría debe incluir cobertura de eventos, custodia/rotación de claves, privacidad, retención, consistencia externa y procedimiento de disputa.

**Implicación para TAMV:** describir el ledger como “tamper-evident bajo el modelo de amenaza declarado”, no como “inmutable” de forma absoluta. Registrar cómo se capturan los eventos y cómo se detectan huecos, no solo cómo se calcula un hash.

### 2.6 La seguridad de software exige cadena de controles

Los modelos de procedencia de software como in-toto, las taxonomías de ataques a cadenas de suministro y los sistemas de firma/transparencia ayudan a diseñar controles a través de cambios, dependencias, construcción, identidad, artefactos y distribución. Una SBOM es un inventario, no prueba de completitud ni de seguridad. Una firma válida prueba control de una clave sobre un artefacto, no que el artefacto provenga de la fuente esperada ni que esté libre de vulnerabilidades.

**Implicación para TAMV:** proteger ramas y revisiones, inventariar dependencias, aislar credenciales de build, producir SBOM y provenance cuando sea viable, firmar releases, verificar procedencia y mantener divulgación de vulnerabilidades y respuesta a incidentes. Seleccionar controles según amenaza y capacidad operativa.

### 2.7 La gobernanza de IA exige supervisión y evaluación del ciclo de vida

NIST AI RMF ofrece un marco voluntario para gobernar, mapear, medir y gestionar riesgos de IA; no es certificación de cumplimiento ni garantía de imparcialidad. Las evaluaciones de IA deben documentar versiones, límites, datos, errores por idioma y grupo, revisión humana y mecanismos de corrección.

**Implicación para TAMV:** si modelos ayudan a clasificar o redactar afirmaciones, etiquetar sus sugerencias, preservar la versión y el contexto necesarios, exigir revisión humana en decisiones editoriales significativas, permitir apelación y medir errores y efectos no previstos. No convertir puntuaciones de modelos en “verdad” o autoridad editorial.

### 2.8 La evaluación del artefacto debe medir utilidad y riesgo

Design Science Research ofrece un marco para evaluar artefactos en contexto. Para la enciclopedia, métricas candidatas incluyen trazabilidad de afirmaciones, cobertura de evidencia contraria, conformidad del perfil, interoperabilidad entre herramientas, resolución de identificadores, accesibilidad multilingüe, tiempos de apelación, errores de permisos, restauración de respaldos y carga de mantenimiento. Estas métricas son propuestas de evaluación, no resultados ya validados.

**Implicación para TAMV:** publicar preguntas, protocolos, baseline, muestreo, denominadores, incertidumbre, datos faltantes y efectos adversos; distinguir la conformidad de un prototipo de los resultados reales en uso.

## 3. Registro de trabajos clave para integrar

Las siguientes referencias son un conjunto inicial, no la totalidad de los 229 trabajos. Antes de una publicación académica formal, se deben reconciliar metadatos, DOI, versión consultada y citas con registros bibliográficos canónicos.

1. Wilkinson et al. (2016), “The FAIR Guiding Principles for scientific data management and stewardship”, Scientific Data. DOI: [10.1038/sdata.2016.18](https://doi.org/10.1038/sdata.2016.18). Base de principios de gestión y reutilización de datos; no certifica calidad.
2. Carroll et al. (2020), “The CARE Principles for Indigenous Data Governance”, Data Science Journal. DOI: [10.5334/dsj-2020-043](https://doi.org/10.5334/dsj-2020-043). Soberanía y autoridad comunitaria; marco normativo, no protocolo técnico.
3. Hevner et al. (2004), “Design Science in Information Systems Research”, MIS Quarterly. DOI: [10.2307/25148625](https://doi.org/10.2307/25148625). Diseño y evaluación de artefactos de investigación.
4. W3C, “PROV-O: The PROV Ontology”. [Especificación oficial](https://www.w3.org/TR/prov-o/). Vocabulario de procedencia interoperable.
5. W3C, “PROV-DM: The PROV Data Model”. [Especificación oficial](https://www.w3.org/TR/prov-dm/). Modelo conceptual de entidades, actividades y agentes.
6. Clark, Ciccarese y Goble, “Micropublications: a semantic model for claims, evidence, arguments and annotations in biomedical communications”. DOI: [10.1186/2041-1480-5-28](https://doi.org/10.1186/2041-1480-5-28). Modelo de afirmaciones con apoyo y desafío; no prueba la solidez de la evidencia.
7. Soiland-Reyes et al. (2021), “Packaging research artefacts with RO-Crate”. [Registro de artículo](https://doi.org/10.48550/arXiv.2108.06503). Paquetes de artefactos de investigación con JSON-LD y Schema.org; requiere perfiles de dominio.
8. Barker et al. (2022), “Introducing the FAIR Principles for research software”, Scientific Data. DOI: [10.1038/s41597-022-01710-x](https://doi.org/10.1038/s41597-022-01710-x). Gestión y reutilización de software científico; no es certificación.
9. Smith, Katz y Niemeyer (2016), “Software citation principles”, PeerJ Computer Science. DOI: [10.7717/peerj-cs.86](https://doi.org/10.7717/peerj-cs.86). Cita de versiones concretas y atribución.
10. Lin et al. (2020), “The TRUST Principles for digital repositories”, Scientific Data. DOI: [10.1038/sdata.2020.205](https://doi.org/10.1038/sdata.2020.205). Confianza y sostenibilidad de repositorios; marco de comunicación y evaluación, no implementación.
11. Crosby y Wallach (2009), “Efficient Data Structures For Tamper-Evident Logging”. [USENIX Security](https://www.usenix.org/legacy/event/sec09/tech/full_papers/crosby.pdf). Pruebas de inclusión y consistencia para logs; no prueba la verdad de eventos.
12. Torres-Arias et al. (2019), “in-toto: Providing farm-to-table guarantees for bits and bytes”. [USENIX Security](https://www.usenix.org/conference/usenixsecurity19/presentation/torres-arias). Procedencia de software a lo largo de etapas de producción.
13. Ladisa et al. (2023), “SoK: Taxonomy of Attacks on Open-Source Software Supply Chains”. [IEEE S&P](https://doi.org/10.1109/SP46215.2023.10179304). Taxonomía de ataques y salvaguardas; el contexto y las versiones cambian.
14. Jhaver, Frey y Zhang (2021), “Decentralizing Platform Power: A Design Space of Multi-Level Governance in Online Social Platforms”. [SAGE](https://doi.org/10.1177/20563051211024968). Vocabulario para analizar gobernanza multinivel; no demuestra que la descentralización sea siempre mejor.
15. NIST (2023), “Artificial Intelligence Risk Management Framework (AI RMF 1.0)”. DOI: [10.6028/NIST.AI.100-1](https://doi.org/10.6028/NIST.AI.100-1). Gestión de riesgos de IA a lo largo del ciclo de vida.
16. W3C, “Web Content Accessibility Guidelines (WCAG) 2.2”. [Recomendación oficial](https://www.w3.org/TR/WCAG22/). Criterios de accesibilidad web; el cumplimiento requiere evaluación del producto.
17. RFC 8785, “JSON Canonicalization Scheme (JCS)”. [RFC oficial](https://www.rfc-editor.org/rfc/rfc8785). Canonicalización interoperable de JSON.
18. NIST FIPS 203, “Module-Lattice-Based Key-Encapsulation Mechanism (ML-KEM)”. [Estándar oficial](https://csrc.nist.gov/pubs/fips/203/final).
19. NIST FIPS 204, “Module-Lattice-Based Digital Signature Standard (ML-DSA)”. [Estándar oficial](https://csrc.nist.gov/pubs/fips/204/final).
20. NIST FIPS 205, “Stateless Hash-Based Digital Signature Standard (SLH-DSA)”. [Estándar oficial](https://csrc.nist.gov/pubs/fips/205/final).

## 4. Mapa de integración al corpus

| Área de la enciclopedia | Integración recomendada | Evidencia necesaria para cerrar |
|---|---|---|
| Metodología y epistemología | Registro versionado por afirmación, apoyo/desafío, fuente puntual y estado editorial. | Esquema publicado, ejemplos, revisión editorial y validación de muestras. |
| Ciencia abierta y procedencia | Perfil que combine PROV-O, RO-Crate, JSON-LD y metadatos FAIR4RS donde proceda. | Prueba de exportación/importación independiente, shapes y versiones de validador. |
| Gobernanza LATAMV/comunidad | Autoridad, jurisdicción, apelación, control de conocimiento sensible, multilingüismo y bibliodiversidad. | Políticas aprobadas, consulta documentada, responsables y evidencia de aplicación. |
| Foro TAMV | Roles, permisos, reportes, moderación, apelación y límites de transparencia. | Pruebas negativas de autorización, métricas de apelación y revisión de privacidad. |
| MSR/BookPI/ledger | Captura de eventos, cadena de procedencia, checkpoint y auditoría de integridad. | Pruebas de alteración, huecos, rotación de claves, restauración y ancla externa. |
| Seguridad de software | SBOM, provenance de build, firma de release, threat model y runbooks. | CI reproducible, artefactos verificables, resultados de escaneo y restauración. |
| Isabella/IA | Inventario de modelos, evaluación de riesgos, revisión humana, métricas por idioma y canal de corrección. | Model cards, dataset/protocolo, evaluación independiente y límites publicados. |
| Accesibilidad | WCAG 2.2 y evaluación multilingüe y asistiva. | Auditoría automatizada y manual, pruebas con usuarios y correcciones verificadas. |

## 5. Límites y decisiones abiertas

- La búsqueda no reemplaza la lectura integral de todos los artículos ni una revisión sistemática con protocolo registrado.
- La literatura identifica modelos y riesgos; no prueba que TAMV haya implementado dichos modelos.
- Las normas y marcos citados tienen distintos estatus: recomendación W3C, estándar NIST, RFC, principios comunitarios o modelos académicos. No etiquetarlos a todos como “certificaciones”.
- Las métricas propuestas requieren línea base, muestras, definiciones y evaluación antes de usarse como indicadores de éxito.
- Las decisiones sobre conocimiento sensible, autoridad comunitaria, licencias y gobernanza requieren participación legítima de las comunidades afectadas, no solo diseño técnico.

## 6. Criterio de cierre

Este suplemento puede considerarse integrado editorialmente cuando: (a) cada referencia esté reconciliada con DOI/registro canónico y fecha de consulta; (b) cada capítulo afectado enlace los requisitos aplicables; (c) el registro de afirmaciones enlace a evidencia interna concreta; (d) los validadores y pruebas de interoperabilidad estén automatizados; y (e) un revisor independiente documente qué afirmaciones siguen pendientes. No declarar cierre por el mero hecho de haber añadido referencias.
