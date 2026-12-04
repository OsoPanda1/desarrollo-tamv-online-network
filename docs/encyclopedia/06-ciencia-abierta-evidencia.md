# 06. Ciencia abierta, identidad de investigación y custodia de evidencia

## 1. Principio de apertura responsable

El ecosistema vincula investigación, registro de producción, preservación, identidad, catálogo y evaluación. El patrón más seguro es separar metadatos públicos, contenido de acceso abierto, contenido restringido, datos personales, consentimientos y registros de auditoría. Publicar un metadato no hace pública la obra ni otorga una licencia de reutilización.

Las fuentes del repositorio incluyen catálogos e integraciones declaradas con OpenAlex, Crossref, DataCite, OpenAIRE Graph, PubMed/NCBI, ROR, ORCID, Zenodo, Figshare y OSF. Cada proveedor conserva su esquema, términos y cobertura. Una respuesta de API puede ser incompleta, estar desactualizada o describir un estado de depósito distinto del que el usuario espera.

## 2. Identidad investigadora

### ORCID
La API pública de ORCID permite iniciar sesión con ORCID, obtener iDs validados, leer registros públicos y buscar en el registro público, bajo sus términos de uso. El sitio institucional describe un flujo OAuth; el registro manual de un ORCID no se debe etiquetar como validado sin intercambio OAuth y evidencia registrada.

Referencia oficial: https://info.orcid.org/what-is-orcid/services/public-api/

### ROR
ROR mantiene identificadores de organizaciones de investigación. Un archivo de registro JSON dentro del sitio es un borrador de metadatos, no un ROR ID emitido. La elegibilidad y resolución se comprueban contra ROR. Referencia: https://ror.org/about/faqs/

### DOI y metadatos de publicación
Un DOI apunta a un objeto registrado, pero hay que comprobar título, tipo de recurso, versión, autoría, fecha, editor, licencia, relaciones y destino. La presencia del identificador no demuestra que el objeto esté revisado por pares o que TAMV tenga derechos sobre el contenido.

## 3. Servicios de descubrimiento y repositorios

| Fuente | Función útil de referencia | Límite para TAMV |
|---|---|---|
| Crossref | Descubrir metadata registrada por miembros y consultar DOI. | Depende de qué metadata haya depositado la fuente; no sustituye revisión del objeto. |
| DataCite | Consultar, filtrar y paginar registros DOI; metadatos públicos accesibles por API. | La API pública descrita sólo devuelve DOIs en estado Findable; API/credenciales de miembro son diferentes. |
| OpenAlex | Descubrimiento de obras, autores, venues e instituciones. | No asumir cobertura perfecta ni equivalencia entre fuentes de identidad. |
| OpenAIRE Graph | Consulta de productos de investigación, datasets, software, proyectos, organizaciones y fuentes de datos. | Servicio de descubrimiento con restricciones y límites de consulta; no es la fuente de autoridad de cada repositorio. |
| PubMed / NCBI E-utilities | Búsqueda y recuperación de registros biomédicos según las APIs de NCBI. | Cobertura temática biomédica, términos y límites propios; no es un índice universal. |
| Zenodo | Depósito de resultados de investigación, datos y software con metadatos e identificadores. | No confirma por sí solo que un artefacto esté vinculado al commit que se está describiendo. |
| Figshare | Plataforma de publicación/hosting de outputs científicos y API de metadata/contenido según acceso. | Rights/licensing y alcance varían por depósito/instancia. |
| OSF | Proyectos, archivos, registros, metadata y flujos de OAuth/API. | Un proyecto o registro no prueba validación de método ni peer review. |
| CERN Open Data | Datos, software y documentación para investigación reproducible en dominios CERN, con registros y licencias según objeto. | Su modelo de datos abiertos inspira preservación, no supone interoperabilidad directa o afiliación de TAMV con CERN. |
| Scopus | Índice de literatura y APIs para recursos bibliográficos bajo planes de acceso. | Las prestaciones dependen de credenciales, suscripción/licencia y límites contractuales. |
| Frontiers | Editorial científica con lineamientos, declaraciones y procesos definidos por tipo de artículo. | Una guía de autores no implica aceptación de manuscrito ni conformidad de un envío TAMV. |
| WEF | Publicaciones, iniciativas y material de gobernanza/industria global. | No es organismo certificador del proyecto ni afiliación institucional automática. |
| Microsoft Learn / developer platforms | Documentación de plataformas, SDK, seguridad y prácticas de desarrollo. | No demuestra que TAMV use o esté afiliado con un producto Microsoft. |
| Google for Developers | Documentación de APIs, SDK, guías y herramientas de desarrollo de Google. | La mención en una enciclopedia no supone integración, partner status o aprobación de Google. |
| AVIXA Xchange | Comunidad/recursos profesionales del sector audiovisual según la plataforma de AVIXA. | Su presencia en el catálogo no equivale a integración técnica con TAMV ni afiliación. |

Referencias oficiales de API y guías se registran en el capítulo 07. La plataforma debe conservar proveedor, endpoint/versión, fecha de recuperación, método de búsqueda, licencia y estado de cada resultado. No debe etiquetar el agregado multifuente como “completo” si no existe un análisis de cobertura y deduplicación.

## 4. Corpus bibliográfico del repositorio

La fuente canónica local para la colección temática es public/research/soberania-digital/search-papers.bib, acompañada por data/governance/digital-sovereignty-bibliography.json. El índice JSON declara:
- 364 registros;
- 352 con DOI y 12 sin DOI;
- 359 con año y 5 sin año;
- 335 con revista/venue y 29 sin ese dato;
- 212 entradas en el periodo 2024–2026;
- cobertura de años registrada de 2014 a 2026.

La taxonomía temática se infiere editorialmente de títulos y un mapa de claves. El índice advierte que no se aportaron abstracts ni textos completos para el corpus local, que no se declara exhaustivo, sistemático, representativo ni completamente revisado por pares, y que un DOI no prueba autoría, calidad, estatus de publicación o licencia. El recuento es metadato del corpus local en el corte, no resultado de una revisión bibliográfica sistemática.

## 5. CEV, TPVA, MSR y BookPI como evidencia complementaria

- **CEV:** sobre canónico y comprobación de forma/integridad; un hash no prueba verdad, autoría ni hora.
- **TPVA:** recibo de artefacto/build y verificador offline; la firma Ed25519 sólo valida con la clave y política aceptadas.
- **MSR:** recibos transaccionales, políticas versionadas, pruebas Merkle y checkpoints locales; no se demuestra anclaje externo, worker de outbox, testigo independiente o consenso distribuido.
- **BookPI:** nombre y concepto para registros de evento/causalidad; la garantía efectiva debe corresponder a su código/almacenamiento concretos.

Los cuatro elementos no son equivalentes. El registro de evidencia debe indicar qué se verificó, por quién, con qué método y qué no fue comprobado.

## 6. FAIR, reproducibilidad y preservación

Los principios FAIR (Findable, Accessible, Interoperable, Reusable) son una referencia para mejorar descubribilidad, accesibilidad, interoperabilidad y reutilización. No equivalen a que todos los datos sean abiertos ni a que todo output tenga permiso de reutilización. El proyecto debe documentar metadatos, licencia, acceso, preservación, versión, dependencias, scripts y restricciones de redistribución.

Para cada publicación técnica se recomienda archivar:
- commit y release concretos;
- copia de los scripts e instrucciones;
- lockfile y dependencias;
- dataset/vector y esquema;
- comandos y ambiente;
- resultados positivos y negativos;
- hash del artefacto y licencia;
- relación exacta entre el registro DOI y el repositorio.

La adopción de este checklist es una recomendación editorial, no una declaración de que ya se aplicó a todo el corpus.

## 7. Estados de un identificador y de una obra

Un identificador no tiene un solo estado. Para evitar confundir “el DOI existe” con “la obra está verificada”, se distinguen:

| Estado | Significado | Cómo se comprueba |
|---|---|---|
| Formato válido | La cadena cumple la sintaxis esperada | Validación local del identificador |
| Registro resoluble | El identificador responde en el registro | Consulta a Crossref/DataCite/ORCID/ROR |
| Metadatos coincidentes | Título, autores, año y tipo coinciden | Cotejo campo por campo con la fuente editorial |
| Objeto accesible | El contenido se puede obtener legalmente | URL/DOI con acceso y licencia |
| Contenido revisado | Se leyó el objeto y se evaluó su método | Revisión documentada |
| Relación con TAMV | El objeto cita o es citado por TAMV | Búsqueda en texto/provenance |

“Registro resoluble” no implica “metadatos coincidentes”; un DOI puede resolver a un objeto distinto del que la cita describe. El conflicto `10.5281/zenodo.19436662` del capítulo 05 es un caso donde la resolución y la asignación interna no coinciden y debe prevalecer la comprobación del registro.

## 8. Protocolo de depósito y preservación

Para que un resultado sea preservable y no sólo publicable:

1. **Elegir el repositorio** adecuado al tipo de objeto (texto, dataset, software, imagen) y a su política de preservación.
2. **Completar metadatos** obligatorios: título, autores con identificadores, afiliación, tipo, fecha, licencia, relaciones y financiación cuando aplique.
3. **Versionar** el depósito y distinguir la versión conceptual de las versiones de archivo.
4. **Fijar licencia** explícita y verificar compatibilidad con las fuentes y dependencias.
5. **Registrar relaciones** (sucede a, es parte de, requiere, es supplemento de) sin inventar vínculos.
6. **Conservar el paquete** local: archivos, manifiesto de hashes, instrucciones y entorno.
7. **Citar el DOI de la versión** usada, no sólo el DOI conceptual.
8. **Documentar límites** y qué no se incluye por derechos, privacidad o tamaño.

Un depósito con DOI no garantiza preservación perpetua: depende de la política del repositorio, su financiación y su plan de continuidad. La enciclopedia debe citar el repositorio y su compromiso declarado, no asumirlo.

## 9. Lista de comprobación para citar una obra

- [ ] El identificador tiene formato válido y resuelve.
- [ ] Título, autores y año coinciden con el registro editorial.
- [ ] Se distingue versión publicada, preprint, dataset y software.
- [ ] Se indica la licencia y si permite la cita textual o sólo el enlace.
- [ ] La afirmación que la cita respalda está delimitada y no generaliza de más.
- [ ] Se registra qué parte del objeto se leyó (resumen, método, resultados).
- [ ] Los conflictos de metadatos se anotan y no se ocultan.
- [ ] La fecha de consulta y el estado de revisión constan en el registro.

## 10. Criterios de cierre del capítulo

- [ ] Los estados de identificador y obra se usan de forma consistente.
- [ ] El corpus declara cobertura, exclusiones y fecha de corte.
- [ ] Los depósitos tienen licencia y relaciones verificadas.
- [ ] Las citas del texto resuelven a fuentes registradas.
- [ ] Las obras no leídas se marcan como metadata-only.
- [ ] La preservación se describe como compromiso del repositorio, no como garantía de TAMV.
- [ ] La auditoría de DOI conserva discrepancias y no las normaliza silenciosamente.
