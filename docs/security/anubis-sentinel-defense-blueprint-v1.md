# ANUBIS SENTINEL — Blueprint de ciberdefensa verificable v1.0

**Estado:** propuesta técnica versionada; no declara despliegue, conexión a SOC/SIEM, uso de QPU ni remediación automática en producción.  
**Fecha de edición:** 2026-12-09  
**Ámbito:** defensa de activos propios o expresamente autorizados de TAMV Online Network.  
**Principio de seguridad:** detectar, preservar evidencia, contener y recuperar. No ejecutar intrusión retaliatoria.

## 1. Resumen ejecutivo

ANUBIS SENTINEL se define como una arquitectura de defensa y respuesta gobernada, no como un “contraataque cuántico”. La documentación de origen mezcla componentes plausibles (EDR/SIEM, SOAR, honeypots, criptografía poscuántica, privacidad diferencial, análisis de grafos) con nombres de componentes no demostrados, objetivos sin dataset reproducible y afirmaciones físicamente incorrectas. Este blueprint conserva la intención defensiva y convierte cada capacidad en un contrato comprobable.

### 1.1 Límites que deben corregirse en toda documentación derivada

| Afirmación heredada | Dictamen | Formulación verificable |
|---|---|---|
| Escaneo cuántico de `0.0.0.0/0` o de `2^127` estados de red | Incorrecta/no sustentada | Descubrimiento clásico, limitado a rangos propios autorizados, con inventario, rate limits y registro de autorización. QPU no proporciona un escaneo de red universal. |
| Entrelazamiento para comunicación instantánea entre honeypots | Físicamente incorrecta | Canales de red autenticados, cifrados y monitorizados; el entrelazamiento no permite señalización superlumínica. |
| Medición débil que observa sin colapsar el estado del atacante | No aplica al tráfico de red ordinario | Telemetría del honeypot en entorno aislado; la interacción puede alterar la evidencia y se documenta. |
| “Quantum response amplifier x100” | Sin mecanismo físico o métrica válida | Orquestación de acciones defensivas paralelas bajo cuotas, límites y aprobación. |
| VaultGemma/Gemma “cuántico” | Categoría errónea | Modelos de lenguaje clásicos; privacidad diferencial sólo cuando existe un mecanismo, presupuesto, composición y evaluación documentados. |
| 99.87% de detección, 0.001% FPR, 99.999% uptime | No demostrados | Objetivos provisionales; publicar métricas sólo con dataset, denominadores, ventana, intervalos de confianza y resultados reproducibles. |
| GDPR/NIS2 “cumplimiento total” por usar DP o cifrado | Incorrecta | Cumplimiento requiere análisis jurídico, controles organizacionales, evidencia de procesos y evaluación aplicable. |
| Ransomware reverso, DDoS, exfiltración, destrucción o doxxing del atacante | No permitido por este diseño | Bloqueo, aislamiento, revocación de credenciales propias, captura forense, reglas de red, recuperación y reporte a proveedor/CSIRT/autoridades competentes. |

No se diseñan ni incluyen payloads de intrusión, ransomware, DDoS, robo de herramientas, deanonymización pública o destrucción de infraestructura de terceros. Además de riesgo técnico y legal, la atribución de un origen IP no prueba quién controla el sistema.

## 2. Estados de evidencia y criterios de promoción

Cada función usa uno de estos estados en su registro:

- `DECLARED`: intención o afirmación en documento.
- `SPECIFIED`: contrato, amenaza, esquema o procedimiento versionado.
- `IMPLEMENTED`: código revisado en un SHA.
- `TESTED`: prueba ejecutada y resultado ligado a SHA, comando, entorno y fecha.
- `INTEGRATED`: prueba de extremo a extremo entre componentes reales.
- `DEPLOYED`: entorno identificado, versión y configuración observadas.
- `EXTERNALLY_REVIEWED`: evaluación independiente con alcance y fecha.
- `BLOCKED`: falta una dependencia, aprobación o prueba.
- `REJECTED`: afirmación refutada o capacidad excluida.

No se promueve un estado por la existencia de una interfaz, un archivo de configuración, una prueba escrita o un diagrama. Una firma válida prueba que una clave firmó un payload; no prueba que el firmante sea la persona declarada ni que la afirmación firmada sea verdadera.

## 3. Arquitectura lógica

```mermaid
flowchart TB
  subgraph Sources["Fuentes defensivas autorizadas"]
    APP["Aplicación / API"]
    IDP["Identidad y sesiones"]
    DB["PostgreSQL / auditoría"]
    EDGE["WAF / CDN / firewall"]
    HOST["Hosts y contenedores"]
    CLOUD["Proveedor cloud"]
  end
  subgraph Collect["Ingesta controlada"]
    ADAPT["Adaptadores allowlisted"]
    NORMAL["Normalización + validación de esquema"]
    REDACT["Redacción de secretos y datos no necesarios"]
    QUEUE["Cola durable con límites"]
  end
  subgraph Analyze["Análisis"]
    RULES["Reglas deterministas versionadas"]
    CORR["Correlación temporal / grafo"]
    RISK["Riesgo con incertidumbre"]
    DECEPTION["Honeypots aislados y honeytokens"]
  end
  subgraph Govern["Gobernanza de acciones"]
    POLICY["Policy engine: default deny"]
    APPROVAL["Aprobación humana / doble control"]
    PLAYBOOK["Playbooks allowlisted"]
    BREAK["Kill switch + límites de impacto"]
  end
  subgraph Respond["Respuesta defensiva"]
    BLOCK["Bloqueo en activos propios"]
    REVOKE["Revocar sesión/credencial propia"]
    ISOLATE["Aislar workload propio"]
    SNAP["Preservar evidencia y snapshot"]
    RESTORE["Recuperación verificada"]
  end
  subgraph Evidence["Evidencia y revisión"]
    LEDGER["Eventos append-only / hash chain"]
    CASE["Caso de incidente"]
    REPORT["Exportación de evidencia"]
  end
  APP-->ADAPT
  IDP-->ADAPT
  DB-->ADAPT
  EDGE-->ADAPT
  HOST-->ADAPT
  CLOUD-->ADAPT
  ADAPT-->NORMAL-->REDACT-->QUEUE
  QUEUE-->RULES-->CORR-->RISK
  DECEPTION-->QUEUE
  RISK-->POLICY
  POLICY-->APPROVAL
  APPROVAL-->PLAYBOOK
  BREAK-->PLAYBOOK
  PLAYBOOK-->BLOCK
  PLAYBOOK-->REVOKE
  PLAYBOOK-->ISOLATE
  PLAYBOOK-->SNAP
  SNAP-->RESTORE
  QUEUE-->LEDGER
  POLICY-->LEDGER
  PLAYBOOK-->LEDGER
  LEDGER-->CASE-->REPORT
```

### 3.1 Zonas de confianza

1. **Zona de producción:** aplicación, base de datos, identidad y activos de TAMV.
2. **Zona de ingesta:** adaptadores con permisos de sólo lectura siempre que sea posible; credenciales por adaptador y rotación.
3. **Zona de análisis:** procesa eventos como datos no confiables; nunca ejecuta comandos derivados directamente de logs o del modelo.
4. **Zona de engaño:** honeypots aislados, sin rutas a datos reales ni credenciales reutilizables.
5. **Zona de control:** policy engine y broker de acciones con allowlist, autorización por recurso, límite de tasa y kill switch.
6. **Zona de evidencia:** almacenamiento append-only, acceso separado, retención definida y exportación verificable.

No se acepta una ruta desde la zona de análisis a un shell arbitrario, a un host de terceros ni a una API de ataque. La IA puede recomendar una acción; no puede concederse autoridad a sí misma.

## 4. Flujo de respuesta a incidentes

```mermaid
sequenceDiagram
  autonumber
  participant S as Sensor autorizado
  participant I as Ingesta
  participant D as Motor de detección
  participant P as Policy engine
  participant H as Operador humano
  participant R as Adaptador de respuesta
  participant L as Ledger de evidencia
  S->>I: Evento firmado o autenticado
  I->>I: Validar esquema, tamaño, tiempo y origen
  I->>L: Registrar recepción y hash del evento
  I->>D: Evento normalizado y minimizado
  D->>P: Hallazgo + señales + incertidumbre
  P->>L: Registrar evaluación y política aplicada
  alt Acción de bajo impacto preaprobada
    P->>R: Acción allowlisted, idempotente y acotada
    R->>R: Revalidar activo propio y precondiciones
    R->>L: Resultado, duración y código de salida
  else Acción de impacto alto o incertidumbre
    P->>H: Solicitud de aprobación con contexto
    H-->>P: Aprobar, rechazar o solicitar más evidencia
    P->>L: Decisión humana y justificación
    opt Aprobada
      P->>R: Acción defensiva permitida
      R->>L: Resultado de ejecución
    end
  end
  L->>L: Checkpoint y verificación de integridad
```

## 5. Modelo de amenazas y controles

| Amenaza | Control primario | Evidencia de aceptación |
|---|---|---|
| Robo de sesión | revocación, rotación, MFA/WebAuthn donde exista, detección de anomalías | prueba de revocación y evento correlacionado |
| Abuso de privilegios | RBAC/ABAC de servidor, mínimo privilegio, separación de funciones | matriz de autorización negativa/positiva |
| Prompt injection en eventos o tickets | tratar todo texto como dato; salidas estructuradas; ninguna ejecución directa | corpus adversarial y tests que prueban ausencia de ejecución |
| Envenenamiento de señales | procedencia por fuente, puntuación de confianza, límites y cuarentena | test con fuente falsa, duplicada y atrasada |
| Falsos positivos de bloqueo | modo observación, umbrales, aprobación y rollback | ensayo en staging y rollback medido |
| Alteración de auditoría | almacenamiento separado, hash chain, checkpoint externo cuando esté aprobado | verificador independiente y prueba de manipulación |
| Compromiso de la clave | rotación, revocación, separación de claves, secretos fuera de navegador | ejercicio de compromiso y rotación |
| Abuso del propio sistema defensivo | allowlist de activos, cuotas, doble control, kill switch | pruebas negativas de acciones no autorizadas |
| Caída del SIEM/cola | buffer durable, backpressure, alertas y degradación segura | simulación de indisponibilidad y recuperación |
| Fuga de datos sensibles | minimización, redacción, retención y permisos por caso | pruebas de redacción y revisión de retención |

### 5.1 Política de acción

- **P0 — Observar:** recolectar y correlacionar; nunca bloquear.
- **P1 — Recomendar:** abrir caso y proponer playbook.
- **P2 — Contener reversible:** sólo acción allowlisted sobre activo propio, con aprobación previa registrada o política explícita y rollback.
- **P3 — Alto impacto:** doble aprobación humana, ventana de mantenimiento, plan de reversión y evidencia antes/después.
- **Prohibido:** ejecutar malware, DDoS, ransomware, exfiltración, explotación o destrucción contra terceros; publicar datos de atribución no confirmados.

La respuesta por defecto ante incertidumbre es conservar evidencia, limitar la propagación dentro del perímetro autorizado y escalar a una persona.

## 6. Auditoría del componente React entregado

El código `TAMVQuantumSignatureV2` es una demostración local de firma; no es una identidad de creador de producción ni un sistema de autenticación robusto.

| Hallazgo | Severidad | Consecuencia | Corrección requerida |
|---|---|---|---|
| Verificador PBKDF2 guardado en `localStorage` | Alta | XSS o perfil local comprometido permite extraer material de verificación; localStorage no es almacén de secretos | autenticación en servidor o WebAuthn/passkeys; no almacenar secretos de autenticación en JS storage |
| Se genera un nuevo par ECDSA cada sesión y no se persiste ni se certifica | Alta | el QID cambia cada inicio; una clave auto-declarada no prueba identidad civil ni autoridad | clave estable bajo custodia segura, certificado/registro de clave y proceso de revocación; evitar exportar privada |
| “Guardians” se marcan todos como aprobados tras contraseña correcta | Crítica para la semántica | es una simulación determinista, no una validación independiente; el usuario puede interpretar una aprobación ficticia como control real | separar estados simulados de la decisión criptográfica; no presentar guardianes como autoridad de seguridad |
| El resultado `valid` exige que los guardianes simulados sean true | Alta | mezcla integridad criptográfica con un campo de demostración | verificar hash, firma y esquema por separado; mostrar checks ilustrativos como no vinculantes |
| `trustedQid` es opcional | Alta | una firma con una clave recién inventada puede aparecer como firma válida sin que exista una identidad confiable | distinguir “firma matemáticamente válida” de “clave confiable”; el segundo estado requiere ancla de confianza |
| `stableStringify` no implementa JCS y no valida valores no JSON | Alta | posible divergencia entre implementaciones o serialización ambigua en valores edge-case | usar RFC 8785/JCS probado y vectores de conformidad; rechazar undefined, NaN, Infinity, BigInt y prototipos no simples |
| `documentText.length` cuenta unidades UTF-16 | Media | la longitud no representa bytes UTF-8 y puede confundir auditoría | reportar `TextEncoder().encode(documentText).length` y versionar la normalización |
| Sin límites de tamaño ni formato de payload | Media | consumo excesivo de memoria/CPU y JSON arbitrariamente grande | límites explícitos de bytes, estructura y versión de esquema |
| Auditoría sólo en memoria y últimos 100 eventos | Alta | se pierde al recargar, se puede modificar y no tiene cadena de integridad | registrar en servidor append-only con control de acceso; exportar evidencia con hash/checkpoint |
| Medición de ritmo de tecleo se conserva como dato de enrolamiento | Media/privacidad | señal biométrica aproximada, sensible y no validada; la fórmula no es un verificador biométrico | retirar de autenticación; si se conserva para investigación, consentimiento explícito, minimización y retención definida |
| Temporizador creado por `setTimeout` sin limpieza al desmontar | Baja | callback posterior al desmontaje | limpiar timer en efecto de desmontaje |
| Mensajes de error no distinguen fallos de WebCrypto/almacenamiento | Media | diagnóstico insuficiente y posible falsa sensación de persistencia | errores tipados; fallo de almacenamiento debe impedir afirmar que el enrolamiento quedó guardado |
| `creator.authority: ABSOLUTE` | Alta (gobernanza) | texto de interfaz no crea autoridad criptográfica ni autorización del servidor | reemplazar por rol explícito y alcance de clave; permisos decididos en backend |
| La firma cubre payload, no la semántica de confianza | Alta | los campos `creator.name`, `project` o `guardians` son declaraciones firmadas, no verificadas por la firma misma | validar esquema, emisor, clave registrada, expiración, propósito, revocación y versión de política |
| No hay timestamp de confianza | Media | `signed_at` procede del reloj del cliente y puede manipularse | tratar como tiempo declarado; usar TSA/RFC 3161 o anclaje externo sólo si se implementa y verifica |
| El identificador de firma es hash de payload+firma, no una prueba de timestamp ni de unicidad | Media | nombre de campo puede sobreinterpretarse | documentar como fingerprint de artefacto y añadir versión del algoritmo/formato |

### 6.1 Resultado criptográfico que sí puede afirmarse

Si el entorno soporta WebCrypto, el documento se mantiene byte a byte igual según la codificación usada y la clave pública del payload es válida, el verificador puede demostrar que la firma ECDSA corresponde a ese payload y a esa clave pública. Por sí solo no demuestra quién controla la clave, cuándo se firmó, si la clave estaba autorizada ni si el contenido es verdadero.

### 6.2 Corrección semántica mínima del verificador

Separar resultados:

1. `payloadSchemaValid`
2. `documentHashMatches`
3. `signatureValidForEmbeddedKey`
4. `keyFingerprintMatches`
5. `keyTrustedByRegistry` (false/unknown hasta consultar un registro de confianza real)
6. `keyNotRevoked` (false/unknown hasta consultar un registro real)
7. `timestampTrusted` (false/unknown si sólo existe `signed_at`)
8. `policyVersionAccepted`

No devolver un único booleano “integridad verificada” cuando sólo se comprobaron los puntos 2–4. La UI debe expresar: “Firma matemáticamente válida; identidad y timestamp no verificados”.

## 7. UML y diagramas operativos

### 7.1 Componentes

```mermaid
flowchart LR
  UI["Consola de operador"] --> API["API de seguridad"]
  API --> AUTH["Autorización de servidor"]
  API --> CASES["Servicio de casos"]
  ING["Adaptadores de telemetría"] --> BUS["Bus durable"]
  BUS --> DET["Detección determinista"]
  DET --> RISK["Correlación y puntuación"]
  RISK --> POL["Policy engine"]
  POL --> APPR["Aprobación humana"]
  APPR --> EXEC["Ejecutor allowlisted"]
  EXEC --> ADAPT["Adaptadores de respuesta defensiva"]
  CASES --> LEDGER["Ledger de evidencia"]
  ING --> LEDGER
  DET --> LEDGER
  POL --> LEDGER
  EXEC --> LEDGER
  LEDGER --> EXP["Exportación verificable"]
```

### 7.2 Máquina de estados del incidente

```mermaid
stateDiagram-v2
  [*] --> Observed
  Observed --> Triaged: esquema válido y deduplicación
  Observed --> Quarantined: origen/esquema sospechoso
  Triaged --> Investigating: asignación de caso
  Investigating --> ContainmentProposed: evidencia suficiente
  Investigating --> Monitoring: riesgo bajo o incierto
  ContainmentProposed --> AwaitingApproval: acción requiere aprobación
  ContainmentProposed --> Containing: acción preaprobada y acotada
  AwaitingApproval --> Containing: aprobación registrada
  AwaitingApproval --> Rejected: rechazo/timeout
  Containing --> Recovery: propagación contenida
  Containing --> Investigating: resultado fallido
  Recovery --> Validation: restauración y controles
  Validation --> Closed: evidencia completa y revisión
  Validation --> Investigating: regresión detectada
  Rejected --> Monitoring
  Closed --> [*]
```

### 7.3 Modelo de datos conceptual

```mermaid
classDiagram
  class SecurityEvent {
    +eventId: UUID
    +observedAt: timestamp
    +sourceId: string
    +schemaVersion: string
    +severity: enum
    +payloadDigest: SHA256
    +provenance: object
  }
  class Finding {
    +findingId: UUID
    +ruleId: string
    +confidence: number
    +riskScore: number
    +status: enum
  }
  class IncidentCase {
    +caseId: UUID
    +state: enum
    +ownerId: string
    +createdAt: timestamp
    +closedAt: timestamp
  }
  class ResponseProposal {
    +proposalId: UUID
    +playbookId: string
    +targetAssetId: string
    +impactClass: enum
    +rollbackPlan: string
  }
  class Approval {
    +approvalId: UUID
    +approverId: string
    +decision: enum
    +reason: string
    +decidedAt: timestamp
  }
  class AuditRecord {
    +recordId: UUID
    +sequence: integer
    +prevHash: SHA256
    +recordHash: SHA256
    +actor: string
    +action: string
  }
  SecurityEvent --> Finding : produces
  Finding --> IncidentCase : groups
  IncidentCase --> ResponseProposal : proposes
  ResponseProposal --> Approval : may require
  IncidentCase --> AuditRecord : records
  ResponseProposal --> AuditRecord : records
  Approval --> AuditRecord : records
```

### 7.4 Despliegue de referencia

```mermaid
flowchart TB
  subgraph Cloud["Cuenta cloud de TAMV"]
    subgraph Private["Red privada"]
      API["API / servicio de casos"]
      WORKER["Worker de análisis"]
      PG["PostgreSQL privado"]
      QUEUE["Cola privada"]
      VAULT["Secret manager / KMS"]
    end
    WAF["WAF / rate limiting"]
    LOG["Logs y métricas"]
  end
  OP["Operador con MFA"] --> WAF --> API
  API --> PG
  API --> QUEUE
  QUEUE --> WORKER
  WORKER --> PG
  WORKER --> VAULT
  API --> LOG
  WORKER --> LOG
  WORKER -. "solo adaptadores allowlisted" .-> OWN["Activos propios autorizados"]
```

El diagrama es un objetivo de despliegue, no una fotografía de infraestructura existente.

## 8. Contrato de API propuesto

Prefijo: `/api/security/v1`. Este contrato no declara que las rutas estén implementadas. Todas las escrituras requieren sesión autenticada, rol/permiso de servidor, protección de origen/CSRF según el mecanismo de sesión, validación Zod o equivalente, límites de tamaño y rate limiting. El cliente nunca elige comandos arbitrarios.

| Método y ruta | Propósito | Control |
|---|---|---|
| `GET /health` | salud mínima sin secretos | sólo estado agregado |
| `GET /events` | listar eventos con filtros paginados | rol security:read |
| `POST /events` | ingerir evento validado | identidad de fuente y límites |
| `GET /findings` | consultar hallazgos | security:read |
| `GET /cases` / `POST /cases` | listar/crear caso | security:read / security:case:create |
| `GET /cases/{caseId}` | detalle y timeline | permiso por caso |
| `POST /cases/{caseId}/transitions` | transición de estado | máquina de estados, razón y audit |
| `POST /response-proposals` | proponer playbook allowlisted | security:response:propose |
| `POST /response-proposals/{id}/approvals` | aprobar/rechazar | segundo actor para P3 |
| `POST /response-proposals/{id}/execute` | ejecutar acción defensiva permitida | aprobación, target allowlist, idempotency key |
| `POST /response-proposals/{id}/rollback` | revertir acción reversible | permiso y registro |
| `GET /audit/verify` | verificar continuidad/hash chain | security:audit:verify |
| `GET /audit/export` | exportar evidencia de caso | security:audit:export y redacción |

Errores de dominio siguen RFC 9457 (Problem Details); nunca se filtran stack traces, secretos, tokens, claves o información de otros casos. Toda mutación debe aceptar una `Idempotency-Key` y registrar actor, política, target, justificación, resultado y digest.

## 9. Operación, mantenimiento y scripts

### 9.1 Secuencia de release

```mermaid
flowchart TD
  A["Cambios en rama"] --> B["Lint + typecheck + tests"]
  B -->|fallo| X["Bloquear release y corregir"]
  B -->|pasa| C["SAST + dependency audit + secret scan"]
  C -->|hallazgo crítico| X
  C -->|pasa| D["Contrato API + migraciones dry-run"]
  D --> E["Desplegar staging"]
  E --> F["Pruebas negativas y simulación de incidente"]
  F -->|falla| X
  F -->|pasa| G["Aprobación humana"]
  G --> H["Promoción gradual"]
  H --> I["Smoke tests + observabilidad"]
  I -->|regresión| J["Rollback"]
  I -->|estable| K["Registrar SHA, versión y evidencia"]
```

### 9.2 Comandos seguros en el repositorio TAMV

Ejecutar desde la raíz, con la versión de Node/pnpm fijada por el proyecto. Los comandos de abajo validan el proyecto; no despliegan, no aplican migraciones y no ejecutan respuestas contra sistemas:

```bash
pnpm install --frozen-lockfile
pnpm typecheck
pnpm test
pnpm build
pnpm knowledge:validate
pnpm docs:encyclopedia:check
```

Antes de ejecutar, confirmar que los scripts existen en `package.json`. Registrar SHA, versión de Node/pnpm, sistema operativo, fecha UTC, comando, código de salida y artefactos. No registrar valores de secretos.

### 9.3 Runbook de incidente

1. **Declarar:** crear caso con identificador, hora UTC, activo afectado y fuente.
2. **Preservar:** guardar logs originales, digests, ventana temporal y contexto mínimo; no alterar evidencia original.
3. **Validar:** revisar integridad de fuente, reloj, duplicados, retraso y posibles falsos positivos.
4. **Contener:** sólo dentro del perímetro autorizado, según playbook preaprobado o aprobación humana. Preferir revocación de sesión, bloqueo de token propio, aislamiento de workload y rate limit.
5. **Escalar:** responsable de guardia, proveedor cloud/registrador, CERT/CSIRT competente o autoridad conforme al caso.
6. **Recuperar:** restaurar desde backup verificado; rotar credenciales; validar integridad y volver a desplegar artefactos confiables.
7. **Cerrar:** revisión post-incidente, causa raíz, controles preventivos, métricas y acciones con responsable/fecha.
8. **Aprender:** convertir el incidente en pruebas de regresión sanitizadas y actualizar el corpus de reglas con revisión.

### 9.4 Backup/restore y claves

- Mantener copias cifradas, separadas de la cuenta de producción y con retención explícita.
- Probar restauración en entorno aislado con periodicidad documentada; un backup existente no demuestra que restaure.
- Separar claves de firma, cifrado, sesión y proveedor; rotar y revocar mediante runbook aprobado.
- No exportar claves privadas a JSON ni almacenarlas en `localStorage`.
- Una hash chain local detecta alteración posterior dentro del alcance de la cadena; no evita que un atacante con control del origen reescriba todo sin anclaje independiente.

## 10. Modelo de madurez y pruebas de aceptación

| Gate | Criterio de salida |
|---|---|
| G0 — Diseño | alcance, activos autorizados, actores, amenazas, datos y límites aprobados |
| G1 — Ingesta | validación de esquema, autenticación de fuente, límites, deduplicación, redacción y backpressure probados |
| G2 — Detección | dataset versionado, métricas con denominadores, casos positivos/negativos, falsos positivos y drift documentados |
| G3 — Evidencia | hash chain verificada, detección de alteración, exportación y retención probadas |
| G4 — Playbooks | allowlist por activo, precondiciones, idempotencia, rollback y pruebas negativas |
| G5 — Staging | simulación de caída de cola, fuente falsa, secreto, sesión robada y falso positivo |
| G6 — Producción | despliegue por SHA, monitorización, guardia, runbooks y rollback ensayados |
| G7 — Revisión independiente | alcance, hallazgos, limitaciones y fecha de evaluación publicados |

### Métricas que deben publicarse sin inflarlas

- TPR/recall, precisión, FPR, FNR, PR-AUC, latencia p50/p95/p99, cobertura de activos y proporción de telemetría perdida.
- Denominadores, periodo, clase base, dataset, versión de reglas, intervalo de confianza y método de etiquetado.
- MTTA/MTTR por severidad, porcentaje de acciones revertidas, tasa de rollback y tiempo hasta recuperación.
- No publicar “99.87%”, “0.001%” ni “cinco nueves” hasta que un ensayo reproducible sustente exactamente esa métrica y ventana.

## 11. Tecnologías y afirmaciones cuánticas

La criptografía poscuántica estandarizada y la computación cuántica son temas diferentes. Los nombres actuales de estándares NIST son ML-KEM (FIPS 203), ML-DSA (FIPS 204) y SLH-DSA (FIPS 205); no se debe seguir usando “Kyber/Dilithium” como si los nombres de los estándares finales no hubieran cambiado. La selección de bibliotecas requiere evaluación de versión, interoperabilidad, soporte, licencias y análisis criptográfico. No se declara “quantum-safe” por instalar una dependencia.

Un QPU puede evaluarse como experimento opcional para un problema de optimización acotado, comparado con baselines clásicos y costo total. No se necesita QPU para ingestión, detección, respuesta, hash chains, firmas o honeypots. Ningún objetivo de esta versión depende de acceso a IBM/Google/IonQ.

## 12. Referencias de control para revisión

- NIST, *AI Risk Management Framework 1.0*, NIST AI 100-1, DOI: 10.6028/NIST.AI.100-1.
- NIST FIPS 203, *Module-Lattice-Based Key-Encapsulation Mechanism Standard*.
- NIST FIPS 204, *Module-Lattice-Based Digital Signature Standard*.
- NIST FIPS 205, *Stateless Hash-Based Digital Signature Standard*.
- W3C, *PROV-O: The PROV Ontology*.
- RFC 8785, *JSON Canonicalization Scheme (JCS)*.
- RFC 9457, *Problem Details for HTTP APIs*.
- MITRE, *ATT&CK* (usar como taxonomía de técnicas, no como prueba automática de efectividad).
- OWASP, *Application Security Verification Standard* y *AI Security Verification Standard*; fijar versión consultada en cada revisión.
- CISA, *Incident Response* guidance y playbooks; adaptar a alcance y jurisdicción.

Cada referencia debe verificarse en el sitio oficial antes de una edición académica final. Este listado es un mapa de estándares, no una declaración de cumplimiento.

## 13. Criterios de “listo”

El sistema no se considera listo para producción hasta que: (a) exista implementación en el repositorio y SHA identificado; (b) los endpoints del contrato tengan tests de autorización positiva/negativa; (c) los playbooks sólo afecten activos autorizados; (d) la auditoría sobreviva reinicio y tenga verificación independiente; (e) backup/restore se haya ensayado; (f) secretos y permisos se revisen; (g) pruebas de staging y rollback pasen; (h) las métricas se reproduzcan; (i) un responsable humano y un proceso de incidentes estén definidos; (j) el despliegue se observe por SHA.

**Estado actual de este documento:** especificación versionada propuesta. La implementación del servicio, sus rutas API, conectores SIEM/SOAR, automatización de respuesta y despliegue no se afirman existentes por el hecho de documentarlos.
