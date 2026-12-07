Blueprint, filosofía, métodos, protocolos y manuales de operación y desarrollo. Versión 1.0, 6 de diciembre de 2026. Estado: prototipo funcional probado sobre una tarea de referencia pequeña; NO es un sistema validado a escala ni un reporte de resultados con modelos grandes.


# 0. Estado de las reglas y términos

| Elemento | Estado | Tratamiento |
|---|---|---|
| Invariantes CAPABILITY / AUTHORITY / EXECUTION / EVIDENCE / LEARNING / PRODUCTION (etapas separadas) | Declarado y confirmado por el titular | Implementado; etiqueta owner-confirmed |
| ALLOW = IDENTITY*AUTHORITY*POLICY*EVIDENCE*SAFETY, fail-closed | Declarado y confirmado por el titular | Implementado en Evaluator/allow() |
| TIME UP a tamvonlinenetwork@outlook.es | Declarado y confirmado por el titular | Implementado (conector; envío real requiere backend/SMTP del titular) |
| Sin capacidad sobre activos del usuario | Declarado y confirmado por el titular | asset_capability=NONE en la política |
| Triple capa encriptada de TAMV | No especificada en este chat | Interpretación propuesta (AEAD + envoltura X25519/HKDF + firma Ed25519); requiere la especificación real |
| Sistema heptafederado (7) | No definido; el material solo define 3 federaciones (identidad, gobernanza, economía) | Quórum federado implementado y configurable; 4 federaciones pendientes de nombrar |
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

El bloque se acepta si hay al menos per_federation_threshold firmas válidas en al menos min_federations federaciones distintas. Configuración actual: 3 federaciones definidas (identidad, gobernanza, economía), umbral 1 y mínimo 2. Pasar a 7 requiere que el titular defina las 4 restantes.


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
