# TAMV Online Network — Ruta a una arquitectura funcional

- **Corte de revisión:** 2026-11-28
- **Código canónico de trabajo:** `CANON-EOC-TAMV-UNIFIED-FUNCTIONAL-2026-V1.0`
- **Estado de este documento:** decisión arquitectónica / criterios de aceptación; no certifica implementación.
- **Repositorio:** `OsoPanda1/desarrollo-tamv-online-network`
- **Regla de evidencia:** `SPECIFIED ≠ IMPLEMENTED ≠ TESTED ≠ PILOTED ≠ PRODUCTION`

## 1. Dictamen

TAMV debe evolucionar desde un monolito modular con workers y adaptadores acotados. No se crearán servicios independientes solo para dar forma de despliegue a cada nombre conceptual. La separación se justifica por límites de confianza, necesidades operativas, escalabilidad o propiedad demostrables.

El primer plano operativo será clásico y seguro: identidad, autorización, políticas deterministas, servicios Isabella, respuesta defensiva autorizada y registro de evidencia. La criptografía poscuántica (PQC) se evalúa como migración criptográfica independiente; la computación cuántica queda aislada en un laboratorio de investigación opcional. PQC no implica ejecutar algoritmos en hardware cuántico.

Esta decisión no declara que los módulos mencionados ya estén conectados. Cada capacidad debe demostrar su propio estado mediante commit, pruebas, entorno y evidencia.

## 2. Arquitectura objetivo

```text
Cliente / servicio
  -> gateway y autenticación verificada
  -> principal confiable (identidad, tenant, roles/scopes derivados de claims)
  -> CROWN: política versionada, autoridad, evidencia, seguridad y revisión
  -> Isabella: propone/explica; solo usa herramientas permitidas
  -> SOAR defensivo: assess -> plan -> dry-run -> approve -> execute -> verify -> rollback
  -> outbox transaccional e idempotencia durable
  -> BookPI: eventos minimizados, procedencia y evidencia verificable
  -> TPVA: CI/CD, SBOM, procedencia de build/release y pruebas

Rutas aisladas:
  PQC provider: algoritmos reales en software clásico; piloto de interoperabilidad
  quantum-lab: simuladores/experimentos sin permisos de autorización o ejecución
  AEGIS-KINETA: separado del plano IT; solo con proceso físico y evaluación OT definidos
```

### Responsabilidades no intercambiables

- **Identidad** autentica al principal; una firma de artefacto no sustituye el login.
- **Autorización/CROWN** toma decisiones deterministas a partir de políticas versionadas y datos confiables.
- **Isabella** puede proponer, razonar y explicar, pero no puede concederse autoridad ni rebajar controles.
- **SOAR** solo ejecuta playbooks defensivos explícitos y aprobados; acciones de impacto deben tener aprobación humana real.
- **BookPI** registra lo ocurrido; no convierte un evento falso en verdadero ni garantiza inmutabilidad solo por calcular hashes.
- **TPVA** verifica procesos de build y release; un badge o recibo no es certificación externa.
- **Quantum Lab** no firma, no autoriza y no ejecuta acciones operativas.
- **PQC provider** es independiente del quantum-lab y no requiere QPU para ejecutar ML-KEM o ML-DSA.

## 3. Decisiones de alcance para el MVP

| Módulo | Decisión inicial | Puerta para ampliación |
|---|---|---|
| QIS / identidad e integridad | Adaptador al servicio de identidad y claves existente; no crear un autenticador paralelo | Enrolamiento, asociación de clave, rotación, revocación y pruebas de compromiso |
| CROWN / LATAMV | Motor determinista de políticas con versión, vigencia, propietario, alcance y motivo | Pruebas negativas, fuentes vigentes y revisión humana/legal cuando aplique |
| Isabella | Orquestación con herramientas allowlisted y límites de autoridad | Tests de prompt injection, proveedor indisponible y herramientas no autorizadas |
| BookPI / IGDS | Registro de evidencia minimizada, esquema versionado, outbox e idempotencia | Pruebas de omisión, replay, concurrencia, pérdida de cola y restauración |
| TPVA | CI/CD, SBOM, procedencia y releases verificables | Verificación desde máquina limpia y evidencia firmada/externa según el riesgo |
| ASAMS | Inventario de activos, dependencias y exposición de activos autorizados | Cobertura medible, dueño por activo y permisos documentados |
| SOAR | Un playbook defensivo reversible en dry-run antes de ejecución | Aprobación, idempotencia, verificación post-acción y rollback probado |
| PQC | Inventario criptográfico y piloto separado | Implementación mantenida, vectores conocidos, interoperabilidad y benchmark |
| Quantum Core | Laboratorio opcional apagado por defecto | Baseline clásico fuerte y beneficio medido, reproducible y relevante |
| AEGIS-KINETA | Fuera del MVP | Caso físico real, límites de fabricante, evaluación OT y hardware-in-the-loop |
| Fabric/BFT, ZK universal, pasaporte soulbound | No incluir en MVP | Necesidad multi-organización o afirmación verificable concreta con emisor/revocación |
| NIS2 / privacidad diferencial | No declarar cumplimiento integrado | Evaluación de aplicabilidad, datos, responsable y fuente oficial vigente |

## 4. Requisitos de seguridad para Quantum Bridge

Los siguientes puntos se consideran bloqueos de integración según la revisión estática aportada. No significan que esta rama haya ejecutado o reproducido los adjuntos.

### P0 — bloquean la integración

1. **Autoridad confiable:** el cliente no puede elegir `tenantId`, scopes, rol ni clasificación de datos. Derivarlos de claims verificados en el gateway. El worker recibe una tarea interna autorizada, no autoridad declarada por el cuerpo HTTP.
2. **Arranque del pool:** inicializar el servicio durante el startup, esperar estado `ready` de cada worker requerido y fallar readiness si no hay workers disponibles.
3. **Entorno del worker:** no heredar `process.env` completo. Usar allowlist explícita de variables y no pasar secretos de sesión, base de datos, nube o firma.
4. **Idempotencia durable:** autorizar antes de consultar resultados reutilizables. Persistir atómicamente clave, principal, tenant y hash de solicitud; misma clave con payload diferente debe rechazarse. La memoria local no es suficiente entre réplicas/reinicios.
5. **Un solo entrypoint:** no concatenar versiones incompatibles v4/v6. Mantener un único protocolo JSONL documentado y mover código antiguo a archivo histórico o retirarlo.
6. **Ciclo de vida del worker:** estados explícitos `starting/ready/busy/terminating/dead`; no reutilizar ni reemplazar un proceso hasta confirmar su salida y finalizar su ciclo de vida.
7. **Autenticación HTTP:** middleware real, validación de origen cuando corresponda, autorización, rate limit y respuestas negativas probadas. Un cast TypeScript no valida un token.
8. **Mock fuera de producción:** un algoritmo stub debe producir estado `MOCK` y ser rechazado por build/policy de producción.

### P1 — bloquean piloto operativo

1. No etiquetar un fallback trigonométrico como resultado equivalente a un circuito. Si no existe solver clásico equivalente, responder `DEGRADED_NO_COMPARABLE_RESULT`.
2. No exponer `QAOA`, `VQE`, `QNN` ni `kernel` si el runtime ejecuta un circuito genérico. Renombrar la demo con precisión o implementar y probar cada algoritmo.
3. La firma BookPI no puede ser nullable en un evento que la política exige firmado. Registrar secuencia/cabeza de cadena de forma coordinada, firmar mediante un servicio de claves y verificar la cadena.
4. Eliminar cualquier fallback que derive claves desde semilla pública. Separar claves por propósito y documentar rotación. HMAC/MAC interno no se presenta como firma pública.
5. Validar circuitos: coincidencia entre wires solicitados y definidos, shots válidos, puertas compatibles y restricciones de medición.
6. Sustituir el límite fijo de wires por presupuestos de memoria, concurrencia, profundidad, shots y tiempo. Un vector de estado complejo de 32 qubits requiere al menos 64 GiB en bruto, antes de overhead.
7. Separar dependencias opcionales: simulador base y plugin Qiskit solo cuando se use. Eliminar dependencias experimentales no utilizadas.
8. Validar esquema y tamaño de respuesta del worker, salida excesiva, JSON inválido, timeout, caída, reinicio y shutdown.

### Estados de resultado obligatorios

- `SIMULATOR_COMPLETED`: el proveedor de simulación configurado completó el trabajo.
- `HARDWARE_COMPLETED`: backend físico identificado y confirmado por evidencia del proveedor.
- `DEGRADED_NO_COMPARABLE_RESULT`: fallback sin equivalencia demostrada.
- `REJECTED`: política, autorización o validación rechazó la solicitud.
- `FAILED`: ejecución fallida.
- `MOCK`: implementación de prueba; no se puede convertir en producción mediante configuración de UI.

No inferir hardware físico a partir del nombre del proveedor ni del resultado JSON.

## 5. Identidad, autenticación y firmas

- ECDSA P-256 con SHA-256 es criptografía clásica; no es una firma poscuántica.
- Un QID derivado de la clave pública es una huella de esa clave, no prueba de identidad humana ni de autorización vigente.
- La autenticación de cuenta, la autorización de operaciones y la firma de artefactos son contratos distintos.
- No guardar claves privadas de firma en `localStorage`.
- Para contraseñas, evaluar Argon2id si el entorno lo permite; si se usa PBKDF2-HMAC-SHA-256, configurar parámetros alineados con recomendaciones actuales y permitir actualización. Cada cuenta requiere sal aleatoria única.
- ML-KEM es un mecanismo de encapsulación de claves, no un cifrador de documentos. ML-DSA y SLH-DSA son esquemas de firma. Usar los nombres normativos FIPS 203–205.
- No inventar un combinador híbrido propio ni permitir downgrade silencioso. Medir tamaños, latencia, CPU, interoperabilidad, certificados y rollback.
- No declarar validación/certificación FIPS solo por usar una biblioteca que implemente el algoritmo.

## 6. Libro de evidencia y recuperación

Para el MVP, preferir base transaccional + outbox + idempotencia durable + eventos versionados + raíz de Merkle anclada periódicamente en almacenamiento separado y protegido. La clave de firma debe ser distinta de la clave administrativa de la aplicación.

Los eventos deben minimizar datos personales. La evidencia sensible permanece fuera del registro append-only; el evento conserva referencia verificable, clasificación y política de retención. Ausencia de heartbeat o pérdida de una fuente significa `UNKNOWN/INCOMPLETE`, no cumplimiento.

Pruebas mínimas: alteración, omisión, replay, duplicación concurrente, pérdida de cola, fallo de firma, rotación, reinicio, restauración desde backup y verificación de cadena. Un hash o Merkle tree no prueba por sí mismo la veracidad del evento original.

No desplegar Fabric solo para llamar “inmutable” al registro. Evaluarlo únicamente si varias organizaciones independientes deben validar y gobernar el mismo registro y pueden operar nodos separados.

## 7. Respuesta defensiva SOAR

Flujo obligatorio:

```text
assess -> plan -> dry-run -> approve -> execute -> verify -> rollback
```

Acciones iniciales admisibles: abrir incidente, reunir evidencia, elevar alerta, limitar una cuenta o aislar un activo propio dentro de un playbook aprobado y reversible. No se implementarán explotación, propagación, contraataques a terceros ni acciones de impacto físico iniciadas por un modelo.

Cada ejecución debe llevar `idempotency_key`, principal, alcance, motivo, versión de política, vencimiento, aprobación, resultado y referencia de evidencia. Ensayar modelo indisponible, proveedor malicioso, identidad revocada, evento repetido, cola perdida, política no disponible y rollback.

## 8. Laboratorio cuántico y AEGIS

### Quantum Lab

- Desactivado por defecto en producción.
- Sin credenciales ni permisos para autorizar, firmar o ejecutar SOAR.
- Datos sintéticos o anonimizados.
- Un SDK por experimento, con versiones fijadas.
- Comparación contra baseline clásico fuerte en las mismas instancias, semillas, hardware y límites.
- Reportar calidad, tiempo total, compilación, muestras, coste, estabilidad y hardware.
- Si no existe ventaja reproducible en una métrica útil, mantenerlo como investigación.
- QuantumKatas archivado y material formativo no debe tratarse como suite de regresión de seguridad de producción.

### AEGIS-KINETA

Los umbrales globales de temperatura, vibración, corriente o latencia son placeholders hasta que se deriven de equipo y proceso reales. La parada segura debe estar en un controlador independiente del LLM/SOAR. Progresión: simulación -> hardware-in-the-loop -> entorno aislado -> instalación autorizada y revisada por responsable OT.

## 9. Puertas de aceptación

| Puerta | Entregable | Criterio de salida |
|---|---|---|
| G0 — Congelar y medir | Repo, commit, inventario, amenazas, dependencias y responsables | Build limpio y CI reproducible; discrepancias de readiness vinculadas a evidencia |
| G1 — Núcleo seguro | Identidad, roles, CROWN, secretos, API modular | Pruebas negativas de permisos; fail-closed demostrado |
| G2 — Evidencia | Outbox, BookPI, TPVA, SBOM y procedencia | Alteración/replay/omisión/cola perdida/restauración probados |
| G3 — PQC piloto | Inventario criptográfico y uno o dos límites de confianza | Vectores conocidos, interoperabilidad y rendimiento medidos; downgrade rechazado |
| G4 — SOAR defensivo | Un playbook reversible y dry-run | Cero acciones no autorizadas en pruebas adversariales; aprobación y rollback demostrados |
| G5 — AEGIS opcional | Piloto físico acotado | Invariantes de seguridad y HIL demostrados; revisión OT |
| G6 — Quantum R&D opcional | Benchmark de un problema | Baseline clásico fuerte, resultados reproducibles y beneficio medido |

Ninguna puerta se considera superada por existir una especificación, README, mock o captura de pantalla.

## 10. Evidencia que debe acompañar cada capacidad

Cada capacidad debe declarar:

- ID de requisito y propietario.
- Commit exacto y hash del artefacto.
- Estado: `SPECIFIED`, `IMPLEMENTED`, `TESTED`, `PILOTED` o `PRODUCTION`.
- Comandos y entorno de ejecución.
- Pruebas positivas, negativas, de abuso y recuperación.
- Resultado reproducible de CI y evidencia de despliegue, cuando aplique.
- Amenazas cubiertas y fuera de alcance.
- Defectos abiertos, responsable y mitigación.
- Procedimiento de rollback y prueba de restauración.
- Revisión independiente para cualquier afirmación de producción o cumplimiento.

Un porcentaje global de avance no sustituye la evidencia por capacidad. Las cifras declaradas en documentación externa deben fijarse a un commit y a un método de cálculo reproducible antes de compararlas.

## 11. Secuencia de trabajo propuesta

1. Congelar los repositorios y commits canónicos que contienen TAMV y Quantum Bridge.
2. Obtener los archivos reales del bridge y fijar un único entrypoint, protocolo y lockfile.
3. Reproducir los bloqueos P0 en un entorno aislado antes de corregirlos.
4. Añadir pruebas negativas para autoridad, tenant, scopes, idempotencia, timeout y ciclo de vida de workers.
5. Implementar las correcciones en una rama dedicada y conservar los stubs fuera de rutas productivas.
6. Ejecutar pruebas, typecheck, build y pruebas de integración con resultados adjuntos al PR.
7. Solo después, integrar el adaptador con CROWN, BookPI y el contrato de TPVA existente.
8. Mantener Quantum Lab y cualquier piloto AEGIS fuera del plano operativo hasta superar sus puertas específicas.

## 12. Estado de esta revisión

Este documento registra decisiones y criterios basados en la especificación recibida y en los hallazgos estáticos descritos en ella. **No afirma que los archivos adjuntos hayan sido ejecutados, que el bridge esté corregido, que PQC real esté integrada ni que se haya realizado un despliegue.**

Antes de implementar el bridge, deben estar disponibles los archivos de código y dependencias originales en un repositorio o adjunto accesible. La integración debe hacerse sobre una rama de trabajo, con pruebas reproducibles, revisión de diff y pull request; no directamente sobre producción.
