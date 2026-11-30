import { createHash } from "node:crypto";
import { readFile, readdir } from "node:fs/promises";
import { dirname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const DOMAIN = "TAMV-TPVA-EVIDENCE-PACK-V1\0";
const CHECK_STATUSES = new Set(["passed", "failed", "not_available"]);

const REQUIRED_FILES = [
  "README.md",
  "docs/specs/tpva-receipt-v1.md",
  "docs/specs/tpva-receipt-v1.schema.json",
];
const VECTOR_DIRECTORY = "docs/specs/tpva-test-vectors";
const OPTIONAL_FILES = ["public/build-evidence.json"];

function sha256(buffer) {
  return createHash("sha256").update(buffer).digest("hex");
}

function toPosix(relativePath) {
  return relativePath.split(sep).join("/");
}

/**
 * Builds a local, unsigned TPVA evidence manifest. It digests checked-in files
 * only. No private key, KMS, CI attestation, upload or network call is used, and
 * the manifest can never assert VERIFIED without externally supplied evidence.
 */
export async function buildLocalEvidencePack({
  root = projectRoot,
  checks = {},
} = {}) {
  if (typeof checks !== "object" || checks === null || Array.isArray(checks)) {
    throw new TypeError("checks must be an object.");
  }
  for (const [name, status] of Object.entries(checks)) {
    if (!CHECK_STATUSES.has(status)) {
      throw new TypeError(`check ${name} has an unsupported status.`);
    }
  }

  const vectorDirectory = join(root, ...VECTOR_DIRECTORY.split("/"));
  const vectorEntries = await readdir(vectorDirectory, { withFileTypes: true });
  const vectorPaths = vectorEntries
    .filter((entry) => entry.isFile() && entry.name.endsWith(".json"))
    .map((entry) => `${VECTOR_DIRECTORY}/${entry.name}`);
  if (vectorPaths.length === 0) {
    throw new Error("No TPVA test vectors were found; the evidence pack must fail closed.");
  }

  const relativePaths = [...REQUIRED_FILES, ...vectorPaths.sort()];
  for (const relativePath of OPTIONAL_FILES) {
    try {
      await readFile(join(root, ...relativePath.split("/")));
      relativePaths.push(relativePath);
    } catch {
      // Absent generated evidence is recorded as unavailable, never fabricated.
    }
  }

  const files = [];
  for (const relativePath of relativePaths.sort()) {
    const content = await readFile(join(root, ...relativePath.split("/")));
    files.push({
      path: toPosix(relativePath),
      bytes: content.length,
      sha256: sha256(content),
    });
  }

  const manifestHasher = createHash("sha512").update(DOMAIN, "utf8");
  for (const file of files) {
    manifestHasher.update(file.path, "utf8");
    manifestHasher.update(Buffer.from([0]));
    manifestHasher.update(file.sha256, "utf8");
    manifestHasher.update(Buffer.from([0]));
  }
  for (const [name, status] of Object.entries(checks).sort(([a], [b]) => a.localeCompare(b))) {
    manifestHasher.update(`${name}=${status}`, "utf8");
    manifestHasher.update(Buffer.from([0]));
  }

  return {
    schemaVersion: 1,
    schema: "tamv-tpva-evidence-pack/v1",
    status: "local-evidence-pack",
    verification: {
      state: "UNVERIFIED",
      signature: "not-integrated",
      external: "not-requested",
      pqc: "not-used",
    },
    digests: { file: "sha256", manifest: "sha512" },
    manifestSha512: manifestHasher.digest("hex"),
    files,
    checks: Object.fromEntries(
      Object.entries(checks).sort(([a], [b]) => a.localeCompare(b)),
    ),
    limitations: [
      "File digests prove reproducible local bytes only, not execution, deployment or review.",
      "Checks default to not_available and never become passed without explicit local input.",
      "No signature, trusted timestamp, SBOM, SLSA attestation or external witness is present.",
      "No artifact upload, key material or private data is included.",
    ],
  };
}

const invokedPath = process.argv[1] ? resolve(process.argv[1]) : "";
if (invokedPath === fileURLToPath(import.meta.url)) {
  buildLocalEvidencePack()
    .then((pack) => {
      process.stdout.write(JSON.stringify(pack, null, 2) + "\n");
    })
    .catch((error) => {
      process.stderr.write(String(error instanceof Error ? error.message : error) + "\n");
      process.exitCode = 1;
    });
}
