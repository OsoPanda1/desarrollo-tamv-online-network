# Ledger híbrido de evidencia TTS — piloto local

**Corte:** 2026-12-05. **Versión del contrato:** `0.2.0`. **Referencia Python:** `0.1.0`
en `tamv-msr/tts/`. **Implementación ejecutable en el sitio:** `lib/tts-ledger/`
(TypeScript) con ruta interna `/api/v1/tts-ledger/*`.

Este documento describe un piloto local de registro de evidencia para el módulo TTS de
Isabella Cero. No es producción, no es una red distribuida, no tiene consenso, no custodia
claves y no ha sido auditado externamente. No cambia el marcador de readiness del
repositorio.

## Estado epistémico

| Clasificación | Qué incluye |
|---|---|
| **Verificado localmente** | 52 pruebas Python y 12 pruebas Node; paridad byte a byte Python↔TypeScript en canonicalización, claves Ed25519, Merkle, bloque y cadena mediante vectores de conformidad; cadena de dos ramas; Merkle con pruebas de inclusión; firmas Ed25519 con umbral; rechazo con menos de `t` firmas; firmante ajeno; firma repetida; detección de 50/50 manipulaciones; export/import JSON verificado; API interna fail-closed sin token (503) y sin autorización (401). |
| **Declarado por el titular** | La política `isabella-tts-gate:v1` y la fuente `owner-confirmed`. La alerta TIME UP al correo organizacional. La marca y el eslogan. |
| **Desconocido / no medido** | Comportamiento en red, consenso, disponibilidad, latencia entre nodos, resistencia a colusión, seguridad de la custodia de claves, tasa de falsos positivos. |
| **Ausente** | Persistencia durable, backup, replicación, rotación/revocación de claves, HSM, anclaje externo, testigos independientes, auditoría criptográfica externa, motor TTS real, envío de alertas, parámetros `lang`/`rate`/`pitch`, umbrales TIME UP, decisión de retención A/B, Docker construido. |

## Arquitectura

```text
Registro TTS
  └─ EvidenceRecord (solo metadatos + textHash)
       ├─ Rama A: payload canónico → cadena SHA-256 (md_a) + Merkle
       └─ Rama B: política vigente y fuente → cadena SHA-256 (md_b)
            └─ hybrid_hash = H(TAG_BIND || md_a || md_b || merkle_root ||
                               prev_hash || index || timestamp_ms)
                 └─ firmas Ed25519; bloque aceptado solo si firmas válidas ≥ t
```

El diagrama de flujo está en [`diagrama_flujo.png`](diagrama_flujo.png) y también dentro
del PDF final.

## Contrato de la rama A

Campos admitidos, en este contrato exacto:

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
- `reason` y `quarantine` son códigos sin espacios; no se acepta texto libre.
- `textHash` es SHA-256 hexadecimal en minúsculas de 64 caracteres.
- Cualquier campo adicional (`text`, `transcript`, `audio`, etc.) se descarta y **no** se
  ancla. El módulo no puede demostrar que el hash corresponde al audio si el productor de
  la evidencia miente.
- El payload de un bloque no puede estar vacío.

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

`asset_capability` se fuerza a `NONE`. `rules_source` se fuerza a `owner-confirmed` en este
piloto: es una declaración del titular, no una verificación independiente. La retención
sigue pendiente de decisión entre las opciones A y B.

## Merkle y compromiso

- Hoja: `SHA-256(0x00 || valor)`.
- Nodo: `SHA-256(0x01 || izquierda || derecha)`.
- Un nodo impar asciende sin duplicarse.
- Árbol vacío: `SHA-256("TAMV:TTS:EMPTY-MERKLE:v1")`.

La prueba de inclusión demuestra que un registro está en el conjunto comprometido por
`merkle_root`; no demuestra que el registro sea verdadero, lícito o autorizado.

## Umbral de firmas

- Solo cuentan firmas Ed25519 válidas.
- Solo cuentan firmas de validadores autorizados.
- Una firma repetida del mismo firmante cuenta una sola vez.
- Un firmante ajeno al conjunto no cuenta.
- Si el número de firmas válidas es menor que `t`, el bloque se rechaza y **no** se agrega
  (`fail-closed`).

No hay consenso, finalidad, resolución de bifurcaciones ni coerción resistente. La firma
prueba posesión de una clave en el momento de firmar, no identidad legal ni custodia.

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

`stress` acepta `--blocks`, `--items`, `--validators`, `--threshold`, `--tamper`, `--seed`,
`--json` y `--out`.

Además, los vectores de conformidad se comprueban con:

```bash
python tamv-msr/tts/tools/build_vectors.py --check
```

## Implementación TypeScript y API interna

`lib/tts-ledger/` es un port byte-compatible del módulo Python:

- `canonical.ts`: JSON canónico restringido y `u64`/`lp`.
- `merkle.ts`: hoja `0x00`, nodo `0x01`, nodo impar que asciende.
- `keys.ts`: Ed25519 desde semilla de 32 bytes.
- `chain.ts`: ramas A/B, compromiso híbrido, umbral y export/import.
- `bridge.ts`: contrato `EvidenceRecord`, `PolicyState` y `EvidenceAnchor`.
- `api.ts`: API HTTP interna sin estado.

La paridad no se declara: se prueba contra
[`vectors/conformance.json`](vectors/conformance.json), generado por
`tamv-msr/tts/tools/build_vectors.py`. Si cualquiera de las dos implementaciones cambia,
`npm run tts:ledger:test`, `python -m pytest` o `build_vectors.py --check` fallan.

### Endpoints internos

Ruta: `/api/v1/tts-ledger/*`. Requiere `Authorization: Bearer <TAMV_INTERNAL_API_TOKEN>`.

| Método | Ruta | Función |
|---|---|---|
| `GET` | `manifest` | Declara esquema, política, capacidades y límites. |
| `POST` | `validate` | Canonicaliza un registro y descarta texto/audio/transcripción. |
| `POST` | `verify` | Verifica una cadena exportada, sus firmas y su umbral. |
| `POST` | `prove` | Genera una prueba de inclusión Merkle sobre un bloque. |
| `POST` | `verify-proof` | Comprueba una prueba de inclusión. |

La API es **verify-only**: no firma, no custodia claves y no persiste. El anclaje firmado
sigue ocurriendo en el módulo Python local. Sin token configurado responde `503`; con token
inválido responde `401`; el cuerpo JSON está limitado a 1 MiB.

### Demostración local

```bash
npm run tts:ledger:demo
npm run tts:ledger:test
```

`tts:ledger:demo` genera claves efímeras, ancla cinco registros sintéticos, exporta e
importa la cadena, verifica el umbral y produce una prueba de inclusión. No usa secretos del
entorno ni escribe claves privadas.

## Medición de este corte

Archivo: [`measurements.json`](measurements.json). Comando exacto:

```bash
python -m tts_ledger stress --blocks 60 --items 50 \
  --validators 5 --threshold 3 --tamper 50 --json \
  --out ../../docs/specs/tts-hybrid-ledger/measurements.json
```

Resultados de **una sola ejecución en un solo equipo** (Windows 11, Python 3.12.10,
AMD64, Intel64 Family 6 Model 190, 4 CPU):

| Medida | Resultado |
|---|---|
| Registros anclados | 3 000 |
| Bloques | 60 |
| Tiempo total | 0,316337 s |
| Registros por segundo | 9 483,56 |
| Latencia media por bloque | 1,7684 ms |
| Latencia p95 | 2,3136 ms |
| Latencia máxima | 3,4474 ms |
| Verificación completa de la cadena | 0,067822 s |
| Manipulaciones detectadas | 50/50 |
| Rechazo con menos de `t` firmas | Sí (3/3 casos) |
| Firmante ajeno rechazado | Sí |
| Firma repetida cuenta una vez | Sí |
| Prueba Merkle válida | Sí |
| Prueba Merkle alterada rechazada | Sí |

El borrador anterior reportaba 0,06 s, 53 800 registros/s, 0,62 ms y 50/50. Esas cifras no
se reprodujeron en este equipo y **no se copian** como si fueran de este corte. Los
registros son sintéticos; no se midió red, consenso, replicación ni disponibilidad.

## Docker

```bash
docker build -t tts-ledger .
docker run --rm tts-ledger
docker build --target test -t tts-ledger-test .
docker run --rm tts-ledger-test
```

El `Dockerfile` usa `python:3.12-slim`, instala dependencias antes de copiar el código y
ejecuta como usuario sin privilegios `ttsledger` (uid 10001). **En este entorno Docker no
está instalado**, por lo que la imagen no se construyó ni se ejecutó. El contenedor queda
como artefacto no verificado.

## Pruebas

```bash
cd tamv-msr/tts
python -m pytest -q
# 52 passed

cd ../..
npm run tts:ledger:test
# 12 passed
```

La suite Python cubre cadena válida, umbral, firmante ajeno, firma repetida, alteración de
payload/estado/firma/hash/cabeza, separación de dominios, pruebas Merkle pares e impares,
export/import, canonicalización, contrato del puente TTS, CLI y vectores de conformidad. La
suite Node vuelve a ejecutar los mismos vectores desde TypeScript y cubre la API interna.

## Límites y no-propiedades

- La prueba Merkle demuestra inclusión, no verdad, licitud ni autorización.
- La firma demuestra posesión de clave, no identidad legal ni ausencia de coerción.
- El umbral no equivale a consenso distribuido ni a finalidad.
- La marca de tiempo es local; no es una fuente de tiempo confiable.
- El operador que controla el proceso puede reescribir su copia; sin checkpoint externo no
  hay detección.
- No hay persistencia durable, backup, replicación ni testigos independientes.
- No hay rotación/revocación de claves, HSM ni ceremonia de custodia.
- No hay anclaje EVM/Polygon, RFC 3161 ni auditoría criptográfica externa.
- No hay motor TTS, audio, FFT real ni envío de alertas en este módulo.
- Faltan `lang`, `rate`, `pitch` y umbrales TIME UP; la retención A/B sigue pendiente.
- No existen resultados de piloto con usuarios reales ni KPIs medidos.

## Fronteras de integración

Este módulo es independiente de:

- `lib/msr/v2/` (recibos y checkpoints MSR v2 en TypeScript),
- `tamv-msr/msr/` (nodo MSR piloto en Python, SHA3-256 y Ed25519 + ML-DSA-65),
- `lib/isabella/` y `services/isabella/` (Isabella local y runtime Terminus).

La implementación TypeScript comparte contratos con Python, pero no se mezcla con
`lib/msr/v2/`, `tamv-msr/msr/`, `lib/isabella/` ni `services/isabella/`. La ruta
`/api/v1/tts-ledger/*` es privada, requiere el token interno y no se anuncia como API
pública. No hay rate limit propio ni telemetría; ambos quedan pendientes antes de cualquier
exposición externa. El runtime desplegado no está verificado para este corte.

## Artefactos

- `docs/specs/tts-hybrid-ledger/README.md`: este contrato.
- `docs/specs/tts-hybrid-ledger/measurements.json`: medición reproducible.
- `docs/specs/tts-hybrid-ledger/vectors/conformance.json`: vectores Python↔TypeScript.
- `docs/specs/tts-hybrid-ledger/diagrama_flujo.png`: diagrama de flujo.
- `docs/specs/tts-hybrid-ledger/TAMV_MSR_Isabella_Documento_Final.pdf`: documento final.
- `tamv-msr/tts/README.md`: guía operativa del módulo Python.
- `lib/tts-ledger/`: implementación TypeScript.
- `app/api/v1/tts-ledger/[...path]/route.ts`: ruta interna.
- `tests/tts-ledger.test.mjs`: pruebas Node.
