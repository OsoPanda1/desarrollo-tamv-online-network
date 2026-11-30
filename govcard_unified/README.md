# govcard_unified

**Tarjeta de Gobernanza Unificada · motor de políticas previo al efecto · libro mayor encadenado · recibos verificables offline**

`govcard_unified` es una librería Python sin dependencias de runtime que unifica la estructura declarativa de una *Governance Card* (proyecto, datos, modelo/artefacto, consentimiento, licencias, roles) con controles ejecutables de gobernanza de agentes: posturas, veredictos, evaluación antes de producir efectos, registro encadenado por hash, recibos offline, delegación acotada, clasificación de riesgo, umbrales por dominio, detección de degradación y escaneo estático de configuración.

No es un servicio, no llama a la red, no lee credenciales, no descarga pesos, no ejecuta inferencia y no emite certificaciones.

---

## 1. Descripción general total

Una tarjeta estática describe intenciones; esta librería las vuelve **evaluables**:

- **Declaración**: `UnifiedGovernanceCard` reúne proyecto, datos, modelo, reglas, postura y marcos de referencia.
- **Prevención**: `UnifiedGovernanceEngine.evaluate_before_effect()` decide `ALLOW`, `DENY`, `REQUIRE_APPROVAL` u `HOLD` **antes** de que una herramienta o agente produzca un efecto.
- **Endurecimiento por postura**: `prototype` → `production` → `enterprise`. En `enterprise` la ausencia de regla explícita es `DENY` (fail-closed).
- **Trazabilidad**: cada decisión se escribe en un libro mayor SHA-256 encadenado y produce un recibo con digest de payload, orden de pasos y hash encadenado.
- **Evidencia y lenguaje**: `EvidenceConsistencyGate` y `ClaimGuard` impiden decir “verified/certified/compliant” mientras falte evidencia.
- **Dominios**: umbrales sectoriales (ensayos clínicos, confianza multi-agente, políticas públicas) y monitor de degradación de gobernanza.
- **Canales**: delegación monótona para MCP/A2A/M2M; un delegate nunca recibe más autoridad que su emisor.
- **Salidas**: Markdown tipo Governance Card, JSON y SARIF para hallazgos de configuración.

Los listados de Hugging Face y GitHub citados en el contexto de origen (bigcode/governance-card, conjuntos `clinical-quad-*`, `han-*`, `governance-*`, `africa-synth-governance-*`, recibos y benchmarks) son **descubrimiento de referencias**, no conjuntos adoptados, evaluados, licenciados ni verificados por este paquete.

---

## 2. Estado de validación local

Ejecutado con Python 3.12.10 sobre este árbol:

| Comando | Resultado |
|---|---|
| `python -m pytest -v` | **12 passed** |
| `python demo_end_to_end.py` | salida correcta; ledger íntegro y cadena de recibos válida |

La demo imprime, entre otros: `Decisión 1: DENY`, `Decisión 2: REQUIRE_APPROVAL`, `Ledger íntegro: True`, `Claim permitido: False` con evidencia pendiente. Eso es intencional: demuestra fail-closed y bloqueo de afirmaciones prematuras.

---

## 3. Blueprint total y estructura

```text
govcard_unified/
├── pyproject.toml
├── README.md
├── .gitignore
├── src/
│   └── govcard_unified/
│       ├── __init__.py              # API pública: govern, to_markdown, to_json, ...
│       ├── models.py                # Tarjeta, posturas, veredictos, reglas
│       ├── engine.py                # Evaluación previa al efecto y cola de aprobaciones
│       ├── ledger.py                # SHA-256 encadenado + memoria dual
│       ├── receipts.py              # Recibos offline con orden y cadena verificable
│       ├── identity_delegation.py   # Delegación monótona y canales MCP/A2A/M2M
│       ├── compliance.py            # Riesgo, evidencia y ClaimGuard
│       ├── telemetry_decay.py       # Umbrales por dominio y degradación
│       ├── scanner.py               # Auditoría estática y salida SARIF
│       ├── exporters.py             # Markdown y JSON
│       └── hooks.py                 # Integración tipo PreToolUse
├── tests/
│   └── test_govcard_unified.py      # 6 pruebas
└── demo_end_to_end.py
```

---

## 4. Especificación de la API pública

| Símbolo | Módulo | Propósito |
|---|---|---|
| `UnifiedGovernanceCard` | `models` | Contenedor central: proyecto, datos, modelo, reglas, postura, marcos y metadatos. |
| `GovernancePosture` | `models` | `PROTOTYPE`, `PRODUCTION`, `ENTERPRISE`. |
| `Verdict` | `models` | `ALLOW`, `DENY`, `REQUIRE_APPROVAL`, `HOLD`. |
| `PolicyRule` | `models` | Regla por prefijo de acción, postura mínima, condición y veredicto. |
| `GovernanceLedger` / `DualMemoryLedger` | `ledger` | Cadena de auditoría y separación operativo/archivo. |
| `ReceiptChain` / `ExecutionReceipt` | `receipts` | Recibos verificables offline con control de secuencia. |
| `DelegationGrant` / `ChannelGuard` | `identity_delegation` | Delegación sin escalada y canales M2M. |
| `RegulatoryMapper` / `EvidenceConsistencyGate` / `ClaimGuard` | `compliance` | Triaje de riesgo, evidencia y lenguaje honesto. |
| `DomainTelemetryGate` / `GovernanceDecayMonitor` | `telemetry_decay` | Umbrales sectoriales y degradación de controles. |
| `ConfigAuditScanner` / `AuditFinding` | `scanner` | Escaneo estático y SARIF. |
| `UnifiedGovernanceEngine` / `GovernanceDecision` | `engine` | Núcleo de decisión previo al efecto. |
| `pre_tool_use_hook` / `GovernanceBlockedError` | `hooks` | Bloqueo antes de ejecutar una herramienta. |
| `to_markdown` / `to_json` | `exporters` | Serialización de la tarjeta. |
| `govern(engine, actor, action, ...)` | `__init__` | Entrada rápida: evaluar, registrar y emitir recibo. |

---

## 5. Módulos y responsabilidades

| Módulo | Responsabilidad |
|---|---|
| `models.py` | Esquemas estructurados y normalización de enums; `rule_id` único y `card_id`/`version` no vacíos. |
| `engine.py` | Evalúa reglas por prefijo y postura; default-deny en `enterprise`; encola aprobaciones; escribe el ledger. |
| `ledger.py` | `canonical_json` (claves ordenadas, separadores compactos), `sha256_hex`, cadena con `GENESIS` y verificación de integridad. |
| `receipts.py` | `receipt_hash` excluye el propio hash; detecta ejecución fuera de orden (`DENY_OUT_OF_ORDER`). |
| `identity_delegation.py` | `allowed_scopes ⊆ parent_scopes`; rechaza canales no permitidos y runtime sin atestación. |
| `compliance.py` | Clasifica `high_risk`, `governed_operational` o `minimal_risk` y exige evidence artifacts. |
| `telemetry_decay.py` | Umbrales `max_allowed`/`min_allowed`; alertas por override, excepciones sin revisar y brechas de instrumentación. |
| `scanner.py` | Patrones riesgosos y `allow_unscoped_exec`; exporta SARIF 2.1.0. |
| `exporters.py` | Markdown legible y JSON fiel al dataclass. |
| `hooks.py` | Envuelve un executor y lanza `GovernanceBlockedError` si el veredicto no es `ALLOW`. |

---

## 6. Uso rápido

```python
from govcard_unified import (
    DataGovernance, GovernancePosture, ModelGovernance, PolicyRule,
    ProjectGovernance, UnifiedGovernanceCard, UnifiedGovernanceEngine,
    Verdict, govern,
)

card = UnifiedGovernanceCard(
    card_id="unified-01", version="1.0.0", posture=GovernancePosture.PRODUCTION,
    project=ProjectGovernance(name="Suite gobernada"),
    data=DataGovernance(sources=["Synthetic"]),
    model=ModelGovernance(license="Apache-2.0"),
    rules=[PolicyRule(
        rule_id="R-EXPORT", description="Bloquear exportación sin revisión",
        action_prefix="data.export", verdict=Verdict.DENY,
        condition_key="pii_reviewed", expected_value=False,
    )],
)
engine = UnifiedGovernanceEngine(card)
decision = govern(engine, "agent-1", "data.export.csv", {"pii_reviewed": False}, 0)

assert decision.verdict is Verdict.DENY
assert not decision.allowed
assert engine.ledger.verify_integrity()
assert engine.receipt_chain.verify_chain()
```

---

## 7. Límites no negociables

- **No certificación**: los marcos listados son referencias de triaje, no cumplimiento legal, auditoría externa ni insignia emitida.
- **No firma**: los recibos son verificables offline por SHA-256 y cadena; **no** hay Ed25519, KMS/HSM, marca de tiempo fiable ni no-repudio. `verification["signature"] = "not-integrated"`.
- **No SLSA real**: `build_provenance` en la demo es una etiqueta ilustrativa, no una atestación de build.
- **No PQC efectivo**: no se implementa criptografía post-cuántica.
- **Evidencia local**: el ledger y la cadena detectan manipulación dentro del proceso; no prueban integridad de un sistema distribuido ni sustituyen un depósito externo.
- **Datos**: la librería no incluye datasets clínicos, PII real, pesos ni resultados de inferencia. Los nombres de repositorios del contexto son referencias, no material importado.
- Administrar un `REQUIRE_APPROVAL` o `HOLD` requiere un humano o un sistema externo; esta librería sólo lo registra y lo encola.

---

## 8. Relación con TPVA y LATAMV 2.0 de TAMV

Este paquete es un **puente conceptual**, no una implementación de los sistemas del repositorio principal:

- `ReceiptChain` comparte las reglas de hash canónico de TPVA Fase 1 (`receipt_hash` excluye el propio hash y la firma, claves ordenadas), pero **no** usa el esquema `tpva-receipt/v1` ni emite recibos TPVA válidos.
- `GovernancePosture` y `PolicyRule` pueden inspirar evaluadores de política, pero LATAMV 2.0 sigue siendo una spec con `verifyRuntimeProvenance() = {verified:false, status:"not-integrated"}`.
- No se conecta a la API pública de la app ni a Hugging Face en runtime.

Marca institucional: **TAMV ONLINE NETWORK** (sin renombrar).

---

## 9. Ejecución

```powershell
cd govcard_unified
python -m pip install -e ".[dev]"      # opcional; los tests funcionan sin instalar
python -m pytest -v
python demo_end_to_end.py
```

Requiere Python ≥ 3.10. Sin dependencias de runtime.

---

**Proyecto impulsado con colaboración de tecnología latinoamericana TAMV ONLINE NETWORK Orgullosamente Realmontenses.**
