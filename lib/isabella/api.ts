/**
 * ISA-API: capa HTTP interna de Isabella.
 *
 * Se monta en `/api/v1/isabella/*`. Es fail-closed: sin token configurado
 * responde 503; sin autorización 401; sin corpus 503. No llama a proveedores
 * externos de modelos.
 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { authorizeEvolutionApi } from "../governance/evolution-api-auth.ts";
import { buildMemoryEntry, MemoryStore, verifyMemoryEntry } from "./mnemos.ts";
import { findArtifact, searchCorpus } from "./orion.ts";
import { synthesize } from "./sophia.ts";
import { simulate, validateArgusInput } from "./argus.ts";
import { evaluateAction, routeIntent } from "./lumen.ts";
import { aesthetic, antifragile, meshPlan, planWorkflow, resonance, timeUp } from "./kernel.ts";
import type {
  ArgusInput,
  Corpus,
  DataClass,
  ResearchSource,
  SophiaInput,
  TrustLevel,
} from "./types.ts";

type Env = Readonly<Record<string, string | undefined>>;

const MAX_BODY_BYTES = 65_536;
const BASE_HEADERS = {
  "Cache-Control": "no-store, max-age=0",
  "X-Content-Type-Options": "nosniff",
};

export interface IsabellaApiOptions {
  env?: Env;
  corpus?: Corpus;
  memory?: MemoryStore;
  now?: () => Date;
}

let cachedCorpus: Corpus | null = null;

export function loadCorpus(root = process.cwd()): Corpus | null {
  if (cachedCorpus) return cachedCorpus;
  const path = join(root, "data", "isabella", "corpus.json");
  if (!existsSync(path)) return null;
  try {
    const parsed = JSON.parse(readFileSync(path, "utf8")) as unknown;
    if (!isRecord(parsed) || !Array.isArray(parsed.documents) || typeof parsed.schemaVersion !== "number") {
      return null;
    }
    cachedCorpus = parsed as unknown as Corpus;
    return cachedCorpus;
  } catch {
    return null;
  }
}

function json(status: number, body: Record<string, unknown>): Response {
  return Response.json(body, { status, headers: BASE_HEADERS });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function error(status: number, code: string, detail?: string): Response {
  return json(status, { success: false, error: code, ...(detail ? { detail } : {}) });
}

async function readBody(request: Request): Promise<{ ok: true; value: unknown } | { ok: false; response: Response }> {
  const type = request.headers.get("content-type")?.split(";", 1)[0]?.trim().toLowerCase();
  if (type !== "application/json") return { ok: false, response: error(415, "UNSUPPORTED_MEDIA_TYPE") };
  const declared = Number(request.headers.get("content-length") ?? 0);
  if (Number.isFinite(declared) && declared > MAX_BODY_BYTES) {
    return { ok: false, response: error(413, "REQUEST_TOO_LARGE") };
  }
  let raw: string;
  try {
    raw = await request.text();
  } catch {
    return { ok: false, response: error(400, "REQUEST_BODY_UNREADABLE") };
  }
  if (new TextEncoder().encode(raw).byteLength > MAX_BODY_BYTES) {
    return { ok: false, response: error(413, "REQUEST_TOO_LARGE") };
  }
  try {
    return { ok: true, value: JSON.parse(raw) as unknown };
  } catch {
    return { ok: false, response: error(400, "INVALID_JSON") };
  }
}

const TRUST_LEVELS = new Set<TrustLevel>(["primary", "secondary", "tertiary"]);

function parseSources(value: unknown): ResearchSource[] | null {
  if (!Array.isArray(value) || value.length === 0 || value.length > 50) return null;
  const sources: ResearchSource[] = [];
  for (const item of value) {
    if (!isRecord(item)) return null;
    const { id, title, text, trustLevel, verified } = item;
    if (typeof id !== "string" || typeof title !== "string" || typeof text !== "string") return null;
    if (typeof trustLevel !== "string" || !TRUST_LEVELS.has(trustLevel as TrustLevel)) return null;
    if (typeof verified !== "boolean") return null;
    sources.push({
      id,
      title,
      text,
      trustLevel: trustLevel as TrustLevel,
      verified,
      path: typeof item.path === "string" ? item.path : undefined,
      url: typeof item.url === "string" ? item.url : undefined,
    });
  }
  return sources;
}

function parseArgus(value: unknown): ArgusInput | null {
  if (!isRecord(value)) return null;
  if (typeof value.title !== "string" || typeof value.description !== "string") return null;
  if (!Array.isArray(value.assumptions) || !value.assumptions.every((item) => typeof item === "string")) return null;
  if (!Array.isArray(value.dimensions) || value.dimensions.length === 0) return null;
  const dimensions = value.dimensions.map((item) => {
    if (!isRecord(item)) return null;
    const { name, impact, probability, confidence } = item;
    if (typeof name !== "string" || typeof impact !== "number" || typeof probability !== "number" || typeof confidence !== "number") {
      return null;
    }
    return { name, impact, probability, confidence };
  });
  if (dimensions.some((item) => item === null)) return null;
  if (typeof value.reversible !== "boolean") return null;
  if (value.horizon !== "short" && value.horizon !== "medium" && value.horizon !== "long") return null;
  return {
    title: value.title,
    description: value.description,
    assumptions: value.assumptions as string[],
    dimensions: dimensions as ArgusInput["dimensions"],
    horizon: value.horizon,
    reversible: value.reversible,
    constraints: Array.isArray(value.constraints)
      ? value.constraints.filter((item): item is string => typeof item === "string")
      : undefined,
  };
}

export function isabellaManifest() {
  return {
    name: "ISA-API",
    version: "v.GENESIS",
    modelDependency: "none",
    skills: [
      { id: "skill.orion", name: "ORION", purpose: "Arqueología cognitiva sobre el corpus local." },
      { id: "skill.sophia", name: "SOPHIA", purpose: "Síntesis extractiva con citas y vacíos." },
      { id: "skill.argus", name: "ARGUS", purpose: "Simulación heurística de impacto y riesgo." },
      { id: "skill.mnemos", name: "MNEMOS", purpose: "Memoria canónica con evidencia y hash." },
      { id: "skill.lumen", name: "LUMEN", purpose: "Gobernanza constitucional fail-closed." },
    ],
    endpoints: [
      "GET manifest",
      "POST orion/search",
      "GET orion/artifact/:id",
      "POST sophia/research",
      "POST argus/simulate",
      "POST mnemos/record",
      "GET mnemos/record/:id",
      "POST mnemos/verify",
      "POST lumen/evaluate",
      "POST pipeline/route",
      "POST pipeline/plan",
      "POST kernel/resonance",
      "POST kernel/timeup",
      "POST kernel/antifragile",
      "POST kernel/aesthetic",
      "POST kernel/mesh",
    ],
    limits: [
      "Determinista y local: no usa modelos generativos ni red.",
      "No sustituye revisión humana ni certificación externa.",
      "La memoria en proceso no es durable; la durabilidad pertenece a MSR/BookPI.",
    ],
  };
}

export async function handleIsabellaRequest(
  request: Request,
  path: string[],
  options: IsabellaApiOptions = {},
): Promise<Response> {
  const env = options.env ?? process.env;
  const auth = authorizeEvolutionApi(request.headers.get("authorization"), env.TAMV_INTERNAL_API_TOKEN);
  if (!auth.ok) {
    return error(auth.reason === "not_configured" ? 503 : 401,
      auth.reason === "not_configured" ? "ISABELLA_API_NOT_CONFIGURED" : "UNAUTHORIZED");
  }

  const corpus = options.corpus ?? loadCorpus();
  if (!corpus) return error(503, "CORPUS_MISSING", "Ejecuta pnpm isabella:corpus para generar el corpus local.");
  const memory = options.memory ?? new MemoryStore();
  const now = options.now ?? (() => new Date());
  const traceId = crypto.randomUUID();
  const method = request.method.toUpperCase();
  const route = path.join("/");

  try {
    if (method === "GET" && route === "manifest") {
      return json(200, { success: true, traceId, data: isabellaManifest() });
    }

    if (method === "POST" && route === "orion/search") {
      const body = await readBody(request);
      if (!body.ok) return body.response;
      if (!isRecord(body.value) || typeof body.value.query !== "string" || body.value.query.trim().length < 2) {
        return error(422, "INVALID_QUERY");
      }
      const data = searchCorpus(corpus, {
        query: body.value.query,
        scopes: Array.isArray(body.value.scopes)
          ? body.value.scopes.filter((item): item is string => typeof item === "string")
          : undefined,
        tags: Array.isArray(body.value.tags)
          ? body.value.tags.filter((item): item is string => typeof item === "string")
          : undefined,
        limit: typeof body.value.limit === "number" ? body.value.limit : undefined,
      });
      return json(200, { success: true, traceId, data });
    }

    if (method === "GET" && path[0] === "orion" && path[1] === "artifact" && path[2]) {
      const document = findArtifact(corpus, path[2]);
      if (!document) return error(404, "ARTIFACT_NOT_FOUND");
      return json(200, {
        success: true,
        traceId,
        data: {
          artifact: {
            artifactId: document.id,
            title: document.title,
            source: document.path,
            text: document.text,
            verified: document.verified,
          },
          provenance: { corpusSchema: corpus.schemaVersion, generatedAt: corpus.generatedAt ?? null },
        },
      });
    }

    if (method === "POST" && route === "sophia/research") {
      const body = await readBody(request);
      if (!body.ok) return body.response;
      if (!isRecord(body.value) || typeof body.value.request !== "string" || body.value.request.trim().length < 3) {
        return error(422, "INVALID_REQUEST");
      }
      const sources = parseSources(body.value.sources);
      if (!sources) return error(422, "INVALID_SOURCES");
      const depth = typeof body.value.depthLevel === "number" ? body.value.depthLevel : 2;
      const input: SophiaInput = {
        request: body.value.request,
        sources,
        depthLevel: depth,
        constraints: isRecord(body.value.constraints)
          ? {
              language: typeof body.value.constraints.language === "string" ? body.value.constraints.language : undefined,
              maxSentences:
                typeof body.value.constraints.maxSentences === "number"
                  ? body.value.constraints.maxSentences
                  : undefined,
              requireVerifiedSources: body.value.constraints.requireVerifiedSources === true,
            }
          : undefined,
      };
      return json(200, { success: true, traceId, data: synthesize(input) });
    }

    if (method === "POST" && route === "argus/simulate") {
      const body = await readBody(request);
      if (!body.ok) return body.response;
      const input = parseArgus(body.value);
      if (!input) return error(422, "INVALID_SCENARIO");
      const problems = validateArgusInput(input);
      if (problems.length > 0) return json(422, { success: false, error: "INVALID_SCENARIO", problems });
      return json(200, { success: true, traceId, data: simulate(input) });
    }

    if (method === "POST" && route === "mnemos/record") {
      const body = await readBody(request);
      if (!body.ok) return body.response;
      if (!isRecord(body.value)) return error(422, "INVALID_EVENT");
      try {
        const record = buildMemoryEntry(body.value as never, now());
        memory.put(record);
        return json(201, { success: true, traceId, data: record });
      } catch (cause) {
        return error(422, "INVALID_EVENT", cause instanceof Error ? cause.message : undefined);
      }
    }

    if (method === "GET" && path[0] === "mnemos" && path[1] === "record" && path[2]) {
      const record = memory.get(path[2]);
      if (!record) return error(404, "RECORD_NOT_FOUND");
      return json(200, { success: true, traceId, data: record });
    }

    if (method === "POST" && route === "mnemos/verify") {
      const body = await readBody(request);
      if (!body.ok) return body.response;
      if (!isRecord(body.value) || !isRecord(body.value.entry)) return error(422, "INVALID_ENTRY");
      const result = verifyMemoryEntry(body.value.entry as never);
      return json(result.ok ? 200 : 422, { success: result.ok, traceId, data: result });
    }

    if (method === "POST" && route === "lumen/evaluate") {
      const body = await readBody(request);
      if (!body.ok) return body.response;
      if (!isRecord(body.value)) return error(422, "INVALID_ACTION");
      const action = isRecord(body.value.action) ? body.value.action : body.value;
      const policy = isRecord(body.value.policy) ? body.value.policy : {};
      const result = evaluateAction(action, policy, now());
      return json(200, { success: true, traceId, data: result });
    }

    if (method === "POST" && route === "pipeline/route") {
      const body = await readBody(request);
      if (!body.ok) return body.response;
      if (!isRecord(body.value) || typeof body.value.intent !== "string") return error(422, "INVALID_INTENT");
      const routed = routeIntent(body.value.intent);
      const evaluation = evaluateAction(
        {
          skillId: routed.skillId,
          action: `route:${body.value.intent}`,
          target: typeof body.value.target === "string" ? body.value.target : "internal",
          dataClasses: Array.isArray(body.value.dataClasses)
            ? body.value.dataClasses.filter((item): item is DataClass => typeof item === "string")
            : ["internal"],
          reversible: body.value.reversible !== false,
          humanApproved: body.value.humanApproved === true,
          territorialImpact: body.value.territorialImpact === "high" || body.value.territorialImpact === "medium"
            ? body.value.territorialImpact
            : "low",
          riskLevel: body.value.riskLevel === "critical" || body.value.riskLevel === "high"
            ? body.value.riskLevel
            : routed.humanReview ? "high" : "medium",
          consentGranted: body.value.consentGranted === true,
        },
        {},
        now(),
      );
      return json(200, {
        success: true,
        traceId,
        data: {
          intent: body.value.intent,
          skillId: routed.skillId,
          decision: evaluation.decision,
          requiresHumanReview: evaluation.requiresHumanReview || routed.humanReview,
          rationale: evaluation.rationale,
          logEntry: evaluation.logEntry,
        },
      });
    }

    if (method === "POST" && route === "pipeline/plan") {
      const body = await readBody(request);
      if (!body.ok) return body.response;
      if (!isRecord(body.value) || !Array.isArray(body.value.nodes)) return error(422, "INVALID_WORKFLOW");
      const nodes = body.value.nodes.filter(isRecord).map((node) => ({
        id: String(node.id ?? ""),
        agent: String(node.agent ?? ""),
        capability: String(node.capability ?? ""),
        dependsOn: Array.isArray(node.dependsOn)
          ? node.dependsOn.filter((item): item is string => typeof item === "string")
          : [],
        risk: node.risk === "high" || node.risk === "critical" || node.risk === "medium" ? node.risk : "low",
      })) as Parameters<typeof planWorkflow>[0];
      if (nodes.some((node) => !node.id || !node.agent)) return error(422, "INVALID_WORKFLOW");
      return json(200, { success: true, traceId, data: planWorkflow(nodes) });
    }

    if (method === "POST" && path[0] === "kernel" && path[1]) {
      const body = await readBody(request);
      if (!body.ok) return body.response;
      if (!isRecord(body.value)) return error(422, "INVALID_KERNEL_INPUT");
      switch (path[1]) {
        case "resonance":
          if (!Array.isArray(body.value.nodes)) return error(422, "INVALID_KERNEL_INPUT");
          return json(200, { success: true, traceId, data: resonance(body.value.nodes as never) });
        case "timeup":
          if (!isRecord(body.value.anchor) || !isRecord(body.value.current)) return error(422, "INVALID_KERNEL_INPUT");
          return json(200, {
            success: true,
            traceId,
            data: timeUp(body.value.anchor as never, body.value.current as never),
          });
        case "antifragile":
          if (!Array.isArray(body.value.events)) return error(422, "INVALID_KERNEL_INPUT");
          return json(200, { success: true, traceId, data: antifragile(body.value.events as never) });
        case "aesthetic":
          if (!isRecord(body.value.metrics)) return error(422, "INVALID_KERNEL_INPUT");
          return json(200, { success: true, traceId, data: aesthetic(body.value.metrics as never) });
        case "mesh":
          if (!Array.isArray(body.value.nodes)) return error(422, "INVALID_KERNEL_INPUT");
          return json(200, {
            success: true,
            traceId,
            data: meshPlan(body.value.nodes as never, typeof body.value.replicas === "number" ? body.value.replicas : undefined),
          });
        default:
          return error(404, "KERNEL_ROUTE_NOT_FOUND");
      }
    }

    return error(404, "ISABELLA_ROUTE_NOT_FOUND");
  } catch {
    return error(500, "ISABELLA_INTERNAL_ERROR");
  }
}
