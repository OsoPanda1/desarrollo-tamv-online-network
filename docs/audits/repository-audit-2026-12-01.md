# Auditoría integral del repositorio TAMV — corte 2026-12-01

## Estado y alcance

- Repositorio: `OsoPanda1/desarrollo-tamv-online-network`.
- Base remota inspeccionada: `main`, commit `4758cd1607f391a4a7bf087d98b1d0890c7b02d5`.
- Rama de endurecimiento: `evolution/msr-production-hardening-2026-12-01`.
- La rama local `evolution/msr-2026-12-01`, commit corto `ad05659`, descrita en el informe local del mismo día, **no existe en las referencias remotas consultables**. Este trabajo parte de la base remota actual y no contiene automáticamente los cambios de aquel commit local.
- Tipo de revisión hasta el momento: lectura estática de archivos y contratos del repositorio remoto. No se afirma que la suite, el typecheck o el build hayan sido ejecutados en un checkout local de esta rama.

## Hallazgos prioritarios

### P0 — Integridad de la historia de cambios

La numeración de migraciones de la rama local descrita en el informe previo colisiona con el estado remoto: `main` ya contiene `0011_social_relay_publications.sql` y `0012_community_forum.sql`. Por tanto, la migración MSR llamada `0011_msr_v3_ledger.sql` en el trabajo local no puede fusionarse literalmente. Antes de portar esos cambios se debe reconciliar el historial y asignar el siguiente número libre (`0013` en la base observada), revisar dependencias y ejecutar el plan de migración contra staging. No renumerar una migración ya aplicada en entornos existentes.

### P0 — Límite de confianza de la verificación MSR

MSR v2 implementa canonicalización, recibos, Ed25519, pruebas Merkle y verificación determinista. El módulo declara explícitamente que persistencia transaccional, outbox/inbox, testigos reales, RFC 3161, ML-DSA/SLH-DSA y consenso distribuido no están implementados en esa capa.

La nueva ruta `POST /api/v2/msr/receipts/verify` de esta rama acepta un recibo y manifiesto de claves aportados por el solicitante. Valida integridad respecto de ese manifiesto, pero no puede afirmar que el manifiesto sea una raíz de confianza institucional. La respuesta declara `authoritative_identity_verified: false`. No usar este endpoint como autorización ni como prueba de identidad legal.

### P1 — Verificación HTTP

Implementado en esta rama:
- `POST /api/v2/msr/receipts/verify`.
- Límite de cuerpo de 256 KiB, lectura acotada, validación UTF-8 y JSON.
- Limitación de tasa mediante el middleware existente de rate limit.
- Validación de esquema de recibo, entradas de clave y entradas de firma; rechaza IDs de clave duplicados.
- Tiempo de verificación generado por servidor; no acepta una fecha de verificación elegida por el cliente.
- Respuestas `no-store` y errores de entrada con códigos diferenciados.
- Test contractual para los límites, validaciones y el límite de confianza.

Aún no implementado: endpoint de checkpoint más reciente, generación y almacenamiento durable de checkpoints, claves confiables versionadas en servidor, pruebas de integración HTTP con PostgreSQL y pruebas de concurrencia. La emisión autenticada de recibos y la persistencia transaccional de recibo + idempotencia + outbox sí están presentes en esta rama, pero siguen pendientes de validación ejecutada contra PostgreSQL.

### P1 — Analítica y consentimiento

En la base remota, `app/layout.tsx` montaba Vercel Analytics y Speed Insights en toda ejecución de producción sin una puerta de consentimiento. Esta rama los mueve a `components/privacy/analytics-consent.tsx`, desactivados por defecto y montados solo tras aceptación explícita. La preferencia se guarda como `tamv:analytics-consent:v1`, se puede revocar desde un control persistente y se documenta en `/privacidad`. Si el almacenamiento local falla, la medición permanece desactivada hasta una decisión explícita en esa sesión.

Esto no borra datos que un proveedor ya haya recibido y no debe describirse como borrado remoto. La suite incluye un contrato estático para el gate y la divulgación de privacidad.

### P1 — Idempotencia y atomicidad

La idempotencia en memoria no protege contra múltiples procesos o instancias. En esta rama ya existe una restricción única en PostgreSQL sobre tenant, principal, scope y clave, y el endpoint de emisión vincula idempotencia, recibo y outbox en una transacción. La garantía aún requiere pruebas de integración y concurrencia ejecutadas contra PostgreSQL; también faltan inbox, dispatcher durable y recuperación de entregas.

### P1 — Convergencia de implementaciones MSR

Las variantes TypeScript piloto, TypeScript v2 y Python no deben tratarse como interoperables sin vectores cruzados que lo demuestren. El paso siguiente debe fijar un contrato canónico, publicar vectores de entradas/salidas, verificar recibos emitidos en cada implementación y documentar explícitamente las incompatibilidades heredadas. No cambiar silenciosamente hashes, separación de dominio o reglas Merkle existentes.

### P2 — Gobernanza y federación

No llamar “consenso multinodo” a un conjunto de endpoints o a una regla de firmas. La federación requiere nodos operados independientemente, autenticación mutua, política de membresía, protección anti-replay, quórum verificable, rotación/revocación de claves, reglas de finalización y pruebas ante partición de red, nodo bizantino y divergencia de checkpoints. Ed25519 con varias firmas no es por sí sola una firma umbral criptográfica.

ML-DSA/SLH-DSA deben permanecer marcados como no soportados hasta que exista una implementación con dependencia mantenida, vectores oficiales, interoperabilidad y revisión criptográfica. No afirmar resistencia poscuántica efectiva mientras se verifique únicamente Ed25519.

### P2 — Organización, diseño y accesibilidad

La aplicación ya dispone de hojas de estilo compartidas y de un lenguaje visual institucional. La siguiente auditoría visual debe priorizar tokens de diseño, contraste, foco visible, navegación móvil, estados de carga/error/vacío, consistencia de botones y formularios, reducción de CSS duplicado y comprobación de rutas. Los cambios visuales deben preservar el contenido institucional y el componente compartido de identidad latinoamericana; evitar añadir adornos que no mejoren la jerarquía o la usabilidad.

## Plan de cierre por gates

1. **G0 — Integridad del cambio:** localizar o aportar la rama local `ad05659`; comparar con el head remoto; resolver migraciones y registrar SHA completos.
2. **G1 — Contrato MSR:** vectores canónicos cruzados TS/Python, hashes y Merkle, firmas, claves revocadas y datos malformados.
3. **G2 — Persistencia:** migración nueva, UNIQUE de idempotencia, transacción operación/outbox, inbox, recuperación y concurrencia en PostgreSQL de staging.
4. **G3 — API:** verificar recibos, emitir solo con identidad/autorización del servidor, checkpoints y pruebas de inclusión, rate limit y límites de payload.
5. **G4 — Gobernanza:** CROWN integrado en puntos de decisión, política versionada, veredictos auditables y fallo cerrado ante error de sellado.
6. **G5 — Privacidad:** comprobar manualmente aceptación/rechazo/revocación, ausencia de requests de Analytics antes del consentimiento, contenido de `/privacidad` y comportamiento cuando localStorage falla.
7. **G6 — UI y organización:** pruebas de accesibilidad, móvil, consistencia visual, rutas, estados vacíos y reducción de duplicación.
8. **G7 — Calidad y despliegue:** `pnpm install --frozen-lockfile`, `pnpm test`, `pnpm typecheck`, `pnpm build`, scripts de auditoría y CI remota con logs reales; migración en staging y smoke tests antes de producción.

## Criterio de aceptación

La evolución no se considerará terminada por el número de archivos o pruebas aisladas. Debe demostrar: reproducibilidad por SHA, pruebas ejecutadas sobre el mismo commit, persistencia transaccional, verificación cruzada, autorización en servidor, consentimiento efectivo, ausencia de migraciones conflictivas, revisión de seguridad y evidencia de despliegue. Todo componente no probado debe permanecer etiquetado como experimental, parcial o especificación.
