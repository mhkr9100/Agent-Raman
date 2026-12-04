// Test A: the binder's retrieval candidates (top 8, no model) for each need, on the built-in backend.
// Also records the binder's own no-model choice (its top-ranked candidate) and latency.
import { readFileSync, writeFileSync } from "node:fs";
import { bind } from "../../src/lib/binder";
import { localDb, localEmbed } from "../../src/lib/local/db";
import { localCatalog } from "../../src/lib/local/catalog";

type Item = { id: string; need: string; accept?: string[]; constraints?: Record<string, unknown>; proposed_names?: string[]; expect_status?: string[] };
const target = (slug: string) => slug.toLowerCase().replace("github.com/", "");
const hits = (slug: string, accept: string[]) => accept.some((a) => target(slug).includes(a));

async function main() {
  const binder = JSON.parse(readFileSync("evals/binder.json", "utf8")).items as Item[];
  const none = JSON.parse(readFileSync("evals/results-tests/none_needs.json", "utf8")).items as Item[];
  const cards = localCatalog().cards;
  const out = [];
  for (const item of [...binder, ...none.map((n) => ({ ...n, accept: [] as string[] }))]) {
    const accept = item.accept ?? [];
    const inCatalog = cards.filter((c) => hits(c.slug, accept)).map((c) => c.slug);
    const kindsOk = item.constraints?.kinds ? cards.filter((c) => (item.constraints!.kinds as string[]).includes(c.kind)).length : null;
    const t0 = performance.now();
    const r = await bind(item, { db: localDb(), embed: localEmbed, model: null });
    const ms = performance.now() - t0;
    out.push({
      id: item.id, need: item.need, accept, constraints: item.constraints ?? null, proposed_names: item.proposed_names ?? null,
      expect_none: accept.length === 0,
      accept_in_catalog: inCatalog.length, accept_in_catalog_examples: inCatalog.slice(0, 5), allowed_kind_count: kindsOk,
      binder_status: r.status, binder_ms: Math.round(ms * 10) / 10,
      candidates: r.candidates.map((c) => ({ slug: c.card.slug, name: c.card.name, kind: c.card.kind, description: c.card.description, score: c.score, accept_hit: hits(c.card.slug, accept), ineligible: c.ineligible })),
    });
  }
  writeFileSync("evals/results-tests/raw/test_a_candidates.json", JSON.stringify(out, null, 1));
  for (const o of out) console.log(`${o.id.padEnd(22)} inCat=${String(o.accept_in_catalog).padStart(4)} cands=${o.candidates.length} hitTop8=${o.candidates.some((c) => c.accept_hit)} top1=${o.candidates[0]?.slug ?? "-"}`);
}
main();
