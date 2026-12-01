/**
 * Puerta de salida para texto producido por skills.
 *
 * Detecta credenciales de alta confianza y las redacta antes de que el
 * resultado llegue a una persona o a otro sistema. No es un escáner completo de
 * secretos ni sustituye `scripts/check-secret-boundary.mjs`: sólo reduce el
 * riesgo de que una skill reexponga un valor que ya estaba en su entrada.
 */

export interface SecretFinding {
  pattern: string;
  label: string;
  index: number;
}

export interface SecretScan {
  clean: boolean;
  findings: SecretFinding[];
}

interface SecretPattern {
  id: string;
  label: string;
  regex: RegExp;
}

/**
 * Patrones de alta confianza. Se evitan heurísticas amplias (por ejemplo,
 * "cualquier cadena larga") para no redactar texto legítimo.
 */
export const SECRET_PATTERNS: readonly SecretPattern[] = [
  {
    id: "pem-private-key",
    label: "clave privada PEM",
    regex: /-----BEGIN (?:RSA |EC |OPENSSH |PGP )?PRIVATE KEY-----[\s\S]*?-----END (?:RSA |EC |OPENSSH |PGP )?PRIVATE KEY-----/g,
  },
  { id: "aws-access-key", label: "clave de acceso AWS", regex: /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/g },
  { id: "github-token", label: "token de GitHub", regex: /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{36,}\b/g },
  { id: "github-pat", label: "token fine-grained de GitHub", regex: /\bgithub_pat_[A-Za-z0-9_]{60,}\b/g },
  { id: "stripe-live-key", label: "clave live de Stripe", regex: /\b(?:sk|rk)_live_[A-Za-z0-9]{20,}\b/g },
  { id: "google-api-key", label: "clave de API de Google", regex: /\bAIza[0-9A-Za-z_-]{35}\b/g },
  { id: "slack-token", label: "token de Slack", regex: /\bxox[baprs]-[0-9A-Za-z-]{10,}\b/g },
  { id: "jwt", label: "JWT", regex: /\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\b/g },
  { id: "bearer-token", label: "token Bearer", regex: /\bBearer\s+[A-Za-z0-9._~+/-]{24,}=*/g },
];

export function scanForSecrets(text: string): SecretScan {
  const findings: SecretFinding[] = [];
  for (const pattern of SECRET_PATTERNS) {
    pattern.regex.lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = pattern.regex.exec(text)) !== null) {
      findings.push({ pattern: pattern.id, label: pattern.label, index: match.index });
      if (match[0].length === 0) pattern.regex.lastIndex += 1;
    }
  }
  findings.sort((a, b) => a.index - b.index);
  return { clean: findings.length === 0, findings };
}

export function redactSecrets(text: string): string {
  let output = text;
  for (const pattern of SECRET_PATTERNS) {
    pattern.regex.lastIndex = 0;
    output = output.replace(pattern.regex, `[REDACTADO:${pattern.label}]`);
  }
  return output;
}

/** Redacta cadenas dentro de estructuras JSON-compatibles sin mutar la entrada. */
export function redactDeep<T>(value: T): T {
  if (typeof value === "string") return redactSecrets(value) as unknown as T;
  if (Array.isArray(value)) return value.map((item) => redactDeep(item)) as unknown as T;
  if (value && typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>).map(([key, item]) => [
      key,
      redactDeep(item),
    ]);
    return Object.fromEntries(entries) as T;
  }
  return value;
}

export function assertNoSecrets(text: string): void {
  const scan = scanForSecrets(text);
  if (!scan.clean) {
    throw new Error(`Texto con credenciales de alta confianza: ${scan.findings.map((f) => f.label).join(", ")}`);
  }
}
