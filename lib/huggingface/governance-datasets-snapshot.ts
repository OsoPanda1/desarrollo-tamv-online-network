/**
 * Validator for the committed governance-dataset discovery snapshot.
 *
 * This is a local, bounded catalogue of public listing metadata. It never
 * calls the Hub, reads credentials, downloads dataset rows or weights, runs
 * inference, or asserts evaluation, adoption, licence clearance or review.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { z } from "zod";

const SAFE_ID = /^(?!\.)[A-Za-z0-9_-][A-Za-z0-9._-]*\/(?!\.)[A-Za-z0-9_-][A-Za-z0-9._-]*$/;
const SAFE_TAG = /^(?:language|license|format|task_categories):[A-Za-z0-9._-]{1,40}$/;
const UTC_MS = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;

const entrySchema = z
  .object({
    id: z.string().regex(SAFE_ID),
    author: z.string().min(1).max(100),
    url: z.string().url().startsWith("https://huggingface.co/datasets/"),
    page: z.number().int().min(3).max(7),
    rank: z.number().int().min(1).max(30),
    surface: z.enum(["viewer", "preview", "listing"]),
    updated_label: z.string().min(1).max(40).nullable(),
    created_at: z.string().regex(UTC_MS),
    last_modified: z.string().regex(UTC_MS),
    downloads: z.number().int().min(0).max(1_000_000_000),
    likes: z.number().int().min(0).max(10_000_000),
    access: z.enum(["public", "gated-manual"]),
    tags: z.array(z.string().regex(SAFE_TAG)).max(10),
    sha: z.string().regex(/^[a-f0-9]{40}$/).optional(),
  })
  .strict();

const pageSchema = z
  .object({
    p: z.number().int().min(3).max(7),
    url: z
      .string()
      .url()
      .startsWith("https://huggingface.co/datasets?p="),
    count: z.number().int().min(0).max(30),
  })
  .strict();

const snapshotSchema = z
  .object({
    schema: z.literal("tamv-hf-governance-datasets/v1"),
    generated_at: z.string().regex(UTC_MS),
    source: z.string().min(1).max(300),
    search: z
      .object({
        query: z.literal("governance"),
        sort: z.literal("trending"),
        total_reported: z.number().int().min(0).max(10_000),
      })
      .strict(),
    pages: z.array(pageSchema).min(1).max(5),
    limits: z
      .object({
        scope: z.string().min(1).max(200),
        excluded: z.array(z.string().min(1).max(120)).max(20),
        max_entries: z.number().int().min(1).max(63),
        gated_handling: z.string().min(1).max(200),
      })
      .strict(),
    entries: z.array(entrySchema).min(1).max(63),
  })
  .strict();

export type GovernanceDatasetsSnapshot = z.infer<typeof snapshotSchema>;

export function readGovernanceDatasetsSnapshot(): GovernanceDatasetsSnapshot {
  const path = resolve(
    process.cwd(),
    "docs/evidence/huggingface-governance-datasets-snapshot.json",
  );
  const parsed = snapshotSchema.safeParse(JSON.parse(readFileSync(path, "utf8")));
  if (!parsed.success) throw new Error("invalid governance datasets snapshot");
  return parsed.data;
}
