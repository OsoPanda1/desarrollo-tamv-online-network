# 00. Prefacio institucional y metodología de compilación

## 1. Propósito

La Enciclopedia de Conocimiento Nativo organiza el conocimiento documentado del ecosistema TAMV: conceptos institucionales, diseños, contratos, código observable, pruebas, registros técnicos, investigación, citas, normas y decisiones históricas. El criterio editorial principal es que toda afirmación importante pueda asociarse con su fuente, estado y límites.

Esta compilación no sustituye una auditoría jurídica, una revisión por pares, una evaluación de seguridad, una inspección completa de cada repositorio ni un despliegue verificado. Describe lo que se encontró y evita convertir aspiraciones en hechos.

## 2. Corte, corpus y alcance

- **Repositorio principal:** https://github.com/OsoPanda1/desarrollo-tamv-online-network
- **Commit de origen:** d600e3a77b233ac705329af850d347f31dd46fdf
- **Fecha editorial del corte:** 2026-12-01
- **Fuente de estructura:** árbol Git recursivo, con 950 objetos de tipo archivo en el corte consultado.
- **Fuentes semánticas prioritarias:** contrato de federación, reconciliación de federaciones y HCU, contratos de APIs, documentación de MSR/CEV/TPVA, especificaciones LATAMV, inventarios de integración, matriz de módulos, licencias, release gates, package manifest y corpus bibliográfico.
- **Fuentes complementarias:** README y metadatos de repositorios públicos relacionados; normas y documentación oficial externa; dos espacios de investigación Undermind accesibles al editor.

El número de archivos del árbol es una medida de inventario, no una afirmación de lectura completa. Las fuentes externas privadas o no versionadas no se consideran automáticamente parte de Git. Los registros de investigación describen el material accesible y su alcance, no una sincronización ni una revisión exhaustiva.

## 3. Clases de fuente

### 3.1 Fuente interna primaria
Código, pruebas, migraciones, esquemas JSON, OpenAPI, package manifests, registros tipados y datos semilla del propio repositorio. Son evidencia primaria de que esos artefactos estaban presentes en un corte; su semántica y ejecución requieren pruebas apropiadas.

### 3.2 Fuente interna interpretativa
Auditorías fechadas, roadmaps, notas de arquitectura, manuscritos, cuadernos y propuestas. Sirven para reconstruir intención, decisiones y preguntas abiertas. No se elevan a contratos vigentes automáticamente. Los reportes históricos se preservan con fecha, rama o SHA cuando está disponible.

### 3.3 Fuente externa normativa
RFC, estándares, documentos de organismos públicos, especificaciones W3C/NIST y documentos oficiales de APIs. Se citan con emisor, título, identificador, versión o fecha y URL estable. Que una norma figure aquí no prueba conformidad de TAMV con ella.

### 3.4 Fuente académica
Artículos, preprints, actas, informes, datasets y metadatos. Una entrada BibTeX o un DOI es una pista de identificación bibliográfica, no confirmación automática de resolución, autoría, publicación, revisión por pares, licencia o relevancia para una afirmación específica.

### 3.5 Corpus de investigación externo a Git
Los espacios Undermind son entornos complementarios de investigación. Sus resultados de búsqueda ayudan a descubrir bibliografía; los resúmenes basados en abstracts o metadatos no equivalen a lectura completa del artículo. El conteo de resultados de una búsqueda tampoco equivale al tamaño final de una revisión sistemática.

## 4. Escala de madurez y validación

1. **Declarado:** una fuente lo afirma.
2. **Especificado:** existe un contrato o diseño revisable.
3. **Implementado en código:** se inspeccionó una implementación relacionada.
4. **Prueba documentada:** hay test o vector de prueba en el repositorio.
5. **Prueba reproducida:** se ejecutó con SHA, comando, entorno y resultado.
6. **Integración demostrada:** un flujo entre componentes superó pruebas pertinentes.
7. **Despliegue observado:** URL, commit y verificaciones del entorno se documentaron.
8. **Verificación externa:** una entidad independiente evaluó una propiedad acotada.

Los niveles no son intercambiables. Una capacidad puede estar codificada y contar con tests sin que esas pruebas se hayan ejecutado en la rama. Puede existir un servicio público sin que su código coincida con el commit inspeccionado. Una auditoría de una ruta no generaliza a todo el ecosistema.

## 5. Atribución y trazabilidad

Cada afirmación de alto impacto tiene un identificador en el registro de afirmaciones y una fila en el capítulo 09. Un registro completo debe contener: texto de la afirmación; fuente exacta; tipo de fuente; alcance; estado de madurez; limitación o contradicción; y acción necesaria para cerrarla.

Se utiliza **[NO CONSTA EN FUENTES]** cuando no hay soporte suficiente. Se utiliza **EN CONFLICTO** cuando la documentación sostiene atribuciones incompatibles. Una propuesta editorial se etiqueta como tal y nunca se introduce como si fuera una decisión previa del proyecto.

## 6. Reglas de integridad documental

- No presentar un README como verificación independiente.
- No usar una insignia, un DOI, una URL o un porcentaje histórico como prueba autosuficiente.
- No fusionar mapas de federaciones históricas por similitud de nombres.
- No trasladar licencias entre repositorios ni asumir que un activo público es reutilizable.
- No exponer claves, tokens, datos personales o secretos en la matriz pública.
- No describir hash encadenado o árbol Merkle como consenso distribuido o anclaje externo sin evidencia específica.
- No declarar un algoritmo poscuántico operativo porque se mencione en una arquitectura.
- No atribuir control de identidad, ORCID verificado, ROR emitido o DOI de una obra sin comprobar el registro original y su versión.
- No sobreescribir auditorías fechadas para convertir su resultado en una falsa línea base actual.

## 7. Límites de la edición inicial

1. Se inventarió el árbol completo, pero no se leyó semánticamente cada archivo del corte.
2. No se auditó todo el código de cada repo relacionado ni se compararon todas las historias Git.
3. No se ejecutó en este entorno la suite completa de pruebas, typecheck y build.
4. No se verificó el estado de las migraciones en bases de datos de producción.
5. No se demostró despliegue de esta rama en Vercel; el conector informó que el repositorio no tenía proyecto enlazado en el team consultado.
6. No se verificaron individualmente los 364 registros bibliográficos contra los sitios de editoriales.
7. No se resolvió la atribución conflictiva de DOI 10.5281/zenodo.19436662.
8. No se ha definido la correspondencia entre las siete áreas de referencia y los seis dominios HCU históricos.
9. No se completó una auditoría legal de licencias, marcas, contenido académico, imágenes, fuentes tipográficas y assets.

## 8. Criterio de publicación

Antes de declarar la enciclopedia canónica pública deben completarse la revisión de cada capítulo, el saneamiento de referencias, la comprobación legal/licencias y privacidad, la validación automatizada de enlaces y registros, la aprobación editorial humana y un release fijado por SHA. La inclusión en el sitio público o en LITLE es un paso posterior que necesita contrato y evidencia propios.

## 9. Protocolo de promoción y degradación de estados

Los estados de madurez no son una escala decorativa. Cada promoción debe tener un responsable, una evidencia y una fecha. La siguiente tabla fija la condición mínima; ninguna fila se satisface con una declaración verbal o con la existencia de un documento que describa la capacidad.

| Transición | Condición mínima | Evidencia conservada | Aprueba |
|---|---|---|---|
| Propuesto → Especificado | Requisitos, límites y criterios de aceptación revisables | Documento versionado o ADR con identificador | Revisión editorial/técnica |
| Especificado → Implementado | Artefacto localizable en un commit | Ruta, SHA y breve descripción del alcance | Responsable técnico |
| Implementado → Probado | Prueba ejecutada sobre ese commit | Comando, entorno, salida y resultado | Responsable técnico |
| Probado → Desplegado | Entorno accesible sirve el artefacto | URL, commit servido, fecha y comprobaciones | Operación |
| Desplegado → Verificado externamente | Tercero independiente evalúa un alcance delimitado | Informe, evaluador, método y fecha | Owner del gate |
| Cualquiera → Bloqueado | Falta una condición, falla una prueba o cambia el alcance | Motivo, evidencia y fecha de revisión | Responsable del estado |
| Cualquiera → Desactualizado | El commit o entorno cambió sin revalidación | Nuevo SHA/fecha y diferencia respecto del corte | Revisión editorial |

La promoción es **por afirmación y por artefacto**, no por proyecto completo. Que una ruta tenga una prueba reproducida no promueve a todo el módulo; que un módulo esté desplegado no promueve a sus dependencias ni a sus integraciones.

## 10. Ficha mínima de una afirmación

El registro machine-readable y la matriz del capítulo 09 deben describir la misma unidad. Una ficha completa contiene, como mínimo:

```json
{
  "id": "C-000",
  "claim": "Texto atómico, sin conjunciones que oculten varias afirmaciones",
  "subject": "Sistema, módulo o práctica",
  "scope": "Alcance explícito y condición de validez",
  "sourceIds": ["S-000", "R-000"],
  "sourceLocator": "Ruta, sección, URL o registro exacto",
  "observedAt": "2026-12-03",
  "sourceCommit": "SHA del corte",
  "status": "declared | specified | observed_code | tested | deployed | externally_verified | open | conflict",
  "confidence": "razón breve, no una puntuación inventada",
  "limitations": "Qué no permite concluir",
  "contradicts": ["C-000"],
  "review": "Quién revisó, con qué método y cuándo",
  "nextReview": "2027-03-03"
}
```

El texto del capítulo explica el contexto; el JSON permite validar unicidad, resolución de fuentes y conteos. Si ambos divergen, prevalece la fuente primaria y se corrige la representación derivada, no al revés.

## 11. Correcciones, retractaciones y conflicto de interés

- **Errata:** corrige un dato sin cambiar la conclusión; conserva la versión anterior y registra el cambio.
- **Corrección sustantiva:** altera una conclusión, un estado o una atribución; exige explicación, fecha y revisión.
- **Retractación editorial:** retira una afirmación por falta de evidencia, error grave o problema de derechos; el registro histórico no se borra, se marca como retirado.
- **Conflicto de interés:** se declara relación laboral, financiación, afiliación o interés personal que pueda afectar una evaluación. La declaración no invalida automáticamente el trabajo, pero debe ser visible.
- **Derecho de réplica:** una persona u organización afectada por una afirmación debe poder aportar evidencia y solicitar corrección; la respuesta y el resultado se registran.

Ninguna corrección se implementa borrando silenciosamente el texto anterior. La trazabilidad incluye qué cambió, por qué, con qué fuente y quién lo aprobó.

## 12. Checklist de revisión editorial

- [ ] El capítulo declara propósito, alcance y límites.
- [ ] Cada afirmación de alto impacto tiene ID y fuente localizable.
- [ ] Las fuentes externas están fechadas y no se presentan como auditoría del proyecto.
- [ ] Las cifras tienen unidad, periodo, denominador y método.
- [ ] Los estados «verificado», «desplegado» y «validado externamente» tienen evidencia específica.
- [ ] Los conflictos y ausencias se muestran como tales, sin fusionarlos.
- [ ] Los enlaces relativos resuelven a archivos existentes.
- [ ] Los registros JSON son válidos y sus IDs son únicos.
- [ ] Las licencias y derechos de terceros están identificados.
- [ ] No se incluyen secretos, datos personales innecesarios ni material privado.
- [ ] La revisión humana consta con fecha y responsable.
- [ ] El release queda fijado por SHA y sus comprobaciones se conservan.
