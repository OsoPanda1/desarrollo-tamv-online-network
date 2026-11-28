# TAMV — Registro de investigaciones abiertas

**Fecha de apertura editorial:** 2026-11-28  
**Estado general:** abierto a estudio y colaboración; incompleto.  
**Alcance:** agenda de investigación, no certificación ni declaración de producción.

## Principio de publicación

TAMV admite que una línea de investigación se publique antes de completarse cuando el estado real sea explícito. La publicación preserva preguntas, hipótesis, decisiones pendientes y oportunidades de colaboración. No convierte una idea en una implementación, una simulación en un resultado experimental ni una revisión interna en certificación independiente.

**Regla de evidencia:** especificado ≠ implementado ≠ probado ≠ desplegado ≠ verificado en producción.

## Líneas abiertas

| ID | Investigación | Pregunta central | Evidencia pendiente | Estado editorial |
|---|---|---|---|---|
| TAMV-RI-001 | Arquitectura funcional unificada | ¿Qué debe consolidarse en un plano de control modular y qué debe permanecer aislado? | Límites de confianza, contratos, dependencias, pruebas de aceptación reproducibles | Abierta; diseño y validación pendientes |
| TAMV-RI-002 | Quantum Bridge | ¿Cómo aislar workers, autorizar tareas, limitar recursos y etiquetar resultados de simulador frente a hardware real? | Pruebas de aislamiento, permisos, idempotencia, recuperación y semántica de resultados | Abierta; bloqueos críticos identificados, correcciones por validar |
| TAMV-RI-003 | Agilidad criptográfica y PQC | ¿Cómo evaluar estándares poscuánticos reales sin confundir mocks, ECDSA u otros mecanismos clásicos con PQC? | Inventario, proveedor mantenido, vectores de prueba, interoperabilidad, gestión de claves | Abierta; integración PQC no acreditada |
| TAMV-RI-004 | BookPI + TPVA | ¿Cómo demostrar procedencia de eventos y releases, y registrar honestamente aquello que no se pudo verificar? | Esquemas versionados, firma, secuenciación, outbox, idempotencia y recuperación | Abierta; contrato de evidencia por definir y probar |
| TAMV-RI-005 | Isabella + CROWN + SOAR | ¿Cómo separar la propuesta del modelo, la autorización determinista, la aprobación humana y la ejecución acotada? | Matriz de autorización, pruebas multi-tenant, playbooks aprobados, auditoría y rollback | Abierta; arquitectura objetivo, comportamiento productivo no demostrado |
| TAMV-RI-006 | AEGIS-KINETA y seguridad ciberfísica | ¿Qué evidencia y controles independientes se necesitan antes de evaluar cualquier interacción física? | Modelo de peligros, límites de equipo, simulación, HIL y revisión independiente | Exploratoria; no habilitada para control físico |

## Protocolo mínimo de colaboración

1. **Pregunta y alcance:** indicar qué afirmación se quiere evaluar y qué queda fuera.
2. **Estado de madurez:** separar propuesta, implementación, prueba, despliegue y verificación productiva.
3. **Fuentes y procedencia:** enlazar código, documentos, publicaciones, versiones, commits y fecha de consulta cuando existan.
4. **Método reproducible:** especificar entorno, versiones, entradas, pasos, resultados y criterios de aceptación.
5. **Limitaciones y resultados negativos:** registrar fallos, incertidumbre, resultados no concluyentes y evidencia ausente.
6. **Seguridad y privacidad:** no publicar secretos, claves privadas, credenciales, datos personales innecesarios ni información de terceros sin autorización.
7. **Revisión comunitaria:** diferenciar comentario, revisión técnica, reproducción independiente y revisión académica formal.
8. **Atribución y licencia:** acordar autoría, contribuciones, licencia y permisos antes de reutilizar o redistribuir materiales.
9. **Cambios de estado:** toda transición debe indicar evidencia nueva, responsable de revisión y fecha.

## Estados admitidos

- **Propuesta:** pregunta o enfoque sugerido; no implica código.
- **En investigación:** se están reuniendo fuentes, hipótesis o requisitos.
- **Implementación parcial:** existe código o prototipo, con alcance delimitado.
- **En validación:** pruebas definidas y evidencia identificable; resultado aún no aceptado.
- **Reproducida:** una persona distinta ha repetido el procedimiento y ha documentado el resultado.
- **Verificada en entorno identificado:** evidencia válida para un entorno, commit y configuración concretos; no generalizar a otros entornos.
- **Pausada / bloqueada:** falta un recurso, control, permiso o evidencia crítica.
- **Cerrada con resultado:** se documentan conclusión, límites y razones de cierre; no equivale necesariamente a éxito.

No se usará el término **certificada** salvo que se identifique un esquema competente, su alcance y una evidencia verificable. No se afirmará **producción** sin identificar despliegue, versión y pruebas operativas pertinentes.

## Condiciones de participación

Las líneas públicas son una invitación editorial, no una convocatoria con financiación garantizada ni promesa de publicación. El portal de propuestas puede requerir autenticación y moderación; este registro no afirma que exista un foro público de comentarios en tiempo real. Las contribuciones deben realizarse por los canales habilitados y conforme a sus reglas.

## Próxima revisión

El responsable editorial de cada línea debe completar: fuente canónica, repositorio y commit aplicables, responsable, riesgos, criterio de aceptación, fecha de revisión y estado de acceso a los materiales. Si esos campos aún no están verificados, deben permanecer explícitamente como pendientes.
