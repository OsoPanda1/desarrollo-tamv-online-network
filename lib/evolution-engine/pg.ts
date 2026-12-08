// Adaptador tipado del pool de la aplicación para el motor de evolución.
import { pool } from "@/lib/db";
import type { Query } from "./store.ts";

export const pgQuery: Query = async <T = Record<string, unknown>>(text: string, params?: unknown[]) => {
  const result = await pool.query(text, params);
  return { rows: result.rows as T[] };
};
