Blueprint, filosofía, métodos, protocolos y manuales de operación y desarrollo. Versión 1.0, 6 de diciembre de 2026. Estado: prototipo funcional probado sobre una tarea de referencia pequeña; NO es un sistema validado a escala ni un reporte de resultados con modelos grandes.


# 0. Estado de las reglas y términos

| Elemento | Estado | Tratamiento |
|---|---|---|
| Invariantes CAPABILITY / AUTHORITY / EXECUTION / EVIDENCE / LEARNING / PRODUCTION (etapas separadas) | Declarado y confirmado por el titular | Implementado; etiqueta owner-confirmed |
| ALLOW = IDENTITY*AUTHORITY*POLICY*EVIDENCE*SAFETY, fail-closed | Declarado y confirmado por el titular | Implementado en Evaluator/allow() |
| TIME UP a tamvonlinenetwork@outlook.es | Declarado y confirmado por el titular | Implementado (conector; envío real requiere backend/SMTP del titular) |
| Sin capacidad sobre activos del usuario | Declarado y confirmado por el titular | asset_capability=NONE en la política |
| Triple capa encriptada de TAMV | No especificada en este chat | Interpretación propuesta (AEAD + envoltura X25519/HKDF + firma Ed25519); requiere la especificación real |
| Sistema heptafederado (7) | Definido por el mapa canónico del repositorio (`docs/architecture/federation-reconciliation.md` §1) y materializado en `config/federations.json` | Roster de 7 federaciones implementado; el motor exige al menos un validador activo por federación y falla cerrado si alguna queda vacía. No implica siete redes independientes desplegadas |
| Hyper Core Turbo | No definido en este chat | No se afirma ninguna velocidad; se miden palancas concretas (sección 6) |


# 1. Filosofía y principios

- Aprender no es poder: lo que aprende (sandbox) nunca escribe en producción; promover exige evidencia, firma por quórum y aprobación humana.
- Fail-closed: cualquier factor en 0, excepción, quórum insuficiente o reproducción que no coincide termina en DENY y en alerta TIME UP.
- Reparable sin borrar: la reversión es una transacción nueva que referencia el hash anterior.
- Reproducible por diseño: cada paso se guarda como (semilla, paso, escalar) y puede re-ejecutarse bit a bit.
- Honestidad técnica: lo medido se reporta con sus límites; lo no definido queda en cuarentena.


# 2. Blueprint de capas


![arquitectura](diagrama_latido_g.png)

| Capa | Módulo | Función |
|---|---|---|
| LEARNING | zo_c8.py | Base congelada + adaptador int8 por bloque; señal de orden cero; redondeo estocástico y decaimiento |
| EVIDENCE | governance.Evaluator | Replay, pérdida de validación, saturación, deriva (canary) |
| POLICY/SAFETY/AUTHORITY | governance.allow | Producto de cinco factores calculados fuera del aprendiz |
| Cifrado | envelope.py | Sobre de tres capas: AEAD, envoltura de clave, firma |
| Ledger | ledger.py | Doble rama A/B + Merkle + Ed25519 + quórum federado |
| Alerta | timeup.py | Eventos firmados, outbox duradero, reintentos, sinks archivo/HTTP/SMTP |


# 3. Métodos


## 3.1 Señal de orden cero con redondeo estocástico

Para una semilla s y paso t se genera z ~ N(0,I) de forma determinista. Se evalúan dos pérdidas L(θ+εz) y L(θ−εz); el escalar g=(L+ − L−)/(2ε) estima la derivada direccional (método MeZO/SPSA, sin backprop ni activaciones almacenadas). La actualización en unidades de contador es −lr·g·z/escala, convertida a entero con redondeo estocástico (insesgado) y sumada al contador int8 con saturación en ±127. Un decaimiento aleatorio de probabilidad p acerca los contadores a cero. El estado del adaptador es base_congelada + escala_por_bloque·contador_int8: no existe copia fp32 del adaptador.

Antecedentes: MeZO entrena con memoria de inferencia y ya afinó un modelo de 30B en una A100 de 80 GB, a costa de más pasadas y convergencia más lenta; tiene dificultades para preentrenar desde cero. Este módulo toma esa señal, no la inventa.


## 3.2 Evidencia por replay

Cada paso registra (semilla, paso, g, lr, decaimiento). Re-ejecutar el registro reproduce el hash exacto de los contadores; un solo valor alterado cambia el hash (probado).


## 3.3 Sobre de tres capas (propuesta)

Capa 1: contenido con ChaCha20-Poly1305. Capa 2: clave simétrica derivada con X25519 efímero + HKDF-SHA256 por destinatario. Capa 3: firma Ed25519 sobre aad, nonce, clave efímera y texto cifrado, más un hash de anclaje para el ledger. Es un esquema híbrido simétrico/asimétrico estándar; no es poscuántico (ver límites).


# 4. Protocolos


## 4.1 Promoción (LEARNING a PRODUCTION)

- 1. El aprendiz entrega candidato + registro de pasos; no entrega factores.
- 2. El Evaluator calcula identity, authority (aprobación humana registrada), policy, evidence (replay, pérdida, saturación) y safety (deriva).
- 3. Si el producto es 0: DENY, producción intacta y evento TIME UP con razón (GATE_DENIED, SATURATION, DRIFT, REPLAY_MISMATCH).
- 4. Si es 1: bloque en el ledger (rama A: promoción + pasos; rama B: política + factores) firmado por un quórum federado.
- 5. Solo con quórum se restaura el candidato como producción. Sin quórum: QUORUM_FAIL.
- 6. Reversión: recuperar externamente el candidato cuyo hash anterior esté registrado y volver a promocionarlo; el ledger no almacena el estado del modelo.


## 4.2 TIME UP

- Evento: protocolo, marca, destinatario, requestId, razón, severidad, métricas (sin contenido de usuario), eventId (hash).
- Firma Ed25519 con dominio TAMV:TIMEUP:v1; verificable por cualquier tercero con la clave pública.
- Outbox JSONL con escritura atómica; reintentos con backoff exponencial; deduplicación por eventId; límite de tasa opcional.
- Sinks: archivo, HTTP, SMTP. SMTP lee credenciales de variables de entorno y no se probó en vivo aquí.


## 4.3 Quórum federado

El bloque se acepta si hay al menos per_federation_threshold firmas válidas en al menos min_federations federaciones distintas.

Configuración actual: las siete federaciones canónicas están definidas en `config/federations.json` (identidad y confianza; conocimiento e investigación; gobernanza y responsabilidad; inteligencia artificial; aprendizaje y academia; economía y participación; territorio y comunidad), umbral por federación 1 y mínimo 2 federaciones firmantes. `require_all_defined_populated` obliga a que las siete tengan al menos un validador node activo antes de arrancar; una federación vacía produce `FEDERATION_WITHOUT_VALIDATORS` y el servicio no inicia. Los nombres canónicos y sus identificadores son los mismos siete dominios de `data/seed/hcu-federation-model.json`.


# 5. Manual de operación

- Instalar: pip install -r requirements.txt. Probar: PYTHONPATH=src python -m pytest -q tests.
- Validación completa: PYTHONPATH=src python scripts/final_validation.py (genera validation_report.json).
- Estrés: PYTHONPATH=src python scripts/stress_memory.py (genera stress_results.json).
- Docker: docker build -t latido-g . && docker run --rm latido-g (no se pudo construir en este entorno).
- Producción: desplegar un endpoint para TIME UP (o configurar SMTP por entorno), custodiar claves en HSM o almacén cifrado, nombrar validadores por federación, registrar aprobaciones humanas fuera del aprendiz.
- Respuesta a alerta: revisar eventId y razón, reproducir el replay, decidir si corresponde una reversión (aún no automatizada).


# 6. Resultados medidos

| Prueba | Resultado |
|---|---|
| Pruebas unitarias | 14 aprobadas |
| Validación extremo a extremo | TODO_OK=True; promoción aprobada, sin aprobación denegada, replay exacto, cadena verificada, Merkle, sobre y TIME UP firmados |
| Tarea de referencia (MLP de 161 parámetros) | pérdida 3.83 a 0.069 en 1 500 pasos; estado del adaptador 165 bytes |
| Memoria del estado | 1 byte/param (+4/256 de escalas) frente a 8 bytes/param de m+v de AdamW fp32: relación 7.88 |
| Kernel de actualización, 50M params, un solo CPU | 1.08 s/paso, 46.2 Mparam/s, RSS máx 186 MB |
| Saturación con sesgo persistente 0,3 (600 pasos) | sin decaimiento 56.9%; decaimiento 0,002: 56.5%; decaimiento 0,35: 0.0% |
| Pasos ZO por segundo (tarea de referencia) | 4846 |
| Ledger | 2760 bloques/s, verificación True |


## Capacidad teórica en 40 GB (nominal, sin activaciones transitorias ni overhead)

| Esquema | Bytes/param | Capacidad (M params) | GB para 16,11B |
|---|---|---|---|
| AdamW fp32 (w+g+m+v) | 16.00 | 2500 | 257.8 |
| fp16 w+g + AdamW 8-bit (aprox.) | 6.00 | 6667 | 96.7 |
| LATIDO-G: base fp16 + int8 + escalas | 3.02 | 13264 | 48.6 |
| LATIDO-G: base int8 + int8 | 2.02 | 19845 | 32.5 |

Lectura: con pesos base en fp16 más un contador int8 por parámetro, 16,11B parámetros requieren unos 48,6 GB y no caben en 40 GB; solo caben si la base también está cuantizada a 8 bits (unos 32,5 GB) o si el adaptador cubre una fracción de los parámetros. Esto explica por qué la cifra de 0,015 GB por capa del mensaje original no puede reproducirse con un contador int8 adicional por parámetro. Son cálculos teóricos; no se ejecutó ningún modelo de miles de millones de parámetros.

Sobre la velocidad: no se mide ni se afirma un 'hyper core turbo'. Las palancas implementadas son: registro mínimo (semilla + escalar) en lugar de tensores, actualización vectorizada por bloques, outbox persistente con reintentos para alertas (la entrega exige un worker que invoque flush()) y verificación por Merkle O(log n). El orden cero necesita más pasadas que el backprop; la comparación de tiempo hasta una pérdida objetivo frente a MeZO y a AdamW de 8 bits sigue pendiente.


# 7. Hallazgos de seguridad y límites

- El decaimiento 0,002 no evita la saturación bajo sesgo persistente alto; solo uno cercano o superior al sesgo la elimina. El umbral de saturación del gate es la defensa real.
- La deriva se mide con un conjunto canary pequeño; en un modelo real se necesitan evaluaciones de seguridad y calidad más amplias. En la tarea de referencia hubo que fijar un límite de deriva alto porque el modelo inicial era aleatorio.
- El sobre híbrido no es poscuántico: X25519 y Ed25519 son vulnerables a un computador cuántico suficientemente grande. Una migración (por ejemplo, ML-KEM y ML-DSA) queda como mejora.
- La aprobación humana (authority) se modela como registro externo; su canal seguro debe diseñarse.
- Claves privadas: usar HSM, rotación y separación por federación. No se incluyen secretos en el código.
- No hay consenso, red P2P ni resolución de bifurcaciones: el ledger es un componente de registro, no una blockchain completa.
- Se requiere auditoría criptográfica y de seguridad externa antes de cualquier uso con valor real o con modelos en producción.


# 8. Manual de desarrollo

| Ruta | Contenido |
|---|---|
| src/latido_g/zo_c8.py | Adaptador int8, señal de orden cero, replay |
| src/latido_g/governance.py | Evaluator, allow(), Promoter |
| src/latido_g/ledger.py | Doble rama, Merkle, Ed25519, quórum umbral/federado |
| src/latido_g/envelope.py | Sobre de tres capas |
| src/latido_g/timeup.py | Conector TIME UP |
| src/latido_g/toy.py | Tarea de referencia reproducible |
| scripts/ | final_validation.py, stress_memory.py |
| config/federations.json | Federaciones definidas y pendientes |
| tests/test_all.py | 14 pruebas |

- Cambiar una regla de señal exige actualizar apply_update y el replay a la vez: el replay es parte del contrato de evidencia.
- Añadir una federación: actualizar config/federations.json y el código de inicialización que carga sus miembros y umbrales en Chain; este prototipo no carga claves públicas desde ese archivo.
- Cualquier nuevo sink de TIME UP debe implementar send(signed_event) y nunca incluir contenido de usuario.
- Para modelos reales: sustituir el loss_fn por la pérdida del modelo, aplicar el adaptador por bloques de capas y generar z por trozos con semilla por bloque para no materializar todo el vector.


# Anexo. Código fuente


# 9. Engine API nativa v1.1 (candidata; requiere configuración explícita)

La superficie /v1.1 agrega autenticación Ed25519 por petición, roles, quórum federado, eventos JSONL y atestaciones. No sustituye /v1/toy/run: ese endpoint anterior sigue usando LATIDO_G_TOKEN para mantener compatibilidad con ISA-API. El endpoint /healthz es únicamente una sonda de liveness; no demuestra que la API v1.1 esté lista.

## 9.1 Endpoints

| Método | Ruta | Rol | Resultado |
|---|---|---|---|
| GET | /v1.1/challenge | Público, solo bootstrap | Epoch aleatorio de esta instancia; sin datos sensibles |
| GET | /v1.1/version | reader, node, operator | Versión y capacidades |
| GET | /v1.1/health | reader, node, operator | Estado de ledger, cabeza y disponibilidad |
| GET | /v1.1/events | reader, node, operator | Flujo application/jsonl de bloques confirmados |
| GET | /v1.1/blocks/{i}/attestations | reader, node, operator | Firmas Ed25519 del bloque |
| POST | /v1.1/blocks | operator | Propuesta con firmas de validadores; se confirma solo con quórum |

Las rutas equivalentes sin prefijo (/version, /health, /events, /blocks) son alias de compatibilidad y devuelven Deprecation: true. Una versión no soportada responde HTTP 400. El endpoint de promoción de activos y el despliegue automático permanecen deshabilitados.

## 9.2 Firma de petición y anti-replay

Primero, el cliente solicita GET /v1.1/challenge y obtiene server_epoch. Cada petición protegida incluye:

- X-TAMV-Server-Epoch: epoch actual de la instancia.
- X-TAMV-Key-ID: identificador de la clave pública registrada.
- X-TAMV-Timestamp: segundos Unix, con ventana máxima de ±60 segundos.
- X-TAMV-Nonce: valor aleatorio URL-safe de al menos 16 caracteres.
- X-TAMV-Body-SHA256: SHA-256 hexadecimal del cuerpo exacto; para GET, SHA-256 del cuerpo vacío.
- X-TAMV-Signature: firma Ed25519 codificada en base64url sin padding.

La firma cubre, en este orden, el dominio TAMV:LATIDO-G:ENGINE-REQUEST:v1.1 seguido de un salto de línea, epoch, key ID, método HTTP en mayúsculas, ruta exacta, timestamp, nonce y digest del cuerpo, separados por saltos de línea. La consulta inicial de challenge evita que una petición firmada de un proceso anterior sea válida después de reiniciar el servicio; el nonce evita la repetición durante la vida de esa instancia. Los nonces permanecen en memoria, por lo que el epoch es un control necesario, no un sustituto de una base de datos de replay durable.

## 9.3 Claves y quórum

LATIDO_G_API_KEYS_JSON contiene claves públicas Ed25519 en hex raw de 32 bytes. Cada entrada tiene key_id, public_key, role (reader, node, operator) y status; las entradas node deben incluir federation. La configuración exige exactamente los siete identificadores canónicos (`hcu-fed-identity-trust`, `hcu-fed-knowledge-research`, `hcu-fed-governance-accountability`, `hcu-fed-artificial-intelligence`, `hcu-fed-learning-academia`, `hcu-fed-economy-participation`, `hcu-fed-place-community`). Cada federación necesita al menos `per_federation_threshold` validadores node activos; no se activan federaciones por inferencia ni se aceptan rosters parciales.

Las claves privadas de operadores y validadores permanecen en sus equipos o HSM/KMS; no se aceptan claves privadas en LATIDO_G_API_KEYS_JSON. La clave Ed25519 de TIME UP se carga desde LATIDO_G_TIMEUP_PRIVATE_KEY_FILE (secreto montado) o, solo para entornos controlados, desde una variable de entorno. Si faltan las claves API, la configuración de quórum o el firmante TIME UP, v1.1 devuelve 503 y no acepta bloques.

## 9.4 Ledger y recuperación

LATIDO_G_LEDGER_PATH señala el ledger JSONL append-only; LATIDO_G_LEDGER_ANCHOR_PATH permite separar el ancla del archivo principal. Al iniciar, cada bloque se vuelve a canonicalizar, se recomputan sus hashes, se verifica la continuidad y se valida el quórum. El ancla debe coincidir con el número de bloques y el hash de cabeza. Un ledger alterado, una ancla ausente con datos existentes o una discrepancia impiden iniciar la API.

El ancla local detecta corrupción o truncamiento mientras la ancla permanezca intacta. No protege frente a un atacante capaz de alterar simultáneamente ledger y ancla; copiar el hash de cabeza a almacenamiento externo protegido y ensayar restauraciones sigue siendo obligatorio.

## 9.5 Operación con TAMV

TAMV mantiene LATIDO-G en la red Docker interna sidecar; no se publica el puerto 8080 en el host. ISA-API usa el endpoint legacy de simulación para su prueba de referencia y conserva un token de servicio separado. La nueva Engine API v1.1 es una superficie administrativa independiente: no debe invocarse desde el navegador ni exponerse sin proxy TLS/mTLS, claves públicas autorizadas, clave TIME UP y un procedimiento de rotación.

La consola web /isabella/console requiere una sesión Better Auth, comprobación same-origin y consentimiento explícito. El chat se bloquea cuando falta la política LATAMV firmada, la firma no verifica o la política deniega la capacidad. La clave interna de ISA-API nunca se entrega al navegador. Esta integración no implica que el proveedor externo esté configurado ni que la consola esté lista para producción.
