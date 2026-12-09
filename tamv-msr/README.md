# TAMV MSR · nodo piloto 0.1.0

Registro append-only, firmado y re-ejecutable, basado en el documento `MSR-HYPER-DEF-1.0`
de Edwin Oswaldo Castillo Trejo (Anubis Villaseñor).

**Estado: piloto de un solo nodo.** Sirve para operar un piloto controlado. No es una red
descentralizada, no ha tenido auditoría externa y no debe custodiar valor real.

El reparto del 75 % de este piloto es una regla contable interna sobre créditos TC sin valor real.
No es una regalía legal sobre código Apache-2.0, no es una promesa de pago y no se aplica a la
reutilización de documentación CC BY 4.0. El modelo aplicable a ventas reales está en
[`docs/legal/MONETIZATION-MODEL.md`](../docs/legal/MONETIZATION-MODEL.md) y sólo cubre ventas del
marketplace procesadas por TAMV.

## Qué hace y qué no

| Especificación | En 0.1.0 |
|---|---|
| Células soberanas con reloj de Lamport | Sí |
| ID-NVIDA | Sí: DID derivado de las claves públicas del usuario |
| Firma híbrida | Sí: Ed25519 + ML-DSA-65 (FIPS 204), ambas obligatorias |
| Quantum-Split | Sí como regla del ledger interno del piloto: 75 % al creador sobre el neto registrado. No es dinero real ni una regalía legal |
| Reparación sin borrado | Sí, quórum 2 de 3 del Consejo |
| Congelamiento por Guardianía | Sí |
| BookPI, 7 federaciones, épocas Merkle, pruebas de inclusión | Sí |
| Guard rules | `daily_limit` y `whitelist` (sin multisig) |
| Simulación, explorador, métricas, auditoría independiente | Sí |
| EOCT | **Parcial**: el nodo exige la firma de un evaluador autorizado. No hay motor que calcule el riesgo |
| ZK-STARK, Tamvcrumbs privado | **No.** Solo se guarda un hash. Saldos y movimientos son públicos |
| Consenso BFT, PoLE, Block-STM, multi-nodo | **No** |
| Anclaje en Polygon/Ethereum | **No** (puedes publicar la raíz maestra a mano) |
| AEGIS, Dark Forest, WebSocket, SDK TypeScript, OpenTelemetry | **No** |
| Rust, BLAKE3, RocksDB | Sustituidos por Python, SHA3-256 y SQLite WAL |
| Cifrado en reposo, HSM, rotación y revocación de claves | **No** (claves cifradas con AES-GCM si hay contraseña) |

## Arranque rápido

Requiere Python 3.11 o superior.

```bash
python -m venv .venv && . .venv/bin/activate
pip install -r requirements-dev.txt
pytest -q                 # pruebas funcionales y de ataque
python -m msr.demo        # recorrido completo en un nodo temporal

export MSR_PASSPHRASE='una frase larga y secreta'
python -m msr init --data data       # imprime "chain": guárdalo
python -m msr serve --data data      # http://127.0.0.1:8787
```

## Desplegar con Docker

```bash
cp .env.example .env      # cambia la frase y el dominio
docker compose build
docker compose run --rm msr init --data /data
docker compose up -d                       # solo local, puerto 8787
docker compose --profile public up -d      # con HTTPS (DNS apuntando al servidor, 80 y 443 abiertos)
```

Alternativa sin Docker: `deploy/msr.service` (systemd).

### Obligatorio antes de abrirlo a terceros

1. **Saca las claves de gobierno del servidor.** El nodo solo necesita `keys/node.key`.
   ```bash
   docker compose cp msr:/data/keys ./claves-gobierno
   docker compose run --rm --entrypoint sh msr -c \
     'cd /data/keys && find . -type f ! -name node.key -delete'
   ```
   Reparte cada clave a una persona distinta y borra la copia conjunta. `init` genera todas en
   un solo equipo: para producción hace falta una ceremonia donde cada titular cree la suya.
2. Publica el `chain` (hash de génesis) por un canal distinto al servidor.
3. Pon al menos un **testigo**: otro equipo, de otra persona, que audite cada pocos minutos.
   ```bash
   python -m msr audit --url https://tu-dominio --chain <chain> --checkpoint testigo.json
   ```
   Quien tenga la clave del nodo puede reescribir o truncar el historial. Esto solo se detecta
   contra puntos de control guardados fuera.
4. Respalda a diario: `python -m msr backup --data data backups/$(date +%F)`.

## Uso

Toda escritura va firmada en tu equipo. `MSR_CHAIN` fija la red para la que firmas.

```bash
export MSR_URL=http://127.0.0.1:8787 MSR_CHAIN=<chain> K=data/keys
python -m msr keygen ana.key  && python -m msr register --key ana.key --alias ana
python -m msr keygen beto.key && python -m msr register --key beto.key
python -m msr tx create_cell '{"cell_id":"cell-ana","federation":"IdentityNvida"}'  --key ana.key
python -m msr tx create_cell '{"cell_id":"cell-beto","federation":"IdentityNvida"}' --key beto.key

# Emitir TC: tesorería 2 de 3
python -m msr tx mint '{"cell_id":"cell-ana","amount":5000,"reason":"piloto"}' \
  --key $K/treasury-1.key --key $K/treasury-2.key

# Pago: el evaluador atestigua el riesgo y después paga la usuaria
echo "rastro local" > crumbs.txt; echo "politica v1" > policy.txt
A="--id int-001 --from cell-ana --to cell-beto --amount 1000 --crumbs-file crumbs.txt"
python -m msr attest $A --evaluator-key $K/evaluator-1.key --risk 12 --policy policy.txt > att.json
python -m msr pay $A --attestation att.json --key ana.key

# BookPI: registrar una obra (solo sale su huella) y sellar la época
python -m msr register-work README.md --id obra-001 --key ana.key
python -m msr seal --key $K/operator-1.key

# Reparación ética: Consejo 2 de 3
python -m msr tx reparation '{"intent_id":"int-001","offender_cell_id":"cell-beto","amount":850,"reason":"caso"}' \
  --key $K/council-1.key --key $K/council-2.key

# La reparación congeló cell-beto; la Guardianía puede descongelar (y volver a congelar con `freeze`)
python -m msr tx unfreeze '{"cell_id":"cell-beto","reason":"caso cerrado"}' --key $K/guardian-1.key
```

Prueba de inclusión: `GET /v3/bookpi/verify/<entry_hash>`, guarda la respuesta y ejecuta
`python -m msr verify-proof prueba.json --entry-hash <hash> --master-root <raíz publicada>`.

## API

Las escrituras reciben `{"body":{chain,type,actor,nonce,expires,payload},"signatures":[...]}`
(ver `msr/client.py`).

- Escritura: `POST /v3/tx`, `/v3/identities`, `/v3/msr/{cells,intents,mint,reparation}`,
  `/v3/bookpi/{evidence,seal-epoch}`, `/v3/guard/{rules,freeze,unfreeze,simulate}`
  (`simulate` usa un dominio de firma propio y no puede ejecutarse)
- Lectura: `/v3/info`, `/v3/genesis`, `/v3/identities/{did}`, `/v3/msr/cells[/{id}[/history]]`,
  `/v3/msr/balance/{id}`, `/v3/msr/intents/{id}`, `/v3/bookpi/{anchors,evidence/{id},events/{hash},verify/{hash}}`,
  `/v3/explorer/{ledger,stats,anchors}`, `/health`, `/version`, `/metrics`, `/` (explorador)

`history` devuelve las últimas 100 entradas; `ledger` pagina hasta 200 con `?after=`.

## Decisiones que tomé donde el documento no cierra (revísalas)

- **El 10 % restante** del 85/5/10 va a `cell-infraestructura`.
- **Redondeo:** el Fondo Fénix redondea a favor del creador en el ledger interno. Esto no convierte el piloto en un sistema de pagos ni en una obligación legal de remuneración.
- **Saldo inicial 0.** Los ejemplos `curl` del documento permitían crear células con 1000 TC:
  cualquiera podría imprimir dinero.
- **El riesgo EOCT no lo declara el usuario.** Si lo calcula su propio equipo, puede mentir sobre
  las entradas, incluso con una prueba ZK correcta.
- **Federaciones restringidas:** Cognitive, Governance y Academy solo admiten emisores autorizados.
- **Fondos del sistema** (Fénix, infraestructura) no se pueden gastar en esta versión.

## Puntos del documento a corregir

- §19.2 dice que 3 validadores toleran 1 fallo. En BFT hacen falta 3f+1: **mínimo 4**.
- §4.2 da por hecho que un hash queda fuera del derecho de supresión. Un hash de datos personales
  puede seguir siendo dato personal; consúltalo con un abogado (LFPDPPP / GDPR).
- Registrar una huella prueba que existía al registrarse en este nodo, **no** quién es su autor.
- Antes de operar TC con público, revisa su encaje regulatorio.

## Límites operativos

Un proceso por directorio de datos. El arranque re-verifica todo el historial, así que crece con
él. Las identidades se registran libremente (hay límite de peticiones por IP, no defensa Sybil) y
los identificadores son de quien llega primero. No hay recuperación ni revocación de claves.

Sin licencia asignada: la decide el titular del proyecto.
