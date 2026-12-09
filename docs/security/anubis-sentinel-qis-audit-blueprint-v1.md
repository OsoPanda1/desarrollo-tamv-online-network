# ANUBIS SENTINEL + QIS v2.1 — auditoría técnica, arquitectura defensiva y contrato verificable

**Estado:** especificación de evolución; no certifica que los componentes estén desplegados.
**Versión documental:** 1.0.0
**Fecha:** 2026-12-09
**Ámbito:** revisión del código React entregado para TAMVQuantumSignatureV2 y del texto de diseño ANUBIS SENTINEL.
**Regla editorial:** ESPECIFICADO ≠ IMPLEMENTADO ≠ PROBADO ≠ DESPLEGADO ≠ CERTIFICADO.

## 1. Dictamen ejecutivo

El material contiene una demostración útil de Web Crypto (SHA-256 y ECDSA P-256) y una interfaz para enrolamiento, firma y verificación, pero no constituye por sí solo una identidad criptográfica persistente, un registro de auditoría resistente a manipulación, un autenticador de autoridad ni un sistema cuántico. Los guardianes, el estado de Bell, el supuesto motor cuántico, la predicción de amenazas y la capacidad de contraataque descritos son simulaciones o aspiraciones en el material entregado, no resultados demostrados.

La evolución segura prioriza: (1) autenticación de identidad fuera del cliente; (2) formato canónico interoperable; (3) validación estricta del sobre firmado; (4) claves persistentes gestionadas de forma segura; (5) registros append-only en servidor con controles de acceso; (6) respuesta automatizada limitada a activos autorizados, reversible y auditable; (7) pruebas reproducibles y métricas con datasets identificados. Se excluyen represalias contra sistemas de terceros, malware, ransomware inverso, DDoS, exfiltración, evasión de IDS y destrucción remota. Esas acciones no son controles defensivos fiables: pueden afectar a terceros inocentes, destruir evidencia y generar responsabilidad legal.

## 2. Taxonomía de evidencia de la enciclopedia

Cada afirmación técnica debe tener un ID estable y registrar:
- Texto exacto de la afirmación, componente/versión y fecha.
- Clase: **VISION**, **SPECIFICATION**, **IMPLEMENTED**, **TESTED**, **MEASURED**, **DEPLOYED**, **CERTIFIED**, **RETIRED**.
- Evidencia primaria: commit/archivo/líneas, prueba y resultado, pipeline, release, telemetría o informe independiente.
- Método y entorno: versión de runtime, sistema, hardware, configuración, dataset, tamaño de muestra y fecha.
- Límites, contraevidencia y condiciones de falsación.
- Responsable de revisión, revisor independiente, fecha de expiración/revisión y hash del artefacto.

No se permite ascender una afirmación de VISION a IMPLEMENTED por aparecer en una maqueta, documento, comentario, diagrama, código no ejecutado o resultado generado por IA. Un test unitario no demuestra seguridad en producción; un benchmark no se generaliza fuera de su dataset; una firma válida demuestra integridad del mensaje firmado bajo una clave, no la identidad civil de quien la controla.

## 3. Auditoría del código React entregado

### 3.1 Hallazgos de alta prioridad

| ID | Hallazgo | Riesgo / consecuencia | Tratamiento requerido |
|---|---|---|---|
| QIS-01 | El primer enrolamiento local permite que quien abre el navegador registre la frase inicial. | No demuestra que sea el creador legítimo; apropiación del enrolamiento. | Enrolamiento ligado a cuenta verificada, factor resistente a phishing y ceremonia de recuperación; no declarar autoridad por nombre estático. |
| QIS-02 | El verificador PBKDF2 se guarda en localStorage. | Almacenamiento legible/modificable por scripts del mismo origen; no protege contra XSS o perfil comprometido. | Eliminarlo como raíz de confianza. Preferir WebAuthn/passkeys y verificación de servidor; si es demo, no asociarle privilegios. |
| QIS-03 | Se genera un par ECDSA nuevo en cada autenticación. | El QID cambia entre sesiones y la identidad criptográfica no es persistente. | Clave registrada en un flujo de enrolamiento; política de rotación, revocación, recuperación y vinculación a cuenta. |
| QIS-04 | Se usa extractable: true al generar el par. | Amplía innecesariamente la superficie de exposición. | Usar extractable: false para la privada; exportar solo la pública y probar compatibilidad. |
| QIS-05 | stableStringify no es una implementación completa de JSON Canonicalization Scheme (RFC 8785). | Tipos como undefined, números especiales, normalización y valores malformados pueden producir ambigüedad o excepciones. | Adoptar implementación probada de RFC 8785 o formato binario canónico; rechazar tipos no admitidos. |
| QIS-06 | El verificador no valida exhaustivamente esquema, versión, algoritmo, límites ni campos obligatorios. | Entradas malformadas, downgrade, tipos inesperados o mensajes ambiguos. | Validación estricta antes de importar claves/verificar; rechazar algoritmos y versiones no permitidos. |
| QIS-07 | creator.name es una declaración dentro del payload. | Una firma válida no prueba que la persona nombrada controle la clave. | Mostrar “firmante declarado” salvo resolución contra identidad confiable firmada o registro institucional. |
| QIS-08 | La aprobación de guardianes se calcula en el cliente y se incluye como booleanos simulados. | No existe aprobación independiente ni quorum real. | Mantener simulated: true y no usarlo como autorización. Exigir firmas independientes de actores autorizados si se necesita quorum. |
| QIS-09 | signature.id se calcula, pero el verificador no lo valida. | El ID es metadato no validado por la lógica de verificación. | Recalcularlo si se conserva; no confundirlo con una firma adicional. |
| QIS-10 | El registro de auditoría vive en estado React y se limita a 100 entradas. | Se pierde al recargar y puede manipularse desde el cliente; no es evidencia forense durable. | Backend autenticado, append-only, actor, request ID, reloj del servidor, retención y controles de acceso. |
| QIS-11 | trustedQid es texto introducido por el usuario. | No es una raíz de confianza por sí mismo. | Resolver la clave contra registro confiable, certificado o pin distribuido por canal independiente. |
| QIS-12 | document_hash opera sobre texto UTF-8 exacto, mientras document_length cuenta unidades UTF-16. | La longitud no representa bytes; saltos de línea/codificación alteran el hash. | Definir bytes firmados y normalización; usar byteLength de la representación exacta y probar Unicode/CRLF. |
| QIS-13 | La métrica de tecleo compara promedios sin calibración. | No es biometría validada y puede filtrar patrones de comportamiento. | Desactivarla por defecto; consentimiento explícito, minimización y evaluación de error si se investiga. Nunca usarla como autenticador único. |
| QIS-14 | Las demoras de guardianes no aportan seguridad. | Pueden crear apariencia de proceso/autoridad inexistente. | Etiquetar la simulación y no usar temporizadores como prueba de aprobación. |
| QIS-15 | La firma no incluye política de expiración, audiencia ni contexto verificable. | Riesgo de reutilización fuera del propósito original. | Incluir schema_version, purpose, audience, created_at, document_media_type, document_digest y nonce; verificar cada política. |

### 3.2 Qué sí puede afirmarse

- Web Crypto puede calcular SHA-256 y crear/verificar firmas ECDSA P-256/SHA-256 cuando el navegador y el entorno soportan las operaciones.
- El hash es determinista para los mismos bytes.
- La verificación comprueba la firma respecto de la clave pública incluida en el propio sobre.
- La visualización de Bell se deriva de bytes del hash; no ejecuta circuito cuántico, no mide entrelazamiento y no ofrece aceleración cuántica.
- Los guardianes son simulados y no deben presentarse como control real.
- La aplicación es una demostración local, no un HSM, servicio de identidad, PKI, registro inmutable o plataforma de respuesta a incidentes.

### 3.3 Corrección de la afirmación sobre contraseña

PBKDF2 deriva un verificador; no convierte localStorage en almacenamiento seguro. El valor de iteraciones debe mantenerse versionado y revisarse según guías actuales y rendimiento del dispositivo. Para un producto con autoridad real, no construir recuperación de identidad privilegiada únicamente con una contraseña local. Preferir WebAuthn/passkeys, controles de servidor, limitación de intentos, recuperación independiente, notificaciones y registro de cambios.

## 4. Arquitectura ANUBIS SENTINEL defensiva

### 4.1 Capas

1. **Asset Registry:** inventario explícito de dominios, aplicaciones, cuentas cloud, repositorios, identidades y propietarios. Todo escaneo requiere alcance autorizado y límites explícitos.
2. **Telemetry Ingestion:** logs, eventos de identidad, endpoint, aplicación, cloud, DNS y red. Normalización, control de acceso, minimización y retención.
3. **Detection & Correlation:** reglas deterministas y detección estadística; ATT&CK es taxonomía, no certificación de eficacia.
4. **Risk & Policy Engine:** puntuación explicable, confianza de señal, criticidad del activo, alcance, impacto potencial y reversibilidad.
5. **SOAR Defensive Actions:** revocar sesión/token, aislar endpoint administrado, bloquear indicador en infraestructura propia, limitar tasa, activar challenge, deshabilitar credencial, congelar despliegue, activar backup protegido. Cada acción requiere precondiciones, TTL, propietario, rollback y auditoría.
6. **Honeypots / Deception:** trampas aisladas dentro del perímetro autorizado; nunca explotar, invadir o atacar el origen de una conexión.
7. **Evidence Ledger:** eventos append-only, control de acceso, retención, exportación y verificación de integridad. Una cadena hash detecta alteraciones respecto del ancla, pero no garantiza que el operador no haya reescrito toda la cadena.
8. **Human Governance:** aprobaciones por riesgo, escalamiento, doble control para acciones de alto impacto y mecanismo de apelación/incidente.
9. **Recovery & Resilience:** copias inmutables o aisladas, pruebas de restauración, gestión de secretos, recuperación de claves y modo degradado seguro.
10. **Evaluation Lab:** replay de eventos sintéticos, pruebas purple-team autorizadas, métricas con intervalos de confianza y datasets/versiones publicados.

### 4.2 Niveles de automatización permitidos

| Nivel | Acciones | Autorización |
|---|---|---|
| D0 — Observar | Correlacionar, alertar, preservar logs. | Automática. |
| D1 — Contener reversible | Rate-limit, challenge, revocar sesión propia, bloqueo temporal en infraestructura propia. | Política preaprobada, alcance verificado, TTL y rollback. |
| D2 — Contención de alto impacto | Aislar equipo corporativo, deshabilitar cuenta privilegiada, detener despliegue o cambiar reglas críticas. | Aprobación humana o doble control según impacto. |
| D3 — Recuperar | Restaurar backup, rotar credenciales, reconstruir sistemas. | Runbook aprobado, verificación de integridad y aprobación según criticidad. |
| Prohibido | DDoS contra terceros, malware, ransomware inverso, exfiltración, destrucción, acceso no autorizado, evasión o represalia automatizada. | No se implementa. Preservar evidencia y escalar a proveedor/CSIRT/autoridad competente. |

### 4.3 Reglas de seguridad para la respuesta automática

- DEFAULT_DENY: ninguna acción se ejecuta si no hay activo, propietario, alcance y permiso verificados.
- Fail closed: si faltan contexto, telemetría, identidad del activo o política, limitarse a alertar y preservar evidencia.
- Idempotencia: reintentar una acción no debe multiplicar el impacto.
- TTL obligatorio para bloqueos temporales; vencimiento seguro y revisión.
- Kill switch documentado, probado y accesible al equipo de respuesta.
- Rollback disponible antes de activar una acción.
- Human-in-the-loop para acciones irreversibles o con riesgo de indisponibilidad.
- No attribution-as-authorization: atribuir una IP o cuenta no autoriza acciones contra ella.
- Audit trail: registrar política, evidencia, decisión, actor, resultado y reversión, sin secretos ni datos personales innecesarios.

## 5. Computación cuántica, privacidad y criptografía poscuántica: afirmaciones que deben corregirse

- Un escáner no se vuelve cuántico por llamarse QuantumNetworkAnalyzer. No hay base para afirmar que escanea 0.0.0.0/0 en 100 ms ni que explora “2^127 estados de red”.
- Número de qubits y topología física no demuestran ventaja útil para ciberseguridad. Publicar circuito, ruido, comparación clásica, hardware real, coste y resultados replicables.
- QAOA y VQE son familias de algoritmos híbridos; no son motores generales de predicción de amenazas. Requieren problema formalizado y baseline clásico.
- Entrelazamiento no habilita comunicación instantánea, canal indetectable ni captura sin colapso de información clásica. No permite señalización superlumínica.
- VaultGemma no implica automáticamente que cualquier sistema tenga ε ≤ 1.5. La garantía depende del mecanismo, dataset, composición, delta, muestreo, entrenamiento y contabilidad publicados.
- “Gemma 4 Sonnet” mezcla nomenclaturas de familias/proveedores y requiere referencia primaria exacta. Verificar nombre y disponibilidad al versionar inventario.
- Kyber y Dilithium son nombres históricos de algoritmos estandarizados como ML-KEM y ML-DSA en FIPS 203 y 204. SPHINCS+ se estandarizó como SLH-DSA en FIPS 205. Nombrar un algoritmo no demuestra integración.
- ECDSA P-256 es criptografía clásica y no es resistente a un adversario cuántico criptográficamente relevante. Documentar agilidad criptográfica y probar bibliotecas validadas; no improvisar criptografía.
- La privacidad diferencial no garantiza anonimato absoluto ni cumplimiento automático de GDPR.
- Blockchain no vuelve automáticamente inmutable ni verdadero un dato. Comparar con ledger firmado más sencillo y documentar modelo de amenaza, gobernanza, privacidad, coste y recuperación.

## 6. Contrato de firma recomendado (sobre v1)

El sobre debe validarse contra un esquema versionado. Campos mínimos sugeridos:

    {
      "schema": "org.tamv.qis.signature/1",
      "purpose": "document-integrity",
      "document": {
        "media_type": "text/plain; charset=utf-8",
        "digest_algorithm": "SHA-256",
        "digest": "<lowercase-hex>",
        "byte_length": 0
      },
      "signer": {
        "key_id": "<identifier-resolved-by-trusted-registry>",
        "public_key": "<JWK-or-registered-key-reference>"
      },
      "signature": {
        "algorithm": "ECDSA-P256-SHA256",
        "value_base64url": "<signature>"
      },
      "created_at": "<RFC3339 UTC>",
      "expires_at": null,
      "nonce": "<random-value>",
      "trust": {
        "identity_verified": false,
        "guardian_approvals": "not-applicable"
      }
    }

El JSON es un contrato ilustrativo, no un estándar adoptado. En implementación interoperable, usar RFC 8785 para canonicalización JSON o un esquema alternativo con bytes definidos sin ambigüedad. Rechazar propiedades duplicadas, algoritmo no permitido, tamaños excesivos y valores malformados. La clave de confianza debe resolverse por registro externo; no basta con confiar en la clave que el firmante adjunta.

## 7. API de referencia (contrato propuesto, no API desplegada)

Prefijo: /api/security/v1. Todas las rutas requieren TLS, autenticación y autorización en servidor; respuestas incluyen request_id. No aceptar autoridad solo porque venga en JSON del navegador.

| Método / ruta | Propósito | Requisitos de seguridad |
|---|---|---|
| POST /enrollments | Iniciar enrolamiento de clave para cuenta existente. | Sesión autenticada, step-up auth, nonce de un solo uso, rate limit. |
| POST /enrollments/{id}/confirm | Confirmar posesión de clave y registrar clave pública. | Prueba ligada a nonce y cuenta; evento de auditoría. |
| GET /keys/{keyId} | Obtener metadatos de clave pública y estado. | Solo material público; active/revoked/expired. |
| POST /signatures/verify | Verificar sobre y digest. | Límites de tamaño, esquema estricto, allowlist de algoritmos. |
| POST /security/events | Ingestar evento defensivo. | Actor autenticado, schema, idempotency key, rate limit, sanitización. |
| POST /response-actions/{actionId}/approve | Aprobar acción defensiva predefinida. | RBAC/ABAC, MFA, doble control cuando aplique, motivo y expiración. |
| POST /response-actions/{actionId}/execute | Ejecutar acción autorizada sobre activo propio. | Ownership/scope, política, precondiciones, TTL, rollback y kill switch. |
| POST /response-actions/{actionId}/rollback | Revertir acción reversible. | Idempotencia, verificación de estado y auditoría. |
| GET /audit/events | Consultar eventos permitidos. | Paginación, minimización y sin secretos. |
| POST /audit/verify | Verificar cadena/checkpoint exportado. | Declarar alcance y ancla de confianza; no afirmar “inmutable” sin anclaje externo. |

Códigos recomendados: 400 esquema inválido; 401 no autenticado; 403 sin permiso; 404 recurso no visible; 409 nonce/replay/conflicto; 413 tamaño excedido; 422 firma/digest no válido; 429 límite; 503 dependencia de seguridad no disponible. La semántica final debe coincidir con la API real y sus pruebas.

## 8. Diagramas de secuencia

### 8.1 Verificación de firma

    sequenceDiagram
      actor U as Usuario
      participant UI as Cliente
      participant API as Verify API
      participant REG as Registro de claves confiables
      participant V as Verificador
      U->>UI: Documento + sobre de firma
      UI->>API: POST /signatures/verify
      API->>API: Validar tamaño y esquema
      API->>REG: Resolver key_id y estado
      REG-->>API: Clave pública / estado / identidad verificada
      API->>V: Verificar digest, canonicalización y firma
      V-->>API: Resultado técnico
      API-->>UI: válido / inválido / identidad no verificada
      UI-->>U: Mostrar cada comprobación por separado

### 8.2 Respuesta defensiva controlada

    sequenceDiagram
      participant T as Telemetría
      participant D as Motor de detección
      participant P as Motor de políticas
      participant H as Aprobación humana
      participant SOAR as Orquestador defensivo
      participant A as Adaptador de activo propio
      participant L as Ledger de auditoría
      T->>D: Evento normalizado
      D->>P: Señal + confianza + activo
      P->>P: Verificar alcance, propiedad, impacto y reversibilidad
      alt Acción D0/D1 preaprobada
        P->>SOAR: Plan con TTL y rollback
      else Acción D2/D3
        P->>H: Solicitar aprobación con evidencia
        H-->>P: Aprobar / rechazar
        P->>SOAR: Plan autorizado o cancelación
      end
      SOAR->>L: Registrar decisión previa
      SOAR->>A: Ejecutar solo en activo autorizado
      A-->>SOAR: Resultado
      SOAR->>L: Registrar resultado y referencia de rollback
      SOAR-->>P: Estado final

### 8.3 Flujo de evidencia versionada

    flowchart TD
      A[Fuente primaria] --> B[Captura con fecha y hash]
      B --> C[Registro de afirmación con ID]
      C --> D{¿Qué tipo de evidencia existe?}
      D -->|Solo documento/idea| E[VISION o SPECIFICATION]
      D -->|Código identificable| F[IMPLEMENTED provisional]
      F --> G{¿Prueba reproducible pasó?}
      G -->|No| H[IMPLEMENTED, no probado]
      G -->|Sí| I[TESTED en entorno declarado]
      I --> J{¿Telemetría y release verificables?}
      J -->|No| K[No afirmar producción]
      J -->|Sí| L[DEPLOYED con límites y fecha]
      E --> M[Revisión independiente]
      H --> M
      K --> M
      L --> M

## 9. Runbooks operativos mínimos

### RS-01 — Incidente sospechoso
1. Abrir incidente con ID y reloj UTC.
2. Preservar logs originales y metadatos; registrar quién accedió.
3. Validar que el activo está en inventario y dentro del alcance autorizado.
4. Clasificar severidad con criterios versionados; no atribuir intención automáticamente.
5. Aplicar solo contención autorizada y reversible.
6. Notificar a responsable del activo, proveedor o CSIRT conforme al plan.
7. Verificar recuperación, rotar credenciales afectadas y cerrar con análisis post-incidente.
8. Publicar métricas agregadas sin secretos ni datos personales.

### RS-02 — Fallo de servicio de políticas
1. Poner SOAR en modo observe-only.
2. No ejecutar acciones que dependan de la política ausente.
3. Mantener telemetría y preservación de evidencia.
4. Alertar al on-call y registrar causa.
5. Recuperar política desde artefacto firmado/versionado.
6. Ejecutar pruebas de contrato y dry-run.
7. Rehabilitar acciones gradualmente con aprobación.

### RS-03 — Rotación/revocación de clave
1. Confirmar identidad por canal de recuperación independiente.
2. Revocar clave anterior en el registro confiable.
3. Registrar motivo, actor, fecha y referencias del incidente.
4. Enrolar clave nueva y demostrar posesión mediante nonce.
5. Mostrar firmas antiguas con estado histórico, no como firmas actuales.
6. Notificar a consumidores y actualizar pinning/cache.
7. Probar restauración y procedimiento de emergencia.

### RS-04 — Restauración de evidencia
1. Identificar checkpoint y ancla externa de confianza.
2. Verificar hashes y firmas de exportaciones.
3. Comparar secuencias y detectar huecos/duplicados.
4. Restaurar a entorno aislado.
5. Validar permisos, retención y ausencia de secretos expuestos.
6. Documentar límites: cadena íntegra no demuestra la veracidad de los eventos originales.

## 10. Métricas y puertas de aceptación

No publicar como resultados las cifras del borrador (99.87%, <100 ms, <0.001%, 99.999%, 98%, ε≤1.5) hasta que exista evidencia replicable. Cada KPI requiere definición, dataset, baseline, tamaño de muestra, intervalo de confianza, umbral, owner y pipeline de medición.

- **G0 Alcance:** inventario de activos, propietario y permisos.
- **G1 Threat model:** STRIDE/abuso, límites y terceros potencialmente afectados.
- **G2 Correctitud:** unit, property-based, fuzzing y pruebas negativas.
- **G3 Seguridad:** SAST, dependencias, secretos, SBOM, permisos y rollback.
- **G4 Operación:** observabilidad, rate limit, runbooks, backup y restauración probada.
- **G5 Evaluación:** dataset versionado, baseline clásico, falsos positivos/negativos y resultados reproducibles.
- **G6 Release:** artefactos firmados, provenance, revisión humana, staging, canary y rollback.
- **G7 Producción:** aprobación explícita, monitorización, postmortem y revisión periódica.

Criterio mínimo para acciones automáticas: 100% de pruebas negativas de autorización/scope deben bloquear ejecución; 100% de acciones deben emitir evento de auditoría; ninguna acción irreversible automática; rollback probado en staging; kill switch ejercitado. Son criterios de diseño, no resultados actuales.

## 11. Plan de implementación por incrementos

1. **P0 — Desinflar afirmaciones:** marcar quantum/guardianes/DP/precisión/contraataque como no demostrados; retirar claims de autoridad absoluta.
2. **P1 — QIS seguro:** schema versionado, canonicalización RFC 8785 probada, validación estricta, identidad de clave externa, límites y tests Unicode/replay/tampering.
3. **P2 — Backend de identidad y auditoría:** cuentas, WebAuthn, registro de claves, revocación, rate limit y log durable; no confiar en cliente para autorización.
4. **P3 — SOAR defensivo:** inventario, adaptadores de solo lectura inicialmente, dry-run, acciones reversibles con TTL/rollback, RBAC y doble control.
5. **P4 — Corpus científico:** registro de afirmaciones, bibliografía DOI/URL, control de versiones, contradicciones, revisión independiente y exportación RO-Crate.
6. **P5 — Evaluación:** CI, pruebas de seguridad, benchmark reproducible, dataset y reporte de métricas con límites.
7. **P6 — Operación:** runbooks ensayados, recuperación, SBOM, procedencia de release y revisión de producción.

## 12. Fuentes primarias y estándares para el corpus

- W3C, PROV-O: https://www.w3.org/TR/prov-o/
- RFC 8785, JSON Canonicalization Scheme: https://www.rfc-editor.org/rfc/rfc8785
- W3C Web Cryptography API: https://www.w3.org/TR/WebCryptoAPI/
- NIST FIPS 203, ML-KEM: https://csrc.nist.gov/pubs/fips/203/final
- NIST FIPS 204, ML-DSA: https://csrc.nist.gov/pubs/fips/204/final
- NIST FIPS 205, SLH-DSA: https://csrc.nist.gov/pubs/fips/205/final
- NIST AI RMF 1.0: https://doi.org/10.6028/NIST.AI.100-1
- NIST SP 800-61 Rev. 2, Computer Security Incident Handling Guide: https://csrc.nist.gov/pubs/sp/800/61/r2/final
- MITRE ATT&CK: https://attack.mitre.org/
- RO-Crate 1.2: https://w3id.org/ro/crate/1.2
- FAIR for Research Software (FAIR4RS): https://doi.org/10.15497/RDA00065
- OWASP AI Security Verification Standard: https://owasp.org/www-project-artificial-intelligence-security-verification-standard-aisvs/

Son puntos de partida normativos e interoperables; su inclusión no certifica cumplimiento de TAMV. Cada afirmación específica debe enlazar a una versión concreta de la fuente y a evidencia del repositorio.

## 13. Estado final de este artefacto

- **Revisado:** código React y texto de arquitectura incluidos en la solicitud.
- **No inspeccionado:** el artefacto externo llamado anubis_sentinel_complete, porque no se proporcionó URL ni se adjuntó el archivo fuente independiente. La línea 644:23 no puede localizarse sin ese archivo exacto.
- **No ejecutado:** build, tests, compatibilidad de navegador, fuzzing, pentest ni despliegue.
- **No implementado por este documento:** API, backend, registro de claves, SOAR, QPU, DP-SGD, honeypots reales, blockchain o integración CSIRT.
- **Siguiente condición técnica:** convertir el diseño en código sobre rutas existentes solo después de revisar su estructura y contratos actuales; añadir pruebas y CI para cada cambio.
