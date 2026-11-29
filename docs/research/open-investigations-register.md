# TAMV — Registro de investigaciones abiertas y protocolo de revisión

**Fecha de apertura editorial:** 2026-11-28  
**Estado general:** abierto a estudio y colaboración; incompleto.  
**Alcance:** agenda de investigación y política propuesta de gobernanza; no es certificación ni declaración de producción.

## 1. Principio de publicación

TAMV admite que una línea de investigación se publique antes de completarse cuando el estado real sea explícito. La publicación preserva preguntas, hipótesis, decisiones pendientes y oportunidades de colaboración. No convierte una idea en una implementación, una simulación en un resultado experimental ni una revisión interna en certificación independiente.

**Regla de evidencia:** especificado ≠ implementado ≠ probado ≠ desplegado ≠ verificado en producción.

## 2. Líneas abiertas

| ID | Investigación | Pregunta central | Evidencia pendiente | Estado editorial |
|---|---|---|---|---|
| TAMV-RI-001 | Arquitectura funcional unificada | ¿Qué debe consolidarse en un plano de control modular y qué debe permanecer aislado? | Límites de confianza, contratos, dependencias, pruebas de aceptación reproducibles | Abierta; diseño y validación pendientes |
| TAMV-RI-002 | Quantum Bridge | ¿Cómo aislar workers, autorizar tareas, limitar recursos y etiquetar resultados de simulador frente a hardware real? | Pruebas de aislamiento, permisos, idempotencia, recuperación y semántica de resultados | Abierta; bloqueos críticos identificados, correcciones por validar |
| TAMV-RI-003 | Agilidad criptográfica y PQC | ¿Cómo evaluar estándares poscuánticos reales sin confundir mocks, ECDSA u otros mecanismos clásicos con PQC? | Inventario, proveedor mantenido, vectores de prueba, interoperabilidad, gestión de claves | Abierta; integración PQC no acreditada |
| TAMV-RI-004 | BookPI + TPVA | ¿Cómo demostrar procedencia de eventos y releases, y registrar honestamente aquello que no se pudo verificar? | Esquemas versionados, firma, secuenciación, outbox, idempotencia y recuperación | Abierta; contrato de evidencia por definir y probar |
| TAMV-RI-005 | Isabella + CROWN + SOAR | ¿Cómo separar la propuesta del modelo, la autorización determinista, la aprobación humana y la ejecución acotada? | Matriz de autorización, pruebas multi-tenant, playbooks aprobados, auditoría y rollback | Abierta; arquitectura objetivo, comportamiento productivo no demostrado |
| TAMV-RI-006 | AEGIS-KINETA y seguridad ciberfísica | ¿Qué evidencia y controles independientes se necesitan antes de evaluar cualquier interacción física? | Modelo de peligros, límites de equipo, simulación, HIL y revisión independiente | Exploratoria; no habilitada para control físico |

## 3. Protocolo obligatorio de revisión y auditoría de contribuciones

Toda contribución que pueda convertirse en un cambio técnico, científico, documental o de operación debe atravesar una revisión trazable. La aceptación editorial de una idea no autoriza por sí sola su implementación. El proceso se aplica proporcionalmente al riesgo, pero ninguna contribución puede omitir la identificación de autoría, alcance, evidencia, revisión y decisión.

### G0 — Recepción y clasificación

Registrar un ID, autoría y contribuyentes, objetivo, alcance, exclusiones, dependencias, tipo de entrega, licencia propuesta, responsable de seguimiento y riesgos conocidos. Si el expediente es incompleto, se devuelve para corrección o se conserva como propuesta no evaluada.

### G1 — Revisión técnica, documental y de fuentes

Verificar referencias, procedencia, versiones, coherencia interna y distinción entre hechos, hipótesis, opiniones, simulaciones y resultados. Identificar afirmaciones sin respaldo, contradicciones, posibles errores, material derivado y límites de la evidencia. No se acepta como prueba suficiente una afirmación generada por IA ni un resumen sin fuentes rastreables.

### G2 — Viabilidad, seguridad, privacidad y licencias

Evaluar viabilidad técnica, recursos, coste, mantenibilidad, compatibilidad, licencias y derechos de uso, privacidad, seguridad, amenazas y posibles efectos sobre personas o sistemas. Identificar controles, mitigaciones, responsable de riesgo y criterio de salida. Los bloqueos críticos impiden avanzar hasta que se resuelvan o una autoridad competente documente una excepción admisible.

### G3 — Reproducción controlada

Cuando sea aplicable, reproducir el procedimiento en un entorno aislado y no productivo, con dependencias fijadas, datos sintéticos o autorizados, instrucciones repetibles y criterios de aceptación definidos antes de ejecutar. Registrar commit o hash del artefacto, configuración, entorno, comandos, logs relevantes, resultado esperado y obtenido, desviaciones y limitaciones. Un resultado no reproducible queda como **no verificado**, no como éxito.

### G4 — Segunda revisión o auditoría independiente

La evidencia debe ser examinada por una persona distinta de quien propone o implementa, siempre que sea viable. Para criptografía, identidad, permisos, pagos, agentes con capacidad de actuar, datos sensibles, infraestructura crítica o integración ciberfísica se requiere revisión especializada y pruebas específicas de abuso, fallo, recuperación y rollback. Deben declararse conflictos de interés. Una revisión comunitaria no se debe etiquetar como revisión académica por pares si no cumple ese proceso.

### G5 — Decisión formal previa a la implementación

Un responsable autorizado registra una de estas decisiones: **aprobar para implementación limitada**, **solicitar cambios**, **mantener en investigación**, **rechazar** o **pausar/bloquear**. La decisión debe incluir alcance autorizado, responsable, controles, pruebas requeridas, entorno permitido, criterio de aceptación y reversión. El silencio, la popularidad, el visto bueno de una IA o una demostración visual no equivalen a aprobación.

**No se implementará ni desplegará un cambio por el solo hecho de que haya sido propuesto o revisado.** La integración en la rama principal y el despliegue productivo requieren sus propias aprobaciones y controles de CI/CD, revisión de seguridad y evidencia.

### G6 — Validación posterior y cierre

Después de una implementación autorizada, verificar que el cambio entregado corresponde a lo aprobado y que las pruebas, seguridad, regresiones, observabilidad, recuperación y documentación satisfacen los criterios. Enlazar la evidencia al commit y entorno concretos. Si una puerta falla, detener el avance y revertir conforme al plan aprobado. Registrar el resultado final, riesgos residuales, responsable y fecha de revisión.

## 4. Registro mínimo de auditoría

Cada decisión de revisión debe guardar, como mínimo:

- ID de contribución y de investigación relacionada.
- Autoría declarada, revisores, aprobador y conflictos de interés conocidos.
- Fecha, estado anterior y nuevo estado, decisión y justificación.
- Versión del documento/código, commit o hash del artefacto revisado.
- Entorno, versión de herramientas, pruebas ejecutadas, resultados y enlaces a evidencias.
- Hallazgos, severidad, correcciones, excepciones, riesgos residuales y aceptación responsable.
- Alcance aprobado, límites de acceso, plan de reversión y fecha de próxima revisión.

No guardar secretos, claves privadas, tokens, credenciales ni datos personales innecesarios en el registro. El registro de auditoría debe minimizar datos sensibles, controlar el acceso y preservar la integridad de las evidencias. Un hash o una entrada append-only no demuestra por sí solo que el hecho original sea verdadero.

## 5. Reglas de seguridad y separación de funciones

1. **Fail closed:** si falta autorización, evidencia crítica o una revisión requerida, no avanzar al siguiente estado.
2. **Mínimo privilegio:** las personas revisoras no reciben credenciales productivas por defecto; las pruebas usan entornos y datos controlados.
3. **Separación de funciones:** separar, cuando sea viable, autoría, implementación, aprobación y revisión independiente.
4. **Sin acciones externas no autorizadas:** ninguna propuesta puede autorizar escaneo, explotación, modificación de sistemas ajenos, acceso a cuentas, envío de mensajes o ejecución sobre infraestructura de terceros.
5. **Sin secretos en entregas:** revisar dependencias, archivos, logs y commits para detectar credenciales, llaves, datos privados y material con derechos restringidos.
6. **IA sin autoridad autónoma:** un sistema de IA puede resumir, señalar riesgos o proponer pruebas; no puede aprobar su propio cambio ni conceder permisos.
7. **Criptografía y PQC:** distinguir explícitamente mocks, algoritmos clásicos y algoritmos poscuánticos implementados mediante proveedores mantenidos y pruebas verificables.
8. **Investigación cuántica:** los resultados de simulador deben etiquetarse como simulación. No atribuir uso de hardware real sin backend, identificador de trabajo y evidencia verificable.
9. **Sistemas ciberfísicos:** no conectar ni accionar equipo físico en una fase exploratoria sin evaluación de peligros, autorización del propietario, controles independientes y plan de parada segura.
10. **Cambios de alto impacto:** requieren aprobación explícita, pruebas de abuso y recuperación, supervisión y un plan de rollback antes de cualquier despliegue.

## 6. Estados de madurez

- **Propuesta:** pregunta o enfoque sugerido; no implica código.
- **En investigación:** se están reuniendo fuentes, hipótesis o requisitos.
- **En revisión:** expediente en evaluación; no aprobado para implementación.
- **Implementación parcial:** existe código o prototipo, con alcance delimitado.
- **En validación:** pruebas definidas y evidencia identificable; resultado aún no aceptado.
- **Reproducida:** una persona distinta ha repetido el procedimiento y ha documentado el resultado.
- **Aprobada para implementación limitada:** autorización explícita con alcance y controles; no significa producción.
- **Verificada en entorno identificado:** evidencia válida para un entorno, commit y configuración concretos; no generalizar a otros entornos.
- **Pausada / bloqueada:** falta un recurso, control, permiso o evidencia crítica.
- **Rechazada:** la contribución no cumple los criterios declarados; registrar razones y posible vía de revisión.
- **Cerrada con resultado:** se documentan conclusión, límites y razones de cierre; no equivale necesariamente a éxito.

No se usará el término **certificada** salvo que se identifique un esquema competente, su alcance y una evidencia verificable. No se afirmará **producción** sin identificar despliegue, versión y pruebas operativas pertinentes. La revisión reduce riesgos y mejora la calidad, pero no garantiza la corrección absoluta de un resultado.

## 7. Protocolo de colaboración comunitaria

1. **Pregunta y alcance:** indicar qué afirmación se quiere evaluar y qué queda fuera.
2. **Estado de madurez:** separar propuesta, implementación, prueba, despliegue y verificación productiva.
3. **Fuentes y procedencia:** enlazar código, documentos, publicaciones, versiones, commits y fecha de consulta cuando existan.
4. **Método reproducible:** especificar entorno, versiones, entradas, pasos, resultados y criterios de aceptación.
5. **Limitaciones y resultados negativos:** registrar fallos, incertidumbre, resultados no concluyentes y evidencia ausente.
6. **Seguridad y privacidad:** no publicar secretos, claves privadas, credenciales, datos personales innecesarios ni información de terceros sin autorización.
7. **Revisión comunitaria:** diferenciar comentario, revisión técnica, reproducción independiente y revisión académica formal.
8. **Atribución y licencia:** acordar autoría, contribuciones, licencia y permisos antes de reutilizar o redistribuir materiales.
9. **Cambios de estado:** toda transición debe indicar evidencia nueva, responsable de revisión y fecha.

## 8. Condiciones operativas y límites

Las líneas públicas son una invitación editorial, no una convocatoria con financiación garantizada ni promesa de publicación. El portal de propuestas puede requerir autenticación y moderación; este registro no afirma que exista un foro público de comentarios en tiempo real. La política descrita solo será una garantía operativa después de su adopción formal, asignación de responsables, implementación del flujo de revisión y conservación de evidencias. No afirmar que cada contribución ha sido auditada hasta que exista un registro verificable de la revisión correspondiente.

## 9. Próxima revisión

Por cada línea, completar fuente canónica, repositorio y commit aplicables, responsable, riesgos, criterio de aceptación, revisores, fecha de revisión y estado de acceso a materiales. Si un dato no está verificado, debe permanecer explícitamente pendiente.

## 7. Registro estructurado y validación automatizada

El contrato ejecutable de expediente está documentado en [review-record-contract.md](./review-record-contract.md), con plantilla en [review-record-template.json](./review-record-template.json) y validador en scripts/validate-research-review.mjs. La suite tests/research-review-validator.test.mjs comprueba, entre otros casos, que no se apruebe una implementación sin revisión independiente, evidencia rastreable, declaración de conflictos, SHA completo y plan de reversión.

La aprobación previa exige resolver G0–G5. G6 es una puerta posterior a la implementación y debe quedar aprobada antes de declarar la contribución validada. La plantilla es deliberadamente una propuesta sin aprobar. El workflow .github/workflows/research-review-contract.yml ejecuta validación estructural y pruebas específicas; esto no sustituye la protección de ramas, la revisión humana ni un almacén de auditoría resistente a modificaciones.

**Límite actual:** el validador comprueba consistencia del expediente, no la veracidad de sus enlaces ni la competencia de las personas revisoras. No debe describirse como una cola de revisión operativa, base inmutable o autorización automática de despliegue.
