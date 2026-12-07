import { z } from "zod";

import { auth } from "@/lib/auth";
import { handleIsabellaRequest } from "@/lib/isabella/api";
import { apiError, isSameOriginRequest, readJsonBody, RequestBodyError } from "@/lib/http";
import { enforcePublicRateLimit } from "@/lib/rate-limit/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const contextItemSchema = z.object({
  title: z.string().trim().min(1).max(200),
  text: z.string().trim().min(1).max(8_000),
  url: z.string().url().max(2_048).optional(),
}).strict();

const chatSchema = z.object({
  message: z.string().trim().min(1).max(8_000),
  consent_granted: z.literal(true),
  purpose: z.string().trim().min(1).max(160).regex(/^[a-zA-Z0-9._:-]+$/u).optional(),
  model: z.enum(["deepseek-flash", "deepseek-v4-pro", "deepseek-chat", "deepseek-reasoner"]).optional(),
  context: z.array(contextItemSchema).max(8).optional(),
}).strict();

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) return apiError("Origen no autorizado.", 403);

  const limited = await enforcePublicRateLimit(request, {
    scope: "isabella-chat",
    limit: 20,
    windowMs: 60_000,
  });
  if (limited) return limited;

  let session: Awaited<ReturnType<typeof auth.api.getSession>>;
  try {
    session = await auth.api.getSession({ headers: request.headers });
  } catch {
    return apiError("No fue posible comprobar la sesión.", 503);
  }
  if (!session?.user) return apiError("Inicia sesión para usar Isabella.", 401);

  const internalToken = process.env.TAMV_INTERNAL_API_TOKEN;
  if (typeof internalToken !== "string" || internalToken.length < 32) {
    return apiError("La API interna de Isabella no está configurada.", 503);
  }

  let body: unknown;
  try {
    body = await readJsonBody(request, 32_768);
  } catch (error) {
    return apiError(error instanceof RequestBodyError ? error.message : "Solicitud no válida.", 400);
  }
  const parsed = chatSchema.safeParse(body);
  if (!parsed.success) {
    return apiError("Solicitud inválida. Se requiere mensaje y consentimiento explícito.", 422);
  }

  const internalRequest = new Request(new URL("/api/v1/isabella/model/chat", request.url), {
    method: "POST",
    headers: {
      Authorization: `Bearer ${internalToken}`,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      message: parsed.data.message,
      purpose: parsed.data.purpose ?? "general_assistance",
      model: parsed.data.model,
      context: parsed.data.context,
      data_classes: ["internal"],
      consent_granted: true,
      // Client input cannot self-assert a privileged human approval.
      human_approved: false,
      risk_level: "medium",
    }),
  });

  return handleIsabellaRequest(internalRequest, ["model", "chat"], {
    env: process.env,
    governanceContext: {
      principalId: `user:${session.user.id}`,
      tenantId: process.env.TAMV_TENANT_ID?.trim() || "tamv",
      mfaVerified: false,
    },
  });
}
