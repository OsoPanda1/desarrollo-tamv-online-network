import type { PatMethod, PatRouteInput } from "./types.ts";

/**
 * Deterministic PAT method selection.
 * The router only recommends an execution strategy; it never grants authorization.
 */
export function routeMethod(input: PatRouteInput): { method: PatMethod; reason: string } {
  if (input.vlmReadsModality) {
    return { method: "finetune_vlm", reason: "El VLM ya lee la modalidad; no se introduce un puente innecesario." };
  }
  if (!input.anchorAlignsWithText) {
    return { method: "refuse", reason: "El ancla no está alineada con texto; el sistema debe rechazar la lectura." };
  }
  if (input.questionKind === "open") {
    return { method: "in_context_reader", reason: "Recuperar hipótesis y responder en contexto conserva la incertidumbre." };
  }
  if (input.questionKind === "short" && input.nPairs >= 10) {
    return { method: "decoder", reason: "Pregunta corta con un conjunto mínimo explícito de pares de ajuste." };
  }
  if (input.questionKind === "label") {
    return { method: "anchor_classifier", reason: "Clasificación con etiquetas explícitas sobre la representación alineada." };
  }
  return { method: "in_context_reader", reason: "Configuración conservadora por defecto." };
}
