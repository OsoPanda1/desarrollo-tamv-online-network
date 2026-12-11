# TAMV–alphaXiv MCP bridge

## Purpose

The Isabella service can expose alphaXiv's research tools through the existing authenticated TAMV MCP endpoint (POST /api/mcp). Tool discovery is dynamic: the bridge reads the upstream tools/list response, prefixes each exposed tool name with alphaxiv__, and forwards an authorized tools/call to the fixed alphaXiv endpoint.

Upstream endpoint: https://api.alphaxiv.org/mcp/v1

## Runtime configuration

Set these values in the server's secret manager or private runtime environment:

- MCP_SERVER_TOKEN: high-entropy Bearer secret required by the inbound TAMV MCP endpoint.
- ALPHAXIV_MCP_API_KEY: API key created in alphaXiv Settings → MCP/API. It is used only for server-to-server calls.

Do not use a NEXT_PUBLIC_ prefix, commit real values, place them in URLs, or put the upstream key in client MCP configuration. The TAMV incoming token and alphaXiv upstream API key are separate credentials with separate rotation procedures.

Account-mutating tools (follow/unfollow, folder membership and lifecycle, private upload metadata, and publication) are hidden and rejected by default. An operator must deliberately set `ALPHAXIV_MCP_ALLOW_MUTATIONS=true` after reviewing the connected alphaXiv account, inbound clients and publication policy. This switch is global to the Isabella service; do not enable it for untrusted or public MCP callers.

Personalized feeds, followed-researcher lists, library folders, notes and annotated-paper lists additionally require `ALPHAXIV_MCP_ALLOW_PRIVATE_LIBRARY=true`. This privacy gate remains independent of the write gate. Model-backed `discover_papers` is separately disabled until `ALPHAXIV_MCP_ALLOW_MODEL_DISCOVERY=true` because it can consume the connected account's assistant quota. Unknown future tools remain hidden unless the operator deliberately opens the full capability set.

The bridge deliberately implements the non-interactive API-key route. It does not implement alphaXiv's interactive OAuth 2.1 flow. Do not claim OAuth support for this integration until a separately reviewed authorization-code flow, callback validation, token storage, refresh, revocation and CSRF protections exist.

## Protocol and behavior

- JSON-RPC 2.0 over HTTPS POST; upstream endpoint is fixed to avoid SSRF.
- **TAMV inbound server:** supports modern stateless MCP `2026-07-28` (`server/discover`, per-request `_meta`, result type and server metadata) and the legacy `2025-11-25` initialize handshake, plus the older revisions listed in the provider contract.
- **alphaXiv upstream:** the bridge intentionally targets `2025-11-25`, the revision advertised by the supplied alphaXiv documentation, rather than assuming alphaXiv accepts later global MCP revisions. The client supports JSON and Server-Sent Events (SSE) responses.
- No Mcp-Session-Id is stored or forwarded.
- Each independent upstream operation performs `initialize`, sends `notifications/initialized`, and then issues the requested call. This upstream exchange remains stateless and does not persist a session ID.
- Modern TAMV responses include server-info metadata and a result type; `Mcp-Method` and `Mcp-Name` headers, when present, are checked against the JSON-RPC request.
- Tool names are exposed under the alphaxiv__ namespace to avoid collisions with TAMV-native tools.
- The upstream tool catalogue is discovered from alphaXiv at runtime rather than copied as a static list.
- With writes disabled, TAMV uses a positive allowlist of known read-only tools; unknown upstream capabilities stay hidden and rejected until classified. Every requested remote tool is checked against the live catalogue before forwarding.
- Upstream requests use a 60-second timeout and response-body cap; provider error bodies and credentials are not copied into logs.

The existing local tools remain available. If the upstream key is absent, upstream tools are not advertised and the native MCP endpoint continues to fail closed for unauthenticated callers.

## Tool families

The supplied alphaXiv catalogue describes tools for feeds and paper discovery, paper/PDF reading, source repository inspection, researcher discovery and profiles, personal folders and notes, private document uploads and publication. The authoritative names and schemas are obtained from tools/list on each discovery request. Publication and library mutations remain actions under the alphaXiv account's permissions, so the inbound TAMV token must be restricted to trusted clients.

## Endpoint use

A client connects to the Isabella runtime's existing POST /api/mcp endpoint and supplies the inbound TAMV Bearer token. It should initialize MCP, then call tools/list; alphaXiv tools appear with names such as alphaxiv__discover_papers. The client calls tools/call with that namespaced name. TAMV removes the prefix and relays the arguments to alphaXiv with the server-held API key.

Example server-side configuration (values are placeholders):

- MCP_SERVER_TOKEN=<secret generated outside Git>
- ALPHAXIV_MCP_API_KEY=<API key generated in alphaXiv settings>

Never place the placeholder values above in production.

## Blog format and submission policy

The tool descriptions supplied for this integration state that alphaXiv feeds can include linked blog posts, but they do not identify a dedicated MCP tool for creating a blog post. TAMV therefore presents a **TAMV editorial recommendation**, not an official alphaXiv blog-format specification: focused title and abstract; question/context; linked source evidence and methods; findings, uncertainties and limitations; persistent references; truthful authorship and AI-use disclosure.

The supplied publishing tool is PDF-oriented: call `get_upload_instructions` before uploading (the provided instructions state a 50 MB maximum); then choose the private-save flow or `publish_paper` for alphaXiv's AI-paper section if the account is authorized. Public publication requires a truthful `ai_disclosure` covering the stages listed by the provider. A blog URL appearing in a feed is not evidence that TAMV can create or publish a blog post via MCP.

## Security and evidence boundaries

Implemented in code: fixed upstream URL, server-only key lookup, Bearer boundary on the existing TAMV endpoint, dynamic tool discovery, namespaced forwarding, request timeout, bounded upstream response size, protocol-version normalization and error redaction.

Not proven by this repository change alone: production secret configuration, alphaXiv account authorization, live upstream connectivity, deployed domain/routing, distributed rate limiting, operational monitoring, live end-to-end tests, or successful publication. The website page is explanatory and does not claim that a live connection is configured.
