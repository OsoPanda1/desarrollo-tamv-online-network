import { randomUUID } from 'node:crypto';

export const ALPHAXIV_MCP_ENDPOINT = 'https://api.alphaxiv.org/mcp/v1';
export const ALPHAXIV_MCP_PROTOCOL_VERSION = '2025-11-25';
const REQUEST_TIMEOUT_MS = 60_000;
const MAX_RESPONSE_BYTES = 8 * 1024 * 1024;
const TOOL_NAME_PATTERN = /^[A-Za-z0-9_.-]{1,128}$/;

export interface AlphaXivMcpTool {
  readonly name: string;
  readonly description: string;
  readonly inputSchema: Readonly<Record<string, unknown>>;
  readonly annotations?: Readonly<Record<string, unknown>>;
}

interface JsonRpcResponse {
  readonly jsonrpc?: string;
  readonly id?: string | number | null;
  readonly result?: unknown;
  readonly error?: { readonly code?: number; readonly message?: string; readonly data?: unknown };
}

export class AlphaXivMcpError extends Error {
  readonly code: string;

  constructor(code: string, message: string) {
    super(message);
    this.name = 'AlphaXivMcpError';
    this.code = code;
  }
}

function apiKeyFromEnv(env: NodeJS.ProcessEnv = process.env): string {
  const key = env.ALPHAXIV_MCP_API_KEY?.trim();
  if (!key) {
    throw new AlphaXivMcpError(
      'ALPHAXIV_NOT_CONFIGURED',
      'AlphaXiv MCP is not configured on this server.'
    );
  }
  if (key.length > 4096 || /[\r\n]/.test(key)) {
    throw new AlphaXivMcpError(
      'ALPHAXIV_INVALID_CONFIGURATION',
      'AlphaXiv MCP credentials are invalid.'
    );
  }
  return key;
}

function normalizeProtocolVersion(value?: string): string {
  const supported = new Set([
    '2025-11-25',
    '2025-06-18',
    '2025-03-26',
    '2024-11-05',
    '2024-10-07',
  ]);
  return value && supported.has(value) ? value : ALPHAXIV_MCP_PROTOCOL_VERSION;
}

async function readBodyLimited(response: Response): Promise<string> {
  const declared = Number(response.headers.get('content-length') ?? 0);
  if (Number.isFinite(declared) && declared > MAX_RESPONSE_BYTES) {
    await response.body?.cancel();
    throw new AlphaXivMcpError('ALPHAXIV_RESPONSE_TOO_LARGE', 'AlphaXiv MCP response exceeded the configured limit.');
  }
  if (!response.body) return '';

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let body = '';
  let bytesRead = 0;
  try {
    while (true) {
      const chunk = await reader.read();
      if (chunk.done) break;
      bytesRead += chunk.value.byteLength;
      if (bytesRead > MAX_RESPONSE_BYTES) {
        await reader.cancel();
        throw new AlphaXivMcpError('ALPHAXIV_RESPONSE_TOO_LARGE', 'AlphaXiv MCP response exceeded the configured limit.');
      }
      body += decoder.decode(chunk.value, { stream: true });
    }
    body += decoder.decode();
    return body;
  } finally {
    reader.releaseLock();
  }
}

function parseServerSentEvents(body: string, expectedId: string): JsonRpcResponse {
  for (const block of body.split(/\r?\n\r?\n/)) {
    const data = block
      .split(/\r?\n/)
      .filter((line) => line.startsWith('data:'))
      .map((line) => line.slice(5).trimStart())
      .join('\n');
    if (!data || data === '[DONE]') continue;
    try {
      const value = JSON.parse(data) as JsonRpcResponse;
      if (!value || typeof value !== 'object' || value.jsonrpc !== '2.0') continue;
      if (value.id === expectedId) return value;
    } catch {
      // Ignore non-JSON SSE comments and provider keep-alive frames.
    }
  }
  throw new AlphaXivMcpError('ALPHAXIV_INVALID_RESPONSE', 'AlphaXiv MCP returned no JSON-RPC response matching the request identifier.');
}

function parseJsonRpc(body: string, contentType: string, expectedId: string): JsonRpcResponse {
  if (contentType.includes('text/event-stream')) {
    const eventResponse = parseServerSentEvents(body, expectedId);
    if (eventResponse.id !== expectedId) {
      throw new AlphaXivMcpError('ALPHAXIV_INVALID_RESPONSE', 'AlphaXiv MCP response identifier did not match the request.');
    }
    return eventResponse;
  }
  if (!contentType.includes('application/json')) {
    throw new AlphaXivMcpError('ALPHAXIV_INVALID_CONTENT_TYPE', 'AlphaXiv MCP returned an unsupported content type.');
  }
  let value: unknown;
  try {
    value = JSON.parse(body);
  } catch {
    throw new AlphaXivMcpError('ALPHAXIV_INVALID_RESPONSE', 'AlphaXiv MCP returned malformed JSON.');
  }
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new AlphaXivMcpError('ALPHAXIV_INVALID_RESPONSE', 'AlphaXiv MCP returned an invalid JSON-RPC envelope.');
  }
  const response = value as JsonRpcResponse;
  if (response.jsonrpc !== '2.0') {
    throw new AlphaXivMcpError('ALPHAXIV_INVALID_RESPONSE', 'AlphaXiv MCP response did not identify JSON-RPC 2.0.');
  }
  if (response.id !== expectedId) {
    throw new AlphaXivMcpError('ALPHAXIV_INVALID_RESPONSE', 'AlphaXiv MCP response identifier did not match the request.');
  }
  return response;
}

async function alphaXivRpc(
  method: string,
  params?: Readonly<Record<string, unknown>>,
  options: { readonly apiKey?: string; readonly protocolVersion?: string } = {}
): Promise<JsonRpcResponse> {
  const apiKey = options.apiKey ?? apiKeyFromEnv();
  const id = randomUUID();
  const request = { jsonrpc: '2.0', id, method, ...(params ? { params } : {}) };
  let response: Response;
  try {
    response = await fetch(ALPHAXIV_MCP_ENDPOINT, {
      method: 'POST',
      headers: {
        authorization: 'Bearer ' + apiKey,
        'content-type': 'application/json',
        accept: 'application/json, text/event-stream',
        'mcp-protocol-version': normalizeProtocolVersion(options.protocolVersion),
      },
      body: JSON.stringify(request),
      cache: 'no-store',
      redirect: 'error',
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch {
    throw new AlphaXivMcpError('ALPHAXIV_UPSTREAM_UNAVAILABLE', 'AlphaXiv MCP could not be reached or timed out.');
  }

  if (!response.ok) {
    await response.body?.cancel();
    const code = response.status === 401 || response.status === 403
      ? 'ALPHAXIV_AUTH_REJECTED'
      : 'ALPHAXIV_UPSTREAM_HTTP_ERROR';
    throw new AlphaXivMcpError(code, 'AlphaXiv MCP rejected the request (HTTP ' + response.status + ').');
  }

  const contentType = (response.headers.get('content-type') ?? '').toLowerCase();
  const body = await readBodyLimited(response);
  const rpcResponse = parseJsonRpc(body, contentType, id);
  if (rpcResponse.error) {
    const code = typeof rpcResponse.error.code === 'number' ? String(rpcResponse.error.code) : 'ALPHAXIV_RPC_ERROR';
    throw new AlphaXivMcpError(code, rpcResponse.error.message || 'AlphaXiv MCP returned a JSON-RPC error.');
  }
  return rpcResponse;
}

/** Discover the authoritative upstream catalogue; names are prefixed at the TAMV boundary. */
export async function listAlphaXivTools(options: {
  readonly apiKey?: string;
  readonly protocolVersion?: string;
} = {}): Promise<readonly AlphaXivMcpTool[]> {
  const response = await alphaXivRpc('tools/list', undefined, options);
  const result = response.result as { readonly tools?: unknown } | undefined;
  if (!result || !Array.isArray(result.tools)) {
    throw new AlphaXivMcpError('ALPHAXIV_INVALID_TOOL_CATALOGUE', 'AlphaXiv MCP returned no valid tool catalogue.');
  }

  const tools: AlphaXivMcpTool[] = [];
  for (const entry of result.tools) {
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) continue;
    const tool = entry as Record<string, unknown>;
    if (typeof tool.name !== 'string' || !TOOL_NAME_PATTERN.test(tool.name)) continue;
    tools.push({
      name: 'alphaxiv__' + tool.name,
      description: typeof tool.description === 'string' ? tool.description.slice(0, 4000) : 'AlphaXiv research tool.',
      inputSchema: tool.inputSchema && typeof tool.inputSchema === 'object' && !Array.isArray(tool.inputSchema)
        ? tool.inputSchema as Record<string, unknown>
        : { type: 'object', properties: {} },
      ...(tool.annotations && typeof tool.annotations === 'object' && !Array.isArray(tool.annotations)
        ? { annotations: tool.annotations as Record<string, unknown> }
        : {}),
    });
  }
  return tools;
}

/** Forward one namespaced call without exposing the upstream API key to the caller. */
export async function callAlphaXivTool(
  upstreamToolName: string,
  args: Readonly<Record<string, unknown>> = {},
  options: { readonly apiKey?: string; readonly protocolVersion?: string } = {}
): Promise<unknown> {
  if (!TOOL_NAME_PATTERN.test(upstreamToolName)) {
    throw new AlphaXivMcpError('ALPHAXIV_INVALID_TOOL_NAME', 'Requested AlphaXiv tool name is invalid.');
  }
  const response = await alphaXivRpc(
    'tools/call',
    { name: upstreamToolName, arguments: args },
    options
  );
  return response.result ?? { content: [{ type: 'text', text: 'AlphaXiv MCP returned an empty tool result.' }], isError: true };
}

export function getAlphaXivMcpStatus(env: NodeJS.ProcessEnv = process.env): Readonly<Record<string, unknown>> {
  const configured = Boolean(env.ALPHAXIV_MCP_API_KEY?.trim());
  return {
    service: 'TAMV AlphaXiv MCP bridge',
    status: configured ? 'configured' : 'not-configured',
    endpoint: ALPHAXIV_MCP_ENDPOINT,
    protocolVersion: ALPHAXIV_MCP_PROTOCOL_VERSION,
    transport: 'stateless HTTP POST with JSON-RPC and SSE-compatible responses',
    authentication: 'server-side Bearer API key; never returned to clients',
    writeToolsEnabled: env.ALPHAXIV_MCP_ALLOW_MUTATIONS === 'true',
    sessionHeader: 'Mcp-Session-Id is not forwarded or persisted',
    toolDiscovery: 'dynamic upstream tools/list; TAMV names use alphaxiv__ prefix',
  };
}
