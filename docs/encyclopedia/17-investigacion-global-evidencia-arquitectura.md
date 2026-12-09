# Enciclopedia TAMV — expansión de investigación, evidencia y arquitectura sociotécnica

**Versión:** 1.0.0  
**Fecha de corte editorial:** 9 de diciembre de 2026  
**Repositorio de referencia:** [OsoPanda1/desarrollo-tamv-online-network](https://github.com/OsoPanda1/desarrollo-tamv-online-network)  
**Estado:** suplemento de investigación y arquitectura; sujeto a revisión editorial, verificación bibliográfica reproducible y validación técnica en el SHA que se publique.  
**Regla rectora:** *especificado ≠ implementado ≠ probado ≠ desplegado ≠ validado externamente.*

> Este documento amplía la enciclopedia existente; no reemplaza los capítulos canónicos ni convierte una propuesta en capacidad operativa. La versión de código, las pruebas ejecutadas, el registro de migraciones y la evidencia de despliegue tienen prioridad sobre textos promocionales, diagramas, planes y documentos históricos.

## 0. Cómo leer esta enciclopedia

La enciclopedia debe funcionar como un sistema de conocimiento vivo, no como un manifiesto que se autovalida. Cada entrada sustantiva debe identificar: (a) la entidad o afirmación; (b) su fuente primaria; (c) fecha de observación; (d) versión/commit cuando corresponda; (e) estado de evidencia; (f) derechos y restricciones de reutilización; (g) incertidumbres y contradicciones; y (h) un método de refutación o revisión.

### 0.1 Estados epistemológicos

| Código | Estado | Criterio mínimo | No significa |
|---|---|---|---|
| E0 | Propuesto | Hipótesis, intención, diseño o requisito futuro. | Que existe o funciona. |
| E1 | Declarado por fuente | La fuente identificada contiene la afirmación. | Que la afirmación sea verdadera. |
| E2 | Registro persistente | Existe un registro identificable en un repositorio o catálogo. | Calidad, revisión por pares o adopción. |
| E3 | Observado en artefacto | Se inspeccionó un archivo, commit, configuración o endpoint concreto; se conserva la referencia. | Funcionamiento completo ni producción. |
| E4 | Prueba reproducible | Comando, entorno, versión, salida y límites registrados; resultado repetible. | Ausencia de defectos fuera de la prueba. |
| E5 | Validación operativa | Prueba de extremo a extremo en entorno identificado, con datos y controles apropiados. | Disponibilidad permanente. |
| E6 | Revisión independiente | Evaluación por tercero competente, con alcance, método y hallazgos publicados. | Certificación formal salvo que exista acreditación explícita. |
| E7 | Evidencia longitudinal | Resultados replicados durante un periodo y/o por equipos independientes. | Verdad universal o validez para cualquier contexto. |

Los niveles no deben usarse como una escala de calidad personal ni sumarse en una puntuación única. Una afirmación puede tener evidencia E4 para una prueba concreta y E0 para adopción, seguridad integral o impacto social.

### 0.2 Clases de fuente

- **Primaria normativa:** estándar, recomendación, ley, especificación o documentación oficial del proveedor.
- **Primaria del proyecto:** código versionado, pruebas, migración, configuración no secreta, contrato de API, salida reproducible o registro de despliegue.
- **Registro de repositorio:** DOI, ORCID, ISNI, registro de software o metadato persistente.
- **Literatura académica:** artículo revisado por pares, acta, monografía académica o preprint claramente etiquetado.
- **Fuente institucional/periodística:** útil para contexto, no sustituye evidencia técnica.
- **Autodeclaración:** biografía, whitepaper, manifiesto, propuesta, documento de visión o texto del propio proyecto.
- **Inferencia editorial:** conclusión derivada de varias fuentes, que debe exponer sus premisas.
- **Desconocida/no accesible:** no se transforma en evidencia negativa. Debe quedar como brecha.

### 0.3 Registro mínimo de una afirmación

Cada afirmación publicable debería poder expresarse como objeto con identificador estable:

```json
{
  "id": "TAMV-CLAIM-0001",
  "statement": "La ruta X rechaza solicitudes sin sesión.",
  "claimType": "runtime-behavior",
  "status": "tested",
  "evidenceLevel": "E4",
  "source": {
    "kind": "repository",
    "uri": "https://github.com/OsoPanda1/desarrollo-tamv-online-network",
    "path": "app/api/example/route.ts",
    "revision": "FULL_COMMIT_SHA"
  },
  "method": "pnpm test -- <test-file>",
  "observedAt": "YYYY-MM-DD",
  "environment": "local disposable PostgreSQL / Node version",
  "limitations": ["No prueba configuración de producción"],
  "reviewedBy": [],
  "supersedes": null
}
```

El ejemplo es un esquema editorial ilustrativo, no un registro de una prueba real. Los valores de marcador de posición no deben publicarse como evidencia.

## 1. Identidad, alcance y límites de TAMV

TAMV Online Network es el nombre público del proyecto. La expansión preferida consignada en la documentación del repositorio es **Tecnología Avanzada Mexicana Versátil**. La frase institucional preferida es **«Orgullosamente Latinoamericanos»**. Expansiones alternativas presentes en materiales históricos deben registrarse con fecha y fuente, no intercambiarse silenciosamente.

La documentación del proyecto sitúa su origen narrativo y territorial en Real del Monte / Mineral del Monte, Hidalgo, México, y articula líneas de trabajo en software, investigación, ciencia abierta, gobernanza de IA, memoria territorial, comunidad y herramientas de creación. Estos son elementos de identidad y propósito. El impacto, la adopción, la independencia tecnológica y el cumplimiento de estándares necesitan pruebas específicas.

### 1.1 Regla de atribución y credenciales

El repositorio atribuye el proyecto a Edwin Oswaldo Castillo Trejo, también conocido como Anubis Villaseñor. Identificadores públicos como ORCID o ISNI deben enlazarse al registro oficial y describirse de acuerdo con su contenido. La presencia de una obra en un repositorio prueba la existencia del registro, no revisión por pares, calidad, citas independientes ni impacto. Una forma honorífica de tratamiento en correspondencia no acredita por sí sola un grado académico.

### 1.2 Límites de lenguaje

No describir software como consciente, sentiente, infalible, inquebrantable o autónomo en sentido fuerte sin una definición operacional y evidencia. Si un nombre de producto histórico usa esos términos, citarlo como lenguaje de la fuente y ofrecer una descripción técnica verificable por separado.

No afirmar «descentralizado» por usar firmas, hashes, Merkle trees o varias APIs. La descentralización requiere especificar quién opera los nodos, qué consenso existe, cómo se resuelven conflictos, cómo se toleran fallos y quién puede censurar, reescribir o detener el sistema.

No afirmar «cero confianza», «zero-knowledge», «poscuántico», «conforme», «certificado», «producción» o «seguro» solo porque el diseño mencione esas palabras. Cada término exige una propiedad, un modelo de amenaza y una prueba.

## 2. Fuentes internas y reconciliación documental

### 2.1 Orden de precedencia

Cuando dos fuentes discrepan, aplicar esta precedencia, sin borrar el historial:

1. Observación reproducible del artefacto exacto y su SHA.
2. Prueba automatizada o de extremo a extremo, con entorno y salida.
3. Contrato, migración o configuración versionada que coincida con el runtime.
4. Registro de despliegue y observación HTTP fechada.
5. Auditoría de código con alcance y limitaciones explícitos.
6. Documentación técnica mantenida y vinculada a la versión.
7. Publicación depositada o perfil público, para afirmar existencia y metadatos.
8. Documento histórico, whitepaper, propuesta, diapositivas o narrativa promocional.
9. Inferencia sin fuente primaria.

La precedencia no implica que un test sea infalible: una prueba puede estar mal diseñada, no cubrir un caso o ser obsoleta. La discrepancia se registra como conflicto con resolución, evidencia y fecha.

### 2.2 Documento maestro de 2025 en Dropbox

Se localizó en Dropbox el documento **“TAMV Network 4D Metaverse — Documentación Técnica”**, con modificación de servidor registrada el 10 de julio de 2025 y fecha de emisión declarada de 10 de junio de 2025. Su tabla de contenidos propone una arquitectura inmersiva 4D, orquestación, módulos de IA, seguridad, economía, APIs, objetivos de rendimiento, hitos y proyecciones de negocio.

Este documento es una fuente histórica de visión y requisitos; no es evidencia de implementación ni de resultados. Las afirmaciones de «conciencia», «seguridad inquebrantable», «escalabilidad infinita», uso operativo de proveedores, número de usuarios, márgenes financieros y finalización de hitos no se adoptan como hechos sin artefactos, contratos, pruebas y registros independientes. Los fragmentos de código incluidos requieren revisión frente al stack actual; no deben copiarse automáticamente a producción. Los precios, comisiones y proyecciones históricas no deben mezclarse con el modelo actual sin una tabla de decisiones fechada.

### 2.3 Repositorio y README

El README actual contiene un mapa útil de capacidades, pruebas locales y límites de despliegue. Sus cifras y resultados deben citarse con su fecha de corte y SHA, no perpetuarse sin reevaluación. Un resultado local no demuestra CI remoto verde; un endpoint que responde 200 no prueba persistencia; un readiness 503 revela una limitación concreta, no la inexistencia de toda la aplicación. Cada cifra debe enlazar a un log o artefacto reproducible y especificar si se midió en rama, commit, staging o producción.

### 2.4 Control de duplicados

La enciclopedia puede contener capítulos históricos, resúmenes, índices y referencias repetidas. No borrar por similitud textual únicamente. Para cada duplicado candidato:

1. Identificar documento canónico, versión y alcance.
2. Comparar definiciones, fuentes, estatus, fecha y decisiones.
3. Fusionar contenido no redundante y preservar atribución.
4. Añadir una nota de supersesión con enlace al historial.
5. Ejecutar validación de enlaces, encabezados, referencias y anchors.
6. Mantener archivos de auditoría históricos si son necesarios para reproducir decisiones.

## 3. Arquitectura de conocimiento recomendada

La enciclopedia debe separar la interfaz de lectura, el modelo semántico, el registro de evidencia, los artefactos originales y el proceso editorial. El diseño recomendado es federado en las fuentes, centralizado solo en la experiencia de consulta si resulta práctico y exportable por contrato.

### 3.1 Capas

1. **Fuentes:** repositorios, publicaciones, DOI, perfiles, documentos, datasets, APIs, sitios públicos y actas de decisión.
2. **Ingesta controlada:** lista de permitidos, respeto de robots y términos, límites de tasa/tamaño, detección de cambios, metadatos y huellas de respuesta.
3. **Normalización:** IDs persistentes, títulos, autores, fechas, licencias, idioma, versión, tipo de recurso y relaciones.
4. **Grafo de conocimiento:** entidades, afirmaciones, actividades, agentes, versiones y relaciones semánticas.
5. **Libro de evidencia:** fuente exacta, cita localizada, hash de artefacto cuando proceda, método de validación, contradicciones y estado.
6. **Curaduría y gobierno:** revisión humana, licencias, privacidad, correcciones, retractaciones, apelación y política de publicación.
7. **Publicación:** páginas navegables, búsqueda, API versionada, exportación JSON-LD/CSV/BibTeX/RO-Crate y snapshots citable.
8. **Observabilidad y preservación:** pruebas de integridad, monitoreo de enlaces, copias, restauración ensayada y registro de cambios.

### 3.2 Estándares adecuados por función

- **FAIR:** propiedades para que los objetos de investigación sean encontrables, accesibles bajo condiciones explícitas, interoperables y reutilizables. No significa que todos los objetos deban ser de acceso irrestricto.
- **FAIR4RS:** extensión específica para software de investigación, que contempla versiones, ejecutabilidad, licencia, procedencia y referencias a otros objetos.
- **CARE:** autoridad colectiva, beneficio, responsabilidad y ética para gobernanza de datos indígenas cuando corresponda. No sustituye la autorización de comunidades ni se reduce a abrir datos.
- **POSI:** principios de sostenibilidad y confianza para infraestructuras académicas abiertas; debe usarse como marco de autoevaluación, no como sello de certificación.
- **W3C PROV-O:** vocabulario interoperable para representar entidades, actividades y agentes relacionados con la procedencia.
- **JSON-LD y schema.org:** publicación de datos estructurados compatibles con la Web; no sustituyen validación semántica ni un modelo de permisos.
- **RO-Crate:** empaquetado de objetos de investigación y metadatos conectados; útil para distribuir un snapshot reproducible.
- **SHACL o validación equivalente:** reglas verificables para forma y cardinalidad de los grafos. Una validación sintáctica no demuestra exactitud factual.
- **ORCID, DOI, ROR y citas de software:** identificadores para desambiguar personas, obras/versiones y organizaciones. No confieren aval de calidad.

### 3.3 Propuesta de entidades

El modelo canónico debería incluir como mínimo:

- `Project`: identidad estable, repositorio y periodo.
- `Component`: módulo, responsabilidades, interfaces y dependencias.
- `Claim`: enunciado atómico y falsable.
- `EvidenceItem`: prueba, artefacto, referencia, observación o resultado.
- `Source`: URL/URI, autoría, clase, fecha de acceso, licencia y estado de captura.
- `Release`: tag, commit, checksum, fecha, changelog y artefactos.
- `Person` / `Organization`: identificadores persistentes, con minimización de datos personales.
- `Dataset` / `Software` / `Publication`: metadatos y licencia por activo.
- `Decision`: regla, responsable, justificación, alcance, vigencia y apelación.
- `Event`: transición de estado con actor, tiempo, objeto y relación causal.
- `Review`: criterio, revisor, conflicto de interés, resultado y limitaciones.
- `Incident` / `Correction` / `Retraction`: correcciones sin borrar el historial público necesario.

Las relaciones deben distinguir `supports`, `contradicts`, `derivedFrom`, `supersedes`, `implements`, `tests`, `observedIn`, `licensedUnder` y `reviewedBy`. No inferir que una fuente apoya una afirmación solo porque comparte palabras clave.

### 3.4 API y snapshots

Publicar contratos versionados con compatibilidad definida. Cada snapshot debe incluir versión de esquema, fecha de corte, commit fuente, licencia, lista de elementos y checksum. Mantener la vista actual mutable separada de los snapshots históricos citables. Evitar IDs que dependan del título o del orden en una lista.

## 4. Procedencia, hashes y recibos verificables

Los hashes criptográficos detectan cambios respecto de un valor de referencia; no demuestran por sí solos quién produjo un archivo, cuándo existió ni que su contenido sea cierto. Una firma digital puede vincular una clave a un mensaje; la atribución a una persona depende de la custodia, verificación y revocación de la clave. Una cadena de hashes puede hacer visible una alteración si se conserva un punto de comparación confiable, pero no impide que un operador reescriba toda la cadena antes de publicarla.

### 4.1 Controles de integridad recomendados

1. Canonicalizar la representación antes de calcular hashes y versionar el algoritmo/canonicalizador.
2. Separar el hash del contenido, el manifiesto de metadatos y el recibo de evento.
3. Firmar con claves protegidas; documentar rotación, revocación, compromiso y recuperación.
4. Añadir checkpoints públicos o testigos independientes solo cuando existan operadores reales y política de disponibilidad.
5. Validar pruebas de inclusión Merkle con vectores conocidos, casos límite y testigos negativos.
6. Registrar cambios de política y de esquema, no solo cambios de contenido.
7. Diseñar exportación y verificación offline; documentar qué datos faltan cuando el nodo original desaparece.
8. No incluir secretos, datos personales ni contenido restringido en logs públicos o metadatos de prueba.

### 4.2 MSR y otros prototipos

La documentación del repositorio distingue MSR v2, pilotos de ledger y otras superficies. La enciclopedia debe mantenerlos como sistemas separados hasta que una prueba de conformidad demuestre interoperabilidad. Por cada variante: ruta del código, versión, algoritmo, formato canónico, claves, almacenamiento, endpoints, migraciones, vectores, resultados y límites. No llamar a un registro «inmutable» si el administrador puede modificarlo sin un testigo independiente; usar «append-only por diseño» o «tamper-evident bajo el modelo de amenaza declarado» cuando sea exacto.

### 4.3 Modelo de amenaza mínimo

| Amenaza | Control | Prueba requerida |
|---|---|---|
| Modificación de archivo tras publicación | Hash del objeto y verificación del recibo | Alterar un byte debe fallar. |
| Reordenamiento/eliminación de eventos | Encadenamiento y checkpoint externo, si está configurado | Eliminar/reordenar debe detectarse desde checkpoint confiable. |
| Clave privada expuesta | Rotación, revocación y periodo de compromiso | Verificar firma antigua/nueva y estado de revocación. |
| Operador malicioso | Testigos independientes, copias fuera de control administrativo | Comparar checkpoints de operadores distintos. |
| Metadato falso firmado | Curaduría y evidencia externa | Firma válida no debe elevar automáticamente la verdad factual. |
| Algoritmo o canonicalización ambigua | Versionado, vectores, identificadores de dominio | Vectores incompatibles deben fallar explícitamente. |

## 5. Gobernanza federada y autoridad humana

La federación es un acuerdo entre dominios autónomos, no un sinónimo de microservicios. Una federación operativa necesita identidades de nodo, contratos, política de confianza, límites de autoridad, resolución de conflictos, manejo de revocación, auditoría y procedimiento de salida.

La arquitectura conceptual de siete federaciones debe permanecer como propuesta hasta que cada federación tenga contrato, límites, interfaces y pruebas. Evitar publicar una cifra de federaciones como si fuera topología desplegada si los nodos y enlaces no están observados.

### 5.1 Separación de dominios

Separar de forma explícita:

- **Capacidad:** qué puede hacer un sistema técnico.
- **Autoridad:** quién tiene permiso legítimo para ordenar una acción.
- **Ejecución:** qué ocurrió realmente.
- **Evidencia:** qué registro permite comprobarlo.
- **Aprendizaje:** cómo cambian modelos, reglas o parámetros.
- **Producción:** qué versión se encuentra desplegada y bajo qué controles.

Esta separación es un principio de diseño del proyecto. Debe verificarse por flujo y no atribuirse globalmente por la existencia de un directorio de gobernanza.

### 5.2 Compuertas fail-closed

Una compuerta debe denegar una operación privilegiada si falta identidad, autorización, consentimiento requerido, política válida o evidencia necesaria. La denegación debe ser explícita, explicable, registrada de forma proporcional y susceptible de revisión. Fail-closed no significa bloquear toda lectura pública, borrar datos, sancionar sin debido proceso ni ocultar el motivo al afectado.

### 5.3 Gobernanza comunitaria

La comunidad requiere reglas publicadas, categorías y permisos transparentes, controles contra spam, reportes, cola de moderación, notificación de decisiones, apelación, límites de tasa y una política de retención. Las medidas de moderación deben ser proporcionales y distinguibles de la verificación científica.

El foro TAMV debe evaluarse por capacidades separadas: lectura pública, creación autenticada, respuesta, edición/borrado, reacciones, adjuntos, reportes, moderación, notificaciones, privacidad, exportación, eliminación de cuenta y pruebas E2E. El código o una prueba contractual no acredita por sí solo que migraciones estén aplicadas o que el flujo funcione en producción.

## 6. Seguridad de software y cadena de suministro

La enciclopedia debe describir seguridad como proceso de verificación por amenaza y control, no como atributo absoluto. Usar una línea base de desarrollo seguro: inventario de activos, modelo de amenazas, requisitos de seguridad, revisión de código, pruebas negativas, gestión de dependencias, escaneo de secretos, análisis de composición de software, SBOM, procedencia de build, permisos mínimos y plan de respuesta a incidentes.

### 6.1 Controles de release

- Instalar dependencias desde lockfile con instalación reproducible.
- Ejecutar lint, typecheck, pruebas unitarias/integración, build y pruebas E2E en CI.
- Firmar o atestar artefactos cuando la infraestructura lo soporte.
- Asociar cada release a commit, dependencias, migraciones y variables de configuración no secretas.
- Verificar que secretos no aparecen en repositorio, logs ni artefactos.
- Aplicar migraciones con plan, digest, backup, rollback/forward-fix y comprobación posterior.
- Ejecutar pruebas de autorización por objeto, tenant y rol; no confiar en ocultar controles de UI.
- Comprobar encabezados, CSP, CORS, rate limits, CSRF, validación de entrada y límites de almacenamiento.
- Probar restauración de backup, no solo existencia del backup.
- Separar la evidencia de CI, staging y producción; registrar fallos y causas sin atribuirlas por conjetura.

### 6.2 IA y modelos

Mantener inventario de cada modelo, versión, proveedor/origen, licencia, checksum, dataset conocido, configuración, propósito, límites, evaluaciones y fecha de retiro. Los pesos, datasets, adaptadores y herramientas son parte de la cadena de suministro. No asumir que un modelo descargado es seguro por ser popular o de código abierto. Registrar evaluaciones de sesgo, robustez, privacidad y comportamiento adversarial según el caso de uso.

### 6.3 CI fallida o no disponible

Un workflow fallido es una señal que requiere diagnóstico, no prueba automática de vulnerabilidad ni de error de código. Si los logs no son recuperables, el resultado correcto es «causa no determinada» hasta conseguir evidencia. Si el proveedor bloquea una ejecución por cuota o facturación, registrar el mensaje exacto del proveedor y no extrapolar a otros workflows.

## 7. Identidad, privacidad y derechos

El diseño debe aplicar minimización, finalidad limitada, retención explícita, controles de acceso, exportación y borrado donde proceda, y separación entre datos públicos de publicación y datos personales operativos. Las obligaciones legales dependen de jurisdicción, papel de la organización, categorías de datos, finalidad y transferencias; esta enciclopedia no es asesoría jurídica.

### 7.1 Datos comunitarios

Inventariar temas, respuestas, reacciones, reportes, adjuntos, notificaciones, sesiones, consentimiento y logs. Para cada tipo definir: responsable, finalidad, base legal revisada, acceso, retención, exportación, borrado, copias, backups, excepciones de preservación y mecanismo de apelación. Evitar que el ledger de integridad convierta datos personales en permanentes sin evaluación de proporcionalidad.

### 7.2 Identidad y credenciales

Un identificador público no es una autenticación. Un correo verificado no prueba credenciales académicas. Un perfil ORCID no certifica el contenido de cada obra. Una firma válida prueba control de una clave durante ciertas condiciones, no la identidad civil de quien la controla. Los permisos deben ser verificables en el servidor y comprobarse para cada recurso.

## 8. Ciencia abierta, derechos y sostenibilidad

La apertura debe modelarse por activo. Código, documentación, datasets, imágenes, audio, modelos, metadatos y contenido de usuarios pueden tener licencias distintas. «Disponible públicamente» no significa «libre de derechos». No incorporar material de terceros al corpus completo sin revisar licencia, términos, privacidad, derechos de autor y condiciones de redistribución.

### 8.1 Perfil FAIR+ propuesto

FAIR+ es un perfil conceptual del proyecto, no un estándar reconocido. Las dimensiones adicionales propuestas —gobernabilidad, procedencia verificable y retribución transparente— deben presentarse como hipótesis de diseño y evaluarse con indicadores, entrevistas y pruebas.

### 8.2 Distribución 75/25

La distribución de 75 % a productores de conocimiento y 25 % a sostenibilidad de infraestructura debe clasificarse como propuesta económica hasta que existan ingresos observados, reglas contables, contratos exigibles, tratamiento fiscal y revisión jurídica en jurisdicciones relevantes. No publicar como resultado ni como garantía de pago. Debe definirse qué ingresos forman la base, qué costes se descuentan, cómo se resuelven disputas y cómo se audita la liquidación.

### 8.3 Licencias

Mantener un manifiesto por archivo o conjunto: titular/autor conocido, fuente, licencia exacta, versión, compatibilidad, restricciones, permiso de redistribución y fecha de revisión. Apache-2.0 para código y CC BY para documentación no autorizan automáticamente marcas, fotografías, datasets de terceros ni información personal. Los casos dudosos se excluyen de distribución hasta resolver derechos.

## 9. Accesibilidad, idioma y experiencia de conocimiento

La accesibilidad no es un efecto visual añadido al final. Aplicar WCAG 2.2 como objetivo verificable: navegación por teclado, foco visible, contraste, alternativas textuales, estructura semántica, subtítulos/transcripciones, reducción de movimiento, formularios con errores accesibles y pruebas con tecnologías de asistencia.

La síntesis de voz del navegador puede complementar lectura accesible; no reemplaza texto, subtítulos, controles accesibles ni soporte para usuarios que no disponen de voz del sistema. Debe activarse por decisión de usuario, detenerse al navegar o cambiar de contexto y no enviar el texto a servicios externos sin consentimiento informado. Documentar compatibilidad y fallback.

La enciclopedia debe priorizar español claro y mantener traducciones vinculadas a la misma afirmación canónica. Las traducciones pueden divergir; cada idioma debe llevar versión, responsable y estado de revisión.

## 10. Método de investigación y evaluación

El proyecto encaja como artefacto de investigación de diseño (Design Science Research, DSR) si declara problema, objetivos, diseño, demostración, evaluación y comunicación. La descripción del artefacto no equivale a evaluación empírica. Las comparaciones entre plataformas son análisis conceptuales salvo que tengan criterios previos, muestras, procedimiento replicable y resultados documentados.

### 10.1 Protocolo de revisión bibliográfica

Para afirmar que existe un vacío de investigación, registrar antes de concluir:

1. Pregunta y alcance.
2. Bases y catálogos consultados, fecha, idioma y cobertura.
3. Cadenas de búsqueda exactas por fuente.
4. Criterios de inclusión/exclusión.
5. Deduplicación y cribado.
6. Número de registros por etapa y motivos de exclusión.
7. Evaluación de calidad y limitaciones de cada fuente.
8. Bibliografía completa con DOI/URL resueltos.
9. Registro de cambios del protocolo.
10. Declaración de que ausencia de resultados en una búsqueda no prueba ausencia universal de literatura.

### 10.2 Métricas operativas recomendadas

| Dominio | Métrica | Evidencia mínima |
|---|---|---|
| Calidad de datos | Porcentaje de afirmaciones con fuente primaria y fecha | Export del registro y muestreo auditado. |
| Procedencia | Porcentaje de objetos con versión, hash y licencia | Validador y reporte reproducible. |
| Reproducibilidad | Porcentaje de comandos de verificación que pasan en entorno limpio | CI con versiones fijadas y logs. |
| Seguridad | Casos negativos cubiertos por rol/objeto/tenant | Matriz de autorización y pruebas. |
| Comunidad | Tiempo a primera respuesta, apelaciones resueltas, reincidencia de abuso | Datos agregados y política de privacidad. |
| Accesibilidad | Criterios WCAG comprobados manual y automáticamente | Reporte por versión y tecnologías usadas. |
| Preservación | Restauraciones ensayadas y objetos recuperables | Registro de simulacro y checksums. |
| Sostenibilidad | Coste por servicio, fuentes de ingreso y concentración de proveedores | Datos contables revisados, no proyecciones aisladas. |
| Equidad lingüística | Cobertura y calidad de contenidos por idioma/territorio | Muestreo humano y método público. |

No convertir las métricas en rankings sin validación. Evitar optimizar un indicador cuando su proxy puede ser manipulado o perjudicar a comunidades con menos recursos.

## 11. Riesgos, contraevidencia y preguntas abiertas

| ID | Riesgo o incertidumbre | Resolución necesaria |
|---|---|---|
| R-01 | Narrativa histórica sobrepasa lo que implementa el repositorio actual | Matriz claim → fuente → SHA → prueba → estado. |
| R-02 | Bibliografía con metadatos incompletos o DOI no resueltos | Resolución contra editor, Crossref, DOI.org o catálogo oficial. |
| R-03 | Variantes de MSR/ledger se describen como una única implementación | Matriz de conformidad entre versiones y vectores. |
| R-04 | Hash/firmas se interpretan como verdad o inmutabilidad absoluta | Modelo de amenaza y límites explícitos. |
| R-05 | Endpoints documentados se confunden con endpoints desplegados | Prueba HTTP fechada y entorno. |
| R-06 | Test local se presenta como producción | Etiquetar entorno y artefacto de CI. |
| R-07 | Contenido de terceros se archiva sin derechos suficientes | Manifiesto de licencias y política de captura. |
| R-08 | Datos comunitarios carecen de exportación/borrado coherente | Inventario de ciclo de vida y pruebas por entidad. |
| R-09 | Audio, accesibilidad o traducciones se describen como cobertura total | Matriz de páginas, compatibilidad y pruebas. |
| R-10 | Proyección económica se publica como resultado | Separar hipótesis, observación contable y revisión legal. |
| R-11 | Conflictos de interés del autor no se declaran | Declaración de autoría y revisión externa cuando sea posible. |
| R-12 | Un único porcentaje de «avance» oculta fallas críticas | Reportar por módulo y puerta de aceptación. |

### 11.1 Declaración de conflicto de interés

El autor de la enciclopedia participa en el proyecto descrito. Esta relación debe constar en trabajos académicos. Mitigaciones: fuentes primarias enlazadas, registro de afirmaciones, versiones fechadas, preservación de contraevidencia, publicación de limitaciones y revisión externa independiente. La asistencia de IA en redacción debe declararse conforme a las políticas de la revista o institución destinataria.

## 12. Plan de expansión por fases

**Fase A — Integridad editorial**
- Consolidar índice canónico y evitar duplicados sin eliminar historial.
- Validar links, referencias, anchors, IDs y formatos.
- Publicar registro de afirmaciones y registro de conflictos.
- Resolver las referencias marcadas como pendientes en los manuscritos de investigación.

**Fase B — Grafo y datos interoperables**
- Definir JSON Schema/JSON-LD para proyectos, componentes, afirmaciones, fuentes y pruebas.
- Adoptar vocabularios existentes cuando encajen; documentar extensiones TAMV.
- Crear validadores y pruebas negativas.
- Exportar un paquete RO-Crate versionado con código, datos autorizados, métodos y manifiesto.

**Fase C — Evidencia de software**
- Automatizar vínculo entre commit, CI, tests, release, migraciones y despliegue.
- Emitir reportes de estado por módulo.
- Publicar SBOM y procedencia de build donde sea factible.
- Añadir pruebas de navegador para los flujos críticos.

**Fase D — Comunidad y gobernanza**
- Definir políticas de publicación, moderación, notificación y apelación.
- Cubrir privacidad, exportación y borrado.
- Medir tiempos de respuesta y resolución sin perfilar usuarios innecesariamente.
- Realizar pruebas de accesibilidad y revisión comunitaria.

**Fase E — Validación independiente**
- Encargar revisión externa del modelo de amenazas, esquema semántico y método de evaluación.
- Registrar hallazgos, respuestas y correcciones.
- Ejecutar una réplica independiente de un conjunto de afirmaciones.
- Publicar las limitaciones y las partes no reproducibles.

## 13. Criterios de aceptación para una edición «canónica»

Una edición no se etiqueta como canónica hasta que:

- Cada capítulo declara versión, fecha de corte, autoría y alcance.
- Cada afirmación operacional importante enlaza a un artefacto y commit.
- Toda cifra tiene definición, denominador, fecha y método.
- Referencias clave tienen título, autoría, venue, año y DOI/URL comprobados.
- Los estados propuesto/observado/probado/desplegado/revisado están separados.
- Las contradicciones y fuentes no accesibles están registradas.
- Licencias y permisos de los materiales redistribuidos están revisados.
- El validador documental y los tests relacionados pasan en el SHA candidato.
- Existe una copia archivada con checksum y changelog.
- La revisión externa se declara como ausente si no se ha realizado.

## 14. Bibliografía y fuentes primarias iniciales

Las siguientes referencias respaldan métodos y estándares generales. No constituyen una validación de TAMV. Consultar las páginas oficiales para la versión vigente y registrar fecha de acceso al incorporarlas al corpus.

1. Wilkinson, M. D. et al. (2016). “The FAIR Guiding Principles for scientific data management and stewardship.” *Scientific Data*, 3, 160018. DOI: [10.1038/sdata.2016.18](https://doi.org/10.1038/sdata.2016.18).
2. Chue Hong, N. P. et al. (2021). “FAIR Principles for Research Software (FAIR4RS Principles).” Research Data Alliance. DOI: [10.15497/RDA00065](https://doi.org/10.15497/RDA00065).
3. Barker, M. et al. (2022). “Introducing the FAIR Principles for research software.” *Scientific Data*, 9, 622. DOI: [10.1038/s41597-022-01710-x](https://doi.org/10.1038/s41597-022-01710-x).
4. W3C (2013). [PROV-O: The PROV Ontology](https://www.w3.org/TR/prov-o/). W3C Recommendation.
5. Research Object Crate Community (2025). [RO-Crate Metadata Specification 1.2](https://w3id.org/ro/crate/1.2). DOI: [10.5281/zenodo.13751027](https://doi.org/10.5281/zenodo.13751027).
6. NIST (2023). Tabassi, E. *Artificial Intelligence Risk Management Framework (AI RMF 1.0)*, NIST AI 100-1. DOI: [10.6028/NIST.AI.100-1](https://doi.org/10.6028/NIST.AI.100-1).
7. OWASP Foundation (2026). [Artificial Intelligence Security Verification Standard (AISVS)](https://owasp.org/www-project-artificial-intelligence-security-verification-standard-aisvs/). Consultar versión y licencia en el sitio oficial.
8. UNESCO (2021). [Recommendation on Open Science](https://unesdoc.unesco.org/ark:/48223/pf0000379949).
9. UNESCO (2021). [Recommendation on the Ethics of Artificial Intelligence](https://unesdoc.unesco.org/ark:/48223/pf0000381137).
10. European Union (2024). [Regulation (EU) 2024/1689 (Artificial Intelligence Act)](https://eur-lex.europa.eu/eli/reg/2024/1689/oj).
11. FORCE11 (2016). [Software Citation Principles](https://doi.org/10.7717/peerj-cs.86).
12. Carroll, S. R. et al. (2020). “The CARE Principles for Indigenous Data Governance.” *Data Science Journal*, 19, 43. DOI: [10.5334/dsj-2020-043](https://doi.org/10.5334/dsj-2020-043).
13. Bilder, G., Lin, J. & Neylon, C. (2015). [Principles for Open Scholarly Infrastructures](https://openscholarlyinfrastructure.org/). DOI de la versión depositada: [10.59350/b7mtv-gpn88](https://doi.org/10.59350/b7mtv-gpn88).
14. World Wide Web Consortium. [JSON-LD 1.1](https://www.w3.org/TR/json-ld11/).
15. W3C. [Shapes Constraint Language (SHACL)](https://www.w3.org/TR/shacl/).
16. W3C Web Accessibility Initiative. [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/).
17. Saltzer, J. H. & Schroeder, M. D. (1975). “The Protection of Information in Computer Systems.” *Proceedings of the IEEE*, 63(9), 1278–1308. DOI: [10.1109/PROC.1975.9939](https://doi.org/10.1109/PROC.1975.9939).
18. Hevner, A. R., March, S. T., Park, J. & Ram, S. (2004). “Design Science in Information Systems Research.” *MIS Quarterly*, 28(1), 75–105. DOI: [10.2307/25148625](https://doi.org/10.2307/25148625).
19. Hicks, D. et al. (2015). “Bibliometrics: The Leiden Manifesto for research metrics.” *Nature*, 520, 429–431. DOI: [10.1038/520429a](https://doi.org/10.1038/520429a).
20. DORA (2013; current declaration and updates). [San Francisco Declaration on Research Assessment](https://sfdora.org/read/).

**Control bibliográfico — revisión preliminar del 9 de diciembre de 2026:** una comprobación por título/DOI con CitedEvidence devolvió 13 referencias coincidentes, 1 con diferencias de metadatos, 3 posibles coincidencias y 3 no encontradas en ese índice. Esta herramienta está orientada a literatura académica y no siempre indexa estándares normativos o páginas institucionales; por eso «no encontrada» no significa que el estándar no exista. Se corrigió el año de FAIR4RS a 2021 y se incorporó el DOI de la versión depositada de POSI. Antes de una presentación académica formal, verificar las referencias restantes en editor, DOI/Crossref o fuente normativa oficial; registrar fecha de consulta, tipo de fuente y estado de revisión. Esta lista es un punto de partida, no una revisión sistemática concluida.

## 15. Fuentes de proyecto para integrar en el registro canónico

- [Repositorio principal](https://github.com/OsoPanda1/desarrollo-tamv-online-network).
- [Enciclopedia de conocimiento nativo](README.md) y capítulos relacionados en este directorio.
- [Base de conocimiento del proyecto](../knowledge-base/tamv-project-encyclopedia.md).
- [Registro de fuentes](../knowledge-base/source-registry.json), [ledger de cobertura](../knowledge-base/coverage-ledger.json) y [registro de conflictos](../knowledge-base/conflict-register.json).
- [Manual de integridad editorial](../governance/manual-integridad-editorial.md).
- [Auditoría del foro y la comunidad](../audits/forum-community-audit-2026-12-06.md).
- Documento histórico de Dropbox: “TAMV Network 4D Metaverse — Documentación Técnica” (fecha de emisión declarada 2025-06-10; metadato de servidor 2025-07-10). Su contenido se trata como fuente histórica de visión, no como prueba de implementación.

## 16. Conclusión editorial

El valor de la enciclopedia no depende de su longitud, de la cantidad de nombres propios ni de la fuerza de su lenguaje. Depende de que cada afirmación pueda localizarse, interpretarse, verificarse y corregirse; de que el conocimiento comunitario se gobierne con legitimidad; y de que la arquitectura conserve sus límites visibles.

La contribución más defendible de TAMV, mientras no exista validación externa suficiente, es presentar una propuesta de infraestructura sociotécnica y documentar honestamente el artefacto, las pruebas, los riesgos y las brechas. La enciclopedia debe aplicar a TAMV los mismos criterios que exige a cualquier tercero.
