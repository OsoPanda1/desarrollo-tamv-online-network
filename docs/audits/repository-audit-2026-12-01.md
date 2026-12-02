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


---

## Actualización de saneamiento documental y consistencia — 2026-12-01

Esta sección complementa el corte histórico de la auditoría. La base de trabajo de esta revisión fue `main` en `10a9ef8618bfa43a68b8148e60eefd453bffe916`; los cambios de saneamiento están en la rama `chore/repository-sanitization-docs-dedup-2026-12`. No reescribe los resultados originales ni implica que se haya desplegado el código.

### Hallazgos corregidos en la rama de saneamiento

1. **Colisión real de secuencias SQL.** El árbol contenía `0014_isabella_native_ml_registry.sql` y `0014_msr_gasless_checkpoints.sql`. El migrador rechaza dos migraciones con el mismo prefijo numérico, por lo que no podía construir un plan canónico. La migración MSR se renombró a `0015_msr_gasless_checkpoints.sql`; la prueba de checkpoints y las referencias activas se actualizaron. Se agregó una regresión que carga el directorio `migrations/` real y exige identificadores únicos. **Gate obligatorio:** antes de aplicar en cualquier base compartida, revisar `public.tamv_schema_migrations` y reconciliar cualquier entorno que haya registrado el nombre anterior. Esta rama no aplica SQL ni altera bases de datos.

2. **Vector TPVA mal diferenciado.** Los archivos `valid.receipt.json` e `invalid-signature.receipt.json` eran idénticos byte por byte, aunque el segundo se documentaba como firma alterada. El vector negativo ahora tiene un valor hexadecimal bien formado de 128 caracteres `f`; la prueba exige que difiera del fixture positivo y verifica el fallo esperado. La firma estática del fixture positivo sigue siendo solo un marcador: el test positivo firma en memoria con una clave Ed25519 efímera. Los archivos no representan recibos productivos ni claves de confianza persistentes.

3. **Componente LGS sin referencias.** `components/lgs/lgs-private-spec.tsx` duplicaba la función de renderizado, pero la página protegida `app/portal/lgs/page.tsx` y el contrato de seguridad importan `components/lgs/lgs-private-specification.tsx`. Se eliminó el archivo corto sin referencias, manteniendo el componente usado por la ruta protegida.

4. **Fuente y copia pública de un ejemplo.** `examples/standard-declaration.json` y `public/standards/example-declaration.json` son espejos intencionales con bytes idénticos. Se agregó una prueba de contrato que impide que se desincronicen.

5. **Navegación documental.** El contenido técnico extenso del README se trasladó a `docs/overview/technical-reference.md`; el README raíz queda como entrada y conserva los encabezados históricos como enlaces. El informe `UNIFICACION-HUB.md` fue archivado íntegro en `docs/history/unificacion-hub-2026-11-23.md`; el nombre raíz permanece como alias de compatibilidad. Se añadió `docs/README.md` como índice y se actualizó el generador/corpus de Isabella para apuntar al archivo histórico reubicado. Se añadió un test de enlaces locales en los documentos canónicos.

### Duplicados examinados que se conservan deliberadamente

- `.mcp.json` y `.cursor/mcp.json` son copias idénticas para consumidores distintos; no se borra ninguna mientras ambas configuraciones sean necesarias.
- El archivo de ejemplo en `public/` es la copia publicada de la fuente editable de `examples/`; se mantiene porque la app ofrece una ruta pública.
- Los informes con fecha de `docs/audit/` y `docs/audits/` se conservan: son registros de cortes distintos y pueden tener enlaces heredados. La convención nueva es crear auditorías en `docs/audits/` y no presentar un snapshot fechado como estado actual.

### Incidencia visual pendiente de corrección con fuente licenciada

En `WEBINSTITUCIONAL-TAMVONLINE/web/assets/fonts.css`, las tres rutas `ibm-plex-sans-400-latin.woff2`, `ibm-plex-sans-500-latin.woff2` y `ibm-plex-sans-600-latin.woff2` apuntan a archivos cuyo SHA-1 de Git es idéntico. El CSS declara pesos distintos, pero el árbol no contiene tres binarios distintos. No se sustituyeron por un archivo inventado ni por conversiones no verificadas. La corrección requiere incorporar los archivos de peso correctos —o un archivo variable válido y ajustar `@font-face`— preservando la licencia OFL y validando visualmente el sitio estático.

6. **Símbolos muertos en el auditor de brechas.** En `scripts/audit-repository-gaps.mjs`, `statSync` estaba importado sin uso y `ASSET_EXTENSIONS` se declaraba sin consultarse. Ambos se retiraron; el análisis de secuencias queda implementado a través de la lógica que sí usa el auditor. La inspección textual posterior confirmó cero apariciones de esos dos símbolos en el archivo.

### Validación y límites de este saneamiento

- Inspección estática del árbol Git, inventario de rutas y pruebas, comparaciones SHA de archivos duplicados y rastreo dirigido de imports/referencias.
- Se añadieron pruebas para secuencias de migración únicas, firmas TPVA negativas no idénticas, sincronización del ejemplo publicado y enlaces Markdown locales.
- No se afirma aquí ejecución completa de `pnpm install --frozen-lockfile`, `pnpm test`, `pnpm typecheck`, `pnpm build`, regeneración con el binario Node del corpus ni validación en PostgreSQL/Vercel. Esos resultados deben venir de CI con logs y del entorno real sobre el SHA de la rama.
- No se eliminó documentación histórica por similitud textual ni se declaró muerto un archivo basándose solo en su nombre. La revisión estática no equivale todavía a un análisis completo del grafo de dependencias en runtime.



## 7. Enciclopedia de conocimiento nativo — consolidación documental

Como resultado de la fase de saneamiento se añadió `docs/encyclopedia/`, con 10 documentos canónicos: prefacio/metodología, taxonomía, reconciliación heptafederada, catálogo de entidades y módulos, librerías/estándares/referencias, matriz de trazabilidad, guía de consulta, glosario/madurez, e inventario físico del corpus.

El corte posterior a esta incorporación contiene **960 archivos** totales y **136 archivos bajo `docs/`**. El inventario bibliográfico estructurado `public/research/soberania-digital/search-papers.bib` contiene 364 cite keys y 352 entradas con campo DOI detectado en el corte. Se verificaron los enlaces locales de los 10 documentos de la enciclopedia y del índice documental: **0 rutas rotas**. También se comprobó que no quedaron marcadores internos de citación del asistente en esos documentos.

La enciclopedia mantiene como regla explícita que código, catálogo, simulación, hash, prueba interna o documentación del propio proyecto no se convierten automáticamente en evidencia de producción, certificación independiente, legalidad, impacto o interoperabilidad total.
