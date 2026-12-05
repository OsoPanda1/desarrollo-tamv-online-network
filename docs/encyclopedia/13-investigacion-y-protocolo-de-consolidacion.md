# 13. Investigación externa, procedencia y protocolo de consolidación

**Fecha de corte de investigación:** 2026-12-01  
**Rama de trabajo:** `docs/encyclopedia-native-knowledge-2026-12`  
**Naturaleza:** informe de descubrimiento y metodología; no es una auditoría independiente del ecosistema completo ni una revisión sistemática publicada.

## 1. Objetivo y regla de lectura

Este capítulo conecta la documentación interna de TAMV con fuentes externas, estándares, registros bibliográficos y literatura técnica. No convierte la presencia de una publicación, perfil, DOI o repositorio en prueba de que una capacidad de software funcione. La unidad de análisis es la afirmación delimitada y su evidencia.

La investigación se separa en cuatro capas:

1. **Identidad y procedencia:** quién publica, en qué registro, con qué identificador y en qué fecha.
2. **Estado documental:** qué se declara o especifica en una fuente del proyecto.
3. **Estado técnico:** qué código existe, qué pruebas se ejecutaron y sobre qué SHA.
4. **Validación externa:** qué evaluó un tercero, con qué método, alcance y resultado.

La evidencia pública encontrada permite documentar perfiles y narrativas públicas del fundador, así como referencias institucionales pertinentes. No demuestra por sí misma afiliación institucional, revisión por pares, certificación, adopción de estándares ni operación integral de los sistemas descritos.

## 2. Hallazgos públicos iniciales sobre TAMV y su autoría

### 2.1 Perfiles y publicaciones identificables

- **AI Lounge — perfil `@tamvonline`.** La página indexada identifica a Edwin Oswaldo Castillo Trejo, fundador de TAMV Online Network, y contiene proyectos y publicaciones sobre Isabella TERMINUS-V6 y TAMV Creator Intelligence. Es evidencia de una presencia pública y de declaraciones del autor; las descripciones de “production-grade”, “verifiable” o capacidades criptográficas siguen siendo afirmaciones de la publicación, no validaciones independientes. Fuente: https://ai.lounge.ai/%40tamvonline
- **AI Lounge — artículo de origen y propósito.** “TAMV Online Network: Building a bridge for Latin American talent, ideas, and AI innovation” describe el proyecto como iniciativa originada en Real del Monte, Hidalgo, y formula su propósito de conectar talento, documentar procedencia y crear oportunidades de colaboración. Es una fuente primaria para la motivación declarada, no para medir el impacto social. Fuente: https://ai.lounge.ai/p/tamv-online-network-building-a-bridge-for-latin-american-nov-20-2026
- **LinkedIn — perfil profesional.** Se encontró un perfil con el nombre Edwin Oswaldo Castillo Trejo, asociado a TAMV Online Network. Otro resultado separado usa “Edwin Oswaldo Castillo aka Anubis Villaseñor”. Los perfiles son fuentes de declaraciones autobiográficas; la coincidencia nominal no debe usarse como sustituto de un registro de identidad legal o de una validación de credenciales. Fuentes: https://mx.linkedin.com/in/teamanubismodelos y https://mx.linkedin.com/in/edwin-oswaldo-castillo-aka-anubis-villasenor-69a847376
- **AVIXA Xchange.** Se localizaron publicaciones atribuidas a Edwin Oswaldo Castillo Trejo sobre TAMV, Isabella AI y experiencias AV/XR, incluida una entrada del 15 de febrero de 2026. Esto acredita publicaciones en la comunidad, no aprobación de AVIXA, certificación técnica ni revisión por pares. Fuentes: https://xchange.avixa.org/posts/tamv-2026-modelo-de-plataforma-civilizatoria-para-experiencias-av-inmersivas y https://xchange.avixa.org/posts/isabella-villasenor-ai
- **Google Developers en LinkedIn.** Un resultado de una publicación de Google for Developers contiene un comentario de una cuenta que usa el nombre “Edwin Oswaldo Castillo aka Anubis Villaseñor”. Es una interacción pública atribuida por la plataforma, no una afiliación laboral con Google. Fuente: https://www.linkedin.com/ (resultado indexado: actividad de Google Developers; confirmar la URL canónica antes de citarla en una edición final).
- **ORCID.** El identificador proporcionado por el proyecto es https://orcid.org/0009-0008-5050-1539. En esta pasada, la búsqueda web no devolvió un registro de obras verificable que permitiera cotejar títulos, fechas, DOI y contribuciones uno por uno. El identificador debe revisarse directamente en ORCID o mediante su API pública antes de declarar una bibliografía ORCID reconciliada.
- **GitHub.** La búsqueda autenticada de repositorios identificó repositorios públicos en las cuentas OsoPanda1 y AnubisVillasenor1, incluidos `AnubisVillasenor1/ISABELLA-VERSION-TERMINUS-V6` y `AnubisVillasenor1/tamv-creator-intelligence`. La búsqueda de repositorios es un inventario de descubrimiento: no es una auditoría de cada rama, commit, licencia, workflow o despliegue. Fuentes: https://github.com/OsoPanda1 y https://github.com/AnubisVillasenor1
- **Repositorios persistentes y otros perfiles.** Se mantienen como destinos de verificación directa Zenodo/CERN, Figshare, DataCite, OpenAIRE, OSF, ISNI, ResearchGate, Frontiers, WEF, Microsoft Developer Community/Learn, OpenAI Forum y Loops. La búsqueda inicial no produjo una coincidencia verificable suficiente para afirmar que cada plataforma aloje una obra o perfil atribuible. “No encontrado en esta pasada” no equivale a “no existe”.

### 2.2 Registro de afirmaciones públicas

Las descripciones públicas pueden demostrar que el autor publicó una declaración en una fecha y plataforma. No bastan para demostrar:
- que la aplicación anunciada sea reproducible desde el repositorio;
- que el despliegue corresponda al SHA descrito;
- que SHA-512 y Ed25519 se apliquen correctamente a todos los artefactos y ejecuciones;
- que una política fail-closed esté aplicada en todas las rutas de ejecución;
- que exista revisión por pares, certificación, adopción institucional o uso por terceros;
- que las cifras de horas, usuarios, habilidades, módulos, pruebas o impacto social hayan sido auditadas.

Estas afirmaciones requieren evidencias específicas y deben conservarse en el registro de afirmaciones con estado y limitación.

## 3. Fuentes institucionales y estándares relevantes

### 3.1 Gobernanza y riesgos de IA

**NIST AI RMF 1.0 y perfil de IA generativa.** El perfil NIST AI 600-1, publicado en 2024, acompaña al marco de gestión de riesgos y propone acciones para gestionar riesgos de IA generativa. Es una referencia normativa/técnica voluntaria, no una certificación automática. DOI: https://doi.org/10.6028/NIST.AI.600-1. Fuentes oficiales: https://www.nist.gov/itl/ai-risk-management-framework y https://www.nist.gov/publications/artificial-intelligence-risk-management-framework-generative-artificial-intelligence.

Para TAMV, la comparación debe hacerse por función: gobernar, mapear, medir y gestionar riesgos con responsables y evidencias. Nombrar CROWN, LATAMV o “zero trust” no demuestra conformidad con NIST ni con un estándar ISO.

### 3.2 Innovación latinoamericana

**OMPI, Global Innovation Index 2025.** El informe cubre 139 economías; en la clasificación regional de América Latina y el Caribe, Chile figura en el puesto global 51, Brasil 52 y México 58. La OMPI describe una brecha persistente entre insumos y resultados de innovación y señala la necesidad de mejorar vínculos institucionales, financiación y conexiones entre investigación y sector privado. Estos indicadores respaldan un contexto regional complejo, pero no prueban que Latinoamérica sea “incapaz” ni que un proyecto individual resuelva por sí solo las brechas. Fuente oficial: https://www.wipo.int/web-publications/global-innovation-index-2025/en/gii-2025-results.html y ficha editorial: https://www.wipo.int/publications/en/details.jsp?id=4808.

Las estadísticas de inversión en I+D deben obtenerse de una serie oficial concreta, con año, cobertura geográfica, unidad, denominador y metodología. No mezclar una cifra CEPAL con otra del Banco Mundial o la OCDE sin declarar diferencias.

### 3.3 Identidad, credenciales y procedencia

Estándares de referencia para evaluar conceptos y contratos:
- W3C, **Decentralized Identifiers (DIDs) v1.0**: https://www.w3.org/TR/did-core/
- W3C, **Verifiable Credentials Data Model v2.0**: https://www.w3.org/TR/vc-data-model-2.0/
- W3C, **PROV-O: The PROV Ontology**: https://www.w3.org/TR/prov-o/
- DataCite Metadata Schema: https://schema.datacite.org/
- ORCID Public API: https://info.orcid.org/documentation/features/public-api/

Estos estándares ofrecen modelos de interoperabilidad y procedencia. No certifican automáticamente que un identificador propietario sea un DID conforme, que una credencial esté respaldada por una entidad confiable ni que una cadena de hashes pruebe la veracidad del contenido. En particular, un identificador con forma `did:tamv:...` no debe llamarse método DID estandarizado sin un método publicado, especificación y registro conforme a DID Core.

### 3.4 Software seguro y procedencia de artefactos

- OpenSSF, **SLSA**: https://slsa.dev/ — modelo de niveles y requisitos para procedencia de artefactos de software.
- NIST, **Secure Software Development Framework (SSDF), SP 800-218**: https://csrc.nist.gov/pubs/sp/800/218/final
- NIST, **FIPS 186-5 Digital Signature Standard**: https://csrc.nist.gov/pubs/fips/186-5/final
- NIST, **FIPS 203 ML-KEM**: https://csrc.nist.gov/pubs/fips/203/final
- NIST, **FIPS 204 ML-DSA**: https://csrc.nist.gov/pubs/fips/204/final
- Sigstore: https://docs.sigstore.dev/

Las etiquetas comerciales o internas “Dilithium”, “Kyber”, “post-cuántico”, “firma” o “provenance” deben contrastarse con algoritmos, parámetros, bibliotecas y versiones efectivamente usados. ML-DSA y ML-KEM son nombres normalizados por NIST para los estándares finales respectivos; no asumir que una etiqueta interna equivale a una implementación conforme.

### 3.5 Datos FAIR, metadatos y preservación

Los principios FAIR orientan la localización, accesibilidad, interoperabilidad y reutilización de datos; no significan que todos los datos deban ser abiertos ni que el contenido sea verdadero. Para la enciclopedia, aplicarlos implica identificadores persistentes, metadatos explícitos, formatos reutilizables, licencias visibles, versiones, restricciones de acceso y procedencia documentada.

Referencias:
- Wilkinson et al. (2016), “The FAIR Guiding Principles for scientific data management and stewardship”, *Scientific Data*. DOI: https://doi.org/10.1038/sdata.2016.18.
- DataCite Metadata Schema: https://schema.datacite.org/
- Zenodo, documentación de depósito y DOI: https://help.zenodo.org/
- OpenAIRE, servicios y guía de interoperabilidad: https://www.openaire.eu/

Un DOI identifica un objeto registrado; por sí solo no garantiza calidad, revisión por pares, autoría correcta, licencia abierta o correspondencia entre el objeto y todas las afirmaciones que lo citan.

## 4. Literatura académica recuperada para orientar el análisis

Las siguientes referencias fueron devueltas por la búsqueda bibliográfica de CitedEvidence en esta sesión. Antes de publicarlas en un manuscrito formal, deben cotejarse con el editor o registro DOI y revisarse a texto completo cuando la afirmación dependa de detalles metodológicos.

1. **Wilkinson, M. D., et al. (2016).** “The FAIR Guiding Principles for scientific data management and stewardship.” *Scientific Data*. DOI: https://doi.org/10.1038/sdata.2016.18. Tipo: artículo de principios. Uso: marco de gestión de datos y metadatos. Límite: no valida automáticamente la calidad ni veracidad de un conjunto de datos.
2. **Kleinwaks, H., Batchelor, A., & Bradley, T. H. (2023).** “Technical debt in systems engineering—a systematic literature review.” *Systems Engineering*. DOI: https://doi.org/10.1002/sys.21681. Tipo: revisión sistemática. Uso: ampliar el concepto de deuda técnica a decisiones y sistemas complejos. Límite: no sustituye un inventario medido de deuda en el repositorio TAMV.
3. **Melo, A., Fagundes, R., Lenarduzzi, V., & Santos, W. B. (2022).** “Identification and measurement of Requirements Technical Debt in software development: A systematic literature review.” *Journal of Systems and Software*. DOI: https://doi.org/10.1016/j.jss.2022.111483. Tipo: revisión sistemática. Uso: tratar deuda de requisitos como distancia entre especificación y sistema realizado. Límite: aplicar sus categorías exige evidencia del proceso y del producto.
4. **Schindler, S., Dembska, M., Bonnarel, F., Lacy, M., Johnson, M., et al. (2024).** “Data Documentation Beyond Provenance: Metadata, Research Data Management, FAIR Principles.” *Astrophysics and Space Science Library*. DOI: https://doi.org/10.1007/978-3-031-58468-8_14. Tipo: capítulo de libro. Uso: relacionar procedencia, documentación y gestión de datos. Límite: revisar el capítulo completo para extraer recomendaciones específicas.
5. **Barzaghi, S., Bordignon, A., Gualandi, B., Heibi, I., Massari, A., et al. (2024).** “A Proposal for a FAIR Management of 3D Data in Cultural Heritage: The Aldrovandi Digital Twin Case.” *Data Intelligence*. DOI: https://doi.org/10.3724/2096-7004.di.2024.0061. Tipo: artículo sobre datos 3D y patrimonio. Uso: referencia comparativa para gemelos digitales culturales. Límite: caso de patrimonio específico; no prueba validez de un gemelo territorial TAMV.
6. **Autio, C., Schwartz, R., Dunietz, J., Jain, S., Stanley, M., Tabassi, E., Hall, P., & Roberts, K. (2024).** *Artificial Intelligence Risk Management Framework: Generative Artificial Intelligence Profile*. NIST AI 600-1. DOI: https://doi.org/10.6028/NIST.AI.600-1. Tipo: documento técnico institucional. Uso: gestión de riesgos de IA generativa. Límite: guía voluntaria y no certificación.
7. **WIPO (2025).** *Global Innovation Index 2025*. Fuente institucional: https://www.wipo.int/web-publications/global-innovation-index-2025/en/gii-2025-results.html. Tipo: informe internacional de indicadores. Uso: contextualizar el entorno de innovación. Límite: un ranking agregado no explica causalmente la situación de cada región o proyecto.

## 5. Registro inicial de identificadores del ecosistema: conflictos y límites

Se han mencionado en documentos del proyecto los siguientes identificadores: Zenodo `10.5281/zenodo.19436662`, `10.5281/zenodo.20606361`, `10.5281/zenodo.24259962`; Figshare `10.6084/m9.figshare.32098846`; OSF `10.17605/OSF.IO/P68BC` y `10.17605/OSF.IO/T3WMY`; ORCID `0009-0008-5050-1539`; ISNI `0000-0005-3169-9229`.

**Estado en este corte:** son identificadores declarados en materiales del proyecto o proporcionados por el autor. No se da por validado el contenido, la autoría, la fecha, el estado editorial ni la relación entre cada DOI y cada módulo. En particular, el repositorio ya registra atribuciones incompatibles para `10.5281/zenodo.19436662`; debe resolverse consultando directamente los metadatos actuales del registrador, el historial de versiones y el contenido depositado. No se debe asignar un DOI a un módulo por similitud de nombre.

El registro machine-readable asociado a este capítulo conserva por separado hallazgos positivos, destinos por verificar y límites. No registra como “ausencia confirmada” las búsquedas web sin resultado.

## 6. Protocolo de evaluación de afirmaciones

### 6.1 Estados mutuamente distinguibles

| Estado | Evidencia mínima | No permite concluir |
|---|---|---|
| DECLARADO | Fuente atribuible, fecha y cita exacta | Que el hecho sea cierto |
| ESPECIFICADO | Contrato, diseño, esquema o ADR versionado | Que exista implementación |
| CÓDIGO OBSERVADO | Ruta y SHA del código | Que compile o se ejecute |
| PRUEBA DEFINIDA | Test o vector localizado | Que haya pasado |
| PRUEBA REPRODUCIDA | Comando, entorno, SHA, salida y resultado conservados | Que cubra todas las rutas |
| INTEGRACIÓN DEMOSTRADA | Prueba de extremo a extremo y dependencias identificadas | Que esté desplegado en producción |
| DESPLIEGUE OBSERVADO | URL/entorno, commit y fecha verificables | Que sea seguro, estable o conforme |
| VERIFICACIÓN EXTERNA | Evaluador, alcance, método, fecha y hallazgo | Que la validación cubra más allá del alcance |
| EN CONFLICTO | Fuentes incompatibles identificadas | Que una de ellas sea correcta sin resolverlo |
| NO CONSTA | Búsqueda delimitada sin evidencia suficiente | Que la afirmación sea falsa o inexistente |

### 6.2 Campos obligatorios por afirmación

Cada registro debe tener: ID estable; texto atómico de la afirmación; sujeto y alcance; clase (identidad, bibliografía, arquitectura, código, seguridad, métrica, impacto); fuente primaria; URL/DOI; fecha de publicación y consulta; versión/commit; extracto o localizador; método de verificación; estado; confianza razonada; limitaciones; fuentes contradictorias; responsable de revisión; fecha de próxima revisión.

Evitar afirmaciones compuestas como “TAMV es soberano, seguro, federado y post-cuántico”. Separarlas en afirmaciones verificables distintas. Los valores cuantitativos requieren denominador, periodo, unidad, fuente y método.

### 6.3 Revisión bibliográfica reproducible

1. Definir pregunta, alcance, bases, periodo, idioma y criterios de inclusión/exclusión.
2. Registrar las consultas exactas, fecha, herramienta/base, resultados y duplicados.
3. Separar estándares, artículos revisados por pares, preprints, informes, posts personales y documentación de producto.
4. Validar DOI, título, autores, año, venue y estado editorial en el registrador/editor.
5. Leer texto completo para cualquier afirmación sustantiva; el abstract sirve para cribado, no siempre para atribución detallada.
6. Registrar exclusiones y motivos; no llamar “revisión sistemática” a una búsqueda exploratoria.
7. Publicar una versión congelada del corpus con licencia y metadatos; conservar el log de cambios y revalidar enlaces periódicamente.

### 6.4 Niveles de calidad de evidencia

- **E0 — Sin fuente:** afirmación sin respaldo identificable.
- **E1 — Autodeclaración:** post, README, presentación o perfil del propio proyecto.
- **E2 — Artefacto primario:** código, contrato, registro oficial, commit o documento original.
- **E3 — Reproducible:** prueba o análisis repetible, con entrada, entorno, SHA y resultado.
- **E4 — Corroboración independiente:** fuente externa independiente o evaluación externa delimitada.
- **E5 — Síntesis robusta:** evidencia convergente, métodos transparentes y limitaciones discutidas.

Estos niveles describen la evidencia de una afirmación, no el valor global de TAMV ni una puntuación de calidad de personas.

## 7. Estructura recomendada para la enciclopedia

Mantener los capítulos de arquitectura y de historia; añadir una capa transversal de evidencia:
- Registro de fuentes primarias y snapshots fechados.
- Registro de afirmaciones atómicas, con relaciones entre afirmaciones, fuentes y commits.
- Registro de identificadores persistentes y conflictos DOI.
- Cronología de hitos, publicaciones, releases y cambios de taxonomía.
- Mapa de sistemas que diferencia contratos, repositorios, servicios y despliegues.
- Matriz de estado: declarado → especificado → código observado → prueba reproducida → integración → despliegue → evaluación externa.
- Bibliografía normalizada (BibTeX/RIS/CSL JSON), con un único origen canónico y prueba de sincronización.
- Registro de decisiones (ADR) para cualquier reconciliación de taxonomías o cambios de significado.
- Archivo histórico inmutable para testimonios y manifiestos, separados de capítulos técnicos evaluables.

## 8. Acciones prioritarias de consolidación

1. **Resolver la atribución DOI en conflicto** con metadatos directos de Zenodo/DataCite y el objeto depositado; conservar la discrepancia en el historial.
2. **Reconciliar ORCID** con el registro público, export de obras y metadatos DOI; distinguir obras importadas manualmente y relaciones confirmadas por el registrador.
3. **Auditar la bibliografía local de 364 entradas** por lotes, sin reescribir registros dudosos hasta comparar metadatos editoriales.
4. **Crear un inventario externo de repositorios** con cuenta, URL, visibilidad, fecha de consulta, default branch, SHA, licencia y propósito; separar repositorios relevantes de homónimos y proyectos ajenos.
5. **Convertir las afirmaciones de seguridad/criptografía en controles comprobables**: algoritmos exactos, versiones, formato de firma, gestión de claves, tests negativos, vectores, verificación independiente y amenaza considerada.
6. **Registrar CI y despliegue por SHA.** Un check fallido por cuota, runner o configuración no equivale a un test fallido de código, pero tampoco es aprobación.
7. **Etiquetar toda cifra histórica** con fuente, fecha y método; si solo aparece en una narración del proyecto, marcarla DECLARADO.
8. **No proclamar publicación canónica** hasta consolidar PRs en una estructura única, resolver conflictos críticos, validar referencias y ejecutar los controles documentales y técnicos disponibles.

## 9. Limitaciones del corte

Esta pasada es una investigación exploratoria asistida por búsqueda web, repositorios y bases bibliográficas. No se inspeccionaron exhaustivamente todos los resultados de todos los registradores nombrados; algunos sitios restringen indexación o requieren consulta API directa. Los perfiles sociales y artículos de autor son fuentes primarias para declaraciones públicas, no pruebas independientes. La literatura listada requiere verificación bibliográfica final antes de publicación formal. El informe de búsqueda profunda de Undermind continúa como trabajo asíncrono; sus resultados deben incorporarse tras terminar y revisar las fuentes, no anticiparse como hallazgos concluidos.

**Conclusión editorial:** la enciclopedia debe evolucionar de un catálogo de sistemas a un registro de conocimiento versionado y refutable: cada afirmación con procedencia, cada estado técnico con evidencia ligada a un corte, cada conflicto preservado y cada referencia externa limitada a lo que realmente demuestra.


## 10. Auditoría editorial preliminar del corpus bibliográfico

En una comprobación estática de la rama de trabajo, el archivo `public/research/soberania-digital/search-papers.bib` contiene 364 entradas y mide 99.957 caracteres. La herramienta de validación local de BibTeX señaló **34 incidencias de metadatos** en esta pasada, principalmente campos `journal` y `year` ausentes. Este resultado es un hallazgo de calidad de registro, no una comprobación de que las referencias sean inexistentes o falsas.

La revisión automatizada es un filtro estructural: algunos registros válidos pueden usar tipos BibTeX que no requieren `journal`; por ello, cada incidencia debe evaluarse según el tipo de entrada, la fuente editorial y el esquema objetivo (BibTeX clásico, BibLaTeX o CSL JSON). No se deben rellenar campos por conjetura ni cambiar la fuente canónica sin registrar el metadato de origen.

**Acción propuesta:** generar un reporte por clave BibTeX con campos faltantes, tipo de entrada, DOI y URL; clasificar las incidencias en (a) registro incompleto, (b) campo válido bajo otro tipo de entrada, (c) metadato que puede recuperarse del registrador/editor y (d) caso ambiguo que requiere revisión humana. Después validar lotes de referencias contra DOI/Crossref/DataCite/editoriales y guardar la fecha y resultado de cada cotejo.

La revisión de lógica editorial del capítulo encontró una observación menor sobre un párrafo corto; no se detectó una contradicción lógica sustantiva en la comprobación realizada. La revisión de lógica no sustituye revisión por pares ni edición humana.


## 11. Síntesis de la investigación profunda ya disponible en Undermind

Además de la búsqueda nueva iniciada para esta consolidación, el espacio de investigación de TAMV ya contenía búsquedas profundas completadas el 23 y 26 de noviembre de 2026. Se consultaron sus resúmenes y metadatos; sus síntesis disponibles se basan principalmente en abstracts y metadatos, no en lectura integral de todos los textos completos.

### 11.1 Ciencia abierta y repositorios de confianza

- **FAIR** orienta la encontrabilidad, accesibilidad, interoperabilidad y reutilización; no implica apertura universal ni veracidad automática. Wilkinson et al. (2016), *Scientific Data*, DOI: https://doi.org/10.1038/sdata.2016.18.
- **CARE** añade beneficio colectivo, autoridad para controlar, responsabilidad y ética a la conversación sobre datos comunitarios e indígenas; complementa FAIR en lugar de ser reemplazado por él. Carroll et al. (2020), *Data Science Journal*, DOI: https://doi.org/10.5334/dsj-2020-043.
- **TRUST** formula principios para repositorios digitales confiables. Lin et al. (2020), *Scientific Data*, DOI: https://doi.org/10.1038/s41597-020-0486-7.
- **RO-Crate** propone empaquetar datos y artefactos de investigación con metadatos estructurados. Soiland-Reyes et al. (2021), DOI: https://doi.org/10.3233/DS-210053.
- **FAIR para software de investigación** extiende las prácticas FAIR a software; Barker et al. (2022), *Scientific Data*, DOI: https://doi.org/10.1038/s41597-022-01710-x.
- **Evaluación FAIR** tiene problemas de divergencia entre herramientas y métricas; debe publicarse el criterio, la versión y el resultado, no solo una puntuación. Candela et al. (2024), *Data Science Journal*, DOI: https://doi.org/10.5334/dsj-2024-033.

### 11.2 Soberanía digital y gobernanza comunitaria latinoamericana

- Guerra González, Suárez Estrada y Cerratto Pargman (2022) analizan iniciativas de colectivos sociales latinoamericanos en torno a soberanía digital. *Chasqui*, DOI: https://doi.org/10.16921/chasqui.v1i149.4628.
- Kasparian (2024) estudia desafíos de empoderamiento social en la implementación de CoopCycle en Argentina. *International Review of Applied Economics*, DOI: https://doi.org/10.1080/02692171.2024.2433443.
- Grohmann (2023) examina tecnologías de propiedad de trabajadores “desde abajo”. *Communication, Culture & Critique*, DOI: https://doi.org/10.1093/ccc/tcad036.
- Mano (2024) aborda cooperativismo de plataformas y federaciones de cooperativas en un contexto Norte-Sur. *Liinc em Revista*, DOI: https://doi.org/10.18617/liinc.v20i2.7294.
- Parks, Srinivasan y Aragón (2021) analizan “network sovereignty” en comunidades rurales de bajos ingresos en México y Tanzania. *Information, Communication & Society*, DOI: https://doi.org/10.1080/1369118X.2021.1928264.
- Foletto y Santini (2026) estudian redes de economía solidaria digital y cultura libre en Argentina y Brasil. *Internet Policy Review*, DOI: https://doi.org/10.14763/2026.1.2061.

Esta literatura aporta marcos y casos comparativos, no evidencia de que TAMV ya opere como cooperativa, tenga autoridad comunitaria vinculante o haya demostrado impacto escalable. Las recomendaciones transferibles son concretas: publicar una matriz de autoridad, mecanismos de apelación, reglas de decisión revisables, indicadores de participación efectiva y financiación del mantenimiento; probarlos con participantes y documentar resultados.

### 11.3 Cómo usar la evidencia sin sobregeneralizar

Las revisiones de Undermind identifican respaldo fuerte para principios y métodos de metadatos, procedencia y gestión de riesgos; respaldo moderado y dependiente del contexto para casos de gobernanza comunitaria; y ausencia de evidencia externa suficiente para validar por sí sola las afirmaciones particulares de TAMV. Los resultados se derivan de búsquedas y resúmenes disponibles: no deben presentarse como una revisión sistemática formal de esta enciclopedia, ni como evaluación independiente del software.

La nueva búsqueda profunda de consolidación permanece en estado asíncrono. Cuando termine, se deberán cotejar los trabajos relevantes a texto completo y añadir únicamente referencias con metadatos y pertinencia confirmados.


## 12. Evidencia primaria del perfil ORCID del autor

Se incorpora el registro detallado del perfil ORCID proporcionado por el titular como una fuente primaria de identidad pública y producción declarada: [registro de evidencia ORCID](./evidence/orcid-profile-snapshot-2026-12-01.md). La transcripción declara 33 obras, pero el fragmento recibido solo contiene una selección visible; por tanto, no se afirma que el inventario incorporado sea exhaustivo.

El perfil permite documentar el nombre, la asociación pública con Anubis Villaseñor, los proyectos declarados, las actividades registradas y una parte sustancial de los identificadores de Zenodo, Figshare y OSF. La biografía y las descripciones técnicas se etiquetan como autodescripción del titular, no como evaluación independiente. Las categorías de ORCID no demuestran por sí solas acreditación institucional, adjudicación de financiación, certificación de seguridad, revisión por pares o madurez productiva.

Se añade una regla de interpretación bibliográfica: los campos «DOI» y «Version of DOI» pueden describir la relación entre un DOI de versión y uno de concepto. La diferencia numérica no basta para declarar una contradicción. La relación debe resolverse mediante metadatos de Zenodo/DataCite. Los registros que comparten título también deben compararse por fecha, archivo, relaciones de versión y metadatos antes de clasificarlos como duplicados.

La identidad pública del autor y la existencia de depósitos son afirmaciones distintas de la validez técnica de las arquitecturas descritas. Cada claim sobre TINA/Isabella, TAMV, criptografía poscuántica, gobernanza, soberanía digital o infraestructura debe vincularse a una versión concreta del artefacto y a evidencia específica de implementación y pruebas.


## 13.8 Fuentes públicas adicionales localizadas en el corte de reconciliación

La búsqueda web localizó páginas públicas de TAMV en Odoo, el perfil GitHub `OsoPanda1` y un anuncio de UTAMV en Groups.io. Se registran como fuentes primarias de publicaciones y autodescripción, no como validación independiente. En la página pública del proyecto aparecen cifras de horas y porcentajes de madurez; se conservan como declaraciones publicadas y no se promueven a métricas verificadas sin metodología reproducible y evidencia técnica del mismo corte.

- [RDM DIGITAL — dossier de visión integral](https://tamvonline-oficial.odoo.com/blog/noticias-2/rdm-digital-21-600-horas-de-investigacion-ignoradas-por-el-sistema-seran-puestas-al-servicio-de-un-pueblo-magico-en-hidalgo-6) — EXT-043.
- [TAMV Online — sitio público](https://tamvonline-oficial.odoo.com/) — EXT-044.
- [Perfil público OsoPanda1](https://github.com/OsoPanda1) — EXT-045.
- [Anuncio UTAMV en Groups.io](https://groups.io/g/TAMVONLINE-ECOSISTEM-LATAM/topic/official_canon_lanzamiento/118818168) — EXT-046.

El capítulo [14. Éxodo Brutal](14-exodo-brutal-manifiesto-latinoamericano.md) conserva el testimonio programático sin tratar sus afirmaciones cuantitativas como datos independientes. El [capítulo 15 de reconciliación y respaldos](15-reconciliacion-versiones-y-respaldo.md) define la jerarquía de procedencia, las reglas de versión y las condiciones de cierre.


## 13.9 Auditoría de referencias y DOI

Se incorporó la [auditoría de reconciliación bibliográfica y DOI](evidence/doi-reconciliation-audit-2026-12-02.md). El cotejo de nueve referencias académicas corrigió títulos abreviados y un falso desajuste de CitedEvidence; los identificadores de las obras TAMV que no aparecieron en ese índice permanecen pendientes de consulta directa con los registradores/repositorios. “Not found” no significa “inexistente”. Las relaciones entre DOI de concepto y de versión se mantienen abiertas hasta comparar metadatos y archivos.

## 13.10 Protocolo para incorporar fuentes al capítulo 16

El capítulo 16 sintetiza marcos externos (FAIR, CARE, RO-Crate, TRUST, validación de modelos basados en agentes y PRISMA). Para que esa síntesis no derive en afirmaciones infladas:

1. **Seleccionar por función:** cada fuente debe responder a una decisión de arquitectura concreta, no a una lista de prestigio.
2. **Citar la versión:** DOI, año y tipo de publicación; distinguir artículo, norma y guía.
3. **Delimitar el alcance:** qué parte del marco se usa y qué no.
4. **Separar marco y proyecto:** una fuente puede recomendar una práctica; no certifica que TAMV la ejecute.
5. **Registrar la fuente:** alta en `source-register.json` con `status: reference_only` y `role`.
6. **Vincular la afirmación:** crear o actualizar un claim que declare la relación y su límite.
7. **Revisar el texto:** comprobar que la cita no se usa para probar más de lo que dice.
8. **Conservar el conflicto:** si dos marcos discrepan, se muestran ambos y se explica la decisión editorial.

La incorporación de CARE no convierte a TAMV en custodio autorizado de datos comunitarios; la incorporación de TRUST no convierte al repositorio en “trustworthy repository” certificado; la incorporación de PRISMA no convierte el corpus en revisión sistemática.

## 13.11 Criterios de cierre del capítulo

- [ ] Cada hallazgo externo tiene fuente, fecha y alcance.
- [ ] Las fuentes nuevas están registradas y no sólo citadas en prosa.
- [ ] Las síntesis distinguen lo que la fuente dice de lo que TAMV hace.
- [ ] Los resultados asíncronos no se presentan como concluidos.
- [ ] “Not found” se conserva como estado y no como inexistencia.
- [ ] Las cifras públicas se etiquetan como declaradas hasta verificación.
- [ ] Las relaciones DOI de concepto/versión se resuelven con metadatos.

## 13.12 Corpus local de Downloads: procedencia y brechas (corte 2026-12-03)

Se auditó el corpus documental que el titular conserva fuera del repositorio. El resultado se separa en dos piezas: el [informe de brechas](../audits/downloads-local-corpus-gap-analysis-2026-12-03.md) y el [inventario de procedencia](evidence/downloads-local-corpus-inventory-2026-12-03.json). El corpus no se versionó, no se copió en bloque y no se ejecutó.

| Hallazgo | Efecto editorial |
|---|---|
| `search-papers.bib` coincide en 352 DOI con el corpus de 364 registros. | Confirma que la bibliografía del repositorio tiene una base local reconocible; no prueba que cada referencia sea correcta. |
| `all-papers.bib` aporta 1.245 entradas, 878 sin coincidencia. | No se importó: faltan curación, deduplicación semántica y verificación por entrada. |
| `MANUAL-CIERRE-100.md` declara un cierre 100 sin ejecutar la suite ni el build. | No se adopta la cifra. El repositorio mantiene 65 % verificado / 80 % techo / 72,5 % heurístico. |
| La auditoría de 500 puntos y `capabilities.json` pertenecen a `background/isabella-repo`. | No se transfieren: son un proyecto hermano y sus estados no describen este repositorio. |
| El snapshot local de memoria tiene 42 registros frente a 41. | No se sustituyó la memoria: IDs renombrados y registro extra sin evidencia versionada. |
| `Enciclopedia_TAMV_final.md` conserva 19 encabezados únicos. | Se trata como legado; no se declara segunda versión canónica sin comparación línea por línea. |

**Regla:** un hash identifica un archivo, no una capacidad. El corpus local puede aumentar la cobertura documental; no aumenta por sí solo la preparación, la validación externa ni el estado de despliegue. Las brechas de curación, licencias y comparación quedan registradas en [`known-gaps.md`](evidence/known-gaps.md).

## 13.13 Censo completo del corpus local y hallazgos de alto valor (corte 2026-12-04)

El inventario del 3 de diciembre se amplió a un censo completo, reproducible por hash, que lo reemplaza como referencia: [`downloads-local-corpus-inventory-2026-12-04.json`](evidence/downloads-local-corpus-inventory-2026-12-04.json). El censo no copia el corpus, no lo ejecuta y no lo incorpora a Git.

| Métrica | Valor | Lectura |
|---|---:|---|
| Archivos explorados | 15.890 (6.170,73 MB) | Universo físico del directorio, no del repositorio. |
| Registros candidatos | 1.480 | Texto extraíble y metadatos. |
| Textos únicos tras SHA-256 | 846 | 627 copias duplicadas eliminadas. |
| Caracteres extraídos | 29.696.788 | Volumen, no calidad ni veracidad. |
| Documentos leídos semánticamente | 40 de 846 | 806 quedan sin evaluación semántica. |
| Documentos solo-metadatos por sensibilidad | 6 | No se leyó su contenido. |
| Excluidos sin texto | 7 | 3 códigos de recuperación y 4 secretos sellados. |
| Errores de extracción | 0 | Solo indica que la extracción no falló. |

**Familias:** 326 registros de `tamv-creator-intelligence`, 161 de archivo de fondo, 105 de `isabella-anubis`, 71 de la web oficial y 43 de comercio suman 706 de 846 textos (83,5 %). Otros 133 están en la raíz de `Downloads` y no se clasifican como ajenos sin revisión individual; el resto está disperso. La mayor parte del corpus no describe este repositorio y sus estados no se transfieren. [VERIFICADO: recuento del censo; el porcentaje es aritmética sobre ese recuento.]

### Dónde acierta el proyecto

| Hallazgo | Evidencia | Estado |
|---|---|---|
| TQAF existe como esquema de validación, no solo como doctrina | `lib/validation.ts` define `tqafLevel` N1–N3, los diez criterios `TQAF-01`–`TQAF-10` y estados `verified/declared/partial/pending/external`; el capítulo 11 adopta los cinco niveles operativos | CÓDIGO OBSERVADO + PRUEBA DOCUMENTADA; no es certificación externa |
| El piloto MSR en Python sí usa firma híbrida | `tamv-msr/msr/crypto.py` exige Ed25519 y ML-DSA-65; el README declara ID-NVIDA, Quantum-Split, BookPI y épocas Merkle | CÓDIGO OBSERVADO + PRUEBA DOCUMENTADA; piloto de un solo nodo |
| El repositorio reconoce los límites del piloto | `tamv-msr/README.md` declara ausencia de BFT, PoLE, Block-STM, multi-nodo, anclaje Polygon/Ethereum, ZK-STARK, HSM y auditoría externa | DECLARADO CON LÍMITE |
| La separación entre diseño y capacidad se conserva | `TAMV_MSR_HYPER_DEFINITIVO_MODULO_COMPLETO.md` describe PoLE, anclaje heptafederado y ZK-STARK; no coincide con el piloto local | PROPUESTA, no implementación |

### Dónde falla o se queda corto

| Brecha | Evidencia | Estado |
|---|---|---|
| Hay tres artefactos MSR con garantías distintas | `lib/msr/ledger.ts` y `docs/production/adopted-capabilities.md` declaran Ed25519 solamente y ausencia de ML-DSA/ZK-STARK; `lib/msr/v2/` añade recibos y checkpoints locales, aún sin worker de outbox ni consenso; `tamv-msr/` (Python) sí usa ML-DSA-65 | DOS PILOTOS Y UNA CAPA DE EVIDENCIA, NO UNA CAPACIDAD ÚNICA; no debe generalizarse “PQC implementada” |
| ISA-FLOW no se ejecutó en este repositorio | La tesis/protocolo de 68.131 caracteres define H1–H3, condiciones A–E y suite T01–T20, pero su caso empírico declarado es `tamv-creator-intelligence` | DECLARADO EN OTRO PROYECTO; sin suite ejecutada aquí |
| ONEX Native es una especificación | `TAMV_ONEX_NATIVE_SPEC.md` (2.797 caracteres) describe nodos guiados por contratos, bus de eventos, registro durable, evidencia Ed25519/SHA y SQLite local; el anclaje MSR queda pendiente | ESPECIFICADO; implementación no localizada en el repositorio |
| UAGP-1/GAME OVER no es una capacidad desplegada aquí | Aparece como referencia `partial` en `components/tamv-architecture-reference.tsx` y en documentos de gobierno de proyectos hermanos; el documento canónico está en `background/isabella-repo` | REFERENCIA PARCIAL; no desplegado |
| EPO OPS y constitución ejecutable no están integrados | EPO OPS solo aparece en un mapa de auditoría de la web oficial ajena; `constitution.json` no se localizó | NO LOCALIZADO; la ausencia en 40 documentos leídos no prueba ausencia global |
| La facturación no está ligada a BookPI | La facturación observada es de membresías/Stripe (`app/api/webhooks/stripe`, `lib/billing/`); el BookPI del piloto registra evidencias y épocas Merkle, sin WORM ni anclaje externo acreditados | AUSENTE LA INTEGRACIÓN BOOKPI–FACTURACIÓN; no se importa el modelo del proyecto hermano |
| El corpus no tiene registro de licencias por documento | 846 textos de orígenes y licencias heterogéneas; el material de ciberseguridad conserva condiciones académicas/no comerciales | LICENCIA DESCONOCIDA POR ÍTEM; no se redistribuye |

### Dónde sigue perdido

- **Identidad y ORCID:** el perfil se conserva como fotografía declarada; no hay exportación completa, retorno OAuth real ni persistencia verificada.
- **Canon editorial:** conviven el conjunto nativo 00–16, un conjunto legado en `docs/encyclopedia/` y compendios locales; no se declara una única versión canónica sin comparación línea por línea.
- **Alcance de los proyectos hermanos:** `tamv-creator-intelligence`, `isabella-anubis`, `background/isabella-repo`, la web oficial y comercio aportan la mayor parte del corpus; sus auditorías, cifras y capacidades no son transferibles sin contrato y evidencia propios.
- **“Ocho fases” del roadmap LATAMV:** no se localizó una especificación de ocho fases en el repositorio ni en los 40 documentos leídos; se registra como no localizado, no como inexistente.

**Regla:** el censo mejora la cobertura y la trazabilidad; no cambia el marcador 65 % verificado / 80 % techo / 72,5 % heurístico ni convierte un documento en despliegue. La lectura de 40 documentos no autoriza a describir el corpus como leído por completo.
