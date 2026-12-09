# Gobernanza de TAMV Online Network

**Estado:** propuesta operativa. No es un estatuto legal, no ha sido ratificada por una asamblea y no crea una cooperativa, asociación civil ni sociedad. Cualquier afirmación de gobernanza ratificada o de entidad legal constituida carece de respaldo mientras no exista un registro firmado y publicado.

**Ámbito:** el repositorio `OsoPanda1/desarrollo-tamv-online-network` y los espacios que sus mantenedores administran de forma explícita.

Este documento es la puerta de entrada. La carta comunitaria en [`docs/community/governance-charter.md`](docs/community/governance-charter.md) desarrolla roles, conflictos de interés, conducta, apelaciones y métricas. Si hay conflicto entre este resumen y la carta, prevalece la carta y se corrige este archivo.

## 1. Principios

1. Participación abierta con barreras proporcionales al riesgo; nunca por credenciales académicas innecesarias.
2. Evidencia y razones públicas para decisiones técnicas; privacidad y seguridad para información sensible.
3. Autoría, procedencia, licencia, consentimiento y contexto territorial explícitos.
4. Revisión humana separada de la automatización. Un modelo o bot puede clasificar; no puede aprobar contribuciones, sancionar personas ni convertir un DENY en ALLOW.
5. Ninguna persona obtiene autoridad automática por identidad, antigüedad o reputación.
6. No represalias por desacuerdo de buena fe, crítica metodológica, reporte de error o apelación.

## 2. Roles

Los roles son responsabilidades de proyecto, no títulos, empleos ni membresías legales. La tabla completa está en la carta. En resumen: participante, colaborador/a, revisor/a, mantenedor/a, responsable de área y consejo temporal de revisión.

Una persona puede cubrir varias funciones en una comunidad pequeña, pero no debe ser la única autora, revisora y decisora de una acción de alto impacto. Esa excepción se registra y no se etiqueta como revisión independiente.

## 3. Grupos de trabajo

Los siete grupos se mapean uno a uno con las siete federaciones canónicas de [`docs/architecture/federation-reconciliation.md`](docs/architecture/federation-reconciliation.md) y con el roster de `services/latido-g`. La definición legible por máquina está en [`data/community/groups.json`](data/community/groups.json).

Nombrar un grupo **no** crea un órgano ratificado, una entidad legal ni capacidad operativa. Mientras no exista un registro firmado, la autoridad de decisión es `proposal-only`.

El estado declarado y verificado de cada módulo comunitario, con su evidencia, sus licencias upstream y sus bloqueos, está en [`data/community/modules.json`](data/community/modules.json) y [`docs/community/modules.md`](docs/community/modules.md). Un módulo no se promueve por tener documentación: el estado verificado sólo puede igualar o degradar al declarado.

## 4. Cómo se decide

### Cambio ordinario

Issue con problema y criterio de aceptación → PR enfocado → revisión distinta del autor → checks aplicables → merge por mantenedor autorizado. Si el CI remoto está bloqueado, se registra qué checks se ejecutaron localmente y no se presenta el merge como CI verde.

### RFC o política de alto impacto

Licencias, datos y consentimiento, seguridad, identidad, gobernanza, contratos externos, cambios incompatibles o arquitectura de ejecución requieren una propuesta pública con objetivo, alternativas, alcance/no alcance, personas afectadas, amenazas, licencia, plan de pruebas y rollback. El período de comentarios no es menor a siete días naturales, salvo corrección urgente de seguridad. La decisión se registra como `accepted`, `accepted_with_conditions`, `deferred` o `rejected`, con responsables, revisores, fecha y razones.

No hay votación vinculante por tokens, reacciones ni número de seguidores.

## 5. Revisión y CODEOWNERS

`.github/CODEOWNERS` enruta revisiones; no demuestra revisión independiente. Con un solo titular, el archivo refleja la realidad y la limitación: las áreas sensibles siguen requiriendo revisión humana explícita y no se presentan como auditadas por terceros.

## 6. Estado verificable

`GET /api/v1/community/status` y la página `/comunidad/estado` publican condiciones por grupo con la semántica de `conditions` de Kubernetes, sin usar la API `ComponentStatus` (deprecada en Kubernetes v1.19+). Una condición sólo es `True` cuando la sonda que la produce lo demuestra; la falta de sonda se reporta como `Unknown`, nunca como saludable. `HumanRatified` permanece `Unknown` hasta que exista un registro de decisión firmado.

Ver [`docs/community/status.md`](docs/community/status.md).

## 7. Licencias y dinero

El software original se publica bajo Apache-2.0 y la documentación narrada bajo CC BY 4.0. Ambas licencias permiten reutilización comercial; TAMV no puede cobrar una regalía por esa reutilización ni prometerla. El reparto del 75 % al creador sólo aplica al neto de ventas del marketplace procesadas por TAMV; los servicios y módulos privados se cobran por contrato. Ver [`docs/legal/MONETIZATION-MODEL.md`](docs/legal/MONETIZATION-MODEL.md).

## 8. Enmiendas

Cualquier cambio a este documento requiere un RFC público, revisión independiente cuando exista, decisión del mantenedor con autoridad del repositorio y versión/fecha explícitas. Mientras ese proceso no ocurra, este documento sigue siendo una propuesta y no una política ratificada.
