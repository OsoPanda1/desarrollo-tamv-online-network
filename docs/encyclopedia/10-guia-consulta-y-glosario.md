# 10. Guía de consulta y glosario

## 1. Rutas recomendadas por perfil

### Usuario final
Comenzar por los capítulos 00 y 01 para conocer propósito, alcance y límites; consultar el catálogo del capítulo 03 y después la ayuda de la aplicación que se quiera utilizar. No deducir acceso, disponibilidad o garantías a partir de esta enciclopedia.

### Creador o colaborador
Leer los capítulos 03, 06 y 11 junto con CONTRIBUTING.md, CODE_OF_CONDUCT.md y las reglas de contribución del sistema de destino. Antes de subir un activo, comprobar derechos, licencia, datos personales, consentimiento y autorización de publicación.

### Investigador
Consultar 00, 06, 08 y 09. Distinguir artículo revisado por pares, preprint, norma, documentación del proyecto, informe de proveedor y declaración del autor. Validar DOI, versión, tipo de publicación, licencia y fecha de consulta. El corpus de 364 entradas es una base bibliográfica, no una revisión sistemática.

### Desarrollador
Comenzar por README.md, docs/README.md, capítulos 04 y 07 y luego los contratos de API, esquemas y pruebas. Fijar las versiones, el lockfile, SHA y entorno. No aplicar migraciones o desplegar por la mera presencia de una instrucción.

### Arquitecto o revisor de seguridad
Leer 02, 04, 05 y 09 junto con docs/security/release-gates.md. Revisar identidad, autorización, secretos, persistencia, dominios de fallo, idempotencia, supply chain, rollback, recuperación y evidencia independiente. Un contrato no sustituye análisis de amenazas.

### Curador de LITLE
Usar los capítulos 06–09 y los registros de fuentes y afirmaciones. Exigir URI de origen, hash/versión, licencia, fecha de captura, responsable de fuente, nivel de evidencia y límites. La integración automática con LITLE [NO CONSTA EN FUENTES] para el corte.

## 2. Preguntas frecuentes

### ¿TAMV tiene siete federaciones operativas?
Las fuentes usan un modelo heptafederado y definen siete áreas de referencia para el portado. También preservan seis mapas históricos distintos. Esto no demuestra siete redes de ejecución independientes. La integración de runtimes se debe verificar con contratos, permisos, pruebas y evidencia de despliegue.

### ¿El HCU es el mismo sistema que las federaciones?
No. La semilla histórica del HCU documenta seis dominios, 26 átomos y ocho hiperaristas. La correspondencia con las siete áreas permanece abierta.

### ¿Isabella es un modelo fundacional entrenado por TAMV?
El README de Terminus V6 dice que el runtime orquesta LLM externos, no un modelo fundacional propio. El runtime nativo ML documentado en el núcleo es tabular y no genera conversaciones.

### ¿Un recibo o una firma hace verdadera una afirmación?
No. El digest puede revelar diferencias contra bytes de referencia. La firma valida una relación criptográfica bajo una clave/política. La prueba Merkle muestra inclusión respecto de una raíz. Ninguno prueba por sí solo verdad semántica, legitimidad de autoridad o calidad científica.

### ¿La enciclopedia garantiza que el proyecto está desplegado?
No. Es una fuente documental versionada. Un despliegue requiere evidencia asociada al commit y al entorno.

### ¿Las 364 referencias forman una revisión sistemática?
No. La colección es un corpus BibTeX normalizado. Su manifiesto advierte que la taxonomía temática es editorial y que no se declara exhaustiva, sistemática o representativa.

### ¿TAMV tiene un ROR ID emitido?
El sitio estático contiene un registro en borrador. Un ID emitido queda [NO CONSTA EN FUENTES] en este corte.

### ¿Puede reutilizarse cualquier contenido de los repositorios?
No. Las licencias difieren por repositorio, código, documentación, datos, fuentes tipográficas y activos. Cada elemento requiere revisión de licencia, procedencia, derechos y compatibilidad.

### ¿Esta enciclopedia ya está conectada automáticamente con LITLE?
[NO CONSTA EN FUENTES]. Su integración debe definirse y probarse con un contrato de procedencia, derechos, versionado, actualización y auditoría.

## 3. Glosario controlado

| Término | Definición de trabajo | Límite |
|---|---|---|
| TAMV Online Network | Nombre principal de la iniciativa y del repositorio de referencia. | No establece por sí solo personalidad jurídica. |
| Heptafederado | Modelo conceptual/organizativo de siete áreas o federaciones. | No implica siete servicios desplegados. |
| HCU | Universo Cognitivo Hiperdimensional; grafo/simulador exploratorio documentado. | Su mapa histórico de seis dominios no es el de siete áreas. |
| Isabella / Terminus / TINA | Familia de nombres de agentes, runtime y módulos de IA en fuentes diferentes. | No equivale a una única versión o producto integrado. |
| LATAMV | Marco de gobernanza descrito en especificaciones del proyecto. | Evaluador local no significa consenso institucional distribuido. |
| CROWN | Nombre asociado a reglas, inspector y gobernanza de decisiones. | Aplicación obligatoria debe verificarse por ruta y prueba. |
| LGS / ClaimGuard | Controles relacionados con afirmaciones y evidencia. | No son acreditación ni auditoría externa por el nombre. |
| BookPI | Sistema/concepto de registro de eventos y procedencia mencionado por el proyecto. | No equivale automáticamente a blockchain o consenso distribuido. |
| MSR | Recibos, estado, política y evidencia según las especificaciones MSR v2. | Checkpoint local no implica anclaje externo. |
| CEV | Comprobante de Evidencia TAMV centrado en forma/integridad de payload. | Hash no es firma ni verdad. |
| TPVA | Recibo/validación de artefactos y evidencia de build según su contrato. | No es certificación externa por sí mismo. |
| Merkle tree | Estructura de hashes para compromiso y pruebas de inclusión. | La confianza en la raíz se decide por separado. |
| Ed25519 | Esquema de firma digital citado en contratos MSR/TPVA. | Firma válida depende de clave confiable y política. |
| ML-KEM | Mecanismo de encapsulación poscuántica de claves normalizado por NIST. | No es firma digital. |
| ML-DSA | Firma poscuántica normalizada por NIST FIPS 204. | Roadmap no demuestra implementación. |
| SLH-DSA | Firma hash-based poscuántica normalizada por NIST FIPS 205. | Mención no implica uso productivo. |
| DID | Identificador descentralizado según W3C DID Core. | No prueba identidad civil. |
| VC | Credencial verificable según modelo W3C. | Validar formato/emisor no demuestra verdad por sí solo. |
| ORCID | Identificador persistente de investigador. | Ingreso manual no equivale a OAuth verificado. |
| DOI | Identificador persistente de un objeto. | No prueba peer review, calidad ni derechos. |
| ROR | Identificador de organización de investigación. | Un borrador no es ID emitido. |
| FAIR | Findable, Accessible, Interoperable, Reusable. | No significa abrir todos los datos o renunciar a derechos. |
| Provenance | Registro del origen y proceso de producción/transformación. | No certifica seguridad o verdad del resultado. |
| SBOM | Inventario de componentes de software. | No garantiza integridad completa ni ausencia de vulnerabilidades. |
| RDM Digital | Iniciativa/hub territorial descrito en materiales del proyecto. | Gemelo digital en producción [NO CONSTA EN FUENTES]. |
| UTAMV / Método 4L | Ruta formativa documentada por el proyecto. | No implica acreditación educativa externa. |
| LITLE | Proyecto de literatura, preservación y evidencia en repositorios relacionados. | Certificación y trust layer operativos requieren auditoría propia. |
| ROR record draft | Borrador machine-readable de perfil de organización. | No equivale a reconocimiento de ROR. |

## 4. Cómo leer una etiqueta de evidencia

Las etiquetas se usan de forma restrictiva. Una misma palabra puede significar cosas distintas en dos documentos, por lo que la enciclopedia fija esta interpretación:

| Etiqueta | Qué permite afirmar | Qué prohíbe afirmar |
|---|---|---|
| Declarado | Una fuente del proyecto lo afirma | Que se haya implementado o probado |
| Especificado | Existe contrato, esquema o requisito | Que el código lo cumpla |
| Código observado | Se localizó implementación en el corte | Que se haya ejecutado |
| Probado | Hay prueba reproducida con salida | Que funcione en producción |
| Desplegado | Un entorno sirve el commit | Que esté validado externamente |
| Verificado externamente | Un tercero evaluó un alcance definido | Que todo el proyecto esté certificado |
| En conflicto | Las fuentes discrepan | Elegir una sin evidencia |
| No consta | No se encontró evidencia en el corte | Que la capacidad no exista |
| Bloqueado | Falta una condición para avanzar | Que sea imposible para siempre |

La etiqueta acompaña a la afirmación, no al capítulo completo. Un capítulo puede contener filas en estados distintos y no se promociona por su extensión.

## 5. Preguntas frecuentes adicionales

### ¿Qué significa “multiuniverso” en esta enciclopedia?
Designa una propuesta de sistema federado de espacios de conocimiento, datos, modelos y comunidades conectados por contratos verificables. No afirma universos físicos, computación cuántica real ni una simulación completa de la realidad. El capítulo 16 lo desarrolla como arquitectura objetivo.

### ¿El capítulo 16 está implementado?
No. Se declara como propuesta e implementación incremental. Cada capa de su tabla tiene un estado y una brecha; ninguna se promociona a producción sin contrato, pruebas, despliegue y revisión.

### ¿Qué diferencia hay entre CARE y FAIR?
FAIR organiza encontrabilidad, accesibilidad, interoperabilidad y reutilización. CARE añade beneficio colectivo, autoridad para controlar, responsabilidad y ética, con especial atención a datos indígenas y comunitarios. Se complementan; ninguna autoriza a publicar sin consentimiento.

### ¿RO-Crate hace reproducible un experimento?
No por sí solo. Empaqueta metadatos y relaciones, pero la reproducibilidad exige datos, código, entorno, dependencias, instrucciones y resultados comparables.

### ¿Un gemelo digital es lo mismo que una visualización 3D?
No. Un gemelo digital operativo requiere vínculo medido y continuo con el sistema real, sincronización y validación para un propósito. Una visualización inmersiva puede ser sólo una representación.

### ¿Por qué el marcador no sube si la enciclopedia crece?
Porque el marcador mide gates verificables —CI, base de datos, staging, backup, alertas, aprobaciones— no volumen documental. Añadir texto no satisface esos gates.

### ¿Puedo citar esta enciclopedia como fuente académica?
Puedes citarla como documento del proyecto con versión y SHA. No sustituye una publicación revisada por pares ni una auditoría independiente.

## 6. Criterios de cierre

- [ ] Cada etiqueta tiene una definición única y visible.
- [ ] Las FAQ remiten a capítulos y no crean afirmaciones nuevas.
- [ ] El glosario distingue nombres, funciones y estados.
- [ ] “No consta” se usa cuando falta evidencia y no como sinónimo de “falso”.
- [ ] Las respuestas sobre despliegue exigen SHA y entorno.
- [ ] La guía no promete capacidades que el repositorio no demuestra.
