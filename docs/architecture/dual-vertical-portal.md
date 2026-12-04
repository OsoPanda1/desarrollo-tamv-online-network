# TAMV portal: dual vertical architecture

**Status:** merged into `main`; runtime, test-suite and deployment validation remain pending.  
**Scope:** public information architecture, not a change to legal ownership, research governance, authentication policy or repository licensing.

## Purpose

The portal has two explicit entry paths sharing the same TAMV identity and integrity foundation:

1. **TAMV Estudio e Investigación** — researchers, auditors, universities and institutional partners. It groups the knowledge atlas, HCU, encyclopedia, research publications, sources, governance, integrity standard, ecosystem metadata and public interfaces.
2. **TAMV Online Network Community Devs** — developers, architects, designers, students and independent creators. It groups project discovery, developer interfaces, contribution paths, project submission and community discussion.

The homepage presents the two routes immediately after the institutional banner. The study vertical renders the seven federation domains from the canonical `data/seed/hcu-federation-model.json` through `getHcuFederationModel()`: Identidad y confianza; Conocimiento e investigación; Gobernanza y responsabilidad; Inteligencia artificial; Aprendizaje y academia; Economía y participación; Territorio y comunidad. This keeps the study portal aligned with the HCU simulation contract rather than maintaining a second, divergent taxonomy. The primary navigation and footer name both routes directly. The shared application shell renders a persistent, responsive vertical switch. A client-side route classifier marks known study and community paths with `aria-current="page"`; routes outside either set remain unmarked unless a page explicitly supplies a vertical fallback. The existing `/desarrolladores` page remains the technical API/quickstart reference; `/comunidad` is the broader contribution hub.

## Shared foundation and bridge

Both verticals use the same application shell, localization model, identity, privacy and source-integrity principles. The study area links to the community for implementation contributions; the community links mature, documented projects back to study/research for possible review.

A bridge is not an automatic promotion mechanism. A community submission does not automatically become an endorsed research result, an audited implementation, a DOI-bearing publication or a production deployment.

## Evidence language

The study area carries the more explicit interpretation note: a specification, repository, citation or interface does not independently establish validation, production status, regulatory compliance or institutional endorsement.

The community area is action-oriented but does not suppress material project status. It avoids presenting editorial review as an obstacle on every interaction while retaining clear submission requirements and source links.

## Contribution and sustainability

The Community Devs workflow is expressed as three steps:

1. Discover the catalogued systems and public repositories.
2. Choose a concrete contribution path, such as documentation, accessibility, reproducible tests, engineering or provenance review.
3. Submit a proposal with the problem, repository, licensing, maintainers, maturity and evidence declared.

The page explicitly does **not** claim that a creator fund, automatic DOI assignment or 75/25 revenue split is operational. These require separately approved terms, eligibility rules, accounting, dispute handling, licensing compatibility and payout implementation before being marketed as active benefits.

## Validation status

Static contract tests were added for the homepage selector, the two verticals, navigation, cross-links and non-overclaim language. They must be run with the repository's test command, followed by typecheck/build and deployment verification. Creating these files is not evidence that those commands passed.


## Community project intake

Community Devs project registration uses a dedicated route, `/comunidad/proponer`, and a structured GitHub issue form at `.github/ISSUE_TEMPLATE/community-project-submission.yml`. This is a public, reviewable intake path; it is not a database-backed TAMV submission queue. A GitHub account is required, issues are public, and submitters are warned not to include secrets or confidential data. Inclusion in the catalogue remains a human review decision.

Research/editorial proposals remain a separate workflow at `/portal/propuestas/nueva`, protected by `requireUser`. The community project form must not be described as a DOI, funding, editorial acceptance, or endorsement mechanism.
