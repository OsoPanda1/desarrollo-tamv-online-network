# TAMV Encyclopedia Extension — user-submitted source and artifact inventory

**Cutoff:** 2026-12-04  
**Purpose:** Extend the TAMV project encyclopedia with the source URLs, bibliographic records, and artifact titles supplied by the project owner. This is an inventory and triage document, not a claim that every listed artifact has been opened, parsed, verified, or incorporated in full.

## 1. Newly supplied public source endpoints

| ID | Source | URL | Initial classification | Required handling |
|---|---|---|---|---|
| SRC-RDM-GITHUB | RDM Digital Hub / LDTOCS repository | https://github.com/OsoPanda1/rdm-digital-hub-ldtocs | First-party source code and project documentation | Capture repository metadata, license, default branch, README, tree, commits/releases, data schemas, and provenance of territorial records. |
| SRC-TAMV-LOVABLE | TAMV Sovereign Core — Lovable project | https://lovable.dev/projects/c0b96d6f-7b9e-4cc3-a254-300143d16cfa | Interactive project/workspace reference; access may require authentication | Record only publicly accessible metadata; do not assume project source or private workspace is available. Export owner-authorized source into Git when permitted. |
| SRC-FOUNDER-SEARCH | Google search for Edwin Oswaldo Castillo Trejo | https://www.google.com/search?q=edwin+oswaldo+castillo+trejo | Discovery query, not an authoritative source | Use only to discover canonical primary sources. Do not archive the full tracking-heavy query URL as a factual citation; normalize to the query intent and cite individual result URLs instead. |
| SRC-ZENODO-MY-UPLOADS | Zenodo authenticated uploads view | https://zenodo.org/me/uploads?q=&f=shared_with_me%3Afalse&l=list&p=1&s=10&sort=newest | Private/account-scoped dashboard | Not suitable for anonymous crawling or as a public canonical citation. Resolve each intended record to its public /records/{id} URL or DOI while logged in; never store session cookies or tokens. |

## 2. Public source repository: RDM Digital

The repository `OsoPanda1/rdm-digital-hub-ldtocs` is a priority companion project for the TAMV encyclopedia. Treat it as a separate codebase with a linked domain model, not as a folder already integrated into the TAMV main repository.

The knowledge graph should track at minimum:
- repository URL, default branch, latest inspected commit, license, languages, and release state;
- the meaning of LDTOCS as defined by the repository itself (do not infer or expand the acronym without source evidence);
- territorial entities, points of interest (POIs), narrative/media records, local services, and geographic identifiers actually present in the code or data;
- data origin, collection date, attribution, consent/permission, license, coordinate precision, and correction path for each imported record;
- map/3D twin interfaces separately from the underlying real-world dataset and from any simulation;
- API contracts, offline behavior, caching, update cadence, and test/deployment evidence.

TAMV/RDM Digital product direction in the project context describes a local-first intelligent territorial platform for Real del Monte, Hidalgo, including a digital twin, local narrative, a POI map and the Realito AI/podcast concepts. These are design objectives until each is supported by repository artifacts, tests, data inventory and deployment observations. Do not label a target such as “112 POIs” as current verified coverage without a dated count from the actual dataset.

## 3. Founder/project-work artifact inventory supplied by the owner

The following names were supplied as titles of files, notes, recordings, exports, or prior artifacts. The contents and file bytes were not attached to this message, so the names are preserved as **discovery leads**, not treated as read documents. Resolve each item to a real file or public URL before summarizing its contents. Similar titles may be duplicates; compare hashes and metadata before deduplication.

### 3.1 Core manuscripts, history, and project-wide documentation
- `libro_genesis_tamv_documento_maestro`
- `Soberanía Digital y Arquitectura de Inteligencia Heptafederada`
- `DOCUMENTACIÓN OFICIAL`
- `INFORME INTERNACIONAL DE ANÁLISIS CRÍTICO`
- `TAMV_Edicion_Historica_Final_REAL`
- `TAMV_Edicion_Historica_Final`
- `librodeltamv`
- `TAMV OMNIVERSE`
- `tamvcivilizatorio`
- `blueprint2026`
- `Este es el Manuscrito Maestro`
- `EDICIONOFICIAL`
- `EPÍLOGO`
- `BIOGRAFIA`
- `Resumen ejecutivo`
- `Intro`
- `NOTITAMV`
- `Convocatoria TAMV Online Network 4D`
- `OFICIO DE PROPUESTA ESTRATÉGICA E INSTRUMENTO DE VINCULACIÓN TÉCNICO`
- `Esta es la Validación Técnica y Manifiesto de Evaluación Profesional para el ecosistema TAMV DM`

### 3.2 Software, architecture, modules, and deployment
- `wed_dec_31_2025_repo_madre_para_tamv_despliegue`
- `OsoPanda1-TAMV-ONLINE-NEXTGEN-1.0-wiki-v1`
- `OsoPanda1-tamv-digital-nexus-wiki-v1`
- `TAMV_UNIFIED_API_TAMVAI_MASTER`
- `frontendproduccion`
- `tamvunion`
- `tamvfederada3`
- `tamvfiles`
- `TAMVgpt`
- `cpi`
- `blockchain_msr`
- `MODULOS`
- `v1_MANUAL_DE_PRODUCCION_Y_DESPLIEGUE`
- `DEPLOYMENT_GUIDE (Recuperado automáticamente)`
- `README.md`
- `README`
- `Áreas críticas que ya están sólidas`
- `UNIFICA TODO PARA QUE CREES UNA VERSION MAS FUTURI`
- `Perfecto. Vamos a convertir esto en sistema real,`
- `Preparando plan de acción`
- `INICIAMOS1`
- `proyecto`
- `unodos`
- `Perfecto`
- `Perfect1`
- `124`
- `TAMV789`
- `PLPL`
- `OOOO`

### 3.3 Isabella, AI, and integrations
- `isabellapic`
- `appInfo`
- `fintamv`
- `Webhook secret de isabella wsec`
- `TAMV Sovereign Core - Encantador` (Lovable project; see source endpoint above)
- `knowledgedtamv`
- `metaverso tamv`
- `dreamspaces`
- `mimi`
- `yoyo`
- `chatmessage`
- `githubtoken`
- `2fa_export_20260209012841`

**Security handling:** names resembling credentials, webhook secrets, GitHub tokens, two-factor exports, application secrets, or authentication exports are sensitive-risk indicators. Do not import their contents into Git, documentation, embeddings, issues, or logs. If any real secret was exposed in an artifact or shared location, revoke/rotate it and retain only a redacted incident record. This inventory intentionally does not reproduce any secret value.

### 3.4 Historical, media, and miscellaneous files
- `Grabación`
- `Grabación (2)`
- `Grabación (3)`
- `Grabación (4)`
- `Grabación (5)`
- `Grabación (6)`
- `Grabación (7)`
- `Grabación (8)`
- `Grabación (9)`
- `Grabación (10)`
- `Grabación (11)`
- `Grabación (12)`
- `Grabación (13)`
- `6305`
- `6228` (listed twice; deduplicate only after comparing file identity)
- `certificados`
- `Mi bloc de notas` (listed twice)
- `tombstone_00`
- `tombstone_01`
- `tombstone_02`
- `6f592572`
- `2e102ace233a2483a59f4539931a6049`
- `7de09267d3a21a66c658a2048b20c670`
- `desktop`
- `destructor2`
- `FineScreenRecorderConfig`
- `MEJORALOMAS.docx - Acceso directo`
- `A UN DIA DE HACER EL PRIMER DESPLIEGUE OFICIAL DE UN SUEÑO`
- `ANALISIS_SERIO.docx - Acceso directo`
- `RENDIRSE JAMAS`
- `BBE`
- `doctamv2026`

These labels are insufficient to infer content or relevance. For shortcut files, resolve the actual target; for recordings, capture duration, date, speakers only where justified, transcript provenance and consent/rights; for tombstones, determine whether these are release markers, archival records, or unrelated names before assigning a technical meaning.

## 4. Academic references supplied with the request

The following references were checked against scholarly metadata. All three DOI/title combinations matched a record. Verification establishes bibliographic identity, not relevance to TAMV, the correctness of every result, or endorsement of TAMV.

### 4.1 Directly relevant contextual research

**Shahzad, M. F., Xu, S., Lim, W. M., Yang, X., & Khan, Q. R. (2024).** Artificial intelligence and social media on academic performance and mental well-being: Student perceptions of positive impact in the age of smart learning. *Heliyon, 10*(8), e29523. https://doi.org/10.1016/j.heliyon.2024.e29523

The supplied abstract describes a survey of 401 Chinese university students and a PLS-SEM analysis concerning AI, social media, smart learning, academic performance, and mental well-being. Use this as contextual literature for TAMV's education, creator, and social-learning design questions—not as direct evidence that TAMV itself improves performance or well-being. Any use of the findings should include the study's population, design, measures, and limits.

### 4.2 Verified bibliographic record; topical fit not established

**Ezquerro, L., Coimbra, R., Bauluz, B., Núñez-Lahuerta, C., Román-Berdiel, T., & Moreno-Azanza, M. (2024).** Large dinosaur egg accumulations and their significance for understanding nesting behaviour. *Geoscience Frontiers, 15*(5), 101872. https://doi.org/10.1016/j.gsf.2024.101872

The supplied abstract concerns multidisciplinary sedimentological, taphonomic, geochemical, and geophysical interpretation of a Jurassic egg accumulation. No direct TAMV connection is established by the supplied metadata. Retain in a general reference intake ledger only; do not cite it as support for TAMV architecture, governance, AI, or territorial digital twins unless a specific, defensible methodological connection is identified.

### 4.3 Verified bibliographic record; topical fit not established

**Zhang, W., Xu, M., Feng, Y., Mao, Z., & Yan, Z. (2024).** The Effect of Procrastination on Physical Exercise among College Students—The Chain Effect of Exercise Commitment and Action Control. *International Journal of Mental Health Promotion, 26*(8), 611–622. https://doi.org/10.32604/ijmhp.2024.052730

The supplied abstract describes questionnaire data from 581 college students and mediation analyses of procrastination, exercise commitment, action control, and physical activity. No direct TAMV connection is established by the supplied metadata. Keep it out of TAMV technical claims unless a specific user-experience or educational-intervention question makes it relevant.

## 5. Intake pipeline for the artifact list

Each artifact must receive a stable internal ID and the following fields before its contents are merged into the canonical encyclopedia:

- `artifactId`, original title/name, resolved filename or canonical URL;
- source account/owner and acquisition date;
- media/file type, byte size, checksum (SHA-256), created/modified timestamps when available;
- language, document version, authorship as stated in the artifact, and related TAMV components;
- copyright/license/consent state and access classification;
- extraction method and tool version, page/slide/recording ranges, OCR/transcription quality;
- content summary with exact page/line/timecode references;
- duplicate/similarity candidates, conflict links, review status and reviewer;
- redaction status for personal data, credentials, access tokens and private communications.

### Required disposition states

`DISCOVERED` → `LOCATED` → `HASHED` → `PARSED` → `REVIEWED` → `LINKED` → `PUBLISHED-IN-CORPUS`

Alternative states: `UNAVAILABLE`, `DUPLICATE-CANDIDATE`, `RIGHTS-REVIEW`, `REDACTION-REQUIRED`, `QUARANTINED`, `REJECTED`.

Do not mark a title as parsed or published in the corpus until the actual bytes have been acquired, processed, and reviewed. Keep original files immutable when rights and storage policy permit; publish derived text as versioned artifacts with provenance links.

## 6. Canonical policy for web and account content

- Publicly reachable does not mean freely republishable.
- Google result pages are discovery aids; cite the underlying canonical page.
- Authenticated upload dashboards are private account interfaces, not crawler targets.
- Lovable workspaces, cloud drives, local shortcuts and recordings require owner-authorized access or explicit upload before content can be ingested.
- Never store credentials, access tokens, recovery codes, session cookies, or raw two-factor exports in the knowledge corpus.
- Deduplicate with content hashes and normalized metadata; never delete near-duplicates based on title alone.
- Separate owner statements, third-party statements, peer-reviewed findings, repository facts, tests, and observed production facts in the knowledge model.
- Every encyclopedia claim with material technical or academic significance should link to an evidence item and carry a dated review state.

## 7. Acceptance criteria for this extension

- Source endpoints are classified without claiming they have been crawled.
- All owner-supplied artifact titles are preserved as discovery leads.
- The three supplied DOI references have a recorded bibliographic verification outcome.
- Unrelated scholarly papers are not misrepresented as evidence for TAMV.
- Credential-like artifact names are quarantined from ingestion pending secure inspection.
- The main encyclopedia links to this extension and the next ingestion step is explicit.
