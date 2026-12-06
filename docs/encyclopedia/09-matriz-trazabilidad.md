# 09. Matriz de trazabilidad de afirmaciones y evidencias

## 1. Cómo interpretar la matriz

Cada fila identifica una afirmación delimitada, no una garantía universal. La fuente primaria enlazada es el lugar donde el dato aparece. “Código observado” significa que se localizó código relacionado en el corte, no que se haya ejecutado. “Verificado” se reserva para pruebas reproducidas con SHA, entorno y resultado. Los estados históricos no se promocionan automáticamente al corte nuevo.

Los IDs corresponden al registro claims-register.json, que contiene las mismas filas en formato machine-readable.

## 2. Matriz principal

| ID | Afirmación delimitada | Fuente primaria | Evidencia/estado | Límites o acción pendiente |
|---|---|---|---|---|
| C-001 | El portado usa siete áreas de referencia: identidad; conocimiento; gobernanza; IA; academia; economía/participación; territorio/comunidad. | docs/architecture/federation-reconciliation.md; components/tamv-institutional-site.tsx | Declarado/especificado | Mapa canónico del portado, no prueba de siete redes independientes. |
| C-002 | El informe de reconciliación transcribe seis mapas históricos incompatibles. | docs/architecture/federation-reconciliation.md | Declarado por el informe | Los originales de Drive no se releen en este corte. |
| C-003 | El HCU histórico documenta seis dominios, 26 átomos y ocho hiperaristas en la semilla. | docs/architecture/hcu-reconciliation.md; data/seed/hcu-graph.json | Datos observados, sin ejecución integral reproducida | Los valores X/Y/Z son hipótesis; semilla no aplicada según nota de origen. |
| C-004 | No hay correspondencia aprobada entre siete áreas y seis dominios HCU históricos. | federation-reconciliation.md; hcu-reconciliation.md | Pendiente explícito | No inventar equivalencia; requiere decisión versionada y pruebas. |
| C-005 | El contrato de federación enumera ocho repositorios separados. | docs/architecture/ecosystem-federation-v1.md | Especificado | La federación entre runtimes no está verificada de forma general. |
| C-006 | Un catálogo público o adaptador de metadatos no prueba salud de un runtime remoto. | ecosystem-federation-v1.md; contrato OpenAPI | Especificado/código descrito | Requiere test HTTP y entorno por runtime. |
| C-007 | Better Auth/PostgreSQL y Auth0/OIDC/Supabase son dominios de identidad diferentes. | docs/architecture/federation-contract.md | Especificado | SSO federado completo [NO CONSTA EN FUENTES]. |
| C-008 | El bridge de búsqueda institucional queda deshabilitado si no se configura el destino. | docs/architecture/institutional-research-federation-v1.md | Especificado/código descrito | Requiere preview y smoke test con URL exacta. |
| C-009 | LATAMV v2 documenta un evaluador local determinista y DEFAULT=DENY. | docs/governance/latamv-v2-specification.md | Especificado | No acredita quorum distribuido, firmas de aprobaciones o stakeholders autenticados. |
| C-010 | CROWN no está demostrado como guardrail obligatorio en todas las rutas. | docs/governance/evolution-program.md; roadmap de stack | Pendiente/limitado | Verificar invocación y tests por ruta de riesgo. |
| C-011 | TAMV Pass se documenta como fase inicial desactivada por defecto. | docs/security/TAMV-PASS-ARCHITECTURE.md | Especificado/primera fase descrita | No es SSO universal. |
| C-012 | El runtime ML nativo descrito es tabular y no generador conversacional. | docs/architecture/isabella-native-ml-runtime.md | Especificado/código relacionado | Revisar consentimiento, aislamiento y aprobación. |
| C-013 | Terminus V6 es repositorio separado, declarado draft/engine-generated hasta revisión humana. | README de ISABELLA-VERSION-TERMINUS-V6 | Declarado por el propio proyecto | No prueba integración con el núcleo ni despliegue. |
| C-014 | MSR v2 tiene componentes de recibos, políticas, firmas y Merkle descritos en código/docs. | docs/architecture/msr-v2.md; msr-v2-transactional-api.md | Implementación parcial documentada | CI completo e integración PostgreSQL no reproducidos para el corte. |
| C-015 | PREPARED en un checkpoint MSR indica persistencia local, no anclaje externo o consenso. | docs/architecture/msr-v2-transactional-api.md | Especificado explícitamente | Testigos, timestamping externo, firma del checkpoint y consenso no constan como operativos. |
| C-016 | La canonicalización MSR declara ser subconjunto de RFC 8785. | msr-v2-transactional-api.md; lib/msr/v2/canonical.ts | Código observado/límite declarado | No afirmar conformidad formal sin suite de conformidad. |
| C-017 | CEV se centra en forma e integridad de payload, no autoría, verdad o tiempo. | docs/architecture/evidence-receipt-v1.md | Especificado | Aclarar las inconsistencias internas sobre fases y persistencia. |
| C-018 | TPVA especifica un verificador offline de recibos y no emite credenciales productivas por sí solo. | docs/specs/tpva-receipt-v1.md; tests y vectores asociados | Especificado/prueba documentada | El resultado de tests debe ligarse a SHA y ejecución real. |
| C-019 | Los archivos de migración versionados cubren 0001–0017 sin secuencias duplicadas; 0017 crea el corpus privado de la enciclopedia. | migrations/; docs/database/migrations.md | Inventario estático | No demuestra que 0017 esté aplicado en staging/producción ni que las restricciones hayan sido probadas contra la DB real. |
| C-020 | El corpus local contiene 364 entradas según el índice JSON. | search-papers.bib; digital-sovereignty-bibliography.json | Metadatos del corpus | No es revisión sistemática ni validación completa de referencias. |
| C-021 | Los temas del índice son inferencias editoriales basadas en títulos y mapa de claves. | data/governance/digital-sovereignty-bibliography.json | Declarado por el manifiesto | No son keywords de autor ni lectura completa. |
| C-022 | DOI 10.5281/zenodo.19436662 tiene atribuciones incompatibles en fuentes internas. | app/utamv/page.tsx y reconciliaciones documentales | En conflicto | Verificar metadata, título, versión, autoría y relación exacta. |
| C-023 | El sitio estático contiene un registro ROR en borrador, no una emisión confirmada. | WEBINSTITUCIONAL-TAMVONLINE/web/ror-record-draft.json; README del sitio | Declarado por la fuente | Comprobar el registro directamente en ROR. |
| C-024 | CITATION.cff declara al autor Edwin Oswaldo Castillo Trejo y ORCID 0009-0008-5050-1539. | CITATION.cff | Metadato interno | No acredita afiliación legal o titularidad de todo activo. |
| C-025 | Las licencias varían por repositorio y activo. | LICENSE, LICENSE-DOCS, LICENSES.md, inventario legal | Documentado | Revisión archivo por archivo antes de reutilización/fusión. |
| C-026 | La presencia de scripts y workflows no demuestra que se hayan ejecutado. | package.json; .github/workflows; release gates | Configuración observada | Adjuntar resultados reales con SHA/logs. |
| C-027 | En el historial de trabajo, CI/CodeQL/SBOM/secret scan fallaron sin pasos/logs accesibles. | evolution-program.md y estado del PR de ese corte | Evidencia operativa histórica | Reconsultar para decisión actual; causa indeterminada. |
| C-028 | No se halló proyecto Vercel enlazado al repositorio núcleo en el equipo consultado. | Contexto Vercel y consulta de preview del corte previo | Observación de conector | No inventar URL ni reutilizar despliegue de Isabella. |
| C-029 | No consta auditoría externa integral del ecosistema. | release gates, auditorías y límites de metodología | [NO CONSTA EN FUENTES] | Se requiere evaluación independiente de alcance definido. |
| C-030 | No consta integración automática de la enciclopedia con LITLE. | Contratos de ecosistema y registro de fuentes | [NO CONSTA EN FUENTES] | Definir API, derechos, versionado, provenance y tests de sync. |

## 3. Acciones de cierre

| Prioridad | Acción | Evidencia de cierre requerida |
|---|---|---|
| P0 | Reproducir CI, typecheck, tests y build en SHA candidato. | Run IDs, SHA, entorno, logs y resultados. |
| P0 | Resolver la atribución DOI en conflicto. | Metadata del registrador y decisión editorial. |
| P0 | Revisar licencias de los activos que se publicarán. | Inventario, licencia, titular/procedencia y aprobación. |
| P1 | Resolver mapa institucional y relación HCU. | ADR, esquema versionado, revisión y tests. |
| P1 | Probar bridge y endpoints federados en preview. | URL, commit, requests/responses sanitizados y resultados. |
| P1 | Verificar migraciones 0008, 0013 y 0015 en entorno desechable/staging. | Preflight, plan, aplicación, esquema, backup/rollback. |
| P1 | Definir contrato de sincronización LITLE-enciclopedia. | Contrato, licencia, versiones y pruebas de consumidor. |
| P2 | Revisar bibliografía DOI a DOI y deduplicar con reglas explícitas. | Informe de metadata, decisión por registro y corpus versionado. |
| P2 | Comparar historia de repositorios Atlas similares. | Diferencia de contenido, ownership, licencia y decisión. |
| P2 | Validar enlaces y JSON de todos los capítulos. | Resultado reproducible asociado al commit. |

Cada nueva afirmación debe incluir ID, fuente exacta, fecha/commit, tipo de fuente, nivel de madurez, alcance, limitación, prueba asociada, responsable y siguiente revisión. No usar porcentajes sin denominador reproducible.

## 4. Afirmaciones incorporadas en la edición 0.5.0

La ampliación documental añade afirmaciones nuevas al registro machine-readable. Su estado refleja lo que se puede sostener en este corte, no una promoción.

| ID | Afirmación delimitada | Fuente primaria | Evidencia/estado | Límites o acción pendiente |
|---|---|---|---|---|
| C-038 | La edición 0.5.0 incorpora el capítulo 16 como propuesta de arquitectura multiuniverso, no como despliegue validado. | anexo 20.13 de docs/encyclopedia/20-anexos-no-canonicos-y-referencias.md (origen 16-arquitectura-multiuniverso.md); README de la enciclopedia | Declarado/propuesta | Requiere implementación, pruebas, despliegue y revisión externa por capa. |
| C-039 | El discovery de ORCID no anuncia PKCE; se envía como defensa y el `state_hash` local queda ligado al verificador. | docs/architecture/orcid-oauth-config.md | Especificado/código relacionado | ORCID podría ignorar PKCE; no se declara conformidad del emisor. |
| C-040 | Completar OAuth de ORCID no cambia `researcherProfiles.verificationStatus`; la acreditación es específica de la conexión. | docs/architecture/orcid-oauth-config.md; migrations/0016_orcid_oauth.sql | Especificado | No acredita empleo, afiliación ni titularidad de cada obra. |
| C-041 | `0016_orcid_oauth.sql` existe en el árbol de trabajo pero no se aplicó en este entorno por falta de `DATABASE_URL`. | migrations/0016_orcid_oauth.sql; docs/production/live-gates-runbook.md | Estático/bloqueado | Requiere preflight, backup, aplicación en staging y verificación de esquema. |
| C-042 | GitHub Actions se mantiene bloqueado por facturación; los runs se crean sin pasos ejecutados. | docs/production/live-gates-runbook.md; observación del historial de CI | Evidencia operativa del corte | Reconsultar el estado de facturación y conservar run IDs cuando se desbloquee. |
| C-043 | El capítulo 16 se apoya en CARE, RO-Crate, TRUST, validación de modelos basados en agentes y PRISMA; ninguna de esas fuentes avala a TAMV. | anexo 20.13 de docs/encyclopedia/20-anexos-no-canonicos-y-referencias.md (origen 16-arquitectura-multiuniverso.md); R-037 a R-041 | Referencia externa | Son marcos metodológicos; no certifican implementación ni calidad del proyecto. |

Estas filas no alteran las afirmaciones anteriores ni el marcador de readiness. La expansión documental no convierte un `declared` en `verified`.

## 5. Regla de no inflación del marcador

El porcentaje de readiness se calcula con el rubric existente y no con el volumen de documentación. Añadir capítulos, tablas o referencias:

- no crea CI pagado;
- no provisiona base de datos de producción;
- no acredita staging;
- no demuestra backup ni restauración;
- no instala alertas;
- no obtiene aprobaciones legales;
- no verifica el despliegue del nuevo SHA.

Por tanto, la edición 0.5.0 mantiene el marcador verificado y declara explícitamente que el techo sigue limitado por gates vivos. Cualquier cambio futuro del porcentaje exige evidencia en el rubric, no una edición editorial.

## 6. Criterios de cierre de la matriz

- [ ] Cada fila de la matriz existe en `claims-register.json` con el mismo ID.
- [ ] Cada `sourceId` resuelve a una fuente registrada.
- [ ] Las afirmaciones nuevas declaran su limitación.
- [ ] Las afirmaciones históricas no se promocionan sin nueva evidencia.
- [ ] Los totales de claims coinciden con `claimCount`.
- [ ] Ninguna afirmación de despliegue carece de SHA y entorno.
- [ ] El marcador se recalcula sólo con evidencia de gates, no con documentación.
