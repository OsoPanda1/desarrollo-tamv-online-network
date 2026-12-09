# Seguridad — ANUBIS SENTINEL

Esta carpeta contiene especificaciones defensivas versionadas. La documentación distingue contratos propuestos de código, pruebas, integración y despliegue observados.

- [Blueprint de defensa verificable](anubis-sentinel-defense-blueprint-v1.md): arquitectura, diagramas Mermaid/UML, modelo de amenazas, auditoría del prototipo React, runbooks, criterios de aceptación y límites de uso.
- [Contrato OpenAPI propuesto](openapi-anubis-sentinel-v1.yaml): API de eventos, hallazgos, casos, propuestas de respuesta, aprobaciones y auditoría.
- [Núcleo de política defensiva](../../lib/security/anubis-policy.ts): evaluador puro, determinista y fail-closed; no ejecuta acciones ni concede autorización por sí mismo.
- [Pruebas de política defensiva](../../tests/anubis-policy.test.mjs): cobertura de allowlist, target autorizado, kill switch, aprobación independiente, quorum P3 y modos sólo observación/recomendación.

**Estado de ambos artefactos:** especificación. Las rutas del contrato no se consideran implementadas por su sola presencia. La respuesta autónoma se limita a activos propios autorizados, playbooks allowlisted, límites de impacto, registro de auditoría y rollback; no se diseñan contraataques ofensivos contra terceros.
