# 12. Taxonomías alternativas, manuscritos y propuestas no canónicas

## 1. Por qué se separan los modelos

Los materiales del proyecto incluyen hojas de ruta, manuscritos y síntesis de investigación que proponen arquitecturas de siete dominios distintas del mapa de siete áreas usado por el portado de la aplicación. Esta diferencia no se corrige por edición narrativa: cada modelo necesita un ID, fuente, fecha/versión, propósito y estado.

## 2. Taxonomía propuesta en el manuscrito de investigación externa

Un manuscrito de trabajo de TAMV Frontiers, almacenado en un workspace de investigación externo a Git, propone para el análisis conceptual siete dominios:
1. Atlas / representación territorial.
2. LATAMV / gobernanza.
3. Observabilidad y telemetría.
4. Investigación abierta y registro de publicaciones.
5. Educación y accesibilidad.
6. Economía soberana.
7. Identidad y custodia.

**Estado:** propuesta conceptual para investigación y diseño, no mapa canónico del código del repositorio principal. El manuscrito se declara un estudio técnico-documental, no un experimento con resultados empíricos. Su metodología no se presenta como revisión sistemática PRISMA y sus afirmaciones deben remitirse a las fuentes citadas. No se utiliza esta propuesta para reemplazar el mapa canónico del capítulo 02.

**Fuente y limitación:** manuscrito TAMV Frontiers Vol. II, versiones ES v0.1.0 y EN v0.1.1 en un workspace Undermind consultado. Los archivos no forman parte del árbol Git de este corte. No se copia su contenido completo a este repositorio por el mero hecho de poder consultarlo.

## 3. Otras taxonomías y términos encontrados

En la documentación y repositorios relacionados aparecen varios conceptos que se deben clasificar por función, no asumir como federaciones:
- **MD-X4 / MD-X5:** especificación de arquitectura/renderizado y evolución proyectada. El seed del hub declara MD-X5 como evolución prevista 2026–2027, no como kernel existente.
- **YUN / CITEMESH / Mesh:** nombres de bus, conectividad o estructura en mapas históricos; sus equivalencias entre documentos no están normalizadas.
- **RDM Digital / LDTOCS / Realito AI:** conceptos de territorio, memoria, turismo y servicios locales. El alcance productivo completo no está probado en el corte.
- **KEC / EOCT / R-DNA / CDV:** siglas aparecen en ciertos documentos de estrategia, manuscritos o repositorios. Definición única, autoridad y contratos integrados [NO CONSTA EN FUENTES] cuando no existe una especificación primaria contrastada.
- **HyperRender X4 / DreamSpaces:** elementos del mapa histórico 6. El render o despliegue operacional correspondiente [NO CONSTA EN FUENTES] en el corte del núcleo.
- **Quantum Lab / AEGIS-KINETA / Quantum Bridge:** términos de una arquitectura objetivo de seguridad/ejecución controlada. Sus especificaciones son criterios de diseño, no prueba de ejecución de algoritmos cuánticos o poscuánticos en producción.
- **LITTLE/LITLE / Atlas / Core Kodex / Heptafederate:** espacios y nombres de repositorios con posible solapamiento. Se mantienen separados hasta comparar historia Git, licencias, rutas de importación y contratos.

Esta lista no es una nueva arquitectura ni una recomendación para añadir nombres a las siete áreas. Es una lista de colisiones taxonómicas que la revisión de conocimiento debe resolver por evidencia.

## 4. Reglas para incorporar una propuesta como nuevo modelo

Una propuesta nueva debe definir:
- ID/versión y autoría tal como aparece en la fuente;
- fecha de emisión y estado: borrador, propuesta, aceptada, obsoleta;
- objetivo, usuarios y límites de dominio;
- relación explícita (si existe) con los mapas previos;
- objetos y responsabilidades que administra;
- interfaces, políticas, datos y fuentes;
- cambios requeridos en código/tests/documentación;
- justificación de adopción y quién la aprueba;
- tratamiento del modelo anterior: mantener, deprecar o versionar.

Una propuesta no se convierte en arquitectura vigente porque esté en un manuscrito más reciente, tenga una denominación más atractiva o aparezca en un repositorio de gran tamaño. Se necesita decisión explícita y evidencia de implementación.

## 5. Prioridad de reconciliación

1. Resolver primero el mapa institucional y sus límites.
2. Registrar formalmente los modelos alternativos como propuestas o versiones históricas.
3. Decidir si Atlas, HCU y las siete áreas son taxonomías diferentes que se conectan mediante relaciones muchos-a-muchos, o si existe un mapeo de dominio específico.
4. No migrar datos ni cambiar IDs de entidad hasta aprobar el esquema de correspondencia.
5. Conservar el rastro de origen para cada decisión y publicar qué fue aceptado, rechazado o aplazado.

## 6. Del manuscrito al repositorio: checklist de conversión

Convertir una propuesta en artefacto del repositorio exige más que copiar un documento. La secuencia mínima:

1. **Derechos:** confirmar autoría, licencia y permiso para publicar el texto, no sólo para consultarlo.
2. **Identidad:** asignar `proposalId`, versión, fecha y autor.
3. **Alcance:** declarar qué problema resuelve y qué queda fuera.
4. **Relación:** indicar si reemplaza, complementa o contradice un modelo vigente.
5. **Contrato:** traducir la propuesta a esquema, API o requisito verificable cuando aspire a implementarse.
6. **Impacto:** enumerar rutas, datos, migraciones y pruebas afectadas.
7. **Decisión:** registrar aceptación, rechazo o aplazamiento con responsable.
8. **Implementación:** sólo después, crear código y pruebas; la propuesta no es el código.
9. **Estado:** mantener “propuesta” hasta que exista evidencia de implementación y prueba.

Copiar el manuscrito sin derechos, o presentarlo como arquitectura vigente, son dos errores distintos: el primero es legal, el segundo es de evidencia.

## 7. Casos de taxonomías que no deben fusionarse

- **MD-X4 y MD-X5:** una especificación y su evolución proyectada. MD-X5 no es un kernel existente por aparecer en el seed.
- **YUN, CITEMESH y Mesh:** nombres de conectividad o bus en mapas históricos; su equivalencia no está normalizada.
- **RDM Digital, LDTOCS y Realito AI:** concepto territorial, capa de datos y agente, respectivamente, sin contrato único demostrado.
- **KEC, EOCT, R-DNA y CDV:** siglas de estrategia con definición y autoridad no contrastadas.
- **HyperRender X4 y DreamSpaces:** componentes de un mapa histórico, no despliegues operativos demostrados.
- **Quantum Lab, AEGIS-KINETA y Quantum Bridge:** criterios de diseño de seguridad; no prueban ejecución cuántica o poscuántica.
- **LITLE, LITTLE, Atlas, Core Kodex y Heptafederate:** repositorios con posible solapamiento; se mantienen separados hasta comparar historia, licencia y contratos.

La regla común: **un nombre nuevo no crea una capa nueva**, y una capa nueva no se declara operativa por aparecer en un documento.

## 8. Criterios de cierre del capítulo

- [ ] Cada propuesta tiene ID, versión, autor y estado.
- [ ] La relación con modelos previos es explícita.
- [ ] Los derechos de publicación están verificados antes de copiar texto.
- [ ] Las propuestas no se presentan como arquitectura vigente.
- [ ] Las taxonomías en colisión se mantienen separadas hasta decisión.
- [ ] Toda adopción tiene ADR, impacto y pruebas.
- [ ] Lo rechazado o aplazado también queda registrado.
