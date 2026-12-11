# TAMV visual evolution — 2026-12-10

## Scope

This change adds an evolved visual layer for the public research/MCP surface without replacing the technical architecture diagrams or implying verification that has not been demonstrated.

## Strategic placements

| Asset | Location | Purpose |
|---|---|---|
| `public/visuals/tamv-pat-bridge.svg` | Homepage MCP spotlight | Identity image for TAMV PAT / Puente de Anclas. It emphasizes multimodal evidence, governance and interoperability. |
| `public/visuals/tamv-research-atlas-evolved.svg` | `/mcp` hero | Institutional research-atlas image that visually connects evidence, researchers, code, governance and the alphaXiv bridge. |
| `public/visuals/alphaxiv-mcp-flow.svg` | `/mcp` governed-flow section | Technical architecture diagram. This remains the authoritative visual for credential custody and request flow. |

## Design language

The new atlas follows the existing TAMV visual direction: deep navy technical surfaces, restrained bronze/gold accents, cool research-blue highlights, glass-like panels, orbital geometry and high information density without decorative UI noise.

The hero image is intentionally conceptual. It does not assert that the displayed nodes, globe positions or research relationships are measured data.

## Accessibility

- SVGs expose `title` and `desc` elements.
- The React routes provide localized `alt` text.
- Existing reduced-motion CSS remains authoritative for interactive UI; the static SVG itself introduces no animation dependency.

## Provenance

The final public assets are repository-local SVG compositions derived from the visual direction requested for TAMV and from the generated visual concepts used during this evolution.

They are presentation assets, not cryptographic evidence. Research claims continue to be governed by the existing evidence, provenance and maturity-state contracts.

## Integration status

- `/mcp` now uses `tamv-research-atlas-evolved.svg` as its primary visual.
- The homepage MCP spotlight continues using `tamv-pat-bridge.svg`.
- `tests/alphaxiv-mcp-visual.test.mjs` checks that the evolved atlas asset is wired into the MCP page.
