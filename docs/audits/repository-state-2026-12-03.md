# Estado integral del repositorio TAMV — corte 2026-12-03

**Objeto:** inventariar qué es reproducible, qué está implementado y qué está operativo en el despliegue observado, para reescribir el `README.md` sin mezclar capacidad, prueba y promesa.

**Base de trabajo:** `main` en `4a2439745e783ef2c0fd7ba1ffc83d9dee22bd16`, más cambios documentales de la edición 0.5.0 de la enciclopedia. El despliegue observado no corresponde a este árbol: sirve `b062e18e1091569a1b304b2c75ef524f0dd1c752`.

**Naturaleza:** revisión estática del árbol y de los artefactos de evidencia, más ejecuciones locales de las puertas disponibles. No es una auditoría independiente, una certificación, una prueba de penetración ni una verificación de infraestructura de producción.

---

## 1. Regla de lectura

Cada elemento se clasifica en uno de estos estados:

| Estado | Significado en este documento |
|---|---|
| **Reproducible** | Existe un comando versionado que produce un resultado determinista y comprobable. |
| **Implementado** | El código, la ruta, el esquema o el contrato existen en el árbol. |
| **Probado localmente** | Una ejecución local sobre este corte produjo el resultado indicado. |
| **Desplegado** | Una observación HTTP registrada confirma que el artefacto responde en una URL identificada. |
| **Verificado externamente** | Un tercero emitió o confirmó el resultado. **No se usa en este corte.** |
| **Declarado** | Documentación, intención o metadato sin ejecución comprobable. |
| **Desconocido / bloqueado** | Requiere credenciales, base de datos, staging, CI remoto o aprobación que no están disponibles. |

Un archivo, una ruta, un hash o un DOI no promueven por sí solos un elemento a un estado superior.

---

## 2. Inventario reproducible del árbol

Conteos obtenidos del árbol de trabajo, no de cifras históricas:

| Artefacto | Cantidad | Método |
|---|---:|---|
| Páginas (`app/**/page.tsx`) | 53 | `Get-ChildItem app -Recurse -Filter page.tsx` |
| Route Handlers (`app/**/route.ts`) | 92 | `Get-ChildItem app -Recurse -Filter route.ts` |
| Layouts | 1 | `app/layout.tsx` |
| Archivos TypeScript de dominio (`lib/`) | 162 | `Get-ChildItem lib -Recurse -Include *.ts` |
| Componentes (`components/`) | 106 | `.ts` y `.tsx` |
| Migraciones SQL | 16 | `migrations/0001`–`0016` |
| Archivos de prueba | 114 | `tests/*.test.mjs` |
| Documentos Markdown | 131 | `docs/**/*.md` |
| Rutas documentadas en OpenAPI | 27 | `public/openapi.yaml` |
| Documentos del corpus Isabella | 12 | `data/isabella/corpus.json` |
| Registros BibTeX de soberanía digital | 364 | `public/research/soberania-digital/search-papers.bib` |

Estos conteos describen el tamaño del árbol. No miden calidad, madurez ni cobertura real.

---

## 3. Lo reproducible

### 3.1 Puertas ejecutadas en este corte

| Comando | Resultado observado | Alcance |
|---|---|---|
| `npm test` | 760 pruebas, 760 aprobadas, 0 fallos | Suite Node sobre el árbol de trabajo. |
| `npm run typecheck` | Sin errores | TypeScript estricto. |
| `npm run build` | Build de producción correcto | Next.js 16.4.6; evidencia de build local recalculada. |
| `npm run env:check` | 79 variables documentadas, 78 leídas, 0 sin documentar, 0 sin uso | Contraste `.env.example` ↔ código. |
| `npm run isabella:corpus:check` | Corpus actualizado, 12 documentos | Reproducibilidad del índice. |
| `npm run docs:encyclopedia:check` | 7 pruebas aprobadas | Registros JSON, IDs, manifiesto y enlaces. |
| `npm run deploy:verify:check` | Evidencia válida | Validación offline del registro de despliegue. |

Los resultados de `npm test`, `typecheck` y `build` son ejecuciones locales sobre este corte; no equivalen a CI remoto verde. GitHub Actions sigue bloqueado por facturación y los runs se crean sin pasos ejecutados.

### 3.2 Scripts deterministas disponibles

- `scripts/verify-deployment.mjs`: compara la evidencia de build servida con el commit esperado y comprueba liveness, readiness y superficies públicas.
- `scripts/production-readiness-report.mjs`: regenera el marcador de preparación y falla si queda desactualizado.
- `scripts/build-isabella-corpus.mjs`: construye y valida el corpus local.
- `scripts/msr-v2-vectors.mjs`: regenera y valida vectores criptográficos de MSR v2.
- `scripts/build-presentation.mjs`: genera el informe ejecutivo desde artefactos del repositorio.
- `scripts/check-secret-boundary.mjs`: escáner fail-closed de credenciales.
- `scripts/audit-repository-gaps.mjs`: enlaces, assets y rutas GET sin clasificar.
- `scripts/db-migrate.mjs` y `scripts/db-preflight.mjs`: plan y preflight de migraciones.

La reproducibilidad está acotada a lo que no requiere una base viva, un proveedor externo ni un runner remoto.

---

## 4. Lo implementado

### 4.1 Experiencia institucional y superficies públicas

La aplicación Next.js es bilingüe (ES/EN) y organiza la navegación por audiencias. Superficies representativas implementadas:

- Inicio, guía, atlas, HCU y observatorio HCU.
- Identidad, orígenes, logros, UTAMV e Isabella.
- Investigación, publicaciones, investigadoras/es, fuentes y proyectos.
- Gobernanza, soberanía digital, estándar y auditoría creator.
- Arquitectura, arquitectura cuántica, ecosistema y desarrolladores.
- Formación, comunidad, foro, membresías, apoyo y únete.
- Portal, perfil, propuestas, consentimiento, evidencias, apelaciones, moderación, LGS, colaboración y social relay.
- Autenticación, cuenta, privacidad y condiciones.

La existencia de una página no demuestra que sus dependencias de datos, pagos o proveedores estén configuradas.

### 4.2 Investigación y participación

- Catálogo público de temas, proyectos y perfiles opt-in.
- Propuestas con estados, consentimiento, evidencias, reenvío, apelación y evaluación TQAF.
- Moderación con controles de servidor.
- Exportaciones JSON-LD/CSV.
- Búsqueda federada con puente institucional deshabilitado si no hay URL HTTPS verificada.
- Enlace ORCID con OAuth, cifrado de tokens y revocación.

**Límite:** el flujo ORCID no ha completado un retorno real contra ORCID en este entorno; la migración `0016_orcid_oauth.sql` no se ha aplicado.

### 4.3 Gobernanza ejecutable

- `lib/governance/latamv-v2.ts`: evaluador local determinista, default-deny.
- `lib/governance/claim-guard.ts`: bloquea afirmaciones prematuras de verificación, certificación o cumplimiento.
- `lib/governance/decision-log.ts` y `decision-receipt.ts`: cadena LGS y recibo interno con hash canónico.
- `lib/governance/agent-runtime/`: contratos de capacidad, router de intención, kill switch, broker de credenciales, medidor de presupuesto, redacción y ejecutor gobernado.
- `lib/lgs/`: política de acceso, cadena de auditoría, gates de ciclo de vida, Merkle, motor de riesgo y especificación privada.

**Límite:** esta capa no firma, no persiste, no llama a red, no concede autorización productiva y no implementa PQC. No hay herramientas ni conectores de efectos incorporados.

### 4.4 Evidencia verificable (MSR v2)

Implementado en `lib/msr/v2/`:

- Canonicalización JCS y separación de dominio.
- Firmas Ed25519 y conjuntos de firmas.
- Merkle, checkpoints y pruebas de inclusión.
- Recibos `MSR-RECEIPT-V2`.
- Verificador determinista sin red.
- Políticas versionadas y firmadas.
- Máquina de estados con evidencia.
- Idempotencia y errores RFC 9457.
- Vectores reproducibles.

Superficie HTTP implementada:

- `POST /api/v2/msr/receipts/issue`
- `GET /api/v2/msr/receipts/:id`
- `POST /api/v2/msr/receipts/verify`
- `POST/GET /api/v2/msr/checkpoints`
- `GET /api/v2/msr/checkpoints/:id/proof`

**Límite:** las migraciones `0013_msr_v2_transactional.sql` y `0015_msr_gasless_checkpoints.sql` están versionadas pero no aplicadas en un entorno verificado. No hay worker de outbox, testigos independientes, anclaje RFC 3161, ML-DSA/SLH-DSA ni consenso distribuido. No es una blockchain.

### 4.5 Isabella e IA local

- `lib/isabella/`: ORION, SOPHIA, ARGUS, MNEMOS y LUMEN deterministas, sin red y sin LLM externo.
- Corpus reproducible de 12 documentos versionados.
- API interna protegida por `TAMV_INTERNAL_API_TOKEN`; sin token responde 503.
- `lib/isabella-agent.ts`: guía generativa separada, mediante AI Gateway y herramientas de solo lectura, dependiente de configuración de modelo y credenciales.

**Límite:** MNEMOS no es durable; la ISA-API no se ha ejercitado con tráfico real; la guía generativa no se declara operativa sin verificar el runtime y la clave.

### 4.6 API pública y federación

- 27 rutas documentadas en `public/openapi.yaml`.
- Health, research, HCU, exportaciones, ecosistema, procedencia, evidencia, estándar, logros, observabilidad, TAMV Pass, foro, catálogo público de celdas y grafo público de conocimiento.
- Catálogo de ecosistema con estados `catalogued`, `contracted`, `adapter_implemented`, `contract_tested` y `verified`.
- Snapshots de Hugging Face sin llamadas al Hub en runtime.
- `GET /api/v1/governance/provenance` devuelve siempre `verified: false` y `status: "not-integrated"`.

**Límite:** un endpoint documentado no es un endpoint desplegado, autenticado o integrado.

### 4.7 Colaboración gobernada

- Identidad interna, CLA versionado, concesiones por rutas y vigencia, revisiones, escaneo heurístico, webhook GitHub y evidencia de migración/promoción.
- `migrations/0008_collaboration_governance.sql` existe.
- OAuth de GitHub con PKCE S256.

**Límite:** la migración 0008 no está aplicada; el webhook no está instalado; no hay aceptaciones CLA autenticadas de personas reales; las APIs de migración y promoción solo registran evidencia, no ejecutan SQL ni despliegues.

### 4.8 Membresías, foro y social relay

- Planes documentados: MXN 229/mes individual y MXN 699/mes business.
- Checkout, portal de facturación, webhook Stripe y control de entitlements implementados.
- Foro comunitario y social relay con rutas y migraciones.
- Banderas de cobro desactivadas por defecto.

**Límite:** Stripe no está configurado para cobros reales; las aprobaciones legales, fiscales y de reembolso no constan; la base de datos no está verificada en el despliegue observado.

### 4.9 Capa nativa de skills y presentación

- `lib/skills/`: registro determinista con contratos de evidencia, riesgo y auditoría; ejecutor fail-closed.
- Skills de gobernanza, evidencia, frontera de secretos, presentación e Isabella.
- `docs/presentation/`: informe ejecutivo generado desde artefactos.

**Límite:** las skills no son un mercado de plugins ni una adopción de binarios de terceros; se implementaron como módulos propios.

---

## 5. Lo operativo desplegado

### 5.1 Evidencia registrada

`docs/production/deployment-verification.json` registra una observación puntual:

| Campo | Valor |
|---|---|
| URL | `https://desarrollo-tamv-online-network.vercel.app` |
| Commit esperado | `b062e18e1091569a1b304b2c75ef524f0dd1c752` |
| Fecha | `2026-12-04T03:14:48.510Z` |
| Comprobaciones | 11 de 11 aprobadas, 1 aviso |
| Resultado | `ok: true` |

Comprobaciones:

- Evidencia de build servida y commit confirmado.
- `GET /api/health` → HTTP 200, `status=ok`.
- `GET /api/health/ready` → HTTP 503, `not_ready` (base de datos no configurada; aviso, no fallo sin `--require-ready`).
- `GET /` → 200.
- `GET /gobernanza` → 200.
- `GET /arquitectura` → 200.
- `GET /arquitectura/cuantica` → 200.
- `GET /isabella` → 200.
- `GET /estandar` → 200.
- `GET /auditoria-creator` → 200.
- `GET /soberania-digital` → 200.

### 5.2 Lectura correcta

Lo desplegado y observado es una **superficie HTTP pública**: páginas institucionales, liveness y evidencia de build. No se observó:

- Base de datos conectada ni migraciones aplicadas.
- Readiness 200.
- Escritura, autenticación real, pagos, ORCID, foro o social relay contra PostgreSQL.
- CI remoto verde.
- Alertas, backup/restauración, staging o aprobaciones legales.
- Anclaje externo, consenso distribuido o PQC.

El `HEAD` documental (`4a24397` y los cambios de la edición 0.5.0) **no** está desplegado. La evidencia se refiere a `b062e18`.

---

## 6. Lo no verificado o bloqueado

| Elemento | Estado | Evidencia requerida |
|---|---|---|
| CI verde sobre el SHA candidato | Bloqueado | Run de GitHub Actions en `success`; hoy los jobs se crean con 0 pasos por facturación. |
| Migraciones aplicadas | Bloqueado | `DATABASE_URL`, preflight, plan, digest y aplicación de `0016`. |
| Readiness 200 | Bloqueado | PostgreSQL y rate limit configurados; hoy 503. |
| Restauración de backup | Desconocido | Simulacro con fechas, tamaños y conteos. |
| Alertas en producción | Desconocido | Alerta de prueba recibida por una persona de guardia. |
| Smoke test en staging | Desconocido | Salida JSON contra un staging identificado. |
| Aprobaciones legales de cobro | Desconocido | Revisión jurídica, fiscal y de reembolsos firmada. |
| Rollback e incidentes | Declarado | Simulacro medido y contactos publicados. |
| ORCID operativo | Bloqueado | Retorno real, callback registrado y persistencia. |
| Colaboración gobernada operativa | Bloqueado | Migración 0008 aplicada, webhook instalado y CLA aceptados. |
| MSR v2 en producción | No verificado | Migraciones 0013/0015 aplicadas y pruebas contra PostgreSQL. |
| Verificación externa | Ausente | Dictamen o certificación de un tercero. |

El marcador de preparación publica **65 % verificado**, **80 % techo condicional** y **72,5 % estimación heurística**. No se modifica por la expansión documental.

---

## 7. Matriz de afirmaciones para el README

| Afirmación admisible | Condición |
|---|---|
| “Es una plataforma Next.js bilingüe con 53 páginas y 92 route handlers.” | Conteo del árbol; no implica que todas las dependencias estén activas. |
| “La suite local tiene 114 archivos de prueba y ejecutó 760 pruebas aprobadas en este corte.” | Ejecución local; no CI remoto. |
| “El despliegue observado sirve `b062e18` y aprobó 11/11 comprobaciones HTTP.” | Registro versionado; observación puntual. |
| “Readiness responde 503 porque la base de datos no está configurada.” | Registro versionado. |
| “MSR v2 implementa recibos Ed25519, Merkle y verificación offline.” | Código y pruebas; no despliegue ni anclaje externo. |
| “Isabella local es determinista y sin red.” | Código; no tráfico real. |
| “La gobernanza es default-deny y fail-closed.” | Código; no autorización productiva. |
| “El proyecto busca soberanía digital latinoamericana.” | Declaración editorial; no impacto medido. |

| Afirmación no admisible | Motivo |
|---|---|
| “Producción validada.” | Readiness 503 y CI bloqueado. |
| “Blockchain descentralizada.” | No hay consenso, testigos ni anclaje externo. |
| “PQC implementada.” | Solo Ed25519; ML-DSA/SLH-DSA no soportados. |
| “Auditoría externa concluida.” | No existe dictamen de tercero. |
| “Cobros operativos.” | Stripe y aprobaciones desactivados. |
| “ORCID verificado.” | Sin retorno real ni migración aplicada. |
| “Impacto global medido.” | No hay métricas de adopción ni evaluación independiente. |
| “100 % de preparación.” | El marcador es 65 % verificado / 80 % techo. |

---

## 8. Conclusión operativa

El repositorio es **grande, reproducible en local y honesto sobre sus límites**. Lo que puede demostrar hoy:

1. Una aplicación institucional bilingüe con superficies públicas y contratos API.
2. Una suite local de 760 pruebas y un build de producción correcto.
3. Una capa de gobernanza y evidencia con pruebas, vectores y documentación.
4. Un despliegue HTTP observado sobre `b062e18`, con 11/11 comprobaciones y readiness 503.
5. Un marcador que separa 65 % verificado, 15 % declarado y 20 % desconocido.

Lo que **no** puede demostrar hoy: producción validada, base de datos migrada, CI remoto verde, cobros legales, ORCID operativo, staging, backup restaurado, alertas probadas, auditoría externa, consenso distribuido o PQC.

El `README.md` debe decir exactamente eso: qué es, para qué sirve, por qué existe, qué busca, cómo lo intenta y qué falta. La ambición puede ser global; la evidencia debe seguir siendo local y verificable.
