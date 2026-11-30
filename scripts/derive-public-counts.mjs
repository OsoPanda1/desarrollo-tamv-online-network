import { readdir } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");

async function walk(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await walk(path));
    else if (entry.isFile()) files.push(path);
  }
  return files;
}

/**
 * Derives source counts from the checked-out tree. These are inventory counts,
 * not a test-run result, build evidence, deployment proof or certification.
 */
export async function derivePublicCounts(root = projectRoot) {
  const [appFiles, testFiles, migrationFiles] = await Promise.all([
    walk(join(root, "app")),
    walk(join(root, "tests")),
    walk(join(root, "migrations")),
  ]);

  return {
    schemaVersion: 1,
    pages: appFiles.filter((path) => path.endsWith("page.tsx")).length,
    apiRoutes: appFiles.filter(
      (path) => path.includes(`${join("app", "api")}`) && path.endsWith("route.ts"),
    ).length,
    testFiles: testFiles.filter((path) => path.endsWith(".test.mjs")).length,
    migrations: migrationFiles.filter((path) => path.endsWith(".sql")).length,
    semantics: "Source inventory only. Runtime test totals and deployment status must be observed separately.",
  };
}

const invokedPath = process.argv[1] ? resolve(process.argv[1]) : "";
if (invokedPath === fileURLToPath(import.meta.url)) {
  derivePublicCounts()
    .then((counts) => {
      process.stdout.write(JSON.stringify(counts, null, 2) + "\n");
    })
    .catch((error) => {
      process.stderr.write(String(error instanceof Error ? error.message : error) + "\n");
      process.exitCode = 1;
    });
}
