import registry from "@/docs/governance/evolution-registry.json";
import { buildEvolutionRegistryResponse } from "@/lib/governance/evolution-api-response";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export function GET(request: Request): Response {
  return buildEvolutionRegistryResponse(request, registry, process.env.TAMV_EVOLUTION_API_TOKEN);
}
