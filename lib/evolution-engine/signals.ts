// Señales estáticas y puntajes por dimensión (versión 1 del motor de evolución).
// Función pura: no lee el contenido del código, solo rutas, dependencias y metadatos.
// Es una preselección; el veredicto final lo da la CI del pull request.

export type SlotId = "render.3d" | "ui.visual" | "security.auth" | "perf.delivery";

export interface Signals {
  deps: string[];
  fileCount: number;
  hasTests: boolean;
  hasCI: boolean;
  hasLockfile: boolean;
  hasTypeScript: boolean;
  hasLinter: boolean;
  hasSecurityPolicy: boolean;
  envCommitted: boolean;
  shaderFiles: number;
  modelAssets: number;
  compressedAssets: number;
  slotPaths: Record<string, string[]>;
  truncated?: boolean;
}

export interface Scores {
  render3d: number;
  visual: number;
  security: number;
  performance: number;
  maintainability: number;
  overall: number;
}

export const SLOT_MATCHERS: Record<SlotId, RegExp> = {
  "render.3d": /^src\/.*(three|scene|canvas|webgl|shader|3d|particles?)/i,
  "ui.visual": /^src\/.*(components\/ui|styles?|theme|animations?|effects?)/i,
  "security.auth": /^(src|supabase)\/.*(auth|jwt|session|rls|policy|security)/i,
  "perf.delivery": /^(vite\.config|src\/.*(lazy|loader|worker|sw))/i,
};

const SLOT_FILE_PATTERN = /\.(tsx?|jsx?|css|glsl|frag|vert|wgsl|json|sql)$/;
const MAX_SLOT_PATHS = 30;

function count(paths: string[], re: RegExp): number {
  let total = 0;
  for (const p of paths) if (re.test(p)) total += 1;
  return total;
}

export function extractSignals(paths: string[], pkg: Record<string, unknown> | null): Signals {
  const pkgDeps = (pkg?.dependencies ?? {}) as Record<string, unknown>;
  const pkgDev = (pkg?.devDependencies ?? {}) as Record<string, unknown>;
  const deps = Object.keys({ ...pkgDeps, ...pkgDev });
  const usable = paths.filter(
    (p) => !p.startsWith("src/_incoming/") && !/node_modules|(^|\/)dist\//.test(p),
  );
  const slotPaths: Record<string, string[]> = {};
  for (const [slot, re] of Object.entries(SLOT_MATCHERS)) {
    slotPaths[slot] = usable
      .filter((p) => re.test(p) && SLOT_FILE_PATTERN.test(p))
      .slice(0, MAX_SLOT_PATHS);
  }
  return {
    deps,
    fileCount: paths.length,
    hasTests: count(paths, /(\.test\.|\.spec\.|__tests__)/) > 0,
    hasCI: count(paths, /^\.github\/workflows\//) > 0,
    hasLockfile: count(paths, /^(package-lock\.json|pnpm-lock\.yaml|yarn\.lock|bun\.lockb?)$/) > 0,
    hasTypeScript: paths.includes("tsconfig.json"),
    hasLinter: count(paths, /^(\.eslintrc|eslint\.config|\.prettierrc)/) > 0,
    hasSecurityPolicy: paths.includes("SECURITY.md") || paths.includes(".github/dependabot.yml"),
    envCommitted: count(paths, /(^|\/)\.env($|\.(local|production|development))/) > 0,
    shaderFiles: count(paths, /\.(glsl|frag|vert|wgsl)$/),
    modelAssets: count(paths, /\.(glb|gltf)$/),
    compressedAssets: count(paths, /\.(drc|ktx2|webp|avif)$/),
    slotPaths,
  };
}

const clamp = (v: number): number => Math.max(0, Math.min(100, Math.round(v)));
const hasDep = (s: Signals, ...names: string[]): number =>
  names.filter((d) => s.deps.includes(d)).length;
const pts = (cond: boolean, value: number): number => (cond ? value : 0);

export function scoreSignals(s: Signals): Scores {
  const radix = Math.min(15, s.deps.filter((d) => d.startsWith("@radix-ui/")).length * 3);
  const render3d = hasDep(s, "three") === 0 ? 0 : clamp(
    30 + 10 * hasDep(s, "@react-three/fiber", "@react-three/drei")
    + 10 * hasDep(s, "@react-three/postprocessing", "postprocessing")
    + 8 * hasDep(s, "@react-three/rapier", "cannon-es")
    + Math.min(20, s.shaderFiles * 5) + Math.min(10, s.modelAssets * 2),
  );
  const visual = clamp(
    20 + 12 * hasDep(s, "framer-motion", "gsap") + 10 * hasDep(s, "tailwindcss")
    + 8 * hasDep(s, "lottie-react") + radix + Math.min(15, s.shaderFiles * 3),
  );
  const security = clamp(
    35 + 10 * hasDep(s, "zod", "valibot") + 10 * hasDep(s, "jose", "jsonwebtoken")
    + 8 * hasDep(s, "dompurify", "helmet", "express-rate-limit")
    + 6 * hasDep(s, "argon2", "bcryptjs", "bcrypt")
    + pts(s.hasSecurityPolicy, 8) + pts(s.hasLockfile, 5) + pts(s.hasCI, 5)
    - pts(s.envCommitted, 40),
  );
  const performance = clamp(
    30 + 15 * hasDep(s, "vite") + 10 * hasDep(s, "@tanstack/react-query")
    + 10 * hasDep(s, "vite-plugin-pwa") + 8 * hasDep(s, "react-window")
    + Math.min(15, s.compressedAssets * 3),
  );
  const maintainability = clamp(
    20 + pts(s.hasTests, 20) + pts(s.hasCI, 20) + pts(s.hasTypeScript, 15)
    + pts(s.hasLinter, 10) + pts(s.hasLockfile, 10),
  );
  const overall = clamp((render3d + visual + security + performance + maintainability) / 5);
  return { render3d, visual, security, performance, maintainability, overall };
}

export function gatesOf(signals: Signals, scores: Scores): {
  no_committed_env: boolean;
  security_min: boolean;
  ok: boolean;
} {
  const no_committed_env = !signals.envCommitted;
  const security_min = scores.security >= 30;
  return { no_committed_env, security_min, ok: no_committed_env && security_min };
}
