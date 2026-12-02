# 05. Matriz de trazabilidad y evidencia

## 5.1 Modelo de trazabilidad

Cada entidad debe poder recorrer la cadena:

**concepto → documento → código → prueba → entorno → evidencia**

Una cadena incompleta no debe presentarse como validación completa.

## 5.2 Matriz principal

| Entidad / afirmación | Fuente interna principal | Código asociado | Prueba/evidencia | Estado máximo sustentado |
|---|---|---|---|---|
| Modelo heptafederado | `docs/architecture/federation-reconciliation.md` | componentes de atlas/sovereign console | contratos de UI | IMPLEMENTADO como modelo documental/visual |
| HCU histórico + perfil federativo | `docs/architecture/hcu-reconciliation.md` | `lib/hcu/model.ts`, `lib/hcu/federation-model.ts`, `data/seed/hcu-graph.json`, `data/seed/hcu-federation-model.json`, `/api/v1/hcu/graph?profile=federations-v1` | `tests/hcu-federation-model.test.mjs` y pruebas HCU | Cobertura de 7 dominios protegida por contratos; parámetros sintéticos, no calibración científica |
| Isabella | `docs/architecture/isabella-native-ml-runtime.md` | `lib/isabella` | tests Isabella | IMPLEMENTADO; producción depende de entorno |
| Isabella Gateway | `docs/development/ai-gateway-coding-agents.md` | `lib/isabella-agent.ts` | contrato de configuración | IMPLEMENTADO en código |
| MSR v2 | `docs/architecture/msr-v2.md` | `lib/msr/v2` | tests MSR | IMPLEMENTADO + validación acotada |
| Checkpoints Merkle | `docs/architecture/msr-v2-transactional-api.md` | `lib/msr/v2/checkpoints.ts` | tests Merkle | VALIDADO por las pruebas disponibles |
| TPVA | `docs/specs/tpva-receipt-v1.md` | `lib/standard`, `lib/evidence` | `tests/tpva-*` | IMPLEMENTADO/VALIDADO según contrato |
| TAMV Pass | `docs/security/TAMV-PASS-ARCHITECTURE.md` | `lib/tamv-pass` + rutas API | tests token/verifier | IMPLEMENTADO; activación depende de configuración |
| Gobernanza agéntica | `docs/governance/agent-governance-notebook.md` | `lib/governance/agent-runtime` | tests de contracts | IMPLEMENTADO en código |
| LATAMV | `docs/governance/latamv-v2-specification.md` | `lib/governance/latamv-v2.ts` | tests policy | IMPLEMENTADO como evaluación local |
| Ecosystem federation | `docs/architecture/ecosystem-federation-v1.md` | `lib/ecosystem` | tests de adaptadores | IMPLEMENTADO como catálogo/adaptador |
| Billing | `docs/production/membership-billing-runbook.md` | `lib/billing` | tests billing | IMPLEMENTADO en código; transacciones reales [NO CONSTA EN FUENTES] |
| Collaboration | `docs/collaboration/*` | `lib/collaboration` | tests OAuth/contract | IMPLEMENTADO; piloto real no demostrado |
| RDM Digital | `docs/architecture/federation-reconciliation.md`, docs de hub | componentes/rutas de proyectos | [NO CONSTA] integración territorial operativa | DECLARADO/CATALOGADO |
| Método 4L | `app/excelencia/page.tsx`, docs colaboración | catálogo externo | [NO CONSTA] acreditación | DECLARADO/CATALOGADO |
| LITLE | `lib/ecosystem/registry.ts`, docs de ecosistema | enlaces/catálogo | integración no verificada | CATALOGUED |
| VETRA | docs de ecosistema institucional | [NO CONSTA] implementación local equivalente | [NO CONSTA] | CATALOGUED/DECLARADO |
| MD-X4 | datos/arquitectura histórica | componentes/documentación | [NO CONSTA] despliegue independiente | DECLARADO/HISTÓRICO |
| C.R.O.W.N. | gobernanza + superficies | componentes de gobernanza | [NO CONSTA] servicio separado | DECLARADO/CONCEPTUAL |
| YUN | gobernanza + material histórico | [NO CONSTA] runtime separado | [NO CONSTA] | CONCEPTUAL/DECLARADO |

## 5.3 Estado del catálogo de integraciones

El registro programático `lib/ecosystem/registry.ts` define:

| Estado | Significado |
|---|---|
| `catalogued` | se documenta el repositorio y su rol |
| `contracted` | existe interfaz versionada y propiedad de datos acordada |
| `adapter_implemented` | existe adaptador de código |
| `verified` | la integración pasó comprobaciones end-to-end registradas |

La enciclopedia conserva estos términos literalmente porque son más precisos que palabras genéricas como “integrado”. [INTERNO]

## 5.4 Evidencia que no debe confundirse

### Digest / hash

Demuestra relación de contenido con una huella.

No demuestra por sí solo:

- autoría;
- autenticidad jurídica;
- calidad;
- momento real de creación;
- aprobación de tercero.

### Firma digital

Demuestra verificación criptográfica frente a una clave pública bajo un modelo de confianza.

No demuestra por sí sola que el contenido sea verdadero.

### Merkle root

Demuestra inclusión/integridad relativa a un conjunto ordenado bajo la construcción concreta.

No equivale a:

- firma;
- timestamp externo;
- anclaje blockchain;
- consenso distribuido.

### CI verde

Demuestra que el check concreto pasó.

No demuestra:

- seguridad absoluta;
- producción;
- funcionamiento externo;
- ausencia de deuda.

### Catálogo

Demuestra que existe un registro descriptivo.

No demuestra conectividad.

## 5.5 Evidence ladder

| Nivel | Evidencia mínima | Lectura |
|---|---|---|
| E0 | mención | idea o referencia |
| E1 | documento | especificación |
| E2 | código | implementación |
| E3 | prueba | validación acotada |
| E4 | integración | comportamiento entre sistemas |
| E5 | despliegue | entorno objetivo verificable |
| E6 | operación | observabilidad/uso sostenido |
| E7 | evaluación externa | revisión independiente |

El repositorio actual contiene múltiples E1–E3 y algunos puentes de E4 en forma de adaptadores, pero no debe etiquetar automáticamente el ecosistema completo como E5–E7.

## 5.6 Registro de contradicciones

### C-01 — Mapa de siete federaciones

**Estado:** RESUELTO SOLO PARA EL REPOSITORIO ACTUAL.

Se adopta el mapa de siete áreas de referencia como canónico del portado, conservando seis mapas históricos incompatibles.

### C-02 — HCU histórico de 6 dominios vs 7 federaciones

**Estado:** PARCIALMENTE RESUELTO, CON ALCANCE DELIMITADO.

La cobertura del mapa canónico de siete federaciones queda implementada para simulación mediante `federations-v1`: 7 dominios, 21 átomos provisionales y 21 relaciones sintéticas en `data/seed/hcu-federation-model.json`. La federación F6 **Economía y participación** ya tiene estructura simulable.

**Sigue ABIERTO:** el mapeo semántico entre los seis dominios históricos de `data/seed/hcu-graph.json` y las siete federaciones. No se ha declarado equivalencia uno a uno ni aplicado ninguna de las dos semillas a la base de datos. Los nuevos valores son hipotéticos y no constituyen calibración empírica.

### C-03 — EOCT

La página de gobernanza registra tres definiciones no reconciliadas.

**Estado:** ABIERTO.

### C-04 — TIME-UP

La página de gobernanza registra dos definiciones no reconciliadas.

**Estado:** ABIERTO.

### C-05 — Integración federada externa

Los repositorios relacionados están catalogados, pero el estado global es `catalogued`.

**Estado:** ABIERTO.

### C-06 — Peso de fuentes tipográficas IBM Plex Sans

Los tres pesos WOFF2 identificados en `WEBINSTITUCIONAL-TAMVONLINE` comparten el mismo blob Git en el corte auditado, mientras CSS los declara como 400/500/600.

**Estado:** ABIERTO; requiere corrección de activos/licencias y validación visual.

[INTERNO, auditoría de saneamiento 2026-12-01]

## 5.7 Validación académica

El corpus Undermind contiene búsquedas completas sobre:

- gobernanza comunitaria;
- procedencia y ciencia abierta;
- seguridad de agentes;
- interoperabilidad federada;
- soberanía digital latinoamericana;
- ética metaverso/Web3;
- licenciamiento híbrido.

Los resultados son útiles para fundamentación, pero cada búsqueda se declara en sus propios registros como síntesis basada en abstracts/metadatos cuando el texto completo no fue leído.

Por ello:

**bibliografía localizada ≠ revisión sistemática final**

