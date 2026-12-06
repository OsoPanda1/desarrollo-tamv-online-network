# TAMV Web Knowledge Base

## Purpose

This directory is the repository's governed index for public information about TAMV Online Network, its components, research outputs, software, public communications, and related project records. It turns scattered web references into a traceable source catalogue and defines how evidence may be imported, preserved, compared, and updated.

It is **not** a claim that the whole public internet has been downloaded. The web is dynamic, search indexes are incomplete, platforms expose different APIs, and public accessibility does not automatically grant redistribution rights. The objective is a reproducible, legally bounded knowledge corpus with explicit gaps—not an unverifiable promise to capture every byte.

## Contents

- `source-registry.json`: machine-readable inventory of first-party sites, repositories, public profiles, research records, and external publication context.
- `ingestion-policy.md`: mandatory policy for acquisition, provenance, rights, privacy, conflicts, snapshots, and updates.
- `coverage-ledger.json`: status ledger for sources and capture attempts; it explicitly records that the initial baseline has not performed a bulk crawl.
- `entity-registry.json`: canonical project/entity names, aliases, identifiers and source links.
- `conflict-register.json`: structured register of conflicting public claims and the evidence required to resolve them.
- `schemas/source-record.schema.json`: canonical metadata contract for every imported item.
- `scripts/validate-knowledge-registry.mjs`: dependency-free validator for the registry and coverage ledger.
- `scripts/ingest-tamv-public-sources.mjs`: bounded metadata collector with a network-free dry-run; it checks robots.txt, restricts redirects to the source host, applies timeouts/response limits and does not retain page bodies by default.
- `tamv-project-encyclopedia.md`: consolidated project/component map with evidence-state rules.
- `initial-reconnaissance-2026-12-04.md`: source-attributed summaries from the first public-web discovery pass.

## Canonical rule

The repository is the **canonical engineering record** for what TAMV code implements. Public websites and publication platforms remain source records, not truth authorities for implementation. When sources disagree, retain the conflict and provenance; do not silently merge contradictory claims.

Use the status distinction:

`DISCOVERED ≠ REGISTERED ≠ CAPTURED ≠ LICENSE-CLEARED ≠ REVIEWED ≠ VERIFIED ≠ IMPLEMENTED ≠ TESTED ≠ DEPLOYED`.

A page can be captured while its claims remain unverified. A DOI can establish the existence of a registered record, but not peer review, institutional endorsement, correctness, or production operation.

## First-pass coverage

The source registry covers:

1. TAMV-owned and founder-maintained web properties.
2. The primary application repository and the Isabella component repository.
3. Research identity and output metadata (ORCID, Zenodo, Figshare, OSF, ResearchGate).
4. Public technical/community distribution (Lounge, skills.sh, YouTube, LinkedIn).
5. Relevant external publication context (Frontiers Research Topic).
6. The records still requiring canonical URL resolution or access verification.

The initial list contains 27 registered source entries assembled from project context and public-source reconnaissance on 2026-12-04. It is **not** a completed crawl. The `status` field must be updated only after a real retrieval and review.

## Local commands

```bash
pnpm knowledge:validate
pnpm knowledge:ingest -- --dry-run
```

The dry-run performs no network requests. A real ingestion run uses the registered source list, checks each origin's `robots.txt`, applies response/time limits and writes metadata-only records by default. Full page-body retention is disabled unless the operator explicitly requests it and the source has a cleared license status and compatible capture mode. A blocked or failed source must remain visible in the run report.

## How to contribute a source

1. Check that it is genuinely related to TAMV; exclude acronym collisions and unrelated projects.
2. Resolve the canonical URL and identify the source owner/publisher.
3. Add an entry to `source-registry.json` with an immutable `id`, acquisition mode, license status, cadence, and a clear authority classification.
4. Run `node scripts/validate-knowledge-registry.mjs`.
5. Create a coverage-ledger entry for every attempted retrieval, including failures and policy blocks.
6. Preserve the original URL, retrieval timestamp, response status, content type, SHA-256, final URL after redirects, license evidence, and reviewer decision.
7. Do not mark a source captured or verified merely because a URL was added.

## Required repository shape for future captures

When a capture is permitted, store it under a stable hierarchy, for example:

`knowledge/snapshots/<source-id>/<YYYY>/<YYYY-MM-DD>/<item-id>/metadata.json`

Los archivos generados bajo `knowledge/snapshots/` están ignorados por Git por defecto. Para versionar un registro concreto hace falta revisar derechos, licencia y contenido, y añadirlo de forma explícita; la ejecución del colector no debe convertir una captura automática en contenido publicado.

Text/HTML or downloaded files belong beside metadata only if their rights and security review permit storage. Large binaries should not be committed by default; use a controlled artifact store or a Git LFS policy after approval. Every snapshot must include a checksum and provenance manifest.

## Change management

Knowledge ingestion is append-oriented. New observations should not overwrite historical claims. Store new snapshots, compare hashes and normalized text, and record meaningful diffs. Correct factual mistakes by adding a reviewed correction record that points to the superseded item. Do not rewrite history to hide earlier statements.

## Acceptance criteria for “TAMV web knowledge is represented in the repository”

The project can claim coverage only when it can produce:
- a source inventory with owner, scope, canonical URL, license status and crawl state;
- item-level provenance and checksums for every captured artifact;
- a documented gap list for sources not reachable, not permitted, private, or not yet reviewed;
- automated validation of manifests and a reproducible update procedure;
- a conflict register for inconsistent public claims;
- a clear separation between source statements and verified engineering evidence.

This makes coverage measurable and auditable. It does not imply that every byte from every third-party website is owned by TAMV or may be copied into Git.
