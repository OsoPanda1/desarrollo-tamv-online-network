# 16. Arquitectura multiuniverso de conocimiento abierto y verificable

**Versión:** 1.0.0  
**Fecha de corte de investigación:** 2026-12-03  
**Estado:** propuesta de arquitectura e implementación incremental; no constituye evidencia de que todas las capas estén desplegadas.  
**Ámbito:** TAMV Online Network, Enciclopedia, HCU, Isabella, BookPI/MSR, LATAMV/CROWN, RDM Digital y repositorios federados relacionados.

## Resumen ejecutivo

TAMV puede evolucionar hacia un **multiuniverso digital operativo** si el término describe un sistema federado de espacios de conocimiento, modelos, comunidades, datos y simulaciones que se conectan mediante contratos verificables. No debe confundirse con una afirmación sobre universos físicos, computación cuántica real o una simulación completa de la realidad. La arquitectura defendible es un **sistema multicapa, multigrafo y federado**, con límites de confianza explícitos, procedencia, control de acceso, interoperabilidad y evaluación empírica.

La unidad central no es una promesa de capacidad, sino una afirmación o artefacto trazable: qué se afirma, quién lo declara, qué fuente lo respalda, qué transformación se aplicó, qué licencia rige su uso, qué pruebas se ejecutaron, qué incertidumbre permanece y qué revisión permitiría cambiar su estado.

La meta pública es que el conocimiento sea localizable, comprensible, reutilizable y cuestionable por investigadores, estudiantes, comunidades y desarrolladores. La apertura debe respetar derechos, consentimiento, privacidad, licencias y autoridad comunitaria; no significa publicar secretos, datos personales ni patrimonio sensible sin permiso.

## 1. Qué significa «multiuniverso» en términos técnicos

En esta propuesta, cada «universo» es un espacio delimitado por un propósito, un modelo de datos, una política de confianza y una comunidad o sistema custodio. Ejemplos:

- **Universo documental:** enciclopedia, publicaciones, fuentes, notas de investigación y decisiones editoriales.
- **Universo técnico:** repositorios, módulos, dependencias, APIs, versiones, pruebas, artefactos y despliegues.
- **Universo de evidencia:** afirmaciones, citas, datasets, procedencia, revisiones, incertidumbre y conflictos.
- **Universo de gobernanza:** políticas, roles, decisiones, apelaciones, controles y cambios de reglas.
- **Universo territorial:** datos geográficos y comunitarios de Real del Monte y otros territorios, con custodias y licencias específicas.
- **Universo de simulación:** escenarios, parámetros, agentes, ejecuciones, salidas, sensibilidad e intervalos de incertidumbre.
- **Universo federado:** sistemas externos con identidad, APIs, licencias, contratos y niveles de confianza independientes.

La interoperabilidad conecta esos espacios sin borrar sus diferencias. Un grafo común no convierte automáticamente todas las fuentes en confiables, ni un identificador común concede permisos, ni una firma demuestra que el contenido firmado sea científicamente correcto.

## 2. Fundamentos de investigación y decisiones derivadas

### 2.1 FAIR, acceso abierto y reutilización responsable

Wilkinson et al. (2016) definen principios para que los datos y metadatos sean encontrables, accesibles, interoperables y reutilizables. FAIR no exige acceso irrestricto al contenido: contempla autenticación y autorización, y permite que los metadatos sigan disponibles cuando un dato debe restringirse. Por ello, TAMV debe separar **descubrimiento público**, **condiciones de acceso** y **derecho de reutilización**.

**Aplicación:** cada recurso debe tener identificador estable cuando proceda, metadatos ricos, licencia explícita, relaciones tipadas, procedencia y una ruta de acceso documentada. Si el contenido no es público, deben seguir siendo visibles sus metadatos permitidos y el procedimiento legítimo para solicitar acceso.

Referencia: [Wilkinson et al. (2016), The FAIR Guiding Principles](https://doi.org/10.1038/sdata.2016.18).

### 2.2 CARE y autoridad comunitaria

Carroll et al. (2021) explican que CARE complementa FAIR al atender beneficio colectivo, autoridad para controlar, responsabilidad y ética. Una infraestructura latinoamericana no debe convertir la apertura técnica en apropiación automática de conocimiento comunitario o indígena.

**Aplicación:** documentar quién tiene autoridad para autorizar la publicación, qué consentimiento existe, qué restricciones culturales aplican, cómo se comparte el beneficio y cómo se solicita corrección o retiro. La comunidad debe poder limitar usos secundarios legítimamente, incluso si un recurso tiene metadatos públicos.

Referencia: [Carroll et al. (2021), Operationalizing the CARE and FAIR Principles](https://doi.org/10.1038/s41597-021-00892-0).

### 2.3 Paquetes de investigación y procedencia

RO-Crate ofrece un modelo práctico para describir un paquete de investigación mediante metadatos JSON-LD y relaciones entre archivos, personas, organizaciones, licencias, workflows y resultados. El formato facilita intercambio y descubrimiento, pero no vuelve reproducible un experimento si faltan datos, dependencias, instrucciones o el entorno necesario.

**Aplicación:** publicar paquetes de investigación que incluyan fuente, versión, datos permitidos, código, dependencias, instrucciones, resultados y manifiesto de hashes. Asociar cada ejecución con el commit, configuración y artefactos usados; ejecutar el paquete en un entorno limpio cuando sea viable.

Referencia: [Soiland-Reyes et al. (2022), Packaging research artefacts with RO-Crate](https://doi.org/10.3233/DS-210053).

### 2.4 Validación de simulaciones

Collins et al. (2024) describen métodos de apoyo a la validación de modelos basados en agentes, incluidos análisis de datos, comparación con datos empíricos, muestreo, análisis de sensibilidad, visualización, trazas causales y revisión por personas. No existe un único método que pruebe la validez de todo modelo para todo uso.

**Aplicación:** cada simulación HCU debe declarar propósito, sistema representado, límites, supuestos, variables, fuente de datos, calibración, métodos de validación, sensibilidad, versión del código y resultados. La geometría 3D y la apariencia inmersiva son formas de visualización; no son evidencia de causalidad ni de capacidad predictiva.

Referencia: [Collins et al. (2024), Methods That Support the Validation of Agent-Based Models](https://doi.org/10.18564/jasss.5258).

### 2.5 Repositorios confiables y sostenibilidad

Los principios TRUST para repositorios (Lin et al., 2020) subrayan transparencia, responsabilidad, enfoque de usuario, sostenibilidad y tecnología. La sostenibilidad requiere mantenimiento, preservación, documentación, gestión de costes y responsabilidades claras; no se deduce del volumen de información ni de una suscripción.

Referencia: [Lin et al. (2020), The TRUST Principles for digital repositories](https://doi.org/10.1038/s41597-020-0486-7).

## 2.6 Interoperabilidad de grafos, workflows FAIR y reproducibilidad

La literatura sobre grafos de ciencia abierta muestra que la interoperabilidad no se consigue solo exponiendo JSON o una API. Los grafos de investigación varían en entidades, granularidad, identificadores, licencias, esquemas y formas de enriquecimiento; se recomienda un núcleo de intercambio flexible, mapeos explícitos y adaptadores para formatos/APIs distintos, preservando la autonomía de cada fuente. [Aryani et al. (2020), *Open Science Graphs Must Interoperate!*](https://doi.org/10.1007/978-3-030-55814-7_16).

Los workflows computacionales también deben tratarse como artefactos científicos versionados: sus identificadores, parámetros, dependencias, herramientas, entorno, entradas, salidas y procedencia deben quedar registrados para que otra persona pueda evaluar qué se ejecutó. La propuesta FAIR para workflows enfatiza versiones fijas, dependencias explícitas, parámetros validados y registro de ejecución; el metadato no sustituye el entorno necesario para repetir el resultado. [Goble et al. (2019), *FAIR Computational Workflows*](https://doi.org/10.1162/dint_a_00033).

RO-Crate y Workflow Run RO-Crate pueden describir los recursos y acciones que componen una ejecución. Sin embargo, la cobertura de la procedencia puede ser parcial: detalles del entorno, recursos consumidos, motores de ejecución o parámetros internos pueden faltar. Por tanto, TAMV debe validar la integridad del paquete y la posibilidad de reejecutarlo por separado; no basta con que exista un archivo JSON-LD. [Leo et al. (2024), *Recording provenance of workflow runs with RO-Crate*](https://doi.org/10.1371/journal.pone.0309210).

Los estudios empíricos de Trišović et al. (2022) documentan fricción real en la ejecución de código de investigación. Convertir “se publicó” en “es reproducible” requiere una prueba repetida con entorno, dependencias y outputs preservados; TAMV debe distinguir reproducción exacta, replicación aproximada y reutilización para un propósito distinto. [DOI del estudio](https://doi.org/10.1038/s41597-022-01143-6).

El estudio de Samuel & Mietchen (2024) analiza la reproducibilidad computacional de notebooks biomédicos publicados y refuerza la necesidad de separar disponibilidad del artefacto, resultado de ejecución y comparación de outputs. [DOI del estudio](https://doi.org/10.1093/gigascience/giad113).

La literatura de gemelos digitales aporta una advertencia adicional: un modelo probabilístico puede conectar estado del sistema, observaciones, actualización del modelo y decisiones, pero esa estructura no demuestra por sí sola que el gemelo esté validado en operación. Kapteyn et al. presentan un marco para gemelos predictivos y un caso con calibración experimental seguido de una fase operativa simulada; la validación en el sistema real requiere evidencia adicional para el uso declarado. [Kapteyn et al. (2021)](https://doi.org/10.1038/s43588-021-00069-0).

Finalmente, los identificadores descentralizados y las credenciales verificables son mecanismos de identidad y presentación de afirmaciones, no sustitutos de las políticas de aceptación del verificador. El diseño de TAMV debe verificar emisor, contexto, revocación cuando aplique y criterios de aceptación por recurso; no debe asumir que usar una credencial o blockchain vuelve verdadera la afirmación que contiene. [Mazzocca et al. (2025), survey sobre DIDs y VCs](https://doi.org/10.1109/COMST.2025.3543197).

## 3. Arquitectura lógica propuesta

La arquitectura se compone de capas con contratos explícitos. La implementación real debe declarar por capa qué existe, qué está probado y qué continúa pendiente.

| Capa | Objetos principales | Contrato verificable | Estado de partida / límite |
|---|---|---|---|
| 1. Publicación | páginas, capítulos, datasets, medios, traducciones | URI estable, licencia, metadatos, versión y enlaces de fuente | La enciclopedia y varias superficies públicas existen en el repositorio; su publicación en producción requiere verificar el despliegue. |
| 2. Evidencia | afirmaciones, citas, documentos, observaciones, revisiones | fuente, fecha, custodio, estado, alcance y limitaciones | Hay registros documentales; deben reconciliarse con cada commit y ampliarse con fuentes nuevas. |
| 3. Grafo HCU | dominios, átomos, aristas, relaciones y filtros | esquema versionado, tipos de relación, procedencia y reglas de consulta | Existe visualización y modelo de grafo; la correspondencia entre taxonomías y la validez de hipótesis requiere decisiones y pruebas. |
| 4. Artefactos reproducibles | código, datos permitidos, entorno, ejecución y salida | paquete exportable, hash, versiones, instrucciones y resultado repetible | Propuesta de expansión; no asumir que todos los experimentos tienen paquetes reproducibles. |
| 5. Gobernanza | políticas, decisiones, roles, aprobaciones, apelaciones | identidad del actor, política versionada, decisión y registro auditable | Contratos y módulos parciales documentados; aplicación universal y despliegue deben probarse. |
| 6. Federación | repositorios, APIs, identidades, catálogos remotos | contrato por servicio, scopes, límites, timeout y evidencia de salud | El inventario de repositorios no prueba que sus runtimes estén integrados. |
| 7. Simulación y gemelos digitales | estado, agentes, parámetros, escenarios y resultados | validación para propósito, sensibilidad, incertidumbre y reproducción | Solo debe denominarse gemelo digital operacional cuando exista vínculo medido con el sistema real, sincronización y validación. |
| 8. Participación y sostenibilidad | contribuciones, membresías, costes, decisiones y beneficios | reglas públicas, privacidad, costes medidos y métricas de servicio | La propuesta de membresías no prueba ingresos ni sostenibilidad conseguida. |

### 3.1 Modelo mínimo de conocimiento

Todo objeto debe tener, según corresponda, los siguientes campos para que las relaciones sean consultables, comparables y auditables; el perfil de cada tipo determina cuáles son obligatorios:

- `id`: identificador estable o URI.
- `type`: tipo controlado (afirmación, fuente, artefacto, dataset, ejecución, política, entidad o relación).
- `title`, `description`, `language`: metadatos legibles.
- `createdAt`, `updatedAt`, `version`: fechas y versión.
- `license` y `accessPolicy`: licencia de reutilización y reglas de acceso separadas.
- `provenance`: fuente, creador declarado, proceso de transformación y artefactos antecesores.
- `evidenceStatus`: estado de evidencia delimitado y explicación.
- `integrity`: digest del contenido canónico y algoritmo.
- `relations`: relaciones tipadas con otros objetos.
- `review`: revisores, método, alcance, fecha y resultado, si existen.
- `limitations`: incertidumbres, datos ausentes y condiciones de validez.

No todos los objetos deben tener todos los campos; el perfil de cada tipo define cuáles son obligatorios. No se debe rellenar información desconocida con inferencias presentadas como hechos.

### 3.2 Relaciones tipadas del grafo

Evitar enlaces genéricos cuando se conoce la semántica. El esquema inicial debe distinguir, al menos:

- `cites`: una publicación cita una fuente.
- `derivedFrom`: un artefacto se obtuvo de otro mediante un proceso.
- `implements`: un módulo implementa un requisito o contrato.
- `testedBy`: un requisito o artefacto cuenta con una prueba identificable.
- `deployedAs`: un commit se asocia a un despliegue con evidencia.
- `contradicts`: una afirmación contradice otra bajo un alcance explícito.
- `supersedes`: una versión reemplaza formalmente a otra.
- `governedBy`: un objeto está sujeto a una política.
- `derivedInRun`: un resultado se produjo en una ejecución concreta.
- `authorizedBy`: una publicación o reutilización fue autorizada por una entidad con autoridad documentada.

Las relaciones necesitan fuente y fecha cuando se trate de afirmaciones de conocimiento. Un enlace no debe crear confianza transitiva automática: si A cita B y B cita C, eso no significa que A haya verificado C.

## 4. Regla de estado de evidencia

TAMV debe conservar la distinción explícita entre visión, documentación, código, prueba, despliegue y validación externa. Una máquina de estados mínima:

1. **Propuesto:** idea, objetivo o hipótesis sin contrato aprobado.
2. **Especificado:** requisitos y comportamiento esperados documentados.
3. **Implementado:** código o contenido existe en un commit identificable.
4. **Probado:** pruebas concretas se ejecutaron y su resultado se conservó.
5. **Desplegado:** un entorno accesible sirve el commit o artefacto identificado.
6. **Validado externamente:** una entidad independiente evaluó un alcance, método y resultado definidos.

La progresión no es automática. Una prueba puede fallar; un despliegue puede quedar obsoleto; una revisión externa puede tener alcance limitado. Un estado debe poder regresar a “bloqueado”, “fallido”, “desactualizado” o “retirado” sin borrar el historial.

## 5. Integridad criptográfica: qué prueba y qué no

Una función hash permite detectar cambios respecto de un digest de referencia bajo sus supuestos criptográficos. Una firma puede vincular una clave a un mensaje firmado; un árbol de Merkle puede demostrar inclusión respecto de una raíz. Ninguna de estas técnicas demuestra por sí sola que una afirmación sea verdadera, que el autor tenga competencia, que la fecha sea confiable o que un experimento sea reproducible.

Por tanto, el ledger de eventos debe conservar el evento canónico, actor/identidad verificada, versión de política, digest, relación con el evento anterior, resultado de la operación y referencias a las pruebas. Los checkpoints deben ser verificables de forma independiente. El sistema debe probar manipulación, repetición, pérdida de conexión, reintentos, duplicados, restauración y discrepancias entre el ledger y el estado de negocio.

No desplegar una blockchain solo por usar la palabra «multiuniverso». Primero demostrar la necesidad frente a una base de datos transaccional, registro append-only, controles de acceso y checkpoints firmados. Añadir consenso distribuido solo si existe una amenaza y una gobernanza que lo requieran.

## 6. Privacidad, acceso y publicación mundial

El principio editorial recomendado es **máxima apertura compatible con derechos y seguridad**:

- Público por defecto para documentación propia aprobada, software con licencia compatible, metadatos y resultados no sensibles.
- Acceso condicionado para datos personales, material comunitario sensible, expedientes sujetos a consentimiento o recursos con restricciones legales.
- Privado para secretos, credenciales, datos de autenticación, información de seguridad explotable y borradores cuya publicación no esté autorizada.
- Cada contribución externa debe registrar licencia, atribución, condiciones de redistribución y si el autor autorizó publicar el texto completo.
- Los resúmenes de obras ajenas no deben reemplazar el texto protegido; publicar enlaces, metadatos permitidos y síntesis originales con citas.
- Mantener mecanismo de corrección, solicitud de retiro y revisión de derechos, con preservación del registro de que una versión existió cuando sea legal y éticamente apropiado.

La membresía puede financiar hosting, curaduría, traducción, revisión, soporte y herramientas avanzadas; no debe convertirse en un mecanismo para ocultar el corpus público que ya se declara abierto. La privacidad y los derechos no se compran ni se anulan con un plan de pago.

## 7. Incorporación de información externa

Para que la incorporación sea auditable y no convierta automáticamente resultados de búsqueda en conocimiento validado, la ingesta debe seguir un pipeline controlado:

1. **Descubrir:** localizar literatura, normas, datasets, repositorios y casos de uso.
2. **Identificar:** resolver DOI, URL canónica, autores, fecha, versión y licencia.
3. **Deduplicar:** comparar DOI, título normalizado, autores, versión y contenido; conservar los alias y conflictos.
4. **Examinar derechos:** determinar si puede publicarse el texto, solo sus metadatos, un resumen o un enlace.
5. **Extraer:** separar citas literales, síntesis, resultados, método, limitaciones y preguntas no resueltas.
6. **Evaluar:** registrar diseño del estudio, contexto, calidad pertinente, sesgos y límites de generalización.
7. **Relacionar:** vincular fuentes a afirmaciones, componentes, requisitos, decisiones y pruebas.
8. **Proponer integración:** cada hallazgo genera una recomendación con prioridad, impacto, coste, riesgo, responsable y criterio de aceptación.
9. **Revisar:** revisión editorial/técnica y, cuando corresponda, revisión comunitaria.
10. **Publicar y versionar:** conservar el paquete de fuentes y el commit de la edición; no afirmar que el hallazgo está implementado hasta enlazar código y pruebas.

### Registro de una fuente

Cada fuente debe conservar título original, autores según el registro editorial, año, venue, DOI/URL, fecha de consulta, disponibilidad de texto completo, licencia conocida, tipo de publicación, método, resultado relevante, limitaciones, tema TAMV, afirmaciones relacionadas y estado de revisión. Un resultado de búsqueda automática es una pista, no una fuente validada.

## 8. Plan de implementación por fases

### Fase 0 — Inventario y preservación

- Reconciliar la enciclopedia, registros JSON, bibliografía local, artefactos Zenodo/Figshare/OSF, repositorios relacionados y resultados de investigación.
- Mantener manifiestos de archivos y procedencia; no copiar repositorios completos a ciegas ni duplicar secretos, binarios innecesarios o contenido de terceros.
- Revisar licencias por artefacto, incluyendo código, datos, imágenes, vídeos, fuentes y dependencias.
- Resultado de aceptación: inventario con estado, responsable, licencia, versión, enlace, relación con TAMV y brechas.

### Fase 1 — Portal público de conocimiento

- Mantener el lector de enciclopedia, navegación por capítulos, búsqueda y enlaces de fuente.
- Publicar metadatos de las fuentes, metodología de revisión, fecha de corte, limitaciones y registro de cambios.
- Añadir exportaciones abiertas derivadas de una fuente canónica: JSON, BibTeX/RIS y paquetes de investigación cuando proceda.
- Resultado de aceptación: prueba automatizada de enlaces, esquemas, referencias, licencias declaradas y correspondencia de capítulos.

### Fase 2 — Grafo de evidencia navegable

- Modelar nodos y relaciones tipadas; incluir afirmaciones contradictorias y fuentes que no se pudieron verificar.
- Cada nodo muestra procedencia, estado, licencia y relaciones; el usuario puede recorrer “afirmación → fuente → requisito → código → prueba → despliegue”.
- Resultado de aceptación: API/consulta reproducible, exportación, pruebas de integridad y límites de acceso.
- No confundir el HCU visual con un grafo de conocimiento completo hasta que su esquema y persistencia se hayan implementado.

### Fase 3 — Laboratorio de experimentos reproducibles

- Versionar datasets permitidos, código, entorno, semillas aleatorias, parámetros, outputs y método.
- Generar paquetes RO-Crate o perfil equivalente y asociarlos a commit/digest.
- Ejecutar pruebas limpias en CI y publicar resultados con límites y archivos de salida.
- Resultado de aceptación: un tercero puede repetir un experimento con instrucciones publicadas y comparar outputs bajo tolerancias explícitas.

### Fase 4 — Simulación HCU y gemelos digitales

- Definir qué sistema real representa cada modelo, quién custodia los datos, frecuencia de actualización y finalidad.
- Añadir calibración, validación empírica cuando sea posible, análisis de sensibilidad, escenarios extremos y cuantificación de incertidumbre.
- Etiquetar claramente datos observados, hipótesis, valores sintéticos y simulaciones.
- Resultado de aceptación: informe de validación reproducible y decisión de aptitud para un propósito acotado.
- Si no hay enlace medido y continuo con el sistema real, denominarlo modelo/simulador, no gemelo digital operativo.

### Fase 5 — Federación gradual

- Empezar con catálogos y adaptadores de solo lectura.
- Definir contratos OpenAPI/versiones, identidad de emisor, scopes, timeout, idempotencia, límites de tasa, errores y observabilidad.
- Verificar cada runtime remoto de forma independiente; un registro de repositorios no demuestra salud del servicio.
- Resultado de aceptación: pruebas de contrato y smoke tests por entorno, con registros por commit y endpoints reales.

### Fase 6 — Gobernanza comunitaria y sostenibilidad

- Definir quién propone, revisa, aprueba, ejecuta, apela y audita; publicar el proceso y sus conflictos de interés.
- Medir coste de infraestructura, mantenimiento, moderación, traducción, curaduría y soporte antes de fijar metas de sostenibilidad.
- Publicar métricas de uso y calidad con denominadores, ventanas temporales y metodología.
- Resultado de aceptación: costes medidos, políticas públicas, mecanismo de apelación y reporte de sostenibilidad sin prometer ingresos no realizados.

## 9. Métricas verificables

| Área | Indicador | Definición exigida |
|---|---|---|
| Cobertura de procedencia | Porcentaje de afirmaciones públicas con fuente trazable | Numerador, denominador, exclusiones y corte temporal publicados. |
| Reutilización | Porcentaje de artefactos con licencia clara | No contar como reutilizable un recurso con licencia ausente o ambigua. |
| Reproducibilidad | Experimentos repetidos con éxito | Identificar versión, entorno, tolerancia y logs de cada repetición. |
| Calidad bibliográfica | Referencias cotejadas con registro primario | Separar DOI verificado, metadatos discrepantes y no encontrado. |
| Interoperabilidad | Integraciones con pruebas de contrato pasando | Medir servicios probados, no repositorios catalogados. |
| Seguridad | Hallazgos por severidad y tiempo de resolución | Incluir alcance de escaneo, falsos positivos y estado de cada hallazgo. |
| Accesibilidad | Flujos críticos conformes con criterios definidos | Registrar herramientas, pruebas manuales y excepciones. |
| Participación | Contribuciones con revisión y respuesta | Publicar definición de contribución y ventana temporal. |
| Sostenibilidad | Coste mensual medido por servicio | Distinguir coste real, proyección e ingreso efectivamente cobrado. |
| Impacto | Uso/beneficio documentado con método | No atribuir causalidad a visitas, seguidores o descargas sin diseño de evaluación. |

No asignar un porcentaje global de avance al «multiuniverso» sin definir componentes, ponderaciones, evidencia y fecha de corte. Los estados de cada componente deben poder inspeccionarse por separado.

## 10. Riesgos y mitigaciones

- **Sobrecarga conceptual:** demasiados nombres para la misma función. Mitigación: glosario, taxonomía canónica y ADR para cambios.
- **Duplicación de fuentes:** copias divergentes. Mitigación: fuente canónica, manifiestos y pruebas de sincronización.
- **Falsa confianza criptográfica:** asumir que una firma prueba la verdad. Mitigación: mostrar por separado autenticidad, integridad, procedencia y calidad de evidencia.
- **Apertura perjudicial:** publicar datos sin consentimiento o licencia. Mitigación: revisión de derechos, CARE, controles de acceso y mecanismo de retiro.
- **Simulación persuasiva pero inválida:** visualizaciones inmersivas que sugieren causalidad. Mitigación: exponer supuestos, datos, incertidumbre y validación.
- **Federación nominal:** lista de repositorios presentada como red operativa. Mitigación: contratos y pruebas por servicio.
- **Dependencia de proveedores:** herramientas externas sin exportación. Mitigación: formatos abiertos, copias versionadas y plan de salida.
- **Crecimiento sin mantenimiento:** volumen de información sin curaduría. Mitigación: propietarios de módulos, política de revisión y presupuesto.
- **Afirmaciones infladas:** confundir propuesto con producción. Mitigación: máquina de estados de evidencia y gates de liberación.

## 11. Criterios de aceptación para la siguiente etapa

La arquitectura no debe declararse operacional hasta que existan evidencias de implementación, pruebas reproducibles y resultados de entorno para, como mínimo, los siguientes criterios de aceptación:

- [ ] Un esquema versionado para recursos y relaciones de evidencia.
- [ ] Un inventario deduplicado de repositorios y artefactos con licencias y estado.
- [ ] Una exportación pública verificable del catálogo y metadatos permitidos.
- [ ] Pruebas que validen las relaciones entre fuentes, afirmaciones, capítulos y rutas.
- [ ] Una demostración reproducible que incluya código, datos permitidos, entorno, instrucciones y salida.
- [ ] Un modelo de amenazas y pruebas negativas de autorización para recursos protegidos.
- [ ] Un informe de validación del simulador HCU, con incertidumbre y propósito delimitado.
- [ ] Pruebas de contrato por cada integración federada activa.
- [ ] Evidencia de despliegue ligada a commit, fecha y entorno.
- [ ] Revisión editorial de citas y licencias, más revisión comunitaria cuando corresponda.

## 12. Bibliografía semilla

- Carroll, S. R. et al. (2020). The CARE Principles for Indigenous Data Governance. *Data Science Journal, 19*(1), 43. https://doi.org/10.5334/dsj-2020-043
- Carroll, S. R., Herczog, E., Hudson, M., Russell, K., & Stall, S. (2021). Operationalizing the CARE and FAIR Principles for Indigenous data futures. *Scientific Data, 8*, 108. https://doi.org/10.1038/s41597-021-00892-0
- Collins, A. J., Koehler, M., & Lynch, C. J. (2024). Methods That Support the Validation of Agent-Based Models: An Overview and Discussion. *Journal of Artificial Societies and Social Simulation, 27*(1), 11. https://doi.org/10.18564/jasss.5258
- Lin, D. et al. (2020). The TRUST Principles for digital repositories. *Scientific Data, 7*, 144. https://doi.org/10.1038/s41597-020-0486-7
- Soiland-Reyes, S. et al. (2022). Packaging research artefacts with RO-Crate. *Data Science, 4*(2), 97–138. https://doi.org/10.3233/DS-210053
- Wilkinson, M. D. et al. (2016). The FAIR Guiding Principles for scientific data management and stewardship. *Scientific Data, 3*, 160018. https://doi.org/10.1038/sdata.2016.18
- Page, M. J. et al. (2021). The PRISMA 2020 statement: an updated guideline for reporting systematic reviews. *BMJ, 372*, n71. https://doi.org/10.1136/bmj.n71


- Aryani, A., Fenner, M., Manghi, P., Mannocci, A., & Stocker, M. (2020). Open Science Graphs Must Interoperate! *Communications in Computer and Information Science*. https://doi.org/10.1007/978-3-030-55814-7_16
- Goble, C. et al. (2019). FAIR Computational Workflows. *Data Intelligence*. https://doi.org/10.1162/dint_a_00033
- Kapteyn, M. G., Pretorius, J. V. R., & Willcox, K. (2021). A probabilistic graphical model foundation for enabling predictive digital twins at scale. *Nature Computational Science*. https://doi.org/10.1038/s43588-021-00069-0
- Leo, S. et al. (2024). Recording provenance of workflow runs with RO-Crate. *PLOS ONE*. https://doi.org/10.1371/journal.pone.0309210
- Mazzocca, C. et al. (2025). A Survey on Decentralized Identifiers and Verifiable Credentials. *IEEE Communications Surveys & Tutorials*. https://doi.org/10.1109/COMST.2025.3543197
- Samuel, S., & Mietchen, D. (2024). Computational reproducibility of Jupyter notebooks from biomedical publications. *GigaScience*. https://doi.org/10.1093/gigascience/giad113
- Trišović, A. et al. (2022). A large-scale study on research code quality and execution. *Scientific Data*. https://doi.org/10.1038/s41597-022-01143-6

La bibliografía es una selección inicial, no una revisión sistemática ni un aval a TAMV. Antes de una publicación académica formal deben verificarse metadatos editoriales, licencias, citas en el texto y pertinencia de cada fuente.

## 13. Estado de esta propuesta

Este capítulo integra evidencia de investigación externa con requisitos de arquitectura y pruebas futuras. No afirma que TAMV ya tenga un grafo federado universal, un gemelo digital validado, una plataforma de experimentos reproducibles, una identidad federada completa ni una red de consenso distribuida. Cada capacidad debe acreditarse por código, pruebas, despliegue y, cuando corresponda, evaluación independiente.


## 14. Primera superficie de conocimiento legible por máquinas

Se añadió al repositorio un endpoint de solo lectura en `GET /api/public/knowledge-graph`, que proyecta a JSON-LD los registros públicos de afirmaciones, fuentes, referencias externas, catálogo de repositorios, descubrimiento de fuentes, bibliografía y dos semillas HCU. La vista incorpora los 364 registros bibliográficos y 51 entradas de descubrimiento, y conserva separados el modelo HCU federado de siete dominios/21 átomos/21 relaciones sintéticas y la semilla histórica de seis dominios/26 átomos/ocho hiperaristas no aplicada a la base de datos. Las relaciones conectan afirmaciones con fuentes, recursos con sus catálogos, átomos con dominios y las hiperaristas con sus átomos de origen/destino.

El endpoint usa una proyección de campos permitidos, JSON-LD, caché HTTP y ETag SHA-256; no devuelve textos completos de publicaciones ni resultados privados del catálogo. La ruta `/multiverso` ofrece una interfaz de consulta sobre la misma API con búsqueda, filtros, inspector y recorrido de relaciones registradas. Su contrato está documentado en [API pública de grafo de conocimiento v1](../api/public-knowledge-graph-v1.md).

**Estado:** código y pruebas de regresión incorporados al repositorio. La ejecución real de tests, typecheck, build y despliegue asociado al SHA debe verificarse antes de declarar el endpoint operativo en producción. El ETag detecta cambios de representación; no demuestra verdad científica ni independencia de la fuente.


## 15. Grafo de conocimiento, afirmaciones y referencias de software

La literatura sobre el Open Research Knowledge Graph (ORKG) muestra un precedente para representar contribuciones científicas como conocimiento estructurado y comparable, en lugar de limitar la investigación a documentos enlazados. El modelo de TAMV debe mantener la referencia al artículo original y distinguir el resumen estructurado de la fuente primaria; un registro del grafo no sustituye el artículo ni valida automáticamente sus conclusiones. Véase Auer et al. (2023), [Organizing Scholarly Knowledge in the Open Research Knowledge Graph](https://doi.org/10.52825/cordi.v1i.272).

El modelo de *micropublications* de Clark, Ciccarese y Goble describe relaciones semánticas entre afirmaciones, evidencia, argumentos y anotaciones. Como decisión de diseño para TAMV, cada afirmación relevante debería enlazar explícitamente:
- la fuente que la apoya, contradice o contextualiza;
- el fragmento o localizador que respalda la interpretación, cuando los derechos permitan conservarlo;
- la fecha, versión, autoría declarada y método de evaluación;
- las incertidumbres, excepciones y conflictos que continúen abiertos;
- el estado de evidencia y la razón de cualquier cambio de estado.

Referencia: Clark, T., Ciccarese, P., & Goble, C. (2014). *Micropublications: a semantic model for claims, evidence, arguments and annotations in biomedical communications*. *Journal of Biomedical Semantics, 5*, 28. [https://doi.org/10.1186/2041-1480-5-28](https://doi.org/10.1186/2041-1480-5-28).

### 15.1 Versionado y cita de código

La cita de software no debe reducirse a la URL de un repositorio que cambia con el tiempo. Di Cosmo, Gruenpeter y Zacchiroli explican por qué la identificación persistente de artefactos de código es una preocupación distinta, pero complementaria, de la cita académica. Para TAMV, cada informe reproducible debería fijar commit, release, artefactos, dependencias y entorno; los identificadores de Software Heritage pueden complementar la cita de la versión publicada cuando estén disponibles y se compruebe el registro.

Referencia: Di Cosmo, R., Gruenpeter, M., & Zacchiroli, S. (2020). *Referencing Source Code Artifacts: A Separate Concern in Software Citation*. *Computing in Science & Engineering*. [https://doi.org/10.1109/MCSE.2019.2963148](https://doi.org/10.1109/MCSE.2019.2963148).

### 15.2 Sostenibilidad de la infraestructura de conocimiento

Los *Principles for Open Scholarly Infrastructures* proponen evaluar gobernanza, apertura, financiación, seguros de continuidad y control de la infraestructura. Para TAMV, eso se traduce en decisiones explícitas sobre titularidad del servicio, exportación de datos, copias, costes, sucesión operativa, publicación de cambios y salida de proveedores. Son criterios de diseño; no implican que exista financiación estable o gobernanza institucional externa.

Referencia: Bilder, G., Lin, J., & Neylon, C. (2015). *Principles for Open Scholarly Infrastructures v1*. [https://doi.org/10.6084/m9.figshare.1314859.v1](https://doi.org/10.6084/m9.figshare.1314859.v1).

### 15.3 Validación requerida antes de declarar el grafo científico operativo

La API pública de TAMV ya proyecta registros tipados, pero la incorporación de ontologías de procedencia y reglas de validación es una fase posterior. Antes de publicar un release académico del grafo, se deben añadir o demostrar:

1. Validación de esquema y relaciones (por ejemplo, JSON Schema y SHACL) en CI.
2. Detección de referencias rotas, identificadores duplicados y DOI que resuelvan a metadatos discordantes.
3. Registro de afirmaciones sin fuente, fuentes no utilizadas, contradicciones y citas que no respaldan directamente la afirmación.
4. Exportación versionada con fecha de corte, commit de origen, licencia, manifiesto de integridad y changelog.
5. Prueba de reconstrucción en entorno limpio del paquete de investigación, cuando existan código, datos legalmente reutilizables e instrucciones suficientes.
6. Revisión humana de derechos, consentimiento y autoridad comunitaria antes de publicar datos territoriales o culturalmente sensibles.

**Límite:** estos puntos son requisitos de evolución, no una declaración de que SHACL, PROV-O, Software Heritage o reconstrucción de experimentos estén integrados en producción. La evidencia de cada puerta debe adjuntarse a un commit y a una ejecución reproducible.
