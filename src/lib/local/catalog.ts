// The catalog bundled with the repo (catalog/sample.json), used when no database is configured.
// Built by `npm run build:catalog` from two openly licensed lists; see the README for what it covers.
// The file stores only non-empty fields; this module fills the rest so rows have the shape of binder_cards.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Card } from "../binder/types";

/** A stable UUID-shaped id from the slug, so ids do not change between builds. */
export function idOf(slug: string): string {
  const h = createHash("sha1").update(slug).digest("hex");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-5${h.slice(13, 16)}-8${h.slice(17, 20)}-${h.slice(20, 32)}`;
}

export type StoredItem = Partial<Card> & Pick<Card, "slug" | "kind" | "name">;
export interface SampleFile { built_on: string; sources: Record<string, number>; items: StoredItem[] }

/** Drops empty fields before the file is written. */
export function slim(card: Card): StoredItem {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(card)) {
    if (k === "id" || k === "verified_on") continue;
    if (v === null || v === false || v === 0) continue;
    if (Array.isArray(v) && !v.length) continue;
    if (typeof v === "object" && !Array.isArray(v) && !Object.keys(v as object).length) continue;
    out[k] = v;
  }
  return out as StoredItem;
}

function full(item: StoredItem, builtOn: string): Card {
  return {
    id: idOf(item.slug), description: null, publisher: null, official: false, homepage_url: null, repo_url: null, docs_url: null,
    categories: [], scope_tags: [], clients_supported: [], runtime_compat: [], install: null, auth: null, pricing: null,
    signals: null, quality: null, licence: null, tos_notes: null, verified_on: builtOn, curated_count: 0, source_count: 0,
    sources: [], co_usage: 0, ...item,
  };
}

export interface LocalCatalog { cards: Card[]; byId: Map<string, Card>; builtOn: string }

let cache: LocalCatalog | null = null;

export function localCatalog(): LocalCatalog {
  if (cache) return cache;
  const file = JSON.parse(readFileSync(join(process.cwd(), "catalog", "sample.json"), "utf8")) as SampleFile;
  const cards = file.items.map((i) => full(i, file.built_on));
  cache = { cards, byId: new Map(cards.map((c) => [c.id, c])), builtOn: file.built_on };
  return cache;
}
