import { handleTtsLedgerRequest } from "@/lib/tts-ledger/api";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type RouteContext = { params: Promise<{ path: string[] }> };

async function dispatch(request: Request, context: RouteContext): Promise<Response> {
  const { path } = await context.params;
  return handleTtsLedgerRequest(request, path);
}

export function GET(request: Request, context: RouteContext): Promise<Response> {
  return dispatch(request, context);
}

export function POST(request: Request, context: RouteContext): Promise<Response> {
  return dispatch(request, context);
}
