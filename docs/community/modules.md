# Mapa de módulos comunitarios — declarado, verificado y bloqueado

**Estado:** propuesta operativa. No es un estatuto, no ha sido ratificada por una asamblea y no crea una entidad legal.
**Registro legible por máquina:** [`data/community/modules.json`](../../data/community/modules.json)
**Superficies:** `GET /api/v1/community/modules` y `/comunidad/modulos`
**Verificación:** `npm test` (incluye `tests/community-modules.test.mjs`).

Este documento responde a una pregunta concreta: de todo el diseño comunitario que se ha propuesto (foro con cero respuestas, oficina y creadores, SDK de plugins, voz, IoT, gobernanza documental), **qué existe de verdad en este repositorio, qué sólo está declarado y qué falta para operar**.

---

## 1. Las siete federaciones canónicas

El repositorio ya fijó su mapa en [`docs/architecture/federation-reconciliation.md`](../architecture/federation-reconciliation.md#1-mapa-canónico-del-repositorio) y lo replica en [`data/community/groups.json`](../../data/community/groups.json) y [`services/latido-g/config/federations.json`](../../services/latido-g/config/federations.json).

| Código | Área canónica | ES | EN |
| --- | --- | --- | --- |
| F1 | `hcu-fed-identity-trust` | Identidad y confianza | Identity and trust |
| F2 | `hcu-fed-knowledge-research` | Conocimiento e investigación | Knowledge and research |
| F3 | `hcu-fed-governance-accountability` | Gobernanza y responsabilidad | Governance and accountability |
| F4 | `hcu-fed-artificial-intelligence` | Inteligencia artificial | Artificial intelligence |
| F5 | `hcu-fed-learning-academia` | Aprendizaje y academia | Learning and academia |
| F6 | `hcu-fed-economy-participation` | Economía y participación | Economy and participation |
| F7 | `hcu-fed-place-community` | Territorio y comunidad | Place and community |

### Por qué no se adopta otro mapa F1–F7

Los documentos históricos usan al menos seis mapas distintos y **ninguno coincide con otro**; el repositorio eligió uno por decisión de portado, no porque los documentos lo respalden. Un mapa que asigne “F1 = infraestructura, F2 = IA, F3 = educación…” sería un octavo mapa y contradiría el registro, el roster de LATIDO-G y `CommunityStatus`.

Por eso los módulos declaran **una o varias federaciones canónicas** y no renombran las federaciones. Un módulo es una capacidad; una federación es un ámbito de gobernanza. La relación es muchos-a-muchos:

| Módulo | Federaciones | Motivo |
| --- | --- | --- |
| Gobernanza y documentación | F3, F2 | Política, rendición de cuentas y conocimiento |
| Foro y cero respuestas | F7, F3 | Comunidad y revisión/apelación |
| Espacio de creadores | F6, F5 | Economía, licencias y formación |
| SDK de plugins y voz | F4, F5 | IA auditada y accesibilidad educativa |
| IoT y red territorial | F1, F7 | Confianza/seguridad y territorio |
| HyperCore | F4, F1 | IA y confianza |

---

## 2. Estados permitidos

No se usan porcentajes de avance ni insignias. Sólo cuatro etiquetas:

| Estado | Significado | Qué NO significa |
| --- | --- | --- |
| `implemented-local` | Los archivos citados existen y al menos una prueba citada se ejecutó en la fecha indicada | Despliegue, disponibilidad, certificación o SLA |
| `partial-local` | Una parte funciona localmente y otra está bloqueada; hay evidencia y pruebas parciales | Que lo que falta esté “casi listo” |
| `declared` | Existe diseño y vocabulario, pero no hay código operativo en el árbol | Que exista un servicio |
| `blocked` | Hay trabajo identificable pero falta un requisito externo (persistencia, credenciales, proveedor, clúster) | Que el bloqueo sea culpa de una persona |

**Regla de degradación:** el estado *verificado* que publica el endpoint nunca supera al *declarado*. Si falta un archivo o una prueba, la etiqueta baja automáticamente. No existe una ruta que promueva por presencia de documentación.

---

## 3. Qué existe hoy

| Módulo | Declarado | Evidencia principal | Prueba |
| --- | --- | --- | --- |
| Gobernanza y documentación | `implemented-local` | `GOVERNANCE.md`, `CODEOWNERS`, carta, `groups.json`, `CommunityStatus` | `tests/community-status.test.mjs` |
| Foro y cero respuestas | `partial-local` | `lib/forum/*`, `app/foro`, `lib/community/zero-unanswered.ts` | `tests/forum-policy.test.mjs`, `tests/community-zero-unanswered.test.mjs` |
| Espacio de creadores | `partial-local` | `lib/licensing/monetization.ts`, `lib/licensing/settlement-record.ts` | `tests/licensing-monetization.test.mjs`, `tests/community-settlement-record.test.mjs` |
| SDK de plugins y voz | `declared` | — | — |
| IoT y red territorial | `declared` | — | — |
| HyperCore | `partial-local` | módulo TS, rutas y runtime `.mjs`; manifiesto no aplicable | 10/10 casos `node --test` (2026-12-09) |

HyperCore merece una nota aparte: el runtime `.mjs` se ejecutó localmente con 10 de 10 casos, pero (a) es un runtime de proceso local, no una caché distribuida ni un runtime de modelos; (b) `deploy/k8s/isabella-hypercore-omega.yaml` es un documento Markdown con bloques YAML, no un manifiesto aplicable; (c) el typecheck de `services/isabella` está rojo y el build raíz excluye `services/`. Por eso el estado es `partial-local`, no `implemented-local`.

---

## 4. Cero respuestas: qué calcula y qué no

`lib/community/zero-unanswered.ts` recibe instantáneas de hilos y devuelve un plan determinista:

- un hilo con `replyCount = 0` que superó `slaMinutes` se marca `escalate`;
- si ya tiene `escalatedAt`, queda `hold: already-escalated` (idempotencia);
- si no hay mentor registrado, la decisión queda `assignment: "unassigned"`;
- a partir de 3× el umbral, la severidad es `overdue`.

El planificador **no** envía correo, no crea tickets y no escribe en la base de datos. `forum_topics` no registra federación ni mentor, así que un panel real exige una migración y un roster de personas; hoy no existen. `slaMinutes` es un umbral de evaluación, no un SLA contractual.

## 5. Liquidación 75/25: qué calcula y qué no

`lib/licensing/settlement-record.ts` envuelve `settleSale` y modela un expediente con tres estados:

```text
CALCULATED  →  INSTRUCTED  →  SETTLED
```

- `CALCULATED` exige una venta `marketplace_listing` y un neto positivo para el creador.
- `INSTRUCTED` exige una referencia de proveedor (≥ 8 caracteres) y una fecha no anterior al cálculo.
- `SETTLED` exige referencia de transferencia, importe **exacto** al creador y fecha no anterior a la instrucción.

No existe `SETTLED_DIRECTLY`. Un cálculo no mueve dinero y una instrucción no es una transferencia. El 75 % sólo aplica al neto de una venta procesada por TAMV para una obra original listada en el marketplace; no es una regalía sobre Apache-2.0, CC BY 4.0 u ODbL.

---

## 6. Referencias upstream y licencias

Este repositorio **no incorporó** código de los veinte proyectos citados. Se usan como referencia de diseño. La licencia que declara GitHub (SPDX) el 2026-12-09 es:

| Repositorio | SPDX declarado | Integración |
| --- | --- | --- |
| kubernetes/community | Apache-2.0 | ninguna |
| istio/community | Apache-2.0 | ninguna |
| open-telemetry/community | Apache-2.0 | ninguna |
| tensorflow/community | Apache-2.0 | ninguna |
| GoogleCloudPlatform/community | NOASSERTION | ninguna |
| documize/community | AGPL-3.0 | ninguna |
| codedrinker/community | MIT | ninguna |
| uvdesk/community-skeleton | OSL-3.0 | ninguna |
| github/community | verificación 404 | ninguna |
| ONLYOFFICE/CommunityServer | Apache-2.0 | ninguna |
| malgamves/CommunityWriterPrograms | MIT | ninguna |
| JetBrains/intellij-community | NOASSERTION | ninguna |
| tidbyt/community | Apache-2.0 | ninguna |
| talonhub/community | MIT | ninguna |
| ansible-collections/community.general | GPL-3.0 | ninguna |
| stashapp/CommunityScrapers | AGPL-3.0 | ninguna |
| jetlinks/jetlinks-community | Apache-2.0 | ninguna |
| zabbix/community-templates | MIT | ninguna |
| aws-controllers-k8s/community | Apache-2.0 | ninguna |
| v2fly/domain-list-community | MIT | ninguna |

Advertencias que el registro impone:

- Una licencia copyleft (`AGPL-3.0`, `GPL-3.0`, `OSL-3.0`) **no puede** declararse incorporada; el validador lo rechaza.
- `NOASSERTION` y una verificación 404 no son licencias verificadas; no habilitan copiar.
- El SPDX de GitHub es una comprobación automática, no un dictamen de compatibilidad. Antes de incorporar cualquier archivo hace falta revisar su `LICENSE`, sus dependencias y el efecto sobre la licencia del servicio que lo recibe.
- “20/20 integrados” no aparece en este repositorio: citar un repositorio en una tabla no es integrarlo.

---

## 7. Cómo se promueve un módulo

1. Añadir el código y sus pruebas al árbol, con la licencia de cada archivo identificada.
2. Registrar la ruta real en `evidence` y la prueba en `tests`, con `testedAt` no anterior a la última ejecución.
3. Ejecutar `npm test` y el typecheck que corresponda; si el servicio tiene typecheck propio, no ocultarlo.
4. Mantener `notIncluded` con lo que sigue faltando. Un módulo sin límites declarados es un módulo sin revisión.
5. Si falta persistencia, credenciales, proveedor o clúster, el estado sigue siendo `partial-local` o `declared` y el bloqueo se escribe en `blockedBy`.

El validador rechaza frases prohibidas (`20/20`, `openAireCertified`, `SETTLED_DIRECTLY`, `SLA garantizado`, `production-ready`, entre otras) porque ninguna tiene artefacto que la respalde.

---

## 8. Lo que este mapa no prueba

- No prueba despliegue, disponibilidad ni recuperación ante fallos.
- No prueba revisión independiente: el repositorio tiene un solo titular con permisos de escritura.
- No prueba que CI remoto esté verde; GitHub Actions está bloqueado por facturación.
- No prueba compatibilidad legal de las licencias upstream.
- No crea federaciones, SIGs, entidades legales ni obligaciones de pago.

Ver también: [Estado verificable de la comunidad](status.md), [Carta de gobernanza](governance-charter.md) y [Modelo de monetización](../legal/MONETIZATION-MODEL.md).
