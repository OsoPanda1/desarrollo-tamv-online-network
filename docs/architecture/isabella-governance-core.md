# Isabella — núcleo de gobernanza verificable

**Estado:** implementación parcial, sin integrar a rutas públicas ni a producción. Probada con `node --test` en el repositorio; no se ha ejecutado `next build` ni el typecheck completo del proyecto en este cambio.

**Código:** `lib/isabella/governance.ts`
**Pruebas:** `tests/isabella-governance.test.mjs` (28 pruebas)

## Implementado

| Pieza | Qué hace | Límite |
| --- | --- | --- |
| `createDecisionRecord` | Valida la entrada y produce un DecisionRecord con hash SHA-256 del payload (no guarda el payload), plan y decisión. | Las firmas quedan como `not_implemented`; `ledgerAnchor` es `null`. |
| `canonicalJson` / `sha256Hex` | Serialización determinista para hashes reproducibles. | — |
| `validatePolicy` | Valida el DSL de políticas descrito en el documento de diseño. | Sin parser YAML; las políticas se pasan como objetos. |
| `evaluateFirewall` | Niveles de degradación 0–3 (allow, consentimiento o redacción, revisión humana, bloqueo y escalamiento). | El nivel 3 solo se alcanza con `block: true` en la política o con `detectorBlock`; `block` es una extensión del diseño, no está en el texto original. |
| Falla cerrada | Confianza ausente o inválida, políticas inválidas o solicitud incompleta producen nivel 2 (revisión humana), nunca nivel 0. | — |
| `explainDecision` | Explicación en tres niveles: resumen, traza técnica y artefactos (hashes). | Es una vista sobre el registro; no hay endpoint `GET /decisions/{id}/explain`. |
| `shouldRollback` | Regla de rollback de experimentos: revierte si la media de las últimas `window` muestras cae más de `maxDrop` por debajo de `baseline`. Con muestras insuficientes no revierte. | Regla simple; no hay gestor de experimentos ni tráfico A/B. |
| `applyPersonaOverride` | Principio de persona única: los overrides de sesión solo cambian `tone` y `verbosity`; `role` y `voiceModel` se rechazan. | No hay API `POST /persona/set` ni persistencia. |

## No implementado (y por qué)

- **Firmas poscuánticas (Dilithium-5, Kyber / mTLS):** requieren una librería criptográfica auditada y su integración con gestión de claves (HSM/KMS). No hay dependencias instaladas ni red en el entorno de desarrollo, y no se simulan firmas.
- **Anclaje en BookPI, ledger, IPFS:** requieren servicios externos y decisiones de custodia. No se publica nada.
- **Federación Fénix e interconexión con otras IAs:** requiere protocolo, consentimiento y auditoría externa.
- **Sincronización de repositorios de GitHub (`GitHubAuthBridge`, `GitHubDataSync`):** lee datos de la cuenta del propietario y los publicaría en un diario. Antes hace falta definir el consentimiento, el alcance (solo repos públicos o también privados) y que nada se publique sin revisión.
- **Knowledge Layer (grafo + vectores), Planner/Executor multi-paso, Meta Learner, dashboards:** dependen de infraestructura (Neo4j/DGraph, vector DB, colas) que el repositorio aún no tiene.
- **Scripts de regresión en Python (`red_neuronal_aleatoria`, `Prueba`) y dataset `car.data`:** no están integrados ni son parte de Isabella; se tratarían como herramienta aislada en otro cambio.

## Reglas que este núcleo respeta

- Consistente con `isabella-native-ml-runtime.md`: no entrena con conversaciones de usuarios y no infiere consentimiento.
- Ningún módulo firma, ancla, publica ni llama a red.
- Ninguna afirmación de cumplimiento regulatorio: el firewall aplica políticas que alguien escribe; no certifica nada.
