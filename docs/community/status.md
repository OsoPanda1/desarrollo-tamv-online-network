# Estado de la comunidad — modelo y límites

**Estado:** implementado en código y verificado localmente. No está desplegado en producción ni validado por terceros.

**Superficies:**

- `GET /api/v1/community/status` — JSON legible por máquina.
- `/comunidad/estado` — página con la misma información.
- `lib/community/status.ts` — lógica pura de construcción de condiciones.
- `lib/community/probe.ts` — sondas de artefactos, configuración y runtime.
- `data/community/groups.json` — siete grupos mapeados a las siete federaciones canónicas.

## 1. Por qué no se usa `ComponentStatus`

`ComponentStatus` y `ComponentStatusList` fueron deprecados en Kubernetes v1.19 y retirados en v1.20. No son un mecanismo vigente de validación ni un estándar para describir salud de componentes.

Este repositorio **no** implementa esa API ni la presenta como fuente de verdad. Lo que adopta es la semántica de `conditions`:

| Campo | Uso en TAMV |
| --- | --- |
| `type` | `ArtifactPresent`, `ConfigurationValid`, `RuntimeReachable`, `HumanRatified` |
| `status` | `True`, `False`, `Unknown` |
| `reason` | Identificador corto y estable (`ArtifactPresentConfirmed`, etc.) |
| `message` | Qué se observó y qué **no** prueba |
| `lastTransitionTime` | Instante de generación (no se persiste historial) |

El `apiVersion` propio es `community.tamv.online/v1alpha1` y el `kind` es `CommunityStatus`. No se declara compatibilidad con la API de Kubernetes.

## 2. Regla epistémica

1. Una condición sólo es `True` cuando la sonda que la produce lo demuestra.
2. La ausencia de sonda se reporta como `Unknown`, nunca como saludable.
3. `HumanRatified` permanece `Unknown` hasta que exista un registro de decisión firmado y versionado.
4. `assessedState` es `operational` sólo si `RuntimeReachable` es `True` y ninguna condición es `False`.
5. Cualquier condición `False` marca el componente como `degraded`.

## 3. Sondas actuales

| Condición | Sonda | Alcance real |
| --- | --- | --- |
| `ArtifactPresent` | `existsSync` sobre `evidenceRefs` del grupo | Presencia de archivos en el árbol desplegado; no prueba contenido ni vigencia. |
| `ConfigurationValid` | `existsSync` de `GOVERNANCE.md`, `.github/CODEOWNERS` y la carta | Existencia de documentos; no prueba ratificación ni revisión independiente. |
| `RuntimeReachable` | `probeDatabaseReadiness` (SELECT 1) sólo para el grupo de territorio/comunidad | La base de datos respondió; no prueba contenido, permisos, moderación ni el foro completo. Los demás grupos no tienen sonda y quedan `Unknown`. |
| `HumanRatified` | Ninguna; siempre `null` | No existe registro firmado de ratificación. |

## 4. Límites declarados

- El estado no es certificación, auditoría externa, SLA ni autorización de producción.
- La página y el endpoint pueden devolver estados distintos si se consultan en momentos distintos; `generatedAt` es el único instante de referencia.
- No se persiste historial de transiciones: `lastTransitionTime` es el instante de generación.
- El endpoint usa `enforcePublicRateLimit`; en producción, sin base de datos y sin `TAMV_RATE_LIMIT_SALT` válido, responde `503` por diseño.
- Definir los siete grupos no crea órganos ratificados ni una entidad legal. La autoridad de decisión es `proposal-only` hasta que exista un registro firmado.

## 5. Pruebas

`tests/community-status.test.mjs` verifica:

- el orden y la identidad de los siete grupos contra `services/latido-g/config/federations.json`;
- que una señal ausente se reporte como `Unknown`;
- que `HumanRatified` no pueda ser `True` sin señal;
- que `assessedState` derive correctamente de las condiciones;
- que el endpoint y la página no usen `ComponentStatus` como API vigente.

`npm test`, `npm run typecheck` y `npm run build` se ejecutan localmente. CI remoto bloqueado por facturación no se reporta como verde.
