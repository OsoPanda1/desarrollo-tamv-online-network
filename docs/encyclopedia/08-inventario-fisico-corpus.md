# 08. Inventario físico del corpus documental y bibliográfico

**Corte histórico anterior:** `ecb94a013d954b6f6de5172cc940d9c004f9c181`  
**Corte de árbol más reciente consultado para esta edición:** `a5810684824a6c854c8716e3a77894f2404eb0a3`

Este capítulo no sustituye el contenido de los documentos. Su objetivo es demostrar que la consolidación de la enciclopedia parte de un inventario explícito y reproducible del corpus.

## 8.1 Inventario cuantitativo

- Archivos totales del árbol Git más reciente consultado: **969**.
- Artefactos documentales por extensión/nombre en el inventario anterior: **131**; el recuento debe regenerarse desde el nuevo árbol para actualizar esa categoría sin ambigüedad.
- Archivos bajo `docs/`: **140**.
- Entradas bibliográficas detectadas en `public/research/soberania-digital/search-papers.bib`: **364**.
- Entradas con campo DOI detectado en ese BibTeX: **352**.

[INTERNO]

Las categorías se solapan deliberadamente: un archivo puede pertenecer simultáneamente al conjunto de documentación, configuración, evidencia o código.

## 8.2 Recuentos de ruta reproducibles en el árbol reciente

Consulta del árbol Git recursivo del commit `a5810684824a6c854c8716e3a77894f2404eb0a3`, contando objetos de tipo `blob` y rutas por prefijo/patrón:

| Recuento de rutas | Resultado | Interpretación |
|---|---:|---|
| Todos los blobs del árbol | 969 | Archivos registrados en Git, no archivos generados en ejecución |
| Paths bajo `docs/` | 140 | Incluye documentación, auditorías, especificaciones y subcarpetas |
| Paths bajo `docs/encyclopedia/` | 14 | Doce capítulos, índice README y los capítulos de procedencia/taxonomía/doctrina/HCU incluidos en este corte |
| Archivos SQL bajo `migrations/` | 15 | Numeración del directorio llega a `0015`; verificar historial de cada base antes de aplicar migraciones |
| Archivos `app/api/**/route.*` | 87 | Conteo de archivos handler, no número contractual de operaciones HTTP |
| Archivos `app/**/page.*` | 52 | Conteo de archivos de página, no necesariamente número de rutas públicas únicas |

Estos conteos reemplazan el snapshot anterior para describir el árbol de la rama de trabajo, pero no convierten el branch en producción ni sustituyen una nueva ejecución de tests. El SHA consignado corresponde al momento de consulta y debe actualizarse si el árbol cambia.

## 8.3 Fuentes documentales del repositorio

La siguiente lista es el inventario de archivos textuales/documentales localizado por extensión durante el corte. Se conserva como índice físico, no como clasificación de autoridad.

1. `.github/PULL_REQUEST_TEMPLATE.md`
2. `AGENTS.md`
3. `CODE_OF_CONDUCT.md`
4. `CONTRIBUTING.md`
5. `LICENSES.md`
6. `LICENSES/CC-BY-4.0.md`
7. `LICENSES/ODbL-1.0.md`
8. `LICENSES/README.md`
9. `LICENSES/TAMV-PRIVATE-LICENSE-DRAFT.md`
10. `LICENSES/TRADEMARK-AND-AFFILIATION-POLICY-DRAFT.md`
11. `README.md`
12. `SECURITY.md`
13. `UNIFICACION-HUB.md`
14. `WEBINSTITUCIONAL-TAMVONLINE/README.md`
15. `WEBINSTITUCIONAL-TAMVONLINE/i18n/glossary.md`
16. `WEBINSTITUCIONAL-TAMVONLINE/i18n/residue-allow.txt`
17. `WEBINSTITUCIONAL-TAMVONLINE/web/robots.txt`
18. `docs/LGS-PRODUCTION-READINESS.md`
19. `docs/OPERATIONS-0004-PUBLIC-RATE-LIMITS.md`
20. `docs/README.md`
21. `docs/api/public-api-quickstart.md`
22. `docs/architecture/ecosystem-federation-v1.md`
23. `docs/architecture/evidence-receipt-v1.md`
24. `docs/architecture/federation-contract.md`
25. `docs/architecture/federation-reconciliation.md`
26. `docs/architecture/github-public-metadata-adapter-v1.md`
27. `docs/architecture/hcu-observatory-v2.md`
28. `docs/architecture/hcu-reconciliation.md`
29. `docs/architecture/institutional-research-federation-v1.md`
30. `docs/architecture/isabella-native-ml-runtime.md`
31. `docs/architecture/msr-local-first-gasless.md`
32. `docs/architecture/msr-v2-http-verification.md`
33. `docs/architecture/msr-v2-transactional-api.md`
34. `docs/architecture/msr-v2.md`
35. `docs/architecture/tamv-unified-stack-functional-roadmap-2026-11-28.md`
36. `docs/audit/2026-11-23-production-deployment-memberships-audit.md`
37. `docs/audit/2026-11-23-tamv-html-hub-audit.md`
38. `docs/audit/2026-11-26-total-project-audit.md`
39. `docs/audit/2026-11-28-admin-bootstrap-rate-limit.md`
40. `docs/audit/2026-11-28-auth-abuse-rate-limiting.md`
41. `docs/audit/2026-11-28-founder-profile-and-release-readiness.md`
42. `docs/audit/2026-11-28-quality-gates-and-http-hardening.md`
43. `docs/audit/2026-11-28-release-readiness-assessment.md`
44. `docs/audit/2026-11-28-research-first-visual-system.md`
45. `docs/audit/2026-11-28-secret-boundary-and-assets-audit.md`
46. `docs/audit/2026-11-baseline.md`
47. `docs/audit/hub-images-mapping.md`
48. `docs/audits/repository-audit-2026-12-01.md`
49. `docs/collaboration/README.md`
50. `docs/collaboration/api.md`
51. `docs/collaboration/arquitectura.md`
52. `docs/collaboration/canonical-evidence-2026-11-29.md`
53. `docs/collaboration/operacion.md`
54. `docs/collaboration/piloto.md`
55. `docs/collaboration/seguridad.md`
56. `docs/database/migrations.md`
57. `docs/development/ai-gateway-coding-agents.md`
58. `docs/encyclopedia/00-prefacio-y-metodologia.md`
59. `docs/encyclopedia/01-taxonomia-ecosistema.md`
60. `docs/encyclopedia/02-arquitectura-heptafederada-y-variantes.md`
61. `docs/encyclopedia/03-entidades-modulos-subproyectos.md`
62. `docs/encyclopedia/04-librerias-estandares-referencias.md`
63. `docs/encyclopedia/05-matriz-trazabilidad-evidencia.md`
64. `docs/encyclopedia/06-guia-consulta-usuarios.md`
65. `docs/encyclopedia/07-estado-madurez-y-glosario.md`
66. `docs/encyclopedia/README.md`
67. `docs/evidence/README.md`
68. `docs/governance/agent-governance-notebook.md`
69. `docs/governance/ambiguous-write-recovery-v1.md`
70. `docs/governance/audit-2026-11-30-response.md`
71. `docs/governance/evolution-program.md`
72. `docs/governance/latamv-v2-specification.md`
73. `docs/governance/licensing-status.md`
74. `docs/governance/operational-unification.md`
75. `docs/history/unificacion-hub-2026-11-23.md`
76. `docs/institutional/charter-and-cooperation.md`
77. `docs/integration/identity-federation-contract.md`
78. `docs/integrations/chat-sdk-with-vercel-connect.md`
79. `docs/integrations/msr-api-proxy.md`
80. `docs/integrations/tamv-isabella-smoke-test.md`
81. `docs/integrations/vercel-connect-sdk.md`
82. `docs/legal/LICENSING-IMPLEMENTATION-PLAN.md`
83. `docs/legal/LICENSING-VALIDATION-TRACKER.md`
84. `docs/legal/RESEARCH-SYNTHESIS-HYBRID-LICENSING.md`
85. `docs/operations/vercel-connect-cost-optimization.md`
86. `docs/overview/technical-reference.md`
87. `docs/presentation/tamv-executive-brief.md`
88. `docs/production/adopted-capabilities.md`
89. `docs/production/deployment-verification.md`
90. `docs/production/membership-billing-runbook.md`
91. `docs/production/pnpm-lockfile-repair.md`
92. `docs/production/readiness-scorecard.md`
93. `docs/qa/METICULOUS-INTEGRATION.md`
94. `docs/research/MEDIA_DISTRIBUTION_AUDIT_V1.md`
95. `docs/research/MIND_MAPS_IMPLEMENTATION_V1.md`
96. `docs/research/SECTION_EVIDENCE_AND_CITATIONS.md`
97. `docs/research/TAMV-REPOSITORY-COMPATIBILITY-INVENTORY-v1.md`
98. `docs/research/TAMV-RESEARCH-TO-ENGINEERING-ROADMAP-v1.md`
99. `docs/research/open-investigations-register.md`
100. `docs/research/proof-drop-method-analysis-v1.md`
101. `docs/research/review-record-contract.md`
102. `docs/roadmap/README.md`
103. `docs/roadmap/module-completion-matrix-2026-11.md`
104. `docs/roadmap/phase-0-closure-runbook.md`
105. `docs/security-review/TPVA_MASTER_BLUEPRINT.md`
106. `docs/security/TAMV-PASS-ARCHITECTURE.md`
107. `docs/security/release-gates.md`
108. `docs/security/release-readiness.md`
109. `docs/security/triple-hardening-controls.md`
110. `docs/security/triple-hardening.md`
111. `docs/social-relay/README.md`
112. `docs/specs/tpva-receipt-v1.md`
113. `docs/specs/tpva-test-vectors/README.md`
114. `docs/standards/etia-v1.md`
115. `docs/strategy/developer-adoption-latam.md`
116. `docs/strategy/evidence-driven-research-to-production.md`
117. `docs/strategy/experience-growth-architecture.md`
118. `docs/strategy/institutional-legalization-and-ror-roadmap.md`
119. `docs/strategy/obsidian-operating-system-v1.md`
120. `docs/strategy/tamv-platform-excellence-roadmap.md`
121. `govcard_unified/README.md`
122. `public/.well-known/security.txt`
123. `public/research/soberania-digital/search-papers.bib`
124. `tamv-msr/README.md`
125. `tamv-msr/requirements-dev.txt`
126. `tamv-msr/requirements.txt`

## 8.3 Bibliografía estructurada

La bibliografía académica del proyecto se mantiene en:

`public/research/soberania-digital/search-papers.bib`

El archivo BibTeX debe considerarse el registro estructurado de referencia para ese corpus. La enciclopedia no duplica todas sus fichas bibliográficas para evitar divergencia entre dos fuentes de citación.

En el momento del corte se detectaron **364 cite keys**:

`Cos24`, `Fil24`, `Rob24`, `Leh24`, `Cou19`, `Gue22`, `Fil23`, `Gro25`, `Sil25b`, `Gro25e`, `Ram26c`, `Mar26b`, `Tay25`, `Fra24c`, `Png22`, `Gro25b`, `Zam21`, `Viv25`, `Gro26`, `Gro25f`, `Cor25`, `Cou25`, `San25b`, `Par21b`, `Sri24`, `Poh20`, `Ric22`, `Est26`, `Mug24`, `Fel26`, `Rep25`, `Joh24b`, `Mon23`, `Val24`, `Vea23`, `Mor25b`, `Sch20b`, `Fra24b`, `Mar26c`, `Poh22`, `Yew26`, `Flo20`, `Sil25c`, `Poh24`, `Gar21b`, `Moh20`, `Ish26`, `Mus22`, `Cha25b`, `Arg26`, `Fis22`, `Ha26`, `Luc25b`, `Jia24`, `Seo21b`, `Avi22`, `Nan24`, `Ver21`, `Her25`, `Err26`, `Fel25`, `Bel26`, `Alf26`, `Yey25`, `Fil22b`, `Sav26`, `Mul23`, `Tre21`, `Sil25d`, `Wey25`, `Dan26b`, `Cas25d`, `Luc25`, `Bec21`, `Ver21b`, `Hao26`, `Leh24b`, `Adl24`, `Eke25`, `Car20`, `Mar25b`, `Sch25c`, `Cac26`, `And26`, `Jua26`, `Tre21b`, `Erm22`, `Set25`, `Gur20`, `Bec24`, `Hoe24`, `Rei20`, `Mic20b`, `Cas26`, `Scr20`, `Bal21`, `Lam24`, `Cos25`, `Var21`, `Rad21`, `And26b`, `Viv00`, `Fol26`, `Ruv25`, `Hum21`, `Gla22`, `Sil25e`, `Alv26`, `Fil23b`, `Bor24`, `Hum25`, `Gro25d`, `Ric23b`, `Tay20`, `Ish25c`, `Pen25b`, `Est22`, `Gro23b`, `Ric19`, `Biz23`, `Cou21`, `Pol24`, `Dig23`, `Gar24`, `Fra25`, `Val24b`, `Lem24`, `Mol26b`, `Dig26b`, `Ron24`, `Viv26`, `Sam21b`, `Bra24`, `Mal26`, `Kak20`, `Pur26`, `Set24`, `Med24`, `Sou25`, `Cal22`, `Agu21b`, `Yik21`, `Rib26`, `Onu26`, `Rob21`, `Tou25`, `Dut25`, `Rot25`, `Mil24`, `Set23`, `Vip25`, `Gua00`, `Ruh26`, `Su25`, `Bar21b`, `Aya24`, `Ish25b`, `Pap23b`, `Lan23`, `Tru26`, `Far22`, `Mun25`, `Mie25`, `Nem26`, `Wan26f`, `Her25b`, `Col24`, `Cha21`, `Bir20`, `Cha21b`, `Jan20`, `Seo21`, `Mon22b`, `Abr26`, `Gar26b`, `Tra26b`, `Sau26`, `Abi25`, `Mon20`, `Viv00b`, `Gal26`, `Far25b`, `Dje22`, `Pie25`, `Man20b`, `Bel22b`, `Gad26`, `Llo23`, `Ber26`, `Ada21`, `Alb26`, `Ado19`, `Car24`, `Eff25`, `Flo26`, `Mil19`, `Dut26`, `Cal25`, `Sua23`, `Cas26b`, `Sch26b`, `Her22b`, `Vie26`, `Mol24`, `Cor25b`, `Edw25`, `Sei25b`, `Egb26`, `Mur26`, `Agu21`, `Sob25`, `Hel23b`, `Lyn20b`, `Thu21`, `Kal22b`, `Leh22`, `She22`, `Chu26`, `Ros21`, `Kwa25`, `Rac16`, `Man26`, `Rad25`, `Wal20`, `Dun25`, `Din26`, `Cav25`, `Sil22`, `Gue22b`, `Gur23`, `Cab20`, `Tan22`, `Sam26b`, `Mon22`, `Aru19`, `Sil25`, `Bar24b`, `Hel23`, `Yey26`, `Leh22b`, `Hac14`, `Rob22b`, `Sou24`, `Mer25b`, `Isa23`, `Aze24`, `Boj25`, `Kum23`, `Pra22`, `Bro25`, `Can23`, `Tay17`, `Cur26`, `And22`, `Pas20`, `Mad00`, `Lef25`, `Can25`, `Mat21`, `Tir25`, `Oke26`, `Sal24`, `Oli24`, `Hud23`, `Nor22`, `Say25`, `Bed26`, `Car22`, `Var25`, `Fer26`, `Wal24`, `Smu21`, `Pau22`, `Por26`, `Vol21`, `Bad25b`, `Lui25c`, `Str22`, `Man22`, `Ban21b`, `Gen25`, `Sap26`, `Wor26`, `Mis25`, `Anw26`, `Hee18`, `Zha26f`, `Agu25`, `Yeu20`, `Mor23`, `Her26b`, `Sch22`, `Mil21`, `Roc25`, `Mel25`, `Med26b`, `Kal21`, `Kha24`, `Tor25`, `Sue26`, `Lop24`, `Hut24`, `Sua24`, `Oli26`, `Jia25`, `Gho25`, `Mir26`, `Bat26`, `Gal26b`, `Tso19`, `Kuk00`, `Has22`, `Fre26`, `Sin25`, `Gup25b`, `Yan26b`, `War26`, `Tim19`, `Lyn23`, `Zay26`, `Ver23`, `Pei24`, `Tre22`, `Amr20`, `Bos24`, `Ham25`, `Amr22`, `Cha25`, `Bel24`, `And25`, `Web23`, `Ver23b`, `Uru23`, `Lis21`, `Law23`, `Ism25`, `Gro16`, `Abu23`, `Rob22`, `Ali14`, `Bel22`, `Mur26b`, `Qad26`, `Con20`, `Avi25`, `Sha22`, `Hab22`, `Alv20`, `Men25`, `Cal17`, `Mil17`, `Ros24b`, `Maf23`, `Sch25b`, `Cou20b`, `O24`, `Ilb24`, `Val20`, `Gro25c`, `Lon24d`, `Por19`, `Can22`, `Qui25`, `Obr19`

## 8.4 Regla para citas académicas

Antes de usar una referencia en una publicación:

1. localizar el `cite key`;
2. comprobar título, autoría, año y DOI/URL;
3. comprobar si el texto completo fue leído o si solo existe abstract/metadato;
4. clasificar el tipo de fuente;
5. declarar las limitaciones pertinentes;
6. evitar presentar una revisión de literatura localizada como revisión sistemática final.

## 8.5 Fuentes no documentales

También forman parte del corpus de conocimiento:

- `package.json`;
- `pnpm-lock.yaml`;
- `migrations/*.sql`;
- `data/**/*.json`;
- `scripts/*.mjs`;
- `tests/*.test.mjs`;
- `CITATION.cff`;
- licencias;
- OpenAPI;
- activos estáticos y multimedia;
- configuraciones de tooling.

Estas fuentes deben ser consultadas cuando la afirmación dependa de comportamiento, versiones, compatibilidad, licenciamiento, estructura de datos o ejecución.

## 8.6 Regla de exhaustividad

La enciclopedia no interpreta “documentación” como “solo Markdown”.

Una afirmación arquitectónica puede depender de:

**documento + código + fixture + prueba + migración + configuración**

Por ello, una revisión completa debe mantener el índice físico junto con el mapa semántico.

## 8.7 Elementos deliberadamente no fusionados

No se consideran duplicados por simple similitud:

- auditorías fechadas;
- snapshots históricos;
- variantes de federaciones;
- documentos de diseño de versiones diferentes;
- fuente editable y copia pública;
- configuraciones MCP para consumidores distintos.

La deduplicación se aplica solamente cuando la función es redundante y la eliminación no destruye procedencia.

