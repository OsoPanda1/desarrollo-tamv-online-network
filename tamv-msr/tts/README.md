# Ledger híbrido de evidencia TTS — piloto local 0.1.0

Módulo Python del piloto MSR para anclar evidencia del módulo TTS de Isabella Cero.
Implementa una cadena de dos ramas, un árbol Merkle SHA-256, un compromiso híbrido
y firmas Ed25519 con umbral `t`-de-`n`.

**Estado:** piloto local en memoria, con pruebas y export JSON verificable. No es
producción, no es una red distribuida, no tiene consenso, no custodia claves, no
está auditado externamente y no debe usarse con valor real.

Este módulo Python es la referencia del contrato. El sitio Next.js incluye un port
byte-compatible en `lib/tts-ledger/` (TypeScript) y la ruta interna
`/api/v1/tts-ledger/*`. Ambos se comprueban con los mismos vectores:
`python tamv-msr/tts/tools/build_vectors.py --check` y `npm run tts:ledger:test`.

## Qué hace

| Capacidad | Estado en 0.1.0 |
|---|---|
| Rama A: payload canónico de evidencia | Sí. Solo metadatos y `textHash`; nunca texto, audio ni transcripción. |
| Rama B: política vigente y fuente | Sí. `rules_source: owner-confirmed` es una declaración del titular, no una verificación independiente. |
| Cadena de hashes por rama | Sí. SHA-256 con etiqueta de dominio, índice, longitud y conteo final. |
| Árbol Merkle y prueba de inclusión | Sí. Hojas `0x00`, nodos `0x01`; el nodo impar asciende sin duplicarse. |
| Compromiso híbrido | Sí. `md_a`, `md_b`, `merkle_root`, `prev_hash`, índice y timestamp en milisegundos. |
| Firmas Ed25519 | Sí. La firma cubre `TAG_SIG || hybrid_hash`. |
| Umbral `t`-de-`n` | Sí. Solo cuentan firmas válidas, distintas y de validadores autorizados; si faltan, el bloque se rechaza. |
| Export/import verificable | Sí. JSON con claves públicas, bloques y cabeza; no contiene claves privadas. |
| Persistencia durable, replicación, consenso | **No.** La cadena vive en memoria; el export es manual. |
| Rotación/revocación de claves, HSM | **No.** |
| Anclaje externo, EVM, testigos independientes | **No.** |
| Motor TTS, audio, FFT real, envío de alertas | **No.** Este módulo solo ancla evidencia; el módulo de voz y TIME UP siguen pendientes. |

## Contrato de la rama A

`EvidenceRecord` acepta exactamente estos campos:

```json
{
  "timestamp": "2026-12-05T12:00:00.000Z",
  "requestId": "req-00000001",
  "actorId": "actor-001",
  "decision": "ALLOW",
  "reason": "POLICY_ALLOW",
  "textHash": "64 caracteres hexadecimales en minúsculas",
  "fftPeakBin": 42,
  "quarantine": ["REVIEW"]
}
```

Reglas:

- `timestamp` es ISO 8601 UTC con `Z`.
- `decision` es `ALLOW` o `DENY`.
- `reason` y `quarantine` son códigos sin espacios, no texto libre.
- `textHash` es SHA-256 hexadecimal en minúsculas; el módulo no puede demostrar
  que el hash corresponde al audio si el productor de la evidencia miente.
- Cualquier campo adicional (`text`, `transcript`, `audio`, etc.) se descarta y
  no se ancla.

## Contrato de la rama B

La política por defecto declara:

```json
{
  "schema": "tamv-tts-policy/v1",
  "policy": "isabella-tts-gate:v1",
  "rules_source": "owner-confirmed",
  "asset_capability": "NONE",
  "alert_recipient": "tamvonlinenetwork@outlook.es",
  "retention": "PENDING_OWNER_DECISION",
  "voice_parameters": "PENDING",
  "time_up_thresholds": "PENDING"
}
```

`asset_capability` se fuerza a `NONE`. La retención sigue pendiente de decisión
del titular entre las opciones A y B. Los parámetros de voz (`lang`, `rate`,
`pitch`) y los umbrales de TIME UP no están definidos.

## Uso

Desde `tamv-msr/tts`:

```bash
python -m pytest -q
python -m tts_ledger demo --out demo-bundle.json
python -m tts_ledger verify demo-bundle.json
python -m tts_ledger prove demo-bundle.json --block 0 --item 0 --verify
python -m tts_ledger stress --blocks 60 --items 50 --validators 5 --threshold 3 --tamper 50
python -m tts_ledger stress --blocks 2 --items 5 --validators 3 --threshold 2 --tamper 5 --json
```

`stress` acepta `--blocks`, `--items`, `--validators`, `--threshold`, `--tamper`,
`--seed`, `--json` y `--out`. Los resultados son de una sola ejecución en un solo
equipo; no miden red, consenso ni disponibilidad.

## Docker

```bash
docker build -t tts-ledger .
docker run --rm tts-ledger
docker build --target test -t tts-ledger-test .
docker run --rm tts-ledger-test
```

El Dockerfile usa `python:3.12-slim`, instala dependencias antes de copiar el
código y ejecuta como usuario sin privilegios `ttsledger` (uid 10001). En el
entorno de este corte Docker no estaba disponible, por lo que la imagen **no se
construyó ni se ejecutó aquí**; el código Python sí se probó localmente.

## Pruebas

La suite cubre cadena válida, umbral, firmante ajeno, firma repetida, alteración
de payload/estado/firma/hash/cabeza, separación de dominios, pruebas Merkle
pares e impares, export/import, canonicalización y el puente TTS.

```bash
python -m pytest -q
# 48 passed
```

## Límites de seguridad

- La prueba Merkle demuestra inclusión en el conjunto comprometido, no que el
  hecho sea verdadero, lícito o autorizado.
- La firma demuestra posesión de una clave en el momento de firmar; no prueba
  identidad legal, custodio de la clave ni ausencia de coerción.
- Un firmante repetido cuenta una sola vez; un firmante fuera del conjunto de
  validadores no cuenta. Si no se alcanza `t`, el bloque se rechaza.
- No hay resolución de bifurcaciones. Dos cadenas válidas con la misma cabeza
  genesis pueden existir; sin testigos externos no se detecta una reescritura.
- No hay persistencia durable ni backup. El export manual no reemplaza una base
  de datos transaccional.
- La política `owner-confirmed` no ha sido auditada ni ratificada por un tercero.
- Falta una auditoría criptográfica externa antes de usar este registro con
  valor real.

## Integración en el repositorio

Este módulo es independiente de:

- `lib/msr/v2/` (recibos MSR v2 en TypeScript),
- `tamv-msr/msr/` (nodo MSR piloto en Python),
- `lib/isabella/` y `services/isabella/` (Isabella local y runtime Terminus).

No hay endpoint HTTP público ni conexión al sitio Next.js en este corte. Si se
expone, necesita autenticación, rate limit, límite de cuerpo, timeout y
telemetría; nada de eso se implementa aquí.

Artefactos de este corte:

- `docs/specs/tts-hybrid-ledger/README.md`: contrato y límites.
- `docs/specs/tts-hybrid-ledger/measurements.json`: medición reproducible.
- `docs/specs/tts-hybrid-ledger/diagrama_flujo.png`: diagrama de flujo.
- `docs/specs/tts-hybrid-ledger/TAMV_MSR_Isabella_Documento_Final.pdf`: documento final.
