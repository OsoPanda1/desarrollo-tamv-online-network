import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  ALPHAXIV_MCP_ENDPOINT,
  AlphaXivMcpError,
  callAlphaXivTool,
  getAlphaXivMcpStatus,
  listAlphaXivTools,
} from '../../src/mcp/alphaxiv-client';

const originalFetch = globalThis.fetch;
const originalKey = process.env.ALPHAXIV_MCP_API_KEY;

type RpcRequest = {
  readonly id?: string;
  readonly method: string;
  readonly params?: {
    readonly name?: string;
    readonly arguments?: Record<string, unknown>;
    readonly protocolVersion?: string;
  };
};

function responseForInitialize(request: RpcRequest): Response {
  return Response.json({
    jsonrpc: '2.0',
    id: request.id,
    result: {
      protocolVersion: '2025-11-25',
      capabilities: { tools: { listChanged: false } },
      serverInfo: { name: 'alphaXiv-test', version: 'test' },
    },
  });
}

/** Mimics the stateless MCP handshake, then delegates the requested operation. */
function handshakeAwareFetch(
  operation: (request: RpcRequest, init?: RequestInit) => Response | Promise<Response>
) {
  return vi.fn(async (url: string | URL | Request, init?: RequestInit) => {
    expect(String(url)).toBe(ALPHAXIV_MCP_ENDPOINT);
    const request = JSON.parse(String(init?.body)) as RpcRequest;
    const headers = new Headers(init?.headers);
    expect(headers.get('authorization')).toBe('Bearer server-only-test-key');
    expect(headers.get('mcp-session-id')).toBeNull();

    if (request.method === 'initialize') {
      expect(request.params?.protocolVersion).toBe('2025-11-25');
      expect(headers.get('mcp-protocol-version')).toBeNull();
      return responseForInitialize(request);
    }
    if (request.method === 'notifications/initialized') {
      expect(request.id).toBeUndefined();
      expect(headers.get('mcp-protocol-version')).toBe('2025-11-25');
      return new Response(null, { status: 202 });
    }
    expect(headers.get('mcp-protocol-version')).toBe('2025-11-25');
    return operation(request, init);
  });
}

afterEach(() => {
  globalThis.fetch = originalFetch;
  if (originalKey === undefined) delete process.env.ALPHAXIV_MCP_API_KEY;
  else process.env.ALPHAXIV_MCP_API_KEY = originalKey;
  vi.restoreAllMocks();
});

describe('AlphaXiv MCP bridge client', () => {
  it('fails closed when the server-side API key is absent', async () => {
    delete process.env.ALPHAXIV_MCP_API_KEY;
    await expect(listAlphaXivTools()).rejects.toMatchObject({ code: 'ALPHAXIV_NOT_CONFIGURED' });
    expect(getAlphaXivMcpStatus().status).toBe('not-configured');
  });

  it('initializes stateless MCP, discovers tools dynamically, and keeps the secret upstream-only', async () => {
    process.env.ALPHAXIV_MCP_API_KEY = 'server-only-test-key';
    const fetchMock = handshakeAwareFetch((request) => {
      expect(request.method).toBe('tools/list');
      const tools = [{
        name: 'discover_papers',
        description: 'Find research',
        inputSchema: { type: 'object', properties: { keywords: { type: 'array' } } },
      }];
      return new Response('data: ' + JSON.stringify({
        jsonrpc: '2.0',
        id: request.id,
        result: { tools },
      }) + '\n\n', { status: 200, headers: { 'content-type': 'text/event-stream' } });
    });
    globalThis.fetch = fetchMock as typeof fetch;

    const tools = await listAlphaXivTools();
    expect(tools).toHaveLength(1);
    expect(tools[0].name).toBe('alphaxiv__discover_papers');
    expect(tools[0].inputSchema).toEqual({
      type: 'object',
      properties: { keywords: { type: 'array' } },
    });
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it('forwards tool arguments through JSON-RPC tools/call after initialization', async () => {
    process.env.ALPHAXIV_MCP_API_KEY = 'server-only-test-key';
    const fetchMock = handshakeAwareFetch((request) => {
      expect(request.method).toBe('tools/call');
      expect(request.params?.name).toBe('get_hot_feed');
      expect(request.params?.arguments).toEqual({ limit: 3 });
      return Response.json({
        jsonrpc: '2.0',
        id: request.id,
        result: { content: [{ type: 'text', text: '{"papers":[]}' }] },
      });
    });
    globalThis.fetch = fetchMock as typeof fetch;

    await expect(callAlphaXivTool('get_hot_feed', { limit: 3 })).resolves.toMatchObject({
      content: [{ type: 'text', text: '{"papers":[]}' }],
    });
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it('does not expose upstream error internals on transport failures', async () => {
    process.env.ALPHAXIV_MCP_API_KEY = 'server-only-test-key';
    globalThis.fetch = vi.fn(async () => {
      throw new Error('upstream internals with secret');
    }) as typeof fetch;

    await expect(listAlphaXivTools()).rejects.toMatchObject({
      code: 'ALPHAXIV_UPSTREAM_UNAVAILABLE',
      message: 'AlphaXiv MCP could not be reached or timed out.',
    });
  });

  it('rejects malformed tool identifiers before making any upstream request', async () => {
    process.env.ALPHAXIV_MCP_API_KEY = 'server-only-test-key';
    const fetchMock = vi.fn();
    globalThis.fetch = fetchMock as typeof fetch;

    await expect(callAlphaXivTool('../publish_paper', {})).rejects.toBeInstanceOf(AlphaXivMcpError);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('rejects SSE responses with an unrelated JSON-RPC identifier', async () => {
    process.env.ALPHAXIV_MCP_API_KEY = 'server-only-test-key';
    const fetchMock = handshakeAwareFetch(() => new Response('data: ' + JSON.stringify({
      jsonrpc: '2.0',
      id: 'unrelated-request-id',
      result: { tools: [] },
    }) + '\n\n', { status: 200, headers: { 'content-type': 'text/event-stream' } }));
    globalThis.fetch = fetchMock as typeof fetch;

    await expect(listAlphaXivTools()).rejects.toMatchObject({
      code: 'ALPHAXIV_INVALID_RESPONSE',
    });
  });

  it('rejects upstream responses larger than the configured byte budget', async () => {
    process.env.ALPHAXIV_MCP_API_KEY = 'server-only-test-key';
    const fetchMock = handshakeAwareFetch(() => new Response('', {
      status: 200,
      headers: {
        'content-type': 'application/json',
        'content-length': String(8 * 1024 * 1024 + 1),
      },
    }));
    globalThis.fetch = fetchMock as typeof fetch;

    await expect(listAlphaXivTools()).rejects.toMatchObject({
      code: 'ALPHAXIV_RESPONSE_TOO_LARGE',
    });
  });
});
