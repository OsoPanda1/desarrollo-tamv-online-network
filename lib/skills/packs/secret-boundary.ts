/**
 * Skill de frontera de secretos sobre texto libre.
 *
 * Se usa antes de publicar o reenviar contenido generado. Devuelve etiquetas y
 * posiciones, nunca el valor detectado.
 */
import { makeResult, type SkillContext, type TamvSkill } from "../contracts.ts";
import { scanForSecrets } from "../output-gate.ts";

export interface SecretBoundaryInput {
  text: string;
  purpose: string;
}

export interface SecretBoundaryOutput {
  purpose: string;
  findings: Array<{ pattern: string; label: string; index: number }>;
  characters: number;
}

const MAX_TEXT = 50_000;

export const secretBoundarySkill: TamvSkill<SecretBoundaryInput, SecretBoundaryOutput> = {
  id: "security.secret-boundary",
  name: "Frontera de secretos",
  version: "1.0.0",
  federation: "SOVEREIGNTY",
  risk: "high",
  description:
    "Detecta credenciales de alta confianza en texto libre y bloquea la salida sin revelar el valor.",
  canRun: (input) =>
    typeof input.text === "string" && input.text.length > 0 && input.text.length <= MAX_TEXT,
  run: async (input, context: SkillContext) => {
    const scan = scanForSecrets(input.text);
    const data: SecretBoundaryOutput = {
      purpose: input.purpose,
      findings: scan.findings,
      characters: input.text.length,
    };

    if (!scan.clean) {
      return makeResult<SecretBoundaryOutput>({
        skillId: "security.secret-boundary",
        status: "blocked",
        summary: `Se detectaron ${scan.findings.length} credencial(es) de alta confianza: ${[
          ...new Set(scan.findings.map((finding) => finding.label)),
        ].join(", ")}.`,
        data,
        evidence: [
          {
            id: "secret-patterns",
            source: "lib/skills/output-gate.ts",
            uri: "lib/skills/output-gate.ts",
            verified: true,
          },
          ...(context.evidence ?? []),
        ],
        warnings: ["No se debe publicar ni registrar el texto original."],
        requiresHumanReview: true,
      });
    }

    return makeResult<SecretBoundaryOutput>({
      skillId: "security.secret-boundary",
      status: "success",
      summary: `Sin credenciales de alta confianza en ${input.text.length} caracteres.`,
      data,
      evidence: [
        {
          id: "secret-patterns",
          source: "lib/skills/output-gate.ts",
          uri: "lib/skills/output-gate.ts",
          verified: true,
        },
        ...(context.evidence ?? []),
      ],
      warnings: ["Un resultado limpio no equivale a una auditoría de seguridad."],
      requiresHumanReview: true,
    });
  },
};
