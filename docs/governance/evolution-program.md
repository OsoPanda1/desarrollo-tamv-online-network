# TAMV Online Network — programa maestro de evolución técnico-operativa

**Versión:** 1.0  
**Corte documental:** 2026-11-30  
**Estado:** instrumento operativo inicial; no constituye auditoría externa ni certificación.

## 1. Objetivo

Convertir la visión unificada del ecosistema TAMV en una secuencia verificable de cambios de software, seguridad, interoperabilidad, operación y producción académica. El programa se ejecuta por repositorio y componente; no supone que todos los sistemas compartan base de datos, identidad, despliegue, claves o ciclo de vida.

## 2. Regla de evidencia

Los estados son independientes y no intercambiables:
1. **Declarado:** aparece en una especificación o documento.
2. **Implementado:** existe código o configuración identificable.
3. **Probado:** existe ejecución reproducible ligada al SHA exacto.
4. **Desplegado:** se identifica entorno, artefacto y commit desplegado.
5. **Verificado externamente:** existe evidencia atribuible a un tercero identificable.

Un estado no se deduce de otro. Un hash no prueba autoría; un test unitario no prueba seguridad total; una URL pública no prueba que corresponda al commit revisado; un DOI no prueba revisión por pares. El registro es un índice de trabajo, no una autoridad automática sobre la verdad de cada afirmación.

## 3. Registro operativo

La fuente machine-readable es `docs/governance/evolution-registry.json`. Cada sistema tiene ID estable, dominio, severidad, estado, alcance, referencias de código y prueba, evidencia, bloqueos y siguiente acción. Se añade el endpoint interno `GET /api/v1/governance/evolution`, protegido por Bearer token y deshabilitado de forma segura si `TAMV_EVOLUTION_API_TOKEN` no está configurado con al menos 32 caracteres. La respuesta incluye ETag calculado sobre el cuerpo exacto y no se almacena en cachés compartidas. Los consumidores externos deben recibir el token por un gestor de secretos y nunca desde el navegador. El validador `pnpm evolution:check` comprueba la estructura y evita estados de prueba, despliegue o verificación externa sin referencias mínimas.

El validador no ejecuta pruebas de los sistemas listados, no consulta despliegues, no verifica URLs y no realiza auditorías.

## 4. Orden de ejecución

### P0 — Seguridad y privacidad

- **SEC-WEBHOOK-ALLOWLIST:** cerrar PR #69 con CI completo en el SHA candidato y revisión independiente. Mantener el webhook deshabilitado hasta configurar secreto fuerte y propietario de staging en el entorno correspondiente.
- **ID-NVIDA-CORRELATION:** PR #5 retira el fingerprint SHA-512 determinista de correo de los nuevos registros y solicita limpieza de metadatos heredados al iniciar sesión. Sigue sin pruebas/build completos ni validación de staging; no elimina automáticamente datos de cuentas inactivas o copias.
- **BOOKPI-HASH-CRYPTOGRAPHIC:** PR #6 reemplaza el checksum aritmético por Web Crypto, serialización estable, redacción recursiva por claves de credenciales y rechazo de payloads circulares; añade regresiones. Sigue en borrador y sin ejecución válida de tests/lint/build en el SHA actual.
- **SECRETOS:** buscar secretos en código, historial, artefactos, documentación, logs y variables públicas. Si un secreto fue expuesto, revocarlo o rotarlo en su proveedor; borrar el texto no invalida una credencial comprometida.

### P1 — Integridad, gobernanza e interoperabilidad

- **MSR-LEDGER-SEMANTICS:** validar topología, persistencia, consenso y control de operadores; corregir terminología hasta que la evidencia respalde la afirmación.
- **GOV-AGENT-RUNTIME-BOUNDARY:** añadir pruebas adversariales sobre denegación por defecto, bypass de aprobación, presupuesto, revocación, redacción y kill switch; no conectar efectos reales hasta revisar el modelo de amenaza.
- **INTEROPERABILIDAD:** definir contratos explícitos por sistema: identidad, autorización, esquema/versionado, procedencia, idempotencia, errores, reintentos, límites de datos, retención y observabilidad. Un enlace entre repositorios no equivale a integración funcional.
- **MIGRACIONES:** planificar, ejecutar preflight, aplicar en staging, verificar esquema, ensayar rollback/restauración y adjuntar evidencia asociada al commit. No ejecutar migraciones productivas sin aprobación y respaldo verificado.

### P2 — Investigación y publicación

- Mantener una matriz afirmación → fuente → artefacto → método → resultado → limitación.
- Separar contribución conceptual, artefacto de software, evaluación empírica y validación externa.
- Registrar versiones, dependencias, entorno, comandos, semillas/datasets cuando aplique, resultados negativos y amenazas a la validez.
- No presentar una invitación editorial como aceptación ni una especificación como resultado experimental.
- Preparar el manuscrito de Frontiers después de cerrar reproducibilidad, estado del arte, límites, ética, privacidad, disponibilidad del código y evidencia de evaluación.

## 5. Contrato mínimo de integración entre sistemas

Toda integración nueva debe documentar y probar:
- **Identidad:** identificador interno, emisor, sujeto, nivel de confianza, revocación y minimización de datos.
- **Autorización:** acción, recurso, contexto, política default-deny, aprobador independiente y decisión auditable.
- **Datos:** esquema versionado, validación en frontera, clasificación, minimización, retención y eliminación.
- **Integridad:** algoritmo explícito, codificación canónica, versión del formato, vectores de prueba y modelo de claves cuando existan firmas.
- **Transporte:** autenticación apropiada al riesgo, límites, timeout, idempotencia, reintentos y protección contra replay.
- **Observabilidad:** trace_id no sensible, evento estructurado, correlación con commit y redacción de secretos/datos personales.
- **Operación:** health/readiness, rate limits, alertas, backups, recuperación y procedimiento de incidente.
- **Evidencia:** tests automatizados, resultados CI en el SHA exacto, enlace al despliegue cuando exista y revisión externa cuando se afirme.

Ningún adaptador debe elevar confianza, permisos o estado epistémico por el mero hecho de transformar o reenviar datos.

## 6. Puertas de liberación

Una liberación sólo avanza si se cumple todo lo aplicable:
1. Revisión del diff y del modelo de amenaza.
2. Instalación reproducible con lockfile congelado.
3. Suite de pruebas.
4. Typecheck.
5. Build de producción.
6. Auditoría de dependencias y secretos.
7. Preflight y pruebas de migración cuando aplique.
8. Revisión de accesibilidad, privacidad y regresión visual para cambios de UI.
9. Configuración externa validada sin exponer valores.
10. Aprobación independiente para cambios de alto riesgo.
11. Despliegue identificado por commit y smoke tests.
12. Plan de rollback y registro de resultados.

Un fallo en un gate bloquea el release correspondiente; no se sustituye por una cifra de avance subjetiva.

## 7. Gobierno del cambio

- Cada cambio debe tener alcance acotado, issue/PR, responsable, riesgo, pruebas y criterio de aceptación.
- Los cambios de seguridad no se mezclan con rediseños no relacionados.
- No se fusiona ni despliega un PR de seguridad sólo porque el código esté escrito.
- Los cambios de estado del registro deben asociarse con evidencia controlada por acceso y ligada a una versión.
- Los secretos nunca se guardan en este registro.
- Los resultados que no pudieron ejecutarse se declaran como no verificados; no se infieren.

## 8. Primera línea base

El registro distingue entre riesgos reportados y hallazgos confirmados. La inspección de `OsoPanda1/tamvonline-metanextgen` confirmó que `src/core/bookpi.ts` utilizaba un checksum aritmético no criptográfico; la corrección está propuesta en [PR #6](https://github.com/OsoPanda1/tamvonline-metanextgen/pull/6), todavía sin validación completa. También se confirmó que el puente MSR prepara un payload externo, pero no lo envía ni verifica por sí mismo una transacción; el mismo PR corrige el registro del identificador recibido. La implementación persistida separada de BookPI aún requiere auditoría de concurrencia, continuidad tras reinicio, canonicalización, privacidad y transacciones de base de datos. La inspección de `OsoPanda1/atlas-genesis` también confirmó que ID-NVIDA v1 derivaba un SHA-512 determinista del correo normalizado con una cadena fija en cliente y lo almacenaba en metadatos de Supabase. La corrección está en borrador en [PR #5](https://github.com/OsoPanda1/atlas-genesis/pull/5): retirar la generación para nuevas altas y solicitar limpieza de metadatos legados al iniciar sesión. La ejecución de pruebas y el login/signup de staging siguen pendientes. La limpieza global de cuentas inactivas, backups y copias no queda resuelta por ese cambio.

El hardening del webhook está en el PR #69, separado de la rama principal. Su estado es **propuesto**, no desplegado. Esta lista es un punto de partida vivo; no implica que todas las áreas del ecosistema hayan sido auditadas.

## 9. Comandos de validación

```bash
pnpm evolution:check
pnpm test
pnpm typecheck
pnpm build
pnpm audit --prod --audit-level high
```

Estos comandos describen el procedimiento. Sólo se declararán ejecutados cuando exista una salida verificable vinculada al SHA candidato.

## 10. Bloqueo operativo de CI

En el corte de trabajo, varios workflows de GitHub Actions terminaron en fallo de inicio antes de ejecutar pasos; las ejecuciones consultadas reportaron cero pasos y no asignaron runner. Esto no demuestra un defecto del código ni una validación correcta. La liberación queda bloqueada hasta revisar la configuración de Actions/runner, obtener logs útiles y ejecutar pruebas, typecheck, build y auditoría en el SHA exacto. Los estados Vercel/Meticulous de un commit anterior no sustituyen esas pruebas del candidato más reciente.

## 11. Primera integración entre TAMV e Isabella

Se ha fusionado en la rama principal el endpoint interno protegido de TAMV (`GET /api/v1/governance/evolution`). El contrato HTTP de autorización y ETag se aisló para pruebas en [TAMV PR #73](https://github.com/OsoPanda1/desarrollo-tamv-online-network/pull/73); un arnés Node aislado ejecutó 10/10 aserciones de autenticación y respuesta, pero los workflows del repositorio continúan fallando antes de ejecutar pasos, por lo que no se declara CI completo. El consumidor server-side de Isabella (`GET /api/v1/integrations/tamv/evolution`) está propuesto en [Isabella PR #62](https://github.com/OsoPanda1/ISABELLA-VERSION-TERMINUS-V6/pull/62), todavía no fusionado. El consumidor exige HTTPS, valida el esquema y los identificadores, limita la respuesta a 1 MB, rechaza redirecciones y usa timeout de 5 segundos. Para activar la conexión real se debe generar un token aleatorio de al menos 32 caracteres y configurarlo en ambos gestores de secretos, junto con la URL exacta del endpoint TAMV. No se debe exponer el token al navegador. El cliente de Isabella está cableado en una rama de propuesta, pero no se ha ejecutado aún una conexión entre despliegues.


## MSR pilot-node integration — 2026-11-30

Two implementation artifacts now have dedicated draft PRs:

- TAMV client: [PR #7](https://github.com/OsoPanda1/tamvonline-metanextgen/pull/7), current client commit `1156db8feff4ea3755f40ec149ff2465c7f79c2a8`.
- Isabella proxy: [PR #63](https://github.com/OsoPanda1/ISABELLA-VERSION-TERMINUS-V6/pull/63), current connector commit `cda78e0df5a76f5b0259adf33d7d425554913eed`.

### Acceptance criteria

1. Typecheck, lint, test suite and production build pass against each exact PR head.
2. Remote node URL uses HTTPS; the 64-character lowercase genesis hash is pinned through an independent trusted channel.
3. Every upstream operation checks the node's reported chain against the configured pin.
4. Isabella proxy routes require `GENESIS_ADMIN_API_TOKEN`, apply a dedicated rate limiter and return `Cache-Control: no-store`.
5. Transaction proxy forwards a caller-signed envelope; it does not sign transactions or store user/governance keys.
6. Staging smoke test records request class, HTTP status, deployment SHA and returned transaction sequence/hash without recording tokens or private data.
7. Inclusion proofs are checked against a master root obtained through an independent trusted channel; a proof response alone does not establish an externally anchored root.

### Evidence status

Both PRs remain drafts. At the last check, Isabella GitHub Actions failed without exposing executed steps, and its Vercel check was pending. The local Python test attempt was blocked because the available runtime had `cryptography 46.0.4`, while the artifact pins `cryptography 50.0.1` (ML-DSA support in the pinned dependency is required). Python `compileall` succeeded, but this is syntax evidence only—not a functional test pass.

The uploaded MSR 0.1.0 README explicitly identifies the implementation as a single-node pilot, without BFT/multi-node consensus, external blockchain anchoring, private Tamvcrumbs, a computed EOCT risk engine, key revocation/recovery or external audit. The connector must not be represented as delivering those missing capabilities.

### Deployment blockers

- No staging MSR node URL or independently pinned genesis hash is recorded.
- `TAMV_MSR_NODE_URL` and `TAMV_MSR_CHAIN` are not configured in the Isabella deployment secret manager.
- No authenticated live HTTP smoke test or successful transaction receipt has been recorded.
- CI must expose actionable failure logs and pass before either connector PR is merged.
