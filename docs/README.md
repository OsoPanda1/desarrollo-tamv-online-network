# Índice canónico de documentación de TAMV

Este índice organiza las fuentes del repositorio. La documentación describe contratos, decisiones, evidencia o planes; **no sustituye la inspección del código, los tests, las migraciones ni la verificación de infraestructura**.

## Jerarquía de autoridad

1. **Comportamiento actual:** código bajo `app/`, `components/`, `lib/`, `scripts/`, `migrations/` y pruebas ejecutables bajo `tests/`.
2. **Contratos técnicos:** especificaciones versionadas, esquemas, OpenAPI y documentos de arquitectura que enlazan a código y pruebas concretas.
3. **Operación y liberación:** procedimientos de `docs/production/`, `docs/database/` y `docs/security/`. El resultado depende del SHA y del entorno; no asumir que un procedimiento se ha ejecutado.
4. **Auditorías fechadas:** cada archivo registra un corte temporal. No tratar capturas antiguas como estado actual; para una decisión de despliegue, revisar la auditoría más reciente y las comprobaciones del commit candidato.
5. **Roadmaps, investigación y estrategia:** objetivos y propuestas, no capacidades implementadas salvo que se señalen pruebas y rutas verificables.

## Enciclopedia de Conocimiento Nativo

La [Enciclopedia de Conocimiento Nativo](encyclopedia/README.md) es la capa consolidada de consulta para usuarios, investigadores y desarrolladores. Mantiene trazabilidad entre fuentes internas, código, pruebas, investigación externa, decisiones de desarrollo y límites de evidencia. La [arquitectura multiuniverso de conocimiento abierto](encyclopedia/16-arquitectura-multiuniverso-conocimiento-abierto.md) convierte la investigación reciente en una propuesta técnica con fases, riesgos y criterios de aceptación. La API pública de conocimiento se documenta en [el índice de la enciclopedia](encyclopedia/README.md) y su contrato está en [API pública de grafo de conocimiento v1](api/public-knowledge-graph-v1.md).

## Entradas principales

- [README y arranque rápido](../README.md): objetivo del repositorio, comandos base y estado declarado.
- [Referencia técnica detallada](overview/technical-reference.md): capítulos completos de arquitectura, módulos, APIs, seguridad, datos y operaciones.
- [Unificación del hub — informe histórico del 23 de noviembre de 2026](history/unificacion-hub-2026-11-23.md): registro del portado, no estado vigente de despliegue.
- [Auditoría de repositorio — corte 1 de diciembre de 2026](audits/repository-audit-2026-12-01.md): hallazgos y gates del corte auditado.
- [Estado integral del repositorio — corte 3 de diciembre de 2026](audits/repository-state-2026-12-03.md): inventario de lo reproducible, implementado y desplegado, con límites explícitos.
- [Preparación para producción](production/readiness-scorecard.md): marcador generado; interpretar con su método y fecha de ejecución.
- [Gates vivos pendientes](production/live-gates-runbook.md): qué falta para pasar de 65 % verificado a 100 % y con qué evidencia.
- [Verificación de despliegue](production/deployment-verification.md): contrato y límites de la evidencia de despliegue.
- [Puertas de liberación de seguridad](security/release-gates.md): requisitos previos para publicación.
- [Contrato TPVA Receipt v1](specs/tpva-receipt-v1.md) y [vectores de prueba](specs/tpva-test-vectors/README.md).
- [MSR v2](architecture/msr-v2.md), [API transaccional](architecture/msr-v2-transactional-api.md) y [verificación HTTP](architecture/msr-v2-http-verification.md).
- [Contrato OpenAPI público](api/openapi-v1-ecosystem.yaml) y [guía rápida de API](api/public-api-quickstart.md).
- [Migraciones de base de datos](database/migrations.md).

## Mapa por área

| Área | Fuente canónica de entrada | Alcance |
|---|---|---|
| Arquitectura y contratos | [architecture/](architecture/) | Módulos, límites, federación, HCU, Isabella y MSR. |
| API pública | [api/](api/) | OpenAPI y guía de consumidores. |
| Identidad y colaboración | [collaboration/](collaboration/) | API, arquitectura, seguridad, operación y piloto. |
| Gobernanza | [governance/](governance/) | Políticas, evolución, decisiones y límites de verificación. |
| Base de datos | [database/migrations.md](database/migrations.md) + `migrations/` | Secuencia inmutable y preflight. |
| Seguridad | [security/](security/) + [SECURITY.md](../SECURITY.md) | Normas, controles y gates. |
| Producción y operación | [production/](production/) y [operations/](operations/) | Readiness, verificación, membresías, secretos y costos. |
| Investigación | [research/](research/) | Inventarios, contratos y preguntas abiertas. |
| Roadmap | [roadmap/](roadmap/) | Expedientes por módulo y cierre por fases. |
| Estrategia institucional | [strategy/](strategy/) y [institutional/](institutional/) | Adopción, legalización, cooperación y evolución. |
| Licencias | [legal/](legal/) y [licensing-status.md](governance/licensing-status.md) | Planes y estado de validación; no reemplazan asesoría jurídica. |
| Evidencia y estándares | [evidence/](evidence/), [specs/](specs/) y [standards/](standards/) | Recibos, esquemas, vectores y contratos. |

## Convenciones de mantenimiento

- Usar `docs/audits/` para auditorías nuevas; `docs/audit/` conserva informes históricos con enlaces heredados. No borrar esos snapshots sin rastrear referencias y mantener su procedencia.
- Un informe fechado debe declarar fecha de corte, rama/SHA, alcance, comandos realmente ejecutados, resultados y limitaciones.
- Nombrar nuevos informes por fecha ISO: `YYYY-MM-DD-descripcion.md`. No sobrescribir auditorías anteriores: actualizarlas destruye la trazabilidad.
- Mantener una única fuente canónica para cada contrato. En los casos donde deba existir un espejo operacional (por ejemplo, un ejemplo publicado en `public/`), documentar cuál es la fuente y añadir una prueba de sincronización.
- No declarar “implementado”, “verificado”, “seguro” ni “en producción” solo porque exista documentación o código. Exigir la prueba correspondiente.
- Para migraciones, no modificar contenido ni repetir números de secuencia; añadir una migración nueva y verificar su estado con un plan ligado a base de datos antes de aplicar.
- No eliminar archivos por heurística de nombres. Confirmar imports, referencias dinámicas, rutas, generación de contenido, tests y uso en producción.

## Duplicados intencionales que deben mantenerse sincronizados

- `.mcp.json` y `.cursor/mcp.json`: configuraciones equivalentes para distintos consumidores; no son una fuente duplicada de lógica de aplicación.
- `examples/standard-declaration.json` y `public/standards/example-declaration.json`: fuente editable y copia publicada. La prueba de contrato debe detectar divergencias.
- Archivos históricos de auditoría: contenido posiblemente parecido, pero cada corte conserva la evidencia y el estado del momento; no fusionar borrando fechas.

