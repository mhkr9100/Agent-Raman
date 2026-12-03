// Builds catalog/sample.json: the small catalog bundled with the repo, used when no database is configured.
//   npm run build:catalog
// It runs two of the crawler's own adapters, without a database, and keeps only what the binder reads (the
// columns of binder_cards). Sources, chosen because their licences allow redistribution:
//   - anthropics/claude-plugins-official marketplace.json (Apache-2.0)
//   - punkpeye/awesome-mcp-servers README (MIT)
// Catalog text is third-party data: it is stored, never followed.
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { invalid } from "../crawler/run";
import { awesomeMcp } from "../crawler/sources/awesome-mcp";
import { claudeMarketplace } from "../crawler/sources/claude-marketplace";
import type { SourceAdapter, SourceRecord } from "../crawler/types";
import type { Card } from "../src/lib/binder/types";
import { idOf, slim, type SampleFile } from "../src/lib/local/catalog";

const LIMIT = 20_000;
const clip = (s: string | null | undefined, n: number) => (s ? (s.length > n ? `${s.slice(0, n - 1)}…` : s) : null);

async function records(adapter: SourceAdapter): Promise<SourceRecord[]> {
  const out: SourceRecord[] = [];
  for await (const batch of adapter.fetch({ cursor: null, limit: LIMIT, log: (m) => console.log(`[${adapter.name}] ${m}`) })) out.push(...batch);
  return out.filter((r) => !invalid(r) && (r.status ?? "active") === "active");
}

async function main() {
  const today = new Date().toISOString().slice(0, 10);
  const cards = new Map<string, Card>();
  const counts: Record<string, number> = {};
  for (const adapter of [claudeMarketplace, awesomeMcp]) {
    const rows = await records(adapter);
    counts[adapter.name] = rows.length;
    for (const r of rows) {
      const have = cards.get(r.slug);
      if (have) {
        // The same item listed by both sources: one row, two sources.
        if (!have.sources.includes(adapter.name)) {
          have.sources.push(adapter.name);
          have.source_count++;
          if (adapter.curated) have.curated_count++;
        }
        continue;
      }
      cards.set(r.slug, {
        id: idOf(r.slug), slug: r.slug, kind: r.kind, name: clip(r.name, 120)!, description: clip(r.description, 300),
        publisher: r.publisher ?? null, official: !!r.official,
        homepage_url: r.homepage_url ?? null, repo_url: r.repo_url ?? null, docs_url: r.docs_url ?? null,
        categories: r.categories ?? [], scope_tags: r.scope_tags ?? [],
        clients_supported: r.clients_supported ?? [], runtime_compat: r.runtime_compat ?? [],
        install: (r.install as Record<string, string>) ?? null, auth: r.auth ?? null, pricing: r.pricing ?? null,
        signals: null, quality: r.quality ?? null, licence: r.licence ?? null, tos_notes: r.tos_notes ?? null,
        verified_on: today, curated_count: adapter.curated ? 1 : 0, source_count: 1, sources: [adapter.name], co_usage: 0,
      });
    }
  }
  const items = [...cards.values()].sort((a, b) => a.slug.localeCompare(b.slug)).map(slim);
  const out: SampleFile = { built_on: today, sources: counts, items };
  // One item per line, so a rebuild gives a readable diff.
  const body = `{"built_on":${JSON.stringify(today)},"sources":${JSON.stringify(counts)},"items":[\n${items.map((i) => JSON.stringify(i)).join(",\n")}\n]}\n`;
  JSON.parse(body) as typeof out;
  writeFileSync(join(__dirname, "..", "catalog", "sample.json"), body);
  console.log(`${items.length} items → catalog/sample.json`, counts);
}

main().catch((e) => { console.error(e); process.exit(1); });
