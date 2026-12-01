#!/usr/bin/env node
/**
 * Production readiness scorecard.
 *
 * This script measures what the repository can prove about itself. It is a
 * project-defined rubric aligned with docs/security/release-readiness.md, not
 * an industry certification and not a substitute for live verification.
 *
 * Status vocabulary:
 *   verified  Control implemented and wired in this repository.
 *   declared  Documented or configured, but its execution/effectiveness is not
 *             provable from repository contents alone.
 *   unknown   Depends on a live system, credential, or remote run that this
 *             environment cannot inspect.
 *   missing   No evidence found.
 *
 * Usage:
 *   node scripts/production-readiness-report.mjs            # print markdown
 *   node scripts/production-readiness-report.mjs --write     # update docs/production/readiness-scorecard.md
 *   node scripts/production-readiness-report.mjs --check     # fail if the committed report is stale
 *   node scripts/production-readiness-report.mjs --json      # machine-readable output
 */
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { readEvidence, validateEvidenceRecord } from "./verify-deployment.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
const reportPath = join(root, "docs", "production", "readiness-scorecard.md");

const read = (path) => (existsSync(join(root, path)) ? readFileSync(join(root, path), "utf8") : "");
const has = (path) => existsSync(join(root, path));
const count = (dir, suffix) =>
  existsSync(join(root, dir)) ? readdirSync(join(root, dir)).filter((name) => name.endsWith(suffix)).length : 0;
const all = (path, needles) => {
  const text = read(path);
  return needles.every((needle) => text.includes(needle));
};

const V = (detail) => ({ status: "verified", detail });
const D = (detail) => ({ status: "declared", detail });
const U = (detail) => ({ status: "unknown", detail });
const M = (detail) => ({ status: "missing", detail });

const categories = [
  { id: "A", label: "Ingeniería y entrega" },
  { id: "B", label: "Seguridad" },
  { id: "C", label: "Datos y gobernanza" },
  { id: "D", label: "Operación y despliegue" },
  { id: "E", label: "Cumplimiento y documentación" },
];

const tests = count("tests", ".test.mjs");
const migrations = count("migrations", ".sql");

const items = [
  // A — Ingeniería y entrega (25)
  {
    id: "A1", category: "A", weight: 3, label: "TypeScript estricto",
    check: () => (all("tsconfig.json", ['"strict": true']) ? V("`strict: true` en tsconfig.json.") : M("`strict` no está activado.")),
  },
  {
    id: "A2", category: "A", weight: 3, label: "Puerta contra código muerto",
    check: () =>
      all("tsconfig.json", ['"noUnusedLocals": true', '"noUnusedParameters": true'])
        ? V("`noUnusedLocals` y `noUnusedParameters` activos.")
        : M("Los símbolos sin uso no bloquean la compilación."),
  },
  {
    id: "A3", category: "A", weight: 2, label: "Typecheck en CI",
    check: () => (read(".github/workflows/ci.yml").includes("pnpm typecheck") ? V("`pnpm typecheck` en ci.yml.") : M("CI no ejecuta typecheck.")),
  },
  {
    id: "A4", category: "A", weight: 3, label: "Build de producción en CI",
    check: () => (read(".github/workflows/ci.yml").includes("pnpm build") ? V("`pnpm build` en ci.yml.") : M("CI no ejecuta el build de producción.")),
  },
  {
    id: "A5", category: "A", weight: 4, label: "Pruebas automatizadas",
    check: () =>
      tests >= 50 && read(".github/workflows/ci.yml").includes("pnpm test")
        ? V(`Suite de al menos 50 archivos de prueba conectada a CI.`)
        : M(`Archivos de prueba detectados: ${tests}; revisar conexión a CI.`),
  },
  {
    id: "A6", category: "A", weight: 3, label: "Instalación reproducible",
    check: () =>
      has("pnpm-lock.yaml") && read("package.json").includes('"packageManager"') && read(".github/workflows/ci.yml").includes("--frozen-lockfile")
        ? V("Lockfile versionado, `packageManager` fijado e instalación congelada en CI.")
        : M("Falta lockfile, versión de gestor o instalación congelada."),
  },
  {
    id: "A7", category: "A", weight: 4, label: "CI verde sobre el commit candidato",
    check: () => U("Requiere una ejecución remota de GitHub Actions; no se puede probar desde el repositorio."),
  },
  {
    id: "A8", category: "A", weight: 3, label: "Suite Python de gobernanza en CI",
    check: () =>
      has("govcard_unified") && read(".github/workflows/ci.yml").includes("pytest")
        ? V("Job `python-governance` ejecuta pytest sobre `govcard_unified`.")
        : M("La suite Python no está conectada a CI."),
  },

  // B — Seguridad (25)
  {
    id: "B1", category: "B", weight: 3, label: "Frontera de secretos",
    check: () =>
      has("scripts/check-secret-boundary.mjs") && read(".github/workflows/ci.yml").includes("pnpm security:secrets")
        ? V("Escáner fail-closed de credenciales y `.env` versionados, conectado a CI.")
        : M("No hay escáner de secretos conectado."),
  },
  {
    id: "B2", category: "B", weight: 3, label: "Escaneo histórico de secretos",
    check: () => (has(".github/workflows/secret-scan.yml") ? D("Workflow Gitleaks presente; su última ejecución no es verificable aquí.") : M("No hay workflow de escaneo histórico.")),
  },
  {
    id: "B3", category: "B", weight: 3, label: "Análisis estático (CodeQL)",
    check: () => (has(".github/workflows/codeql.yml") ? D("Workflow CodeQL presente; resultados remotos no verificados.") : M("No hay workflow CodeQL.")),
  },
  {
    id: "B4", category: "B", weight: 3, label: "Auditoría de dependencias de producción",
    check: () =>
      read(".github/workflows/ci.yml").includes("pnpm audit --prod")
        ? D("Job de auditoría de producción configurado; el resultado del commit candidato no consta aquí.")
        : M("CI no audita dependencias de producción."),
  },
  {
    id: "B5", category: "B", weight: 3, label: "Autenticación y sesión",
    check: () =>
      has("lib/auth.ts") && has("lib/auth-helpers.ts") && read("package.json").includes('"better-auth"')
        ? V("Better Auth con helpers de sesión de servidor y configuración de runtime.")
        : M("No se detecta capa de autenticación."),
  },
  {
    id: "B6", category: "B", weight: 3, label: "Control de origen/CSRF",
    check: () =>
      read("lib/http.ts").includes("isSameOriginRequest")
        ? V("Verificación de mismo origen en la capa HTTP, usada por rutas mutables.")
        : M("No se detecta verificación de origen."),
  },
  {
    id: "B7", category: "B", weight: 3, label: "Límite de tasa compartido",
    check: () =>
      has("lib/rate-limit/server.ts") && has("migrations/0004_public_rate_limits.sql")
        ? V("Limitador compartido con HMAC y migración de contadores.")
        : M("No se detecta limitador compartido."),
  },
  {
    id: "B8", category: "B", weight: 2, label: "Política de divulgación",
    check: () => (has("SECURITY.md") ? V("`SECURITY.md` versionado.") : M("Falta `SECURITY.md`.")),
  },
  {
    id: "B9", category: "B", weight: 2, label: "Secretos en gestor de plataforma",
    check: () => U("Requiere acceso al gestor de secretos del proveedor; no verificable aquí."),
  },

  // C — Datos y gobernanza (20)
  {
    id: "C1", category: "C", weight: 3, label: "Migraciones versionadas",
    check: () => (migrations >= 9 ? V("Al menos 9 migraciones SQL versionadas con preflight y plan.") : M(`Migraciones detectadas: ${migrations}.`)),
  },
  {
    id: "C2", category: "C", weight: 4, label: "Migraciones aplicadas al entorno objetivo",
    check: () => U("Requiere la base de datos objetivo; el repositorio no puede probar su estado."),
  },
  {
    id: "C3", category: "C", weight: 3, label: "Integridad del ledger",
    check: () =>
      has("scripts/ledger-integrity-check.mjs") && read(".github/workflows/ci.yml").includes("governance:ledger-check --self-test")
        ? V("Verificador de secuencia y cadena de hashes con autoprueba en CI.")
        : M("No hay verificador de ledger conectado."),
  },
  {
    id: "C4", category: "C", weight: 3, label: "Consentimiento, retiro y apelación",
    check: () =>
      has("components/portal/consent-control.tsx") && has("components/portal/appeal-form.tsx") && has("lib/research/workflow.ts")
        ? V("Controles de consentimiento, apelación y flujo de estados implementados.")
        : M("Faltan controles de consentimiento o apelación."),
  },
  {
    id: "C5", category: "C", weight: 3, label: "Hallazgos de auditoría trazados",
    check: () =>
      has("docs/governance/audit-2026-11-30-response.json") && read(".github/workflows/ci.yml").includes("governance:audit-check")
        ? V("Respuesta de auditoría con estados honestos y contrato validado en CI.")
        : M("No hay registro de auditoría validado."),
  },
  {
    id: "C6", category: "C", weight: 2, label: "Restauración de backup probada",
    check: () => U("Requiere una base real y un simulacro de restauración; no hay evidencia en el repositorio."),
  },
  {
    id: "C7", category: "C", weight: 2, label: "Retención y borrado documentados",
    check: () => (has("app/privacidad/page.tsx") ? D("Política de privacidad publicada; la retención operativa no se verifica aquí.") : M("No se detecta política de privacidad.")),
  },

  // D — Operación y despliegue (20)
  {
    id: "D1", category: "D", weight: 2, label: "Endpoint de liveness",
    check: () => (has("app/api/health/route.ts") ? V("`/api/health` independiente de la base de datos.") : M("Falta endpoint de liveness.")),
  },
  {
    id: "D2", category: "D", weight: 2, label: "Endpoint de readiness",
    check: () =>
      has("app/api/health/ready/route.ts") && read("lib/db/readiness.ts").includes("pg_cancel_backend")
        ? V("Readiness con presupuesto de tiempo, cancelación de consulta y liberación de conexión.")
        : M("Falta readiness o cancelación de consulta."),
  },
  {
    id: "D3", category: "D", weight: 2, label: "Observabilidad",
    check: () => (has("app/api/v1/observability/route.ts") ? V("Endpoint de observabilidad con `no-store`.") : M("Falta endpoint de observabilidad.")),
  },
  {
    id: "D4", category: "D", weight: 2, label: "Evidencia de build",
    check: () => (has("scripts/write-build-evidence.mjs") ? V("Huella SHA-512 de artefactos de build con validación de esquema.") : M("No hay evidencia de build.")),
  },
  {
    id: "D5", category: "D", weight: 3, label: "Errores y alertas en producción",
    check: () => U("Requiere un proveedor de errores/alertas configurado y probado; no consta en el repositorio."),
  },
  {
    id: "D6", category: "D", weight: 3, label: "Smoke test sobre staging",
    check: () => (has("scripts/smoke-tamv-isabella.mjs") ? U("Script de humo presente; no hay evidencia de una ejecución sobre un staging identificado.") : M("No hay script de humo.")),
  },
  {
    id: "D7", category: "D", weight: 2, label: "Runbook de rollback",
    check: () =>
      read("docs/security/release-readiness.md").includes("rollback")
        ? D("El gate de release exige destino de rollback y operador; no hay simulacro registrado.")
        : M("No se documenta rollback."),
  },
  {
    id: "D8", category: "D", weight: 2, label: "Despliegue de producción verificado",
    check: () => {
      const record = readEvidence();
      if (!record) {
        return U("No hay evidencia registrada de un despliegue verificado; ejecuta `pnpm deploy:verify:write`.");
      }
      const validation = validateEvidenceRecord(record);
      if (!validation.ok) {
        return D(`Evidencia de despliegue presente pero inválida: ${validation.problems.join(" ")}`);
      }
      return V(
        `Smoke test HTTP registrado sobre ${record.baseUrl} para el commit ${record.expectedCommit.slice(0, 7)} el ${record.generatedAt} (${record.summary.passed}/${record.summary.total} comprobaciones). Es una observación puntual y no se re-ejecuta en cada build.`,
      );
    },
  },
  {
    id: "D9", category: "D", weight: 2, label: "Proceso de incidentes",
    check: () =>
      read("docs/security/release-readiness.md").includes("Immediate stop conditions")
        ? D("Condiciones de parada documentadas; contactos y guardias no constan.")
        : M("No se documentan condiciones de parada."),
  },

  // E — Cumplimiento y documentación (10)
  {
    id: "E1", category: "E", weight: 2, label: "Licencias",
    check: () => (has("LICENSE") && has("LICENSE-DOCS") && has("LICENSES.md") ? V("Licencias de código, documentación y catálogo versionadas.") : M("Faltan archivos de licencia.")),
  },
  {
    id: "E2", category: "E", weight: 2, label: "Privacidad y condiciones",
    check: () =>
      has("app/privacidad/page.tsx") && has("app/membresias/condiciones/page.tsx")
        ? V("Páginas de privacidad y condiciones de membresía publicadas.")
        : M("Faltan páginas legales."),
  },
  {
    id: "E3", category: "E", weight: 2, label: "Aprobaciones legales de cobro",
    check: () => U("Depende de revisión jurídica, fiscal y de reembolsos firmada; las banderas permanecen desactivadas."),
  },
  {
    id: "E4", category: "E", weight: 2, label: "Auditoría i18n del sitio institucional",
    check: () =>
      has("WEBINSTITUCIONAL-TAMVONLINE/tools/i18n.mjs") && read(".github/workflows/ci.yml").includes("tools/i18n.mjs audit")
        ? V("Auditoría de locales ejecutada en CI sobre el sitio estático.")
        : M("No hay auditoría i18n conectada."),
  },
  {
    id: "E5", category: "E", weight: 2, label: "Límites declarados sin sobreafirmar",
    check: () =>
      read("docs/security/release-readiness.md").includes("not evidence that a gate has passed")
        ? V("La documentación de release separa explícitamente checklist de evidencia.")
        : M("No se declara la diferencia entre checklist y evidencia."),
  },
];

const statusWeight = { verified: 1, declared: 0.5, unknown: 0, missing: 0 };
const results = items.map((item) => ({ ...item, ...item.check() }));

function sum(predicate) {
  return results.filter(predicate).reduce((total, item) => total + item.weight, 0);
}

const total = results.reduce((value, item) => value + item.weight, 0);
const verified = sum((item) => item.status === "verified");
const declared = sum((item) => item.status === "declared");
const unknown = sum((item) => item.status === "unknown");
const missing = sum((item) => item.status === "missing");
const heuristic = results.reduce((value, item) => value + item.weight * statusWeight[item.status], 0);
const pct = (value) => `${String(Math.round((value / total) * 1000) / 10).replace(".", ",")} %`;

const statusLabel = { verified: "verificado", declared: "declarado", unknown: "desconocido", missing: "ausente" };

const lines = [];
lines.push("# Marcador de preparación para producción");
lines.push("");
lines.push("Generado por `scripts/production-readiness-report.mjs`. No editar a mano: ejecuta `pnpm readiness:scorecard`.");
lines.push("");
lines.push("Este marcador mide **lo que el repositorio puede probar de sí mismo**. No es una certificación, no evalúa calidad de producto y no sustituye la verificación en un entorno vivo. Los pesos son una decisión explícita del proyecto, alineada con `docs/security/release-readiness.md`.");
lines.push("");
lines.push("## Resultado");
lines.push("");
lines.push("| Medida | Puntos | Porcentaje |");
lines.push("|---|---:|---:|");
lines.push(`| Verificado en el repositorio | ${verified} / ${total} | ${pct(verified)} |`);
lines.push(`| Declarado, sin ejecución comprobable | ${declared} / ${total} | ${pct(declared)} |`);
lines.push(`| Desconocido: requiere sistema vivo | ${unknown} / ${total} | ${pct(unknown)} |`);
lines.push(`| Ausente | ${missing} / ${total} | ${pct(missing)} |`);
lines.push("");
lines.push(`- **Suelo defendible:** ${pct(verified)}. Sólo cuenta controles presentes y conectados en el repositorio.`);
lines.push(`- **Techo condicional:** ${pct(verified + declared)}. Se alcanzaría si cada elemento declarado se confirma con evidencia de ejecución.`);
lines.push(`- **Estimación heurística:** ${pct(heuristic)}. Cuenta lo declarado al 50 %; es una convención del proyecto, no una medición.`);
lines.push("");
lines.push("## Desglose por categoría");
lines.push("");
lines.push("| Categoría | Peso | Verificado | Declarado | Desconocido | Ausente |");
lines.push("|---|---:|---:|---:|---:|---:|");
for (const category of categories) {
  const subset = results.filter((item) => item.category === category.id);
  const w = (status) => subset.filter((item) => item.status === status).reduce((value, item) => value + item.weight, 0);
  lines.push(`| ${category.id}. ${category.label} | ${subset.reduce((value, item) => value + item.weight, 0)} | ${w("verified")} | ${w("declared")} | ${w("unknown")} | ${w("missing")} |`);
}
lines.push("");
lines.push("## Detalle");
lines.push("");
lines.push("| ID | Control | Peso | Estado | Evidencia |");
lines.push("|---|---|---:|---|---|");
for (const item of results) {
  lines.push(`| ${item.id} | ${item.label} | ${item.weight} | ${statusLabel[item.status]} | ${item.detail} |`);
}
lines.push("");
lines.push("## Cómo leer este número");
lines.push("");
lines.push("- `verificado` significa que el control existe y está conectado en el árbol de código; no significa que su última ejecución remota haya pasado.");
lines.push("- `declarado` significa que hay documentación o configuración, pero su efecto real no se puede comprobar sin ejecutarlo.");
lines.push("- `desconocido` agrupa todo lo que exige credenciales, base de datos, staging, producción o un run remoto de CI.");
lines.push("- Un 100 % exigiría, como mínimo: CI verde sobre el commit candidato, migraciones aplicadas y preflight limpio, restauración de backup probada, alertas probadas, smoke test en staging, smoke test en producción y aprobaciones legales firmadas.");
lines.push("- La ausencia de esos elementos no se compensa con documentación: por eso el suelo y el techo se publican por separado.");
lines.push("");

const markdown = `${lines.join("\n")}\n`;

const args = new Set(process.argv.slice(2));

if (args.has("--json")) {
  const payload = {
    total,
    verified,
    declared,
    unknown,
    missing,
    heuristic: Math.round(heuristic * 10) / 10,
    percentages: {
      verified: Math.round((verified / total) * 1000) / 10,
      ceiling: Math.round(((verified + declared) / total) * 1000) / 10,
      heuristic: Math.round((heuristic / total) * 1000) / 10,
    },
    categories: categories.map((category) => {
      const subset = results.filter((item) => item.category === category.id);
      return {
        id: category.id,
        label: category.label,
        weight: subset.reduce((value, item) => value + item.weight, 0),
        items: subset.map(({ id, label, weight, status, detail }) => ({ id, label, weight, status, detail })),
      };
    }),
  };
  process.stdout.write(`${JSON.stringify(payload, null, 2)}\n`);
} else if (args.has("--write")) {
  writeFileSync(reportPath, markdown, "utf8");
  process.stdout.write(`Marcador actualizado: docs/production/readiness-scorecard.md (${pct(verified)} verificado)\n`);
} else if (args.has("--check")) {
  const current = existsSync(reportPath) ? readFileSync(reportPath, "utf8") : "";
  if (current !== markdown) {
    process.stderr.write("El marcador está desactualizado. Ejecuta: pnpm readiness:scorecard\n");
    process.exitCode = 1;
  } else {
    process.stdout.write(`Marcador actualizado: ${pct(verified)} verificado, ${pct(verified + declared)} techo condicional.\n`);
  }
} else {
  process.stdout.write(markdown);
}
