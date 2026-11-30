/**
 * Deterministic, heuristic text redaction for governed agent output.
 *
 * This is a local aid against accidentally expositive text, not certified DLP,
 * not a detector of every secret format and not a substitute for key rotation.
 * It never receives credentials from this module's own state.
 */

const QUERY_SECRET = /([?&][^?&=]*?(?:token|key|secret|password|signature|sig|auth)=)([^&#\s]+)/gi;
const BEARER = /\b(?:Bearer|Basic)\s+[A-Za-z0-9._~+/=-]{8,}/gi;
const PROVIDER_TOKEN = /\b(?:sk|gh[pousr]|xox[baprs]|AKIA|ASIA)-[A-Za-z0-9_-]{10,}/g;
const EMAIL = /[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+/g;
const LONG_HEX = /\b[a-f0-9]{40,}\b/gi;
const MAX_INPUT = 4000;

export interface RedactionResult {
  text: string;
  redactions: string[];
}

export function redactSensitiveText(input: string): RedactionResult {
  if (typeof input !== "string") throw new TypeError("input must be a string");
  const redactions: string[] = [];
  let text = input.length > MAX_INPUT ? input.slice(0, MAX_INPUT) : input;
  if (input.length > MAX_INPUT) redactions.push("truncated");

  const note = (label: string): string => {
    if (!redactions.includes(label)) redactions.push(label);
    return `[REDACTED:${label}]`;
  };

  text = text.replace(QUERY_SECRET, (_match, prefix: string) => `${prefix}${note("query-secret")}`);
  text = text.replace(BEARER, () => note("authorization-header"));
  text = text.replace(PROVIDER_TOKEN, () => note("provider-token"));
  text = text.replace(EMAIL, () => note("email"));
  text = text.replace(LONG_HEX, () => note("long-hex"));

  return { text, redactions };
}

/** Redacts and control-character-sanitizes labels before ledger serialization. */
export function safeLabel(input: string, maxLength = 120): RedactionResult {
  const result = redactSensitiveText(input);
  return {
    text: result.text.replace(/[\u0000-\u001f\u007f]/g, " ").slice(0, maxLength),
    redactions: result.redactions,
  };
}
