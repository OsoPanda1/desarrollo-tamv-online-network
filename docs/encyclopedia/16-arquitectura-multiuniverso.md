# 16. Arquitectura multiuniverso de conocimiento abierto y verificable

**Versión:** 1.0.0  
**Fecha de corte de investigación:** 2026-12-03  
**Estado:** propuesta de arquitectura e implementación incremental; no constituye evidencia de que todas las capas estén desplegadas.  
**Ámbito:** TAMV Online Network, Enciclopedia, HCU, Isabella, BookPI/MSR, LATAMV/CROWN, RDM Digital y repositorios federados relacionados.

## Resumen ejecutivo

TAMV puede evolucionar hacia un multiuniverso digital operativo si el término describe un sistema federado de espacios de conocimiento, modelos, comunidades, datos y simulaciones que se conectan mediante contratos verificables. No debe confundirse con una afirmación sobre universos físicos, computación cuántica real o una simulación completa de la realidad. La arquitectura defendible es un sistema multicapa, multigrafo y federado, con límites de confianza explícitos, procedencia, control de acceso, interoperabilidad y evaluación empírica.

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

Wilkinson et al. (2016) definen principios para que los datos y metadatos sean encontrables, accesibles, interoperables y reutilizables. FAIR no exige acceso irrestricto al contenido: contempla autenticación y autorización, y permite que los metadatos sigan disponibles cuando un dato debe restringirse. Por ello, TAMV debe separar descubrimiento público, condiciones de acceso y derecho de reutilización.

Aplicación: cada recurso debe tener identificador estable cuando proceda, metadatos ricos, licencia explícita, relaciones tipadas, procedencia y una ruta de acceso documentada. Si el contenido no es público, deben seguir siendo visibles sus metadatos permitidos y el procedimiento legítimo para solicitar acceso.

Referencia: Wilkinson et al. (2016), *The FAIR Guiding Principles*.

### 2.2 CARE y autoridad comunitaria

Carroll et al. (2021) explican que CARE complementa FAIR al atender beneficio colectivo, autoridad para controlar, responsabilidad y ética. Una infraestructura latinoamericana no debe convertir la apertura técnica en apropiación automática de conocimiento comunitario o indígena.

Aplicación: documentar quién tiene autoridad para autorizar la publicación, qué consentimiento existe, qué restricciones culturales aplican, cómo se comparte el beneficio y cómo se solicita corrección o retiro. La comunidad debe poder limitar usos secundarios legítimamente, incluso si un recurso tiene metadatos públicos.

Referencia: Carroll et al. (2021), *Operationalizing the CARE and FAIR Principles*.

### 2.3 Paquetes de investigación y procedencia

RO-Crate ofrece un modelo práctico para describir un paquete de investigación mediante metadatos JSON-LD y relaciones entre archivos, personas, organizaciones, licencias, workflows y resultados. El formato facilita intercambio y descubrimiento, pero no vuelve reproducible un experimento si faltan datos, dependencias, instrucciones o el entorno necesario.

Aplicación: publicar paquetes de investigación que incluyan fuente, versión, datos permitidos, código, dependencias, instrucciones, resultados y manifiesto de hashes. Asociar cada ejecución con el commit, configuración y artefactos usados; ejecutar el paquete en un entorno limpio cuando sea viable.

Referencia: Soiland-Reyes et al. (2021), *Packaging research artefacts with RO-Crate*.

### 2.4 Validación de simulaciones

Collins, Koehler y Lynch (2024) describen métodos de apoyo a la validación de modelos basados en agentes, incluidos análisis de datos, comparación con datos empíricos, muestreo, análisis de sensibilidad, visualización, trazas causales y revisión por personas. No existe un único método que pruebe la validez de todo modelo para todo uso.

Aplicación: cada simulación HCU debe declarar propósito, sistema representado, límites, supuestos, variables, fuente de datos, calibración, métodos de validación, sensibilidad, versión del código y resultados. La geometría 3D y la apariencia inmersiva son formas de visualización; no son evidencia de causalidad ni de capacidad predictiva.

Referencia: Collins et al. (2024), *Methods That Support the Validation of Agent-Based Models*.

### 2.5 Repositorios confiables y sostenibilidad

Los principios TRUST para repositorios (Lin et al., 2020) subrayan transparencia, responsabilidad, enfoque de usuario, sostenibilidad y tecnología. La sostenibilidad requiere mantenimiento, preservación, documentación, gestión de costes y responsabilidades claras; no se deduce del volumen de información ni de una suscripción.

Referencia: Lin et al. (2020), *The TRUST Principles for digital repositories*.

## 3. Arquitectura lógica propuesta

La arquitectura se compone de capas con contratos explícitos. La implementación real debe declarar por capa qué existe, qué está probado y qué continúa pendiente.

| Capa | Objetos principales | Contrato verificable | Estado de partida / límite |
|---|---|---|---|
| 1. Publicación | Páginas, capítulos, datasets, medios, traducciones. | URI estable, licencia, metadatos, versión y enlaces de fuente. | La enciclopedia y varias superficies públicas existen en el repositorio; su publicación en producción requiere verificar el despliegue. |
| 2. Evidencia | Afirmaciones, citas, documentos, observaciones, revisiones. | Fuente, fecha, custodio, estado, alcance y limitaciones. | Hay registros documentales; deben reconciliarse con cada commit y ampliarse con fuentes nuevas. |
| 3. Grafo HCU | Dominios, átomos, aristas, relaciones y filtros. | Esquema versionado, tipos de relación, procedencia y reglas de consulta. | Existe visualización y modelo de grafo; la correspondencia entre taxonomías y la validez de hipótesis requiere decisiones y pruebas. |
| 4. Artefactos reproducibles | Código, datos permitidos, entorno, ejecución y salida. | Paquete exportable, hash, versiones, instrucciones y resultado repetible. | Propuesta de expansión; no asumir que todos los experimentos tienen paquetes reproducibles. |
| 5. Gobernanza | Políticas, decisiones, roles, aprobaciones, apelaciones. | Identidad del actor, política versionada, decisión y registro auditable. | Contratos y módulos parciales documentados; aplicación universal y despliegue deben probarse. |
| 6. Federación | Repositorios, APIs, identidades, catálogos remotos. | Contrato por servicio, scopes, límites, timeout y evidencia de salud. | El inventario de repositorios no prueba que sus runtimes estén integrados. |
| 7. Simulación y gemelos digitales | Estado, agentes, parámetros, escenarios y resultados. | Validación para propósito, sensibilidad, incertidumbre y reproducción. | Solo debe denominarse gemelo digital operacional cuando exista vínculo medido con el sistema real, sincronización y validación. |
| 8. Participación y sostenibilidad | Contribuciones, membresías, costes, decisiones y beneficios. | Reglas públicas, privacidad, costes medidos y métricas de servicio. | La propuesta de membresías no prueba ingresos ni sostenibilidad conseguida. |

### 3.1 Modelo mínimo de conocimiento

Todo objeto debe tener, según corresponda:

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

- **Propuesto:** idea, objetivo o hipótesis sin contrato aprobado.
- **Especificado:** requisitos y comportamiento esperados documentados.
- **Implementado:** código o contenido existe en un commit identificable.
- **Probado:** pruebas concretas se ejecutaron y su resultado se conservó.
- **Desplegado:** un entorno accesible sirve el commit o artefacto identificado.
- **Validado externamente:** una entidad independiente evaluó un alcance, método y resultado definidos.

La progresión no es automática. Una prueba puede fallar; un despliegue puede quedar obsoleto; una revisión externa puede tener alcance limitado. Un estado debe poder regresar a «bloqueado», «fallido», «desactualizado» o «retirado» sin borrar el historial.

## 5. Integridad criptográfica: qué prueba y qué no

Una función hash permite detectar cambios respecto de un digest de referencia bajo sus supuestos criptográficos. Una firma puede vincular una clave a un mensaje firmado; un árbol de Merkle puede demostrar inclusión respecto de una raíz. Ninguna de estas técnicas demuestra por sí sola que una afirmación sea verdadera, que el autor tenga competencia, que la fecha sea confiable o que un experimento sea reproducible.

Por tanto, el ledger de eventos debe conservar el evento canónico, actor/identidad verificada, versión de política, digest, relación con el evento anterior, resultado de la operación y referencias a las pruebas. Los checkpoints deben ser verificables de forma independiente. El sistema debe probar manipulación, repetición, pérdida de conexión, reintentos, duplicados, restauración y discrepancias entre el ledger y el estado de negocio.

No desplegar una blockchain solo por usar la palabra «multiuniverso». Primero demostrar la necesidad frente a una base de datos transaccional, registro append-only, controles de acceso y checkpoints firmados. Añadir consenso distribuido solo si existe una amenaza y una gobernanza que lo requieran.

## 6. Privacidad, acceso y publicación mundial

El principio editorial recomendado es máxima apertura compatible con derechos y seguridad:

- **Público por defecto** para documentación propia aprobada, software con licencia compatible, metadatos y resultados no sensibles.
- **Acceso condicionado** para datos personales, material comunitario sensible, expedientes sujetos a consentimiento o recursos con restricciones legales.
- **Privado** para secretos, credenciales, datos de autenticación, información de seguridad explotable y borradores cuya publicación no esté autorizada.
- Cada contribución externa debe registrar licencia, atribución, condiciones de redistribución y si el autor autorizó publicar el texto completo.
- Los resúmenes de obras ajenas no deben reemplazar el texto protegido; publicar enlaces, metadatos permitidos y síntesis originales con citas.
- Mantener mecanismo de corrección, solicitud de retiro y revisión de derechos, con preservación del registro de que una versión existió cuando sea legal y éticamente apropiado.

La membresía puede financiar hosting, curaduría, traducción, revisión, soporte y herramientas avanzadas; no debe convertirse en un mecanismo para ocultar el corpus público que ya se declara abierto. La privacidad y los derechos no se compran ni se anulan con un plan de pago.

## 7. Incorporación de información externa

La ingesta de conocimiento debe funcionar como un pipeline controlado:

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
- **Resultado de aceptación:** inventario con estado, responsable, licencia, versión, enlace, relación con TAMV y brechas.

### Fase 1 — Portal público de conocimiento

- Mantener el lector de enciclopedia, navegación por capítulos, búsqueda y enlaces de fuente.
- Publicar metadatos de las fuentes, metodología de revisión, fecha de corte, limitaciones y registro de cambios.
- Añadir exportaciones abiertas derivadas de una fuente canónica: JSON, BibTeX/RIS y paquetes de investigación cuando proceda.
- **Resultado de aceptación:** prueba automatizada de enlaces, esquemas, referencias, licencias declaradas y correspondencia de capítulos.

### Fase 2 — Grafo de evidencia navegable

- Modelar nodos y relaciones tipadas; incluir afirmaciones contradictorias y fuentes que no se pudieron verificar.
- Cada nodo muestra procedencia, estado, licencia y relaciones; el usuario puede recorrer «afirmación → fuente → requisito → código → prueba → despliegue».
- **Resultado de aceptación:** API/consulta reproducible, exportación, pruebas de integridad y límites de acceso.
- No confundir el HCU visual con un grafo de conocimiento completo hasta que su esquema y persistencia se hayan implementado.

### Fase 3 — Laboratorio de experimentos reproducibles

- Versionar datasets permitidos, código, entorno, semillas aleatorias, parámetros, outputs y método.
- Generar paquetes RO-Crate o perfil equivalente y asociarlos a commit/digest.
- Ejecutar pruebas limpias en CI y publicar resultados con límites y archivos de salida.
- **Resultado de aceptación:** un tercero puede repetir un experimento con instrucciones publicadas y comparar outputs bajo tolerancias explícitas.

### Fase 4 — Simulación HCU y gemelos digitales

- Definir qué sistema real representa cada modelo, quién custodia los datos, frecuencia de actualización y finalidad.
- Añadir calibración, validación empírica cuando sea posible, análisis de sensibilidad, escenarios extremos y cuantificación de incertidumbre.
- Etiquetar claramente datos observados, hipótesis, valores sintéticos y simulaciones.
- **Resultado de aceptación:** informe de validación reproducible y decisión de aptitud para un propósito acotado.
- Si no hay enlace medido y continuo con el sistema real, denominarlo modelo/simulador, no gemelo digital operativo.

### Fase 5 — Federación gradual

- Empezar con catálogos y adaptadores de solo lectura.
- Definir contratos OpenAPI/versiones, identidad de emisor, scopes, timeout, idempotencia, límites de tasa, errores y observabilidad.
- Verificar cada runtime remoto de forma independiente; un registro de repositorios no demuestra salud del servicio.
- **Resultado de aceptación:** pruebas de contrato y smoke tests por entorno, con registros por commit y endpoints reales.

### Fase 6 — Gobernanza comunitaria y sostenibilidad

- Definir quién propone, revisa, aprueba, ejecuta, apela y audita; publicar el proceso y sus conflictos de interés.
- Medir coste de infraestructura, mantenimiento, moderación, traducción, curaduría y soporte antes de fijar metas de sostenibilidad.
- Publicar métricas de uso y calidad con denominadores, ventanas temporales y metodología.
- **Resultado de aceptación:** costes medidos, políticas públicas, mecanismo de apelación y reporte de sostenibilidad sin prometer ingresos no realizados.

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

- **Sobrecarga conceptual:** demasiados nombres para la misma función. *Mitigación:* glosario, taxonomía canónica y ADR para cambios.
- **Duplicación de fuentes:** copias divergentes. *Mitigación:* fuente canónica, manifiestos y pruebas de sincronización.
- **Falsa confianza criptográfica:** asumir que una firma prueba la verdad. *Mitigación:* mostrar por separado autenticidad, integridad, procedencia y calidad de evidencia.
- **Apertura perjudicial:** publicar datos sin consentimiento o licencia. *Mitigación:* revisión de derechos, CARE, controles de acceso y mecanismo de retiro.
- **Simulación persuasiva pero inválida:** visualizaciones inmersivas que sugieren causalidad. *Mitigación:* exponer supuestos, datos, incertidumbre y validación.
- **Federación nominal:** lista de repositorios presentada como red operativa. *Mitigación:* contratos y pruebas por servicio.
- **Dependencia de proveedores:** herramientas externas sin exportación. *Mitigación:* formatos abiertos, copias versionadas y plan de salida.
- **Crecimiento sin mantenimiento:** volumen de información sin curaduría. *Mitigación:* propietarios de módulos, política de revisión y presupuesto.
- **Afirmaciones infladas:** confundir propuesto con producción. *Mitigación:* máquina de estados de evidencia y gates de liberación.

## 11. Criterios de aceptación para la siguiente etapa

La arquitectura no debe declararse operacional hasta que existan, al menos:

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

- Carroll, S. R., Herczog, E., Hudson, M., Russell, K., & Stall, S. (2021). Operationalizing the CARE and FAIR Principles for Indigenous data futures. *Scientific Data, 8*, 108. https://doi.org/10.1038/s41597-021-00892-0
- Collins, A. J., Koehler, M., & Lynch, C. J. (2024). Methods That Support the Validation of Agent-Based Models: An Overview and Discussion. *Journal of Artificial Societies and Social Simulation, 27*(1), 11. https://doi.org/10.18564/jasss.5258
- Lin, D. et al. (2020). The TRUST Principles for digital repositories. *Scientific Data, 7*, 144. https://doi.org/10.1038/s41597-020-0486-7
- Soiland-Reyes, S. et al. (2021). Packaging research artefacts with RO-Crate. *Data Science, 4*(2), 97–138. https://doi.org/10.3233/DS-210053
- Wilkinson, M. D. et al. (2016). The FAIR Guiding Principles for scientific data management and stewardship. *Scientific Data, 3*, 160018. https://doi.org/10.1038/sdata.2016.18
- Page, M. J. et al. (2021). The PRISMA 2020 statement: an updated guideline for reporting systematic reviews. *BMJ, 372*, n71. https://doi.org/10.1136/bmj.n71

La bibliografía es una selección inicial, no una revisión sistemática ni un aval a TAMV. Antes de una publicación académica formal deben verificarse metadatos editoriales, licencias, citas en el texto y pertinencia de cada fuente.

## 13. Estado de esta propuesta

Este capítulo integra evidencia de investigación externa con requisitos de arquitectura y pruebas futuras. No afirma que TAMV ya tenga un grafo federado universal, un gemelo digital validado, una plataforma de experimentos reproducibles, una identidad federada completa ni una red de consenso distribuida. Cada capacidad debe acreditarse por código, pruebas, despliegue y, cuando corresponda, evaluación independiente.

## 16.14 Aplicación al repositorio actual

La propuesta anterior no se implementa sola. Esta tabla conecta cada capa con artefactos observables del repositorio y declara el estado que corresponde a este corte. Ninguna fila se eleva a «desplegado» o «validado externamente» sin la evidencia específica.

| Capa propuesta | Artefactos observables en este repositorio | Estado en este corte | Brecha principal |
|---|---|---|---|
| Publicación | `app/enciclopedia/`, `docs/encyclopedia/`, `README.md`, `docs/README.md` | Código y contenido versionados; el sitio público sirve un SHA distinto al de esta edición | Verificar despliegue del commit que contiene la edición ampliada |
| Evidencia | `docs/encyclopedia/evidence/source-register.json`, `claims-register.json`, `docs/production/deployment-verification.json` | Registros estructurados y evidencia de despliegue puntual | Ampliar claims, reconciliar fuentes y repetir la verificación por SHA |
| Grafo HCU | `data/seed/hcu-graph.json`, `lib/hcu/`, `app/api/v1/hcu/*`, `components/hcu-*` | Semilla histórica con 6 dominios, 26 átomos y 8 hiperaristas; endpoints y visualización | Correspondencia con las siete áreas y validación empírica siguen abiertas |
| Artefactos reproducibles | `scripts/verify-deployment.mjs`, `scripts/build-isabella-corpus.mjs`, `docs/specs/tpva-test-vectors/` | Verificadores y vectores locales; no hay paquete RO-Crate | Falta un paquete de investigación exportable y repetido en entorno limpio |
| Gobernanza | `lib/governance/`, `docs/governance/latamv-v2-specification.md`, `docs/security/release-gates.md` | Contratos y evaluadores parciales | Aplicación obligatoria por ruta y pruebas negativas no generalizadas |
| Federación | `lib/ecosystem/`, `app/api/v1/ecosystem/`, `docs/architecture/ecosystem-federation-v1.md` | Catálogo y adaptador de metadatos | Salud de runtimes externos y contratos por servicio no verificados |
| Simulación y gemelos digitales | `lib/hcu/`, `app/api/v1/hcu/simulate/`, `docs/architecture/hcu-observatory-v2.md` | Simulador y observatorio descriptivo | Sin calibración empírica ni vínculo continuo con un sistema real |
| Participación y sostenibilidad | `app/api/billing/*`, `lib/billing/`, `docs/legal/`, `public-access-and-sustainability.md` | Código y documentación de membresías | Cobro productivo, conciliación y aprobaciones legales no demostrados |

### 16.15 Regla de promoción de esta arquitectura

Para pasar de «propuesta» a «operacional», cada capa debe presentar: un contrato versionado, una implementación identificable por commit, pruebas reproducidas con su salida, un entorno de despliegue identificado y una revisión de límites. La ausencia de cualquiera de esos elementos mantiene la capa en estado especificado o implementado, nunca en producción validada.

Esta regla se aplica también a la propia enciclopedia: la edición 0.5.0 puede declarar que incorpora el capítulo 16 y que sus enlaces y registros pasan las pruebas documentales, pero no puede declarar que el multiuniverso esté desplegado ni que la arquitectura haya sido evaluada por un tercero.
