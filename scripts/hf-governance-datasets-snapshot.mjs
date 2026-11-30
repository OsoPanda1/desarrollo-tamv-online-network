/**
 * Governance dataset discovery snapshot.
 *
 * Reads five fixed public Hugging Face dataset-listing pages (p=3..7,
 * sort=trending, search=governance) and joins them with public repository
 * metadata from the Hub API. Development-time only: the committed artifact is
 * served locally at runtime, with no network call, token, dataset row download,
 * weight, embedding, inference output or verification claim.
 */

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const OUTPUT = resolve(
  HERE,
  "../docs/evidence/huggingface-governance-datasets-snapshot.json",
);
const SEARCH = "governance";
const SORT = "trending";
const PAGES = [3, 4, 5, 6, 7];
const API_URL = `https://huggingface.co/api/datasets?search=${SEARCH}&limit=200`;
const LIST_URL = (page) =>
  `https://huggingface.co/datasets?p=${page}&sort=${SORT}&search=${SEARCH}`;
const MAX_ENTRIES = 63;
const TIMEOUT_MS = 20_000;
const SAFE_ID = /^(?!\.)[A-Za-z0-9_-][A-Za-z0-9._-]*\/(?!\.)[A-Za-z0-9_-][A-Za-z0-9._-]*$/;
const SAFE_TAG = /^(?:language|license|format|task_categories):[A-Za-z0-9._-]{1,40}$/;
const SURFACES = new Set(["viewer", "preview", "listing"]);

async function get(url) {
  const response = await fetch(url, {
    redirect: "follow",
    signal: AbortSignal.timeout(TIMEOUT_MS),
    headers: { Accept: "application/json, text/html" },
  });
  if (!response.ok) throw new Error(`Hugging Face request failed: ${url}`);
  return response.text();
}

function isoDate(value) {
  if (typeof value !== "string") return null;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString();
}

function boundedInteger(value, max) {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0 && value <= max
    ? value
    : 0;
}

function boundedLabel(value, max = 40) {
  return typeof value === "string" && value.trim().length > 0
    ? value.trim().slice(0, max)
    : null;
}

function plainText(html) {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/&[a-zA-Z]+;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Extract dataset ids and their listing order from one fixed public page. */
export function parseListingPage(html) {
  const matches = [...html.matchAll(/href="\/datasets\/([^"?#]+)"/g)];
  const firstOccurrences = [];
  const seen = new Set();
  for (const match of matches) {
    if (!seen.has(match[1])) {
      seen.add(match[1]);
      firstOccurrences.push({ id: match[1], start: match.index });
    }
  }

  return firstOccurrences.map((entry, index) => {
    const end = firstOccurrences[index + 1]?.start ?? html.length;
    const label = plainText(html.slice(entry.start, end));
    const surface = label.includes(" Viewer ")
      ? "viewer"
      : label.includes(" Preview ")
        ? "preview"
        : "listing";
    const updated = /Updated\s+([^•]+?)(?:\s+•|$)/.exec(label);
    return {
      id: entry.id,
      rank: index + 1,
      surface,
      updated_label: boundedLabel(updated?.[1]),
    };
  });
}

/** Keep only bounded public fields; never copy descriptions or credentials. */
export function normalizeGovernanceEntry(listing, metadata) {
  if (!SAFE_ID.test(listing.id)) throw new Error("unsafe dataset id in listing");
  if (!SURFACES.has(listing.surface)) throw new Error("unsafe listing surface");
  if (!metadata || typeof metadata !== "object") {
    throw new Error(`missing Hub API metadata for ${listing.id}`);
  }

  const createdRaw = metadata.created_at ?? metadata.createdAt;
  const modifiedRaw = metadata.last_modified ?? metadata.lastModified ?? createdRaw;
  const createdAt = isoDate(createdRaw);
  const lastModified = isoDate(modifiedRaw);
  if (!createdAt || !lastModified) throw new Error(`invalid dates for ${listing.id}`);

  const tags = Array.isArray(metadata.tags)
    ? metadata.tags
        .filter((tag) => typeof tag === "string" && SAFE_TAG.test(tag))
        .slice(0, 10)
    : [];

  const entry = {
    id: listing.id,
    author: listing.id.split("/")[0],
    url: `https://huggingface.co/datasets/${listing.id}`,
    page: listing.page,
    rank: listing.rank,
    surface: listing.surface,
    updated_label: listing.updated_label,
    created_at: createdAt,
    last_modified: lastModified,
    downloads: boundedInteger(metadata.downloads, 1_000_000_000),
    likes: boundedInteger(metadata.likes, 10_000_000),
    access: metadata.gated ? "gated-manual" : "public",
    tags,
  };

  if (typeof metadata.sha === "string" && /^[a-f0-9]{40}$/.test(metadata.sha)) {
    entry.sha = metadata.sha;
  }
  return entry;
}

export async function buildGovernanceSnapshot() {
  const metadata = JSON.parse(await get(API_URL));
  if (!Array.isArray(metadata)) throw new Error("Hub API must return an array");
  const byId = new Map(
    metadata
      .filter((item) => item && typeof item.id === "string")
      .map((item) => [item.id, item]),
  );

  const pages = [];
  const entries = [];
  for (const page of PAGES) {
    const url = LIST_URL(page);
    const listings = parseListingPage(await get(url)).map((listing) => ({
      ...listing,
      page,
    }));
    pages.push({ p: page, url, count: listings.length });
    for (const listing of listings) {
      entries.push(normalizeGovernanceEntry(listing, byId.get(listing.id)));
    }
  }

  if (entries.length === 0 || entries.length > MAX_ENTRIES) {
    throw new Error("unexpected number of governance dataset entries");
  }

  return {
    schema: "tamv-hf-governance-datasets/v1",
    generated_at: new Date().toISOString(),
    source:
      "Hugging Face public dataset listing pages p=3..7 (sort=trending, search=governance) joined with public Hub repository metadata",
    search: {
      query: SEARCH,
      sort: SORT,
      total_reported: metadata.length,
    },
    pages,
    limits: {
      scope: "Public dataset listing metadata only",
      excluded: [
        "dataset rows",
        "tokens",
        "private repositories",
        "model weights",
        "inference output",
        "descriptions",
        "external verification claims",
      ],
      max_entries: MAX_ENTRIES,
      gated_handling:
        "One gated-manual repository is retained as labelled discovery metadata; no contents were fetched",
    },
    entries,
  };
}

function isEntrypoint() {
  return process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
}

if (isEntrypoint()) {
  const snapshot = await buildGovernanceSnapshot();
  mkdirSync(dirname(OUTPUT), { recursive: true });
  writeFileSync(OUTPUT, `${JSON.stringify(snapshot, null, 2)}\n`, "utf8");
  console.log(`Wrote ${OUTPUT}`);
  console.log(
    `entries=${snapshot.entries.length} pages=${snapshot.pages.map((page) => page.count).join(",")}`,
  );
}
