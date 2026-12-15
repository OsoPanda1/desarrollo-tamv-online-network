// Crea una base NUEVA completa aplicando la migración inicial y todas las posteriores,
// y registra cada una en public.tamv_schema_migrations para que `db:migrate` continúe.
// Falla cerrado si public ya contiene tablas. No aplica base-schema.sql: sus 21 tablas
// ya están en 0000_familiar_speedball.sql y hacerlo duplicaría el esquema.
import path from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";
import { loadMigrationFiles } from "./db-migration-contract.mjs";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is required. Nothing was changed.");
  process.exit(1);
}

const migrations = await loadMigrationFiles(path.join(root, "migrations"));
const client = new pg.Client({ connectionString: process.env.DATABASE_URL, connectionTimeoutMillis: 10_000 });
await client.connect();

try {
  await client.query("BEGIN");
  await client.query("SELECT pg_advisory_xact_lock(20261120, 1)");
  await client.query("SET LOCAL search_path TO public");
  const existing = await client.query(
    "SELECT count(*)::int AS total FROM information_schema.tables WHERE table_schema = 'public'",
  );
  if (existing.rows[0].total > 0) {
    throw new Error("La base no está vacía. Usa `pnpm db:migrate` (plan) y `db:migrate:apply` para bases existentes.");
  }
  await client.query(
    "CREATE TABLE public.tamv_schema_migrations (name text PRIMARY KEY, " +
    "sha256 text NOT NULL CHECK (sha256 ~ '^[0-9a-f]{64}$'), applied_at timestamptz NOT NULL DEFAULT now())",
  );
  for (const migration of migrations) {
    await client.query(migration.sql);
    await client.query("INSERT INTO public.tamv_schema_migrations (name, sha256) VALUES ($1, $2)", [
      migration.name,
      migration.sha256,
    ]);
  }
  await client.query("COMMIT");
  console.log(`Base nueva creada: ${migrations.length} migraciones aplicadas.`);
} catch (error) {
  await client.query("ROLLBACK").catch(() => undefined);
  console.error("Bootstrap cancelado; la transacción se revirtió.");
  console.error(error instanceof Error ? error.message : "error desconocido");
  process.exitCode = 1;
} finally {
  await client.end();
}
