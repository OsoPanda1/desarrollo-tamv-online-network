import { Buffer } from "node:buffer";
import { isIP } from "node:net";
import { domainToASCII } from "node:url";

export interface ConnectorManifest {
  allowedDomains: string[];
  allowedEnvVars?: string[];
}

export interface ContributionFile {
  path: string;
  content: string;
}

export interface ScanFinding {
  severity: "blocker" | "warning";
  code: string;
  messageEs: string;
  file: string | null;
  line: number | null;
}

export interface ContributionScanResult {
  passed: boolean;
  scannedFiles: number;
  findings: ScanFinding[];
  scannerVersion: string;
}

const SCANNER_VERSION = "TAMV-STATIC-SCAN-1.1.0";
const MAX_FILES = 200;
const MAX_FILE_BYTES = 512 * 1024;
const MAX_TOTAL_BYTES = 4 * 1024 * 1024;
const MAX_FINDINGS = 100;
const CONTROL_CHARACTERS = /[\u0000-\u001f\u007f-\u009f]/u;
const ENV_NAME = /^[A-Za-z_][A-Za-z0-9_]*$/;

type TokenKind = "identifier" | "string" | "template" | "number" | "punct" | "regex";

interface Token {
  kind: TokenKind;
  value: string;
  start: number;
  end: number;
  closed: boolean;
  validLiteral: boolean;
  dynamicTemplate: boolean;
  templateExpressions: Array<{ start: number; end: number }>;
}

interface TokenizeResult {
  tokens: Token[];
  errors: number[];
}

interface ManifestState {
  allowedDomains: Set<string>;
  allowedEnvVars: Set<string>;
  hasAllowlist: boolean;
}

interface ScanContext {
  manifest: ManifestState;
  hasNetwork: boolean;
  missingAllowlistReported: boolean;
}

interface FindingCollector {
  blockers: ScanFinding[];
  warnings: ScanFinding[];
  hasBlocker: boolean;
}

interface UrlInspectionContext {
  allowedDomains: Set<string>;
  addBlocker: (code: string, messageEs: string, line: number | null) => void;
}

const NETWORK_CALLEES = new Set([
  "fetch",
  "globalThis.fetch",
  "window.fetch",
  "self.fetch",
  "axios",
  "axios.request",
  "axios.get",
  "axios.post",
  "axios.put",
  "axios.patch",
  "axios.delete",
  "axios.head",
  "axios.options",
  "http.request",
  "http.get",
  "https.request",
  "https.get",
  "WebSocket",
  "EventSource",
  "XMLHttpRequest",
  "globalThis.XMLHttpRequest",
  "window.XMLHttpRequest",
  "self.XMLHttpRequest",
  "navigator.sendBeacon",
  "globalThis.navigator.sendBeacon",
  "window.navigator.sendBeacon",
  "self.navigator.sendBeacon",
  "globalThis.WebSocket",
  "window.WebSocket",
  "self.WebSocket",
  "globalThis.EventSource",
  "window.EventSource",
  "self.EventSource",
]);

const MESSAGES = {
  fileLimit: "La contribución supera el límite de 200 archivos.",
  fileSize: "Un archivo supera el límite de 512 KiB.",
  totalSize: "La contribución supera el límite total de 4 MiB.",
  invalidPath: "La ruta del archivo no es relativa y segura.",
  invalidFile: "La entrada de archivo no tiene path o content válidos.",
  invalidManifest: "El manifiesto contiene valores inválidos.",
  invalidDomain: "El allowlist contiene un dominio inválido.",
  invalidEnvName: "El allowlist de entorno contiene un nombre inválido.",
  parseError: "No se pudo analizar de forma segura un literal del archivo.",
  undeclaredEnv: "Se usa una variable de entorno no declarada en allowedEnvVars.",
  dynamicTarget: "El destino de red se calcula dinámicamente y no puede verificarse.",
  missingTarget: "La llamada de red no declara un destino verificable.",
  invalidTarget: "La URL de red es inválida o carece de un protocolo http/https válido.",
  forbiddenTarget: "El destino de red es local, privado o no permitido.",
  insecureProtocol: "El destino de red no usa HTTPS.",
  credentials: "La URL de red contiene credenciales.",
  port: "La URL de red declara un puerto no permitido por el allowlist de dominios.",
  undeclaredTarget: "El destino de red no está declarado en allowedDomains.",
  missingAllowlist: "Hay llamadas de red sin un allowlist de dominios declarado.",
  dynamicExecution: "Se detectó ejecución dinámica o uso de child_process.",
  dynamicGlobalAccess: "El acceso dinámico a un objeto global no puede verificarse.",
  limitedScope: "No se detectaron llamadas de red; el escaneo heurístico tiene alcance limitado.",
} as const;

export function normalizeAllowedDomain(value: string): string | null {
  if (typeof value !== "string") return null;

  const candidate = value.trim().toLowerCase();
  if (!candidate || candidate.length > 254) return null;
  if (/[\s@:/?#\\%]/u.test(candidate)) return null;

  let ascii: string;
  try {
    ascii = domainToASCII(candidate).toLowerCase();
  } catch {
    return null;
  }

  if (!ascii) return null;
  if (ascii.endsWith(".")) ascii = ascii.slice(0, -1);
  if (!ascii || ascii.length > 253 || ascii.endsWith(".")) return null;
  if (isIP(ascii) !== 0) return null;
  if (ascii === "localhost" || ascii.endsWith(".localhost")) return null;
  if (ascii.endsWith(".local") || ascii.endsWith(".internal") || ascii.endsWith(".test")) return null;
  if (!ascii.includes(".")) return null;

  const labels = ascii.split(".");
  if (labels.some((label) => (
    label.length < 1
    || label.length > 63
    || label.startsWith("-")
    || label.endsWith("-")
    || !/^[a-z0-9-]+$/u.test(label)
  ))) {
    return null;
  }

  return ascii;
}

export function scanContribution(
  files: ContributionFile[],
  manifest: ConnectorManifest,
): ContributionScanResult {
  const collector: FindingCollector = { blockers: [], warnings: [], hasBlocker: false };
  const manifestState = inspectManifest(manifest, collector);
  const context: ScanContext = {
    manifest: manifestState,
    hasNetwork: false,
    missingAllowlistReported: false,
  };

  const addFinding = (
    severity: ScanFinding["severity"],
    code: string,
    messageEs: string,
    file: string | null,
    line: number | null,
  ): void => {
    const finding: ScanFinding = { severity, code, messageEs, file, line };
    if (severity === "blocker") collector.hasBlocker = true;
    const bucket = severity === "blocker" ? collector.blockers : collector.warnings;
    if (bucket.length >= MAX_FINDINGS) return;
    if (bucket.some((existing) => (
      existing.severity === finding.severity
      && existing.code === finding.code
      && existing.messageEs === finding.messageEs
      && existing.file === finding.file
      && existing.line === finding.line
    ))) {
      return;
    }
    bucket.push(finding);
  };

  if (!Array.isArray(files)) {
    addFinding("blocker", "invalid_input", MESSAGES.invalidFile, null, null);
    return finishScan(collector, 0, context);
  }

  if (files.length > MAX_FILES) {
    addFinding("blocker", "file_limit_exceeded", MESSAGES.fileLimit, null, null);
  }

  let scannedFiles = 0;
  let totalBytes = 0;
  const filesToInspect = Math.min(files.length, MAX_FILES);

  for (let index = 0; index < filesToInspect; index += 1) {
    const file = files[index] as ContributionFile | null | undefined;
    if (!file || typeof file !== "object") {
      addFinding("blocker", "invalid_file", MESSAGES.invalidFile, null, null);
      continue;
    }

    const filePath = typeof file.path === "string" ? file.path : null;
    if (!isSafeContributionPath(file.path)) {
      addFinding("blocker", "invalid_path", MESSAGES.invalidPath, filePath, null);
      continue;
    }

    if (typeof file.content !== "string") {
      addFinding("blocker", "invalid_file", MESSAGES.invalidFile, file.path, null);
      continue;
    }

    const fileBytes = Buffer.byteLength(file.content, "utf8");
    if (fileBytes > MAX_FILE_BYTES) {
      addFinding("blocker", "file_too_large", MESSAGES.fileSize, file.path, null);
      continue;
    }

    if (totalBytes + fileBytes > MAX_TOTAL_BYTES) {
      addFinding("blocker", "total_size_exceeded", MESSAGES.totalSize, file.path, null);
      break;
    }
    totalBytes += fileBytes;
    scannedFiles += 1;

    scanSource(file.content, file.path, context, addFinding);
  }

  return finishScan(collector, scannedFiles, context);
}

function finishScan(
  collector: FindingCollector,
  scannedFiles: number,
  context: ScanContext,
): ContributionScanResult {
  if (!context.hasNetwork && !collector.hasBlocker) {
    collector.warnings.push({
      severity: "warning",
      code: "limited_scope",
      messageEs: MESSAGES.limitedScope,
      file: null,
      line: null,
    });
  }

  const findings = [...collector.blockers, ...collector.warnings]
    .sort(compareFindings)
    .slice(0, MAX_FINDINGS);

  return {
    passed: !collector.hasBlocker,
    scannedFiles,
    findings,
    scannerVersion: SCANNER_VERSION,
  };
}

function inspectManifest(manifest: ConnectorManifest, collector: FindingCollector): ManifestState {
  const state: ManifestState = {
    allowedDomains: new Set<string>(),
    allowedEnvVars: new Set<string>(),
    hasAllowlist: false,
  };

  const addBlocker = (code: string, messageEs: string): void => {
    collector.hasBlocker = true;
    if (collector.blockers.length >= MAX_FINDINGS) return;
    if (collector.blockers.some((finding) => (
      finding.code === code && finding.messageEs === messageEs && finding.file === null && finding.line === null
    ))) {
      return;
    }
    collector.blockers.push({ severity: "blocker", code, messageEs, file: null, line: null });
  };

  if (manifest == null || typeof manifest !== "object") return state;

  const rawDomains = (manifest as { allowedDomains?: unknown }).allowedDomains;
  if (rawDomains === undefined) return state;
  if (!Array.isArray(rawDomains)) {
    addBlocker("invalid_manifest", MESSAGES.invalidManifest);
    return state;
  }

  for (const rawDomain of rawDomains) {
    if (typeof rawDomain !== "string") {
      addBlocker("invalid_allowed_domain", MESSAGES.invalidDomain);
      continue;
    }
    const domain = normalizeAllowedDomain(rawDomain);
    if (!domain) {
      addBlocker("invalid_allowed_domain", MESSAGES.invalidDomain);
      continue;
    }
    state.allowedDomains.add(domain);
  }
  state.hasAllowlist = state.allowedDomains.size > 0;

  const rawEnvVars = (manifest as { allowedEnvVars?: unknown }).allowedEnvVars;
  if (rawEnvVars === undefined) return state;
  if (!Array.isArray(rawEnvVars)) {
    addBlocker("invalid_manifest", MESSAGES.invalidManifest);
    return state;
  }

  for (const rawEnvVar of rawEnvVars) {
    if (typeof rawEnvVar !== "string" || !ENV_NAME.test(rawEnvVar)) {
      addBlocker("invalid_env_name", MESSAGES.invalidEnvName);
      continue;
    }
    state.allowedEnvVars.add(rawEnvVar);
  }

  return state;
}

function isSafeContributionPath(value: unknown): value is string {
  if (typeof value !== "string" || value.length === 0 || value.length > 4096) return false;
  if (CONTROL_CHARACTERS.test(value) || value.includes("\\") || value.includes(":")) return false;
  if (value.startsWith("/")) return false;

  const segments = value.split("/");
  return segments.every((segment) => (
    segment.length > 0
    && segment !== "."
    && segment !== ".."
  ));
}

function scanSource(
  source: string,
  file: string,
  context: ScanContext,
  addFinding: (
    severity: ScanFinding["severity"],
    code: string,
    messageEs: string,
    file: string | null,
    line: number | null,
  ) => void,
): void {
  const { tokens, errors } = tokenize(source);
  scanTokens(source, file, context, addFinding, tokens, errors, 0);
}

function scanTokens(
  source: string,
  file: string,
  context: ScanContext,
  addFinding: (
    severity: ScanFinding["severity"],
    code: string,
    messageEs: string,
    file: string | null,
    line: number | null,
  ) => void,
  tokens: Token[],
  errors: number[],
  depth: number,
): void {
  const addBlocker = (code: string, messageEs: string, index: number | null): void => {
    addFinding("blocker", code, messageEs, file, index === null ? null : lineAt(source, index));
  };

  if (depth > 32) {
    addBlocker("scan_parse_error", MESSAGES.parseError, null);
    return;
  }

  for (const errorIndex of errors) {
    addBlocker("scan_parse_error", MESSAGES.parseError, errorIndex);
  }

  scanEnvironmentReferences(tokens, context.manifest.allowedEnvVars, addBlocker);
  scanDynamicExecution(tokens, addBlocker);
  scanGlobalObjectAccess(tokens, addBlocker);

  for (let index = 0; index < tokens.length; index += 1) {
    if (tokens[index].kind !== "punct" || tokens[index].value !== "(") continue;
    const callee = readCallee(tokens, index);
    if (!callee || !NETWORK_CALLEES.has(callee)) continue;

    context.hasNetwork = true;
    if (!context.manifest.hasAllowlist && !context.missingAllowlistReported) {
      context.missingAllowlistReported = true;
      addBlocker("network_allowlist_missing", MESSAGES.missingAllowlist, tokens[index].start);
    }

    const closeIndex = findMatchingParen(tokens, index);
    if (closeIndex === -1) {
      addBlocker("scan_parse_error", MESSAGES.parseError, tokens[index].start);
      continue;
    }

    const argumentRanges = splitTopLevelRanges(tokens, index + 1, closeIndex);
    if (argumentRanges.length === 0) {
      addBlocker("network_target_missing", MESSAGES.missingTarget, tokens[index].start);
      continue;
    }

    const firstArgument = unwrapOuterParentheses(tokens, argumentRanges[0][0], argumentRanges[0][1]);
    inspectTargetExpression(tokens, firstArgument[0], firstArgument[1], callee, context, addBlocker);
  }

  for (const token of tokens) {
    for (const expression of token.templateExpressions) {
      const expressionSource = source.slice(expression.start, expression.end);
      const nested = tokenize(expressionSource);
      const offsetTokens = nested.tokens.map((nestedToken) => ({
        ...nestedToken,
        start: nestedToken.start + expression.start,
        end: nestedToken.end + expression.start,
        templateExpressions: nestedToken.templateExpressions.map((range) => ({
          start: range.start + expression.start,
          end: range.end + expression.start,
        })),
      }));
      const offsetErrors = nested.errors.map((errorIndex) => errorIndex + expression.start);
      scanTokens(source, file, context, addFinding, offsetTokens, offsetErrors, depth + 1);
    }
  }
}

function scanEnvironmentReferences(
  tokens: Token[],
  allowedEnvVars: Set<string>,
  addBlocker: (code: string, messageEs: string, index: number) => void,
): void {
  for (let index = 0; index < tokens.length; index += 1) {
    const token = tokens[index];
    if (token.kind !== "identifier") continue;

    let envIndex: number;
    if (token.value === "process"
      && isMemberAccess(tokens, index + 1)
      && isIdentifier(tokens, index + 2, "env")) {
      envIndex = index + 3;
    } else if (token.value === "import"
      && isMemberAccess(tokens, index + 1)
      && isIdentifier(tokens, index + 2, "meta")
      && isMemberAccess(tokens, index + 3)
      && isIdentifier(tokens, index + 4, "env")) {
      envIndex = index + 5;
    } else {
      continue;
    }

    if (isMemberAccess(tokens, envIndex) && tokens[envIndex + 1]?.kind === "identifier") {
      const envName = tokens[envIndex + 1].value;
      if (!allowedEnvVars.has(envName)) {
        addBlocker("undeclared_env", MESSAGES.undeclaredEnv, token.start);
      }
      continue;
    }

    if (tokens[envIndex]?.kind === "punct" && tokens[envIndex].value === "[") {
      const valueToken = tokens[envIndex + 1];
      const closingToken = tokens[envIndex + 2];
      if (valueToken?.kind === "string"
        && valueToken.closed
        && valueToken.validLiteral
        && closingToken?.kind === "punct"
        && closingToken.value === "]") {
        if (!allowedEnvVars.has(valueToken.value)) {
          addBlocker("undeclared_env", MESSAGES.undeclaredEnv, token.start);
        }
      } else {
        addBlocker("undeclared_env", MESSAGES.undeclaredEnv, token.start);
      }
    }
  }
}

function scanDynamicExecution(
  tokens: Token[],
  addBlocker: (code: string, messageEs: string, index: number) => void,
): void {
  for (let index = 0; index < tokens.length; index += 1) {
    const token = tokens[index];
    if (token.kind === "identifier") {
      if (token.value === "child_process") {
        addBlocker("dynamic_execution", MESSAGES.dynamicExecution, token.start);
      }

      const previous = tokens[index - 1];
      if (token.value === "eval" && isCallStart(tokens, index + 1)) {
        addBlocker("dynamic_execution", MESSAGES.dynamicExecution, token.start);
      }
      if (token.value === "Function"
        && previous?.kind === "identifier"
        && previous.value === "new"
        && isCallStart(tokens, index + 1)) {
        addBlocker("dynamic_execution", MESSAGES.dynamicExecution, token.start);
      }
      if ((token.value === "exec" || token.value === "execSync" || token.value === "spawn")
        && previous?.value !== "function"
        && isCallStart(tokens, index + 1)) {
        addBlocker("dynamic_execution", MESSAGES.dynamicExecution, token.start);
      }
      continue;
    }

    if ((token.kind === "string" || token.kind === "template")
      && token.closed
      && token.validLiteral
      && !token.dynamicTemplate
      && (token.value === "child_process" || token.value === "node:child_process")) {
      const previous = tokens[index - 1];
      const beforePrevious = tokens[index - 2];
      const isModuleLoad = previous?.value === "from"
        || (previous?.value === "(" && (
          beforePrevious?.value === "require"
          || beforePrevious?.value === "import"
        ));
      if (isModuleLoad) {
        addBlocker("dynamic_execution", MESSAGES.dynamicExecution, token.start);
      }
    }
  }
}

function scanGlobalObjectAccess(
  tokens: Token[],
  addBlocker: (code: string, messageEs: string, index: number) => void,
): void {
  const globalObjects = new Set(["globalThis", "window", "self", "global", "navigator"]);

  for (let index = 0; index < tokens.length; index += 1) {
    const token = tokens[index];
    if (token.kind !== "identifier" || !globalObjects.has(token.value)) continue;

    let openIndex = index + 1;
    if (tokens[openIndex]?.kind === "punct" && tokens[openIndex].value === "?.") openIndex += 1;
    if (tokens[openIndex]?.kind !== "punct" || tokens[openIndex].value !== "[") continue;

    const closeIndex = findMatchingSquare(tokens, openIndex);
    if (closeIndex === -1) {
      addBlocker("scan_parse_error", MESSAGES.parseError, tokens[openIndex].start);
      continue;
    }

    const propertyTokens = tokens.slice(openIndex + 1, closeIndex);
    if (propertyTokens.length === 1 && isStaticLiteral(propertyTokens[0])) {
      const resolved = `${token.value}.${propertyTokens[0].value}`;
      const next = tokens[closeIndex + 1];
      if (["eval", "Function"].includes(propertyTokens[0].value)
        && next?.kind === "punct"
        && (next.value === "(" || next.value === "?.")) {
        addBlocker("dynamic_execution", MESSAGES.dynamicExecution, token.start);
      }
      if (NETWORK_CALLEES.has(resolved)
        && !(next?.kind === "punct" && (next.value === "(" || next.value === "?."))) {
        addBlocker("dynamic_network_target", MESSAGES.dynamicTarget, token.start);
      }
      continue;
    }

    addBlocker("dynamic_global_access", MESSAGES.dynamicGlobalAccess, token.start);
  }
}

function inspectTargetExpression(
  tokens: Token[],
  start: number,
  end: number,
  callee: string,
  context: ScanContext,
  addBlocker: (code: string, messageEs: string, index: number) => void,
): void {
  if (start >= end) {
    addBlocker("network_target_missing", MESSAGES.missingTarget, tokens[start]?.start ?? 0);
    return;
  }

  if (end - start === 1) {
    const token = tokens[start];
    if (isStaticLiteral(token)) {
      inspectNetworkUrl(token.value, context, addBlocker, token.start);
      return;
    }
    if (token.kind === "template" && token.dynamicTemplate) {
      addBlocker("dynamic_network_target", MESSAGES.dynamicTarget, token.start);
      return;
    }
    if ((token.kind === "string" || token.kind === "template") && !token.validLiteral) {
      addBlocker("network_target_invalid", MESSAGES.invalidTarget, token.start);
      return;
    }
  }

  if (tokens[start].kind === "punct"
    && tokens[start].value === "{"
    && tokens[end - 1].kind === "punct"
    && tokens[end - 1].value === "}"
    && (callee === "axios"
      || callee === "axios.request"
      || callee.startsWith("http.")
      || callee.startsWith("https."))) {
    const foundTarget = inspectObjectTarget(tokens, start + 1, end - 1, callee, context, addBlocker);
    if (foundTarget) return;
  }

  addBlocker("dynamic_network_target", MESSAGES.dynamicTarget, tokens[start].start);
}

function inspectObjectTarget(
  tokens: Token[],
  start: number,
  end: number,
  callee: string,
  context: ScanContext,
  addBlocker: (code: string, messageEs: string, index: number) => void,
): boolean {
  const properties = splitTopLevelRanges(tokens, start, end);
  let foundTarget = false;

  for (const [propertyStart, propertyEnd] of properties) {
    if (propertyStart >= propertyEnd) continue;
    const keyToken = tokens[propertyStart];
    if ((keyToken.kind !== "identifier" && keyToken.kind !== "string")
      || !["url", "baseURL", "hostname", "host"].includes(keyToken.value)) {
      continue;
    }

    foundTarget = true;
    if (tokens[propertyStart + 1]?.value !== ":") {
      addBlocker("dynamic_network_target", MESSAGES.dynamicTarget, keyToken.start);
      continue;
    }

    const valueStart = propertyStart + 2;
    const valueEnd = propertyEnd;
    const valueRange = unwrapOuterParentheses(tokens, valueStart, valueEnd);
    if (valueRange[1] - valueRange[0] !== 1) {
      addBlocker("dynamic_network_target", MESSAGES.dynamicTarget, keyToken.start);
      continue;
    }

    const valueToken = tokens[valueRange[0]];
    if (!isStaticLiteral(valueToken)) {
      addBlocker("dynamic_network_target", MESSAGES.dynamicTarget, keyToken.start);
      continue;
    }

    if (keyToken.value === "url" || keyToken.value === "baseURL") {
      inspectNetworkUrl(valueToken.value, context, addBlocker, valueToken.start);
      continue;
    }

    if (callee.startsWith("https.")) {
      inspectNetworkUrl(`https://${valueToken.value}/`, context, addBlocker, valueToken.start);
    } else if (callee.startsWith("http.")) {
      inspectNetworkUrl(`http://${valueToken.value}/`, context, addBlocker, valueToken.start);
    } else {
      inspectNetworkUrl(valueToken.value, context, addBlocker, valueToken.start);
    }
  }

  return foundTarget;
}

function inspectNetworkUrl(
  rawUrl: string,
  context: ScanContext,
  addBlocker: (code: string, messageEs: string, index: number) => void,
  index: number,
): void {
  if (!rawUrl || /[\u0000-\u0020\u007f\\]/u.test(rawUrl) || !/^[a-z][a-z0-9+.-]*:\/\//iu.test(rawUrl)) {
    addBlocker("network_target_invalid", MESSAGES.invalidTarget, index);
    return;
  }

  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    addBlocker("network_target_invalid", MESSAGES.invalidTarget, index);
    return;
  }

  if (!parsed.hostname) {
    addBlocker("network_target_missing", MESSAGES.missingTarget, index);
    return;
  }

  const authorityMatch = rawUrl.match(/^[a-z][a-z0-9+.-]*:\/\/([^/?#]*)/iu);
  const authority = authorityMatch?.[1] ?? "";
  if (authority.includes("@") || parsed.username !== "" || parsed.password !== "") {
    addBlocker("network_credentials", MESSAGES.credentials, index);
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    addBlocker("network_target_invalid", MESSAGES.invalidTarget, index);
    return;
  }

  if (parsed.protocol !== "https:") {
    addBlocker("network_insecure_protocol", MESSAGES.insecureProtocol, index);
  }

  if (parsed.port !== "") {
    addBlocker("network_port_not_declared", MESSAGES.port, index);
  }

  const hostname = normalizeAllowedDomain(parsed.hostname);
  if (!hostname) {
    addBlocker("network_target_forbidden", MESSAGES.forbiddenTarget, index);
    return;
  }

  if (!isAllowedHostname(hostname, context.manifest.allowedDomains)) {
    addBlocker("network_target_not_declared", MESSAGES.undeclaredTarget, index);
  }
}

function isAllowedHostname(hostname: string, allowedDomains: Set<string>): boolean {
  if (allowedDomains.size === 0) return false;
  for (const allowedDomain of allowedDomains) {
    if (hostname === allowedDomain || hostname.endsWith(`.${allowedDomain}`)) return true;
  }
  return false;
}

function tokenize(source: string): TokenizeResult {
  const tokens: Token[] = [];
  const errors: number[] = [];
  let index = 0;

  while (index < source.length) {
    const char = source[index];
    const next = source[index + 1];

    if (/\s/u.test(char)) {
      index += 1;
      continue;
    }

    if (char === "/" && next === "/") {
      index += 2;
      while (index < source.length && source[index] !== "\n" && source[index] !== "\r") index += 1;
      continue;
    }

    if (char === "/" && next === "*") {
      const start = index;
      const closing = source.indexOf("*/", index + 2);
      if (closing === -1) {
        errors.push(start);
        break;
      }
      index = closing + 2;
      continue;
    }

    if (char === "'" || char === '"') {
      const start = index;
      const quoted = readQuotedString(source, start, char);
      const decoded = quoted.closed ? decodeEscapes(quoted.raw) : null;
      tokens.push({
        kind: "string",
        value: decoded ?? "",
        start,
        end: quoted.end,
        closed: quoted.closed,
        validLiteral: quoted.closed && decoded !== null,
        dynamicTemplate: false,
        templateExpressions: [],
      });
      if (!quoted.closed) errors.push(start);
      index = quoted.end;
      continue;
    }

    if (char === "`") {
      const start = index;
      const template = readTemplate(source, start);
      const decoded = template.closed && !template.dynamic ? decodeEscapes(template.raw) : null;
      tokens.push({
        kind: "template",
        value: decoded ?? "",
        start,
        end: template.end,
        closed: template.closed,
        validLiteral: template.closed && (!template.dynamic || decoded !== null),
        dynamicTemplate: template.dynamic,
        templateExpressions: template.expressions,
      });
      if (!template.closed) errors.push(start);
      index = template.end;
      continue;
    }

    if (isIdentifierStart(char)) {
      const start = index;
      index += 1;
      while (index < source.length && isIdentifierPart(source[index])) index += 1;
      tokens.push(createToken("identifier", source.slice(start, index), start, index));
      continue;
    }

    if (/[0-9]/u.test(char)) {
      const start = index;
      index += 1;
      while (index < source.length && /[A-Za-z0-9_.]/u.test(source[index])) index += 1;
      tokens.push(createToken("number", source.slice(start, index), start, index));
      continue;
    }

    if (char === "/" && canStartRegex(tokens[tokens.length - 1])) {
      const start = index;
      const regex = readRegex(source, start);
      tokens.push({
        ...createToken("regex", source.slice(start, regex.end), start, regex.end),
        closed: regex.closed,
      });
      if (!regex.closed) errors.push(start);
      index = regex.end;
      continue;
    }

    const start = index;
    if (source.startsWith("?.", index)) {
      index += 2;
      tokens.push(createToken("punct", "?.", start, index));
      continue;
    }
    if (source.startsWith("=>", index)) {
      index += 2;
      tokens.push(createToken("punct", "=>", start, index));
      continue;
    }

    index += 1;
    tokens.push(createToken("punct", char, start, index));
  }

  return { tokens, errors };
}

function createToken(kind: TokenKind, value: string, start: number, end: number): Token {
  return { kind, value, start, end, closed: true, validLiteral: true, dynamicTemplate: false, templateExpressions: [] };
}

function readQuotedString(source: string, start: number, quote: string): { raw: string; end: number; closed: boolean } {
  let index = start + 1;
  while (index < source.length) {
    const char = source[index];
    if (char === quote) {
      return { raw: source.slice(start + 1, index), end: index + 1, closed: true };
    }
    if (char === "\\") {
      if (index + 1 >= source.length) return { raw: source.slice(start + 1), end: source.length, closed: false };
      if (source[index + 1] === "\r" && source[index + 2] === "\n") index += 3;
      else index += 2;
      continue;
    }
    index += 1;
  }
  return { raw: source.slice(start + 1), end: source.length, closed: false };
}

function readTemplate(
  source: string,
  start: number,
): { raw: string; end: number; closed: boolean; dynamic: boolean; expressions: Array<{ start: number; end: number }> } {
  let index = start + 1;
  let dynamic = false;
  let contentEnd = -1;
  const expressions: Array<{ start: number; end: number }> = [];

  while (index < source.length) {
    const char = source[index];
    if (char === "\\") {
      if (index + 1 >= source.length) {
        return { raw: source.slice(start + 1), end: source.length, closed: false, dynamic, expressions };
      }
      if (source[index + 1] === "\r" && source[index + 2] === "\n") index += 3;
      else index += 2;
      continue;
    }
    if (char === "`") {
      contentEnd = index;
      return { raw: source.slice(start + 1, contentEnd), end: index + 1, closed: true, dynamic, expressions };
    }
    if (char === "$" && source[index + 1] === "{") {
      dynamic = true;
      const expressionStart = index + 2;
      const expressionEnd = skipTemplateExpression(source, expressionStart);
      if (expressionEnd >= source.length) {
        return { raw: source.slice(start + 1), end: source.length, closed: false, dynamic, expressions };
      }
      expressions.push({ start: expressionStart, end: expressionEnd - 1 });
      index = expressionEnd;
      continue;
    }
    index += 1;
  }

  return { raw: source.slice(start + 1), end: source.length, closed: false, dynamic, expressions };
}

function skipTemplateExpression(source: string, start: number): number {
  let index = start;
  let depth = 1;

  while (index < source.length) {
    const char = source[index];
    const next = source[index + 1];
    if (char === "'" || char === '"') {
      const quoted = readQuotedString(source, index, char);
      if (!quoted.closed) return source.length;
      index = quoted.end;
      continue;
    }
    if (char === "`") {
      const template = readTemplate(source, index);
      if (!template.closed) return source.length;
      index = template.end;
      continue;
    }
    if (char === "/" && next === "/") {
      index += 2;
      while (index < source.length && source[index] !== "\n" && source[index] !== "\r") index += 1;
      continue;
    }
    if (char === "/" && next === "*") {
      const closing = source.indexOf("*/", index + 2);
      if (closing === -1) return source.length;
      index = closing + 2;
      continue;
    }
    if (char === "{") depth += 1;
    if (char === "}") {
      depth -= 1;
      if (depth === 0) return index + 1;
    }
    index += 1;
  }

  return source.length;
}

function readRegex(source: string, start: number): { end: number; closed: boolean } {
  let index = start + 1;
  let inCharacterClass = false;

  while (index < source.length) {
    const char = source[index];
    if (char === "\n" || char === "\r") return { end: index, closed: false };
    if (char === "\\") {
      index += 2;
      continue;
    }
    if (char === "[") inCharacterClass = true;
    if (char === "]") inCharacterClass = false;
    if (char === "/" && !inCharacterClass) {
      index += 1;
      while (index < source.length && /[A-Za-z]/u.test(source[index])) index += 1;
      return { end: index, closed: true };
    }
    index += 1;
  }

  return { end: source.length, closed: false };
}

function canStartRegex(previous: Token | undefined): boolean {
  if (!previous) return true;
  if (previous.kind === "identifier") {
    return ["return", "throw", "case", "delete", "void", "typeof", "instanceof", "in", "of", "yield", "await", "else", "do"].includes(previous.value);
  }
  if (previous.kind !== "punct") return false;
  return ["(", "[", "{", ",", ";", ":", "=", "=>", "!", "?", "&", "|", "+", "-", "*", "%", "^", "~"].includes(previous.value);
}

function decodeEscapes(raw: string): string | null {
  const simpleEscapes: Record<string, string> = {
    b: "\b",
    f: "\f",
    n: "\n",
    r: "\r",
    t: "\t",
    v: "\v",
    "0": "\0",
  };
  let decoded = "";
  let index = 0;

  while (index < raw.length) {
    const char = raw[index];
    if (char !== "\\") {
      decoded += char;
      index += 1;
      continue;
    }

    index += 1;
    if (index >= raw.length) return null;
    const escaped = raw[index];
    if (escaped === "\n") {
      index += 1;
      continue;
    }
    if (escaped === "\r") {
      index += 1;
      if (raw[index] === "\n") index += 1;
      continue;
    }
    if (Object.hasOwn(simpleEscapes, escaped)) {
      decoded += simpleEscapes[escaped];
      index += 1;
      continue;
    }
    if (escaped === "x" || escaped === "u") {
      let hexLength = escaped === "x" ? 2 : 4;
      if (escaped === "u" && raw[index + 1] === "{") {
        const closing = raw.indexOf("}", index + 2);
        if (closing === -1) return null;
        const hex = raw.slice(index + 2, closing);
        if (!/^[0-9a-fA-F]{1,6}$/u.test(hex)) return null;
        const codePoint = Number.parseInt(hex, 16);
        if (codePoint > 0x10ffff) return null;
        decoded += String.fromCodePoint(codePoint);
        index = closing + 1;
        continue;
      }
      const hex = raw.slice(index + 1, index + 1 + hexLength);
      if (hex.length !== hexLength || !/^[0-9a-fA-F]+$/u.test(hex)) return null;
      decoded += String.fromCharCode(Number.parseInt(hex, 16));
      index += hexLength + 1;
      continue;
    }

    decoded += escaped;
    index += 1;
  }

  return decoded;
}

function isIdentifierStart(char: string): boolean {
  return /[A-Za-z_$]/u.test(char);
}

function isIdentifierPart(char: string): boolean {
  return /[A-Za-z0-9_$]/u.test(char);
}

function isStaticLiteral(token: Token | undefined): boolean {
  return Boolean(token
    && token.closed
    && token.validLiteral
    && !token.dynamicTemplate
    && (token.kind === "string" || token.kind === "template"));
}

function isIdentifier(tokens: Token[], index: number, value: string): boolean {
  const token = tokens[index];
  return token?.kind === "identifier" && token.value === value;
}

function isMemberAccess(tokens: Token[], index: number): boolean {
  const token = tokens[index];
  return token?.kind === "punct" && (token.value === "." || token.value === "?.");
}

function isCallStart(tokens: Token[], index: number): boolean {
  const token = tokens[index];
  return token?.kind === "punct" && (token.value === "(" || token.value === "?.");
}

function readCallee(tokens: Token[], openParenIndex: number): string | null {
  let index = openParenIndex - 1;
  if (tokens[index]?.kind === "punct" && tokens[index].value === "?.") index -= 1;

  const parts: string[] = [];
  if (tokens[index]?.kind === "punct" && tokens[index].value === "]") {
    const openIndex = findMatchingSquareBackward(tokens, index);
    if (openIndex === -1) return null;
    const propertyTokens = tokens.slice(openIndex + 1, index);
    if (propertyTokens.length !== 1 || !isStaticLiteral(propertyTokens[0])) return null;
    parts.unshift(propertyTokens[0].value);
    index = openIndex - 1;
    if (tokens[index]?.kind === "punct" && tokens[index].value === "?.") index -= 1;
  }

  if (tokens[index]?.kind !== "identifier") return null;
  parts.unshift(tokens[index].value);
  index -= 1;
  while (index >= 1 && isMemberAccess(tokens, index) && tokens[index - 1].kind === "identifier") {
    parts.unshift(tokens[index - 1].value);
    index -= 2;
  }
  return parts.join(".");
}

function findMatchingSquare(tokens: Token[], openIndex: number): number {
  let depth = 0;
  for (let index = openIndex; index < tokens.length; index += 1) {
    const token = tokens[index];
    if (token.kind !== "punct") continue;
    if (token.value === "[") depth += 1;
    if (token.value === "]") {
      depth -= 1;
      if (depth === 0) return index;
    }
  }
  return -1;
}

function findMatchingSquareBackward(tokens: Token[], closeIndex: number): number {
  let depth = 0;
  for (let index = closeIndex; index >= 0; index -= 1) {
    const token = tokens[index];
    if (token.kind !== "punct") continue;
    if (token.value === "]") depth += 1;
    if (token.value === "[") {
      depth -= 1;
      if (depth === 0) return index;
    }
  }
  return -1;
}

function findMatchingParen(tokens: Token[], openIndex: number): number {
  let depth = 0;
  for (let index = openIndex; index < tokens.length; index += 1) {
    const token = tokens[index];
    if (token.kind !== "punct") continue;
    if (token.value === "(") depth += 1;
    if (token.value === ")") {
      depth -= 1;
      if (depth === 0) return index;
    }
  }
  return -1;
}

function splitTopLevelRanges(tokens: Token[], start: number, end: number): Array<[number, number]> {
  const ranges: Array<[number, number]> = [];
  let roundDepth = 0;
  let squareDepth = 0;
  let curlyDepth = 0;
  let rangeStart = start;

  for (let index = start; index < end; index += 1) {
    const token = tokens[index];
    if (token.kind !== "punct") continue;
    if (token.value === "(") roundDepth += 1;
    else if (token.value === ")") roundDepth -= 1;
    else if (token.value === "[") squareDepth += 1;
    else if (token.value === "]") squareDepth -= 1;
    else if (token.value === "{") curlyDepth += 1;
    else if (token.value === "}") curlyDepth -= 1;
    else if (token.value === "," && roundDepth === 0 && squareDepth === 0 && curlyDepth === 0) {
      ranges.push([rangeStart, index]);
      rangeStart = index + 1;
    }
  }

  ranges.push([rangeStart, end]);
  return ranges;
}

function unwrapOuterParentheses(tokens: Token[], start: number, end: number): [number, number] {
  let innerStart = start;
  let innerEnd = end;
  while (innerEnd - innerStart >= 2
    && tokens[innerStart].kind === "punct"
    && tokens[innerStart].value === "(") {
    const closeIndex = findMatchingParen(tokens, innerStart);
    if (closeIndex !== innerEnd - 1) break;
    innerStart += 1;
    innerEnd -= 1;
  }
  return [innerStart, innerEnd];
}

function lineAt(source: string, index: number): number {
  let line = 1;
  for (let cursor = 0; cursor < index; cursor += 1) {
    if (source[cursor] === "\n") line += 1;
    else if (source[cursor] === "\r" && source[cursor + 1] !== "\n") line += 1;
  }
  return line;
}

function compareFindings(left: ScanFinding, right: ScanFinding): number {
  if (left.severity !== right.severity) return left.severity === "blocker" ? -1 : 1;
  const fileComparison = compareText(left.file ?? "", right.file ?? "");
  if (fileComparison !== 0) return fileComparison;
  const leftLine = left.line ?? -1;
  const rightLine = right.line ?? -1;
  if (leftLine !== rightLine) return leftLine - rightLine;
  const codeComparison = compareText(left.code, right.code);
  if (codeComparison !== 0) return codeComparison;
  return compareText(left.messageEs, right.messageEs);
}

function compareText(left: string, right: string): number {
  if (left < right) return -1;
  if (left > right) return 1;
  return 0;
}
