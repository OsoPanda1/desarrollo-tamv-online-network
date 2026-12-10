# TAMV PAT — Matriz global de protección jurídica y privacidad

**Estado:** baseline técnico versionado; no sustituye asesoría jurídica local, contratos, DPIA, DPA, transfer impact assessment, registro de actividades ni determinación de jurisdicción.

## 1. Regla global de operación

PAT usa un modelo conservador:

1. mínimo necesario de datos;
2. procedencia y licencia por corpus;
3. cifrado autenticado de artefactos sensibles;
4. autorización de servidor y gobernanza antes de leer;
5. consentimiento/política registrada cuando la base jurídica configurada lo exige;
6. transparencia cuando existe inferencia/modelo externo;
7. revisión de transferencias internacionales;
8. trazabilidad de decisiones y solicitudes del titular;
9. retención definida;
10. bloqueo cuando la jurisdicción, base jurídica o derechos aplicables no están determinados.

El sistema no deriva automáticamente que una jurisdicción aplique. \`resolvePatJurisdiction\` sólo acepta valores explícitos o un valor configurado por el operador.

## 2. Instrumentos de referencia

| Jurisdicción | Instrumentos baseline | Controles PAT relacionados |
|---|---|---|
| México | LFPDPPP y normativa secundaria aplicable | consentimiento/política, minimización, derechos, trazabilidad, cifrado y revisión de transferencias |
| UE | GDPR + EU AI Act cuando corresponda | privacy by design/default, minimización, derechos, transparencia de IA y transferencias |
| Reino Unido | UK GDPR + Data Protection Act 2018 | privacy by design/default, derechos, seguridad y DPIA cuando proceda |
| Brasil | LGPD | base jurídica, derechos, seguridad, gobernanza y trazabilidad |
| California | CCPA/CPRA + reglamentos CPPA vigentes | acceso/eliminación/objeción y opt-out de ADMT cuando corresponda |
| Canadá | PIPEDA cuando sea aplicable | accountability, safeguards, openness y access |
| Suiza | revised FADP | privacidad, seguridad, información, minimización y medidas técnicas |
| Global | baseline TAMV | default-deny, minimización, cifrado, gobernanza y procedencia |

## 3. Controles implementados

### Datos

- \`migrations/0028_pat_compliance.sql\` mantiene una política por jurisdicción y versión.
- \`pat_data_subject_request\` registra solicitudes autenticadas.
- \`/api/v1/pat/privacy/requests\` permite crear y consultar solicitudes propias; las transiciones administrativas exigen \`admin\`.
- \`account_policy_consents\` se usa para comprobar una aceptación registrada de \`pat:<domain>:<jurisdiction>\`.
- \`pat_processing_event\` es append-only para actividades de tratamiento relevantes.

### Seguridad de artefactos

- \`PAT_STORAGE_ENCRYPTION_KEY\` es server-only.
- AES-256-GCM cifra texto, embeddings y matrices.
- AAD vincula artefactos con su identidad y dimensiones.
- SHA-256 se conserva sobre bytes plaintext/vector para detectar corrupción.
- PAT no expone claves ni plaintext al navegador.

### IA externa

La síntesis externa no está habilitada por defecto. Para ejecutarse deben cumplirse simultáneamente:

- sesión y rol;
- policy gate firmado vigente;
- mapa \`contract_tested\` o \`verified\`;
- clave de almacenamiento disponible;
- política jurisdiccional activa;
- transferencia internacional permitida por esa política;
- proveedor externo configurado;
- consentimiento registrado si la política usa \`consent\`;
- filtros de secretos y ClaimGuard.

La ausencia de una condición bloquea la síntesis externa.

## 4. Datos de categorías especiales

El código no interpreta por sí solo que exista una base jurídica. Para información personal, sensible, sanitaria, territorial, biométrica, de menores u otra categoría restringida se requiere análisis del caso y una política explícita.

Para tratamientos de alto riesgo puede ser necesario, según el territorio:

- DPIA/evaluación de impacto;
- análisis de necesidad y proporcionalidad;
- revisión de transferencias internacionales;
- contratos con encargados/proveedores;
- retención definida;
- medidas de seguridad;
- derechos y reclamaciones;
- supervisión humana.

## 5. IA y transparencia

Cuando PAT usa un proveedor generativo, la salida mantiene \`epistemicStatus: "hypothesis"\`. Una respuesta del modelo no convierte un retrieval score en verdad, una licencia en autorización ni una firma en prueba de contenido.

Las obligaciones de transparencia, evaluación de riesgos, registro, documentación o supervisión de IA dependen de la finalidad, el proveedor, el rol de la entidad y la jurisdicción.

## 6. Licencias y procedencia

Cada corpus debe declarar como mínimo:

- \`source_ref\`;
- licencia;
- \`manifest_sha256\`;
- \`rights_ref\` por documento;
- hash del texto;
- hash del embedding;
- procedencia;
- consentimiento o referencia jurídica cuando corresponda.

\`scripts/pat-import.mjs\` rechaza datos sin hashes coherentes o \`rightsRef\`.

## 7. Límites jurídicos

El software no garantiza:

- compliance jurídico;
- que una transferencia internacional sea legal;
- consentimiento válido por el mero hecho de existir una fila;
- que una política interna sustituya un aviso de privacidad;
- que una licencia de dataset autorice cualquier uso posterior;
- que una clasificación de IA tenga el mismo régimen regulatorio en todos los países;
- que las obligaciones organizativas de seguridad, notificación o evaluación estén satisfechas sólo por el código.

La determinación jurídica debe basarse en entidad responsable, territorio, finalidad, contratos, proveedores, datos, volumen, riesgo y fecha de evaluación.

## 8. Fuentes oficiales de referencia

- México — Diario Oficial de la Federación: https://www.dof.gob.mx/
- Unión Europea — GDPR: https://eur-lex.europa.eu/eli/reg/2016/679/oj
- Unión Europea — AI Act: https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai
- Reino Unido — Data Protection Act 2018: https://www.legislation.gov.uk/ukpga/2018/12
- Reino Unido — ICO UK GDPR: https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/
- Brasil — LGPD: https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm
- California — CPPA regulations: https://cppa.ca.gov/regulations/
- Canadá — PIPEDA: https://laws-lois.justice.gc.ca/eng/acts/p-8.6/
- Suiza — revised FADP: https://www.fedlex.admin.ch/eli/cc/2022/491/en

Antes de activar PAT en una jurisdicción nueva debe actualizarse esta matriz y realizarse una revisión legal local.
