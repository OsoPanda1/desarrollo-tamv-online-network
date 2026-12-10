# TAMV PAT — Production implementation dossier v1

## Estado

PAT está integrado en el repositorio en una rama de producción (\`feat/pat-production-v1\`) con código de persistencia PostgreSQL, cifrado autenticado, gobernanza LATAMV firmada, autenticación Better Auth, retrieval determinista, síntesis opcional a través del gateway de Isabella, auditoría persistente, solicitudes de derechos, OpenAPI, importador reproducible y pruebas Node.

**Estados de evidencia:**

- \`IMPLEMENTED\`: código revisado y versionado.
- \`CONFORMANCE-REFERENCED\`: vectores NumPy proporcionados por el proyecto.
- \`TESTED\`: sólo después de ejecución real asociada a un SHA.
- \`DEPLOYED\`: requiere observación del entorno real.
- \`VERIFIED\`: reservado para mapas/evaluaciones con evidencia registrada.

## Arquitectura

\`\`\`mermaid
flowchart LR
  U[Better Auth session] --> G[LATAMV signed governance gate]
  G --> R[/api/v1/pat/read]
  R --> M[pat_map]
  M --> C[AES-256-GCM decrypt + SHA-256 verify]
  C --> E[Anchor-space query -> linear map]
  E --> V[Cosine retrieval]
  V --> H[Hypotheses]
  H --> CG[ClaimGuard]
  CG --> I[Isabella model gateway]
  I --> D[External-model disclosure + policy checks]
  R --> L[pat_audit_event]
  L --> MSR[MSR canonicalization]
  P[pat_processing_policy] --> D
  S[account_policy_consents] --> D
\`\`\`

## Componentes

| Componente | Implementación |
|---|---|
| Matemática | \`lib/pat/linalg.ts\`, \`map.ts\`, \`retrieve.ts\` |
| Representación binaria | \`lib/pat/codec.ts\` |
| Confidencialidad | \`lib/pat/crypto.ts\` AES-256-GCM |
| Persistencia | PostgreSQL, \`migrations/0027_pat_anchor_bridge.sql\` |
| Política/privacidad | \`migrations/0028_pat_compliance.sql\`, \`lib/compliance/pat-jurisdiction.ts\` |
| Gobierno | \`lib/governance/isabella-policy-gate.ts\` |
| Identidad | Better Auth |
| IA externa | \`lib/isabella/model/gateway.ts\` |
| Auditoría | \`pat_audit_event\` + canonicalización MSR/SHA-256 |
| API | \`app/api/v1/pat/{maps,read,privacy/requests}\` |
| Contrato | \`docs/api/openapi-pat-v1.yaml\` |
| Importación | \`scripts/pat-import.mjs\` |
| Self-check | \`scripts/pat-integrity-check.mjs\` |
| Pruebas | \`tests/pat-*.test.mjs\` |

## Flujo operativo

1. Registrar encoder/ancla y hash de pesos.
2. Registrar corpus, licencia, manifiesto y derechos.
3. Curar pares \`fit\`, \`validation\` y \`test\` sin mezclar conjuntos.
4. Ejecutar PVS offline y registrar resultado y hash del artefacto.
5. Ajustar ridge o Procrustes.
6. Evaluar frente a controles explícitos.
7. Importar únicamente artefactos con hash consistente.
8. Promover el mapa de forma monotónica: \`catalogued → contracted → adapter_implemented → contract_tested → verified\`.
9. Exponer el mapa mediante el catálogo gobernado.
10. Leer mediante \`POST /api/v1/pat/read\`, con sesión válida y policy gate \`ALLOW\`.
11. Mantener la salida como hipótesis.
12. Registrar cada lectura en el ledger PAT.

## Cifrado

PAT usa AES-256-GCM para texto de corpus, embeddings y matrices.

La clave \`PAT_STORAGE_ENCRYPTION_KEY\` es server-only. El formato aceptado es 32 bytes en hex, base64 o base64url.

El AAD vincula el artefacto con su tipo, dimensiones y contexto de registro. Un ciphertext con contexto distinto, clave incorrecta o bytes alterados se rechaza.

## Gobierno

\`GET /api/v1/pat/maps\` y \`POST /api/v1/pat/read\` se registran en el policy gate firmado de Isabella.

La existencia del código de gobernanza no concede autorización automática. Sin la política firmada y vigente, la ruta falla cerrado.

## Estado epistemológico

PAT no transforma una similitud de embeddings en un hecho. Las respuestas conservan score, corpus, ordinal y procedencia.

El modelo externo sólo sintetiza hipótesis. No puede cambiar el estado a \`verified\`.

## Operación

\`\`\`bash
pnpm install --frozen-lockfile
pnpm pat:check
pnpm pat:test
pnpm typecheck
pnpm db:migrate:plan
\`\`\`

Aplicación de migración:

\`\`\`bash
pnpm db:migrate
pnpm db:migrate:apply -- --plan-digest <DIGESTO-DEL-PLAN>
\`\`\`

Importación:

\`\`\`bash
PAT_STORAGE_ENCRYPTION_KEY=... DATABASE_URL=... pnpm pat:import ./bundle.json
\`\`\`

## Bundle mínimo

El importador exige:

- \`domain\`;
- \`anchor\`;
- \`corpus\`;
- \`textEncoder\`;
- \`map\`;
- opcionalmente \`evaluations\`.

Cada texto necesita \`rightsRef\`; cada embedding debe corresponder a la dimensión declarada; los hashes declarados deben coincidir con los bytes calculados.

## Licenciamiento

Consulte \`LICENSE\`, \`LICENSE-DOCS\`, \`LICENSES.md\` y \`NOTICE.md\`. PAT no relisencia activos de terceros.

## Seguridad

No habilitar:

- claves PAT en \`NEXT_PUBLIC_*\`;
- plaintext en tablas PAT;
- mapas \`verified\` sin evaluación;
- síntesis externa sin política jurisdiccional;
- bypass del policy gate;
- rutas PAT sin Better Auth;
- cambios destructivos directos en tablas PAT.

## Fuentes

El fundamento metodológico se atribuye expresamente a Balestriero y LeCun. Consulte \`NOTICE.md\` para el alcance de la atribución.
