// The built-in backend: used when no Supabase project is configured. It implements the small part of the
// Supabase client that this app calls (the calls in prism/store.ts, prism/engine.ts, prism/critic.ts,
// prism/agent-api.ts and binder/), over the bundled catalog and an in-memory store for runs.
// Limits, stated in the README: keyword search only (no embeddings, so the semantic, history and similar-run
// lists are empty), and runs live in the memory of one server process (gone on restart).
import { randomUUID } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Card } from "../binder/types";
import { localCatalog } from "./catalog";

type Row = Record<string, unknown>;
interface Reply { data: unknown; error: { message: string } | null; count?: number | null }

interface Store { run: Row[]; node: Row[]; binding: Row[] }
const g = globalThis as { __ramanLocalStore?: Store };
// On globalThis so the store survives module reloads of the dev server.
const store: Store = (g.__ramanLocalStore ??= { run: [], node: [], binding: [] });

const copy = <T>(v: T): T => (v === undefined ? v : (JSON.parse(JSON.stringify(v)) as T));
const DEFAULTS: Record<string, () => Row> = {
  run: () => ({ id: randomUUID(), created_at: new Date().toISOString(), status: "running", tokens_in: 0, tokens_out: 0, coverage: {}, assumptions: [], task_md: null, locked_until: null }),
  node: () => ({ id: randomUUID() }),
  binding: () => ({}),
};

function table(name: string): Row[] {
  if (name === "capability") return localCatalog().cards as unknown as Row[];
  if (name in store) return store[name as keyof Store];
  throw new Error(`the built-in backend has no table "${name}"`);
}

class Query implements PromiseLike<Reply> {
  private op: "select" | "insert" | "update" | "upsert" | "delete" = "select";
  private filters: ((r: Row) => boolean)[] = [];
  private payload: Row | Row[] | null = null;
  private cols = "*";
  private returning = false;
  private head = false;
  private max: number | null = null;
  private sort: { key: string; ascending: boolean } | null = null;
  private one: "single" | "maybe" | null = null;
  private conflict: string[] = ["id"];
  private ignoreDuplicates = false;

  constructor(private name: string) {}

  select(cols = "*", opts?: { count?: string; head?: boolean }) {
    this.cols = cols;
    if (this.op === "select") this.head = !!opts?.head; else this.returning = true;
    return this;
  }
  insert(rows: Row | Row[]) { this.op = "insert"; this.payload = rows; return this; }
  update(patch: Row) { this.op = "update"; this.payload = patch; return this; }
  upsert(rows: Row | Row[], opts?: { onConflict?: string; ignoreDuplicates?: boolean }) {
    this.op = "upsert"; this.payload = rows;
    if (opts?.onConflict) this.conflict = opts.onConflict.split(",").map((s) => s.trim());
    this.ignoreDuplicates = !!opts?.ignoreDuplicates;
    return this;
  }
  delete() { this.op = "delete"; return this; }
  eq(key: string, value: unknown) { this.filters.push((r) => r[key] === value); return this; }
  neq(key: string, value: unknown) { this.filters.push((r) => r[key] !== value); return this; }
  in(key: string, values: unknown[]) { const set = new Set(values); this.filters.push((r) => set.has(r[key])); return this; }
  limit(n: number) { this.max = n; return this; }
  order(key: string, opts?: { ascending?: boolean }) { this.sort = { key, ascending: opts?.ascending ?? true }; return this; }
  single() { this.one = "single"; return this; }
  maybeSingle() { this.one = "maybe"; return this; }

  then<A = Reply, B = never>(ok?: ((v: Reply) => A | PromiseLike<A>) | null, bad?: ((e: unknown) => B | PromiseLike<B>) | null): PromiseLike<A | B> {
    let reply: Reply;
    try { reply = this.run(); } catch (e) { reply = { data: null, error: { message: e instanceof Error ? e.message : String(e) } }; }
    return Promise.resolve(reply).then(ok, bad);
  }

  private pick(row: Row): Row {
    if (this.cols.trim() === "*") return copy(row);
    return Object.fromEntries(this.cols.split(",").map((c) => c.trim()).map((c) => [c, copy(row[c] ?? null)]));
  }

  private run(): Reply {
    const rows = table(this.name);
    const match = (r: Row) => this.filters.every((f) => f(r));
    let hit: Row[] = [];
    if (this.op === "select") {
      hit = rows.filter(match);
      const s = this.sort;
      if (s) hit = [...hit].sort((a, b) => (String(a[s.key]) < String(b[s.key]) ? -1 : 1) * (s.ascending ? 1 : -1));
    } else if (this.name === "capability") {
      throw new Error("the bundled catalog is read-only");
    } else if (this.op === "insert" || this.op === "upsert") {
      for (const given of [this.payload].flat() as Row[]) {
        const row = { ...DEFAULTS[this.name](), ...copy(given) };
        const old = this.op === "upsert" ? rows.findIndex((r) => this.conflict.every((k) => r[k] === row[k])) : -1;
        if (old >= 0 && this.ignoreDuplicates) continue;
        if (old >= 0) rows[old] = { ...rows[old], ...copy(given) }; else rows.push(row);
        hit.push(old >= 0 ? rows[old] : row);
      }
    } else if (this.op === "update") {
      hit = rows.filter(match);
      for (const r of hit) Object.assign(r, copy(this.payload as Row));
    } else {
      hit = rows.filter(match);
      const gone = new Set(hit);
      rows.splice(0, rows.length, ...rows.filter((r) => !gone.has(r)));
      if (this.name === "run") {
        // Same as the foreign keys in the SQL schema: a run takes its nodes and their bindings with it.
        const runs = new Set(hit.map((r) => r.id));
        const nodes = new Set(store.node.filter((n) => runs.has(n.run_id)).map((n) => n.id));
        store.node = store.node.filter((n) => !runs.has(n.run_id));
        store.binding = store.binding.filter((b) => !nodes.has(b.node_id));
      }
    }
    const count = hit.length;
    if (this.op !== "select" && !this.returning) return { data: null, error: null };
    if (this.head) return { data: null, error: null, count };
    if (this.max !== null) hit = hit.slice(0, this.max);
    if (this.one) {
      if (hit.length > 1 || (this.one === "single" && hit.length !== 1)) return { data: null, error: { message: `expected one row, found ${hit.length}` } };
      return { data: hit.length ? this.pick(hit[0]) : null, error: null, count };
    }
    return { data: hit.map((r) => this.pick(r)), error: null, count };
  }
}

// ── Search over the bundled catalog ──────────────────────────────────────────────────────────────────────

const STOP = new Set("a an and are as at be by can do does for from get has have how i in into is it its of on or so that the their then this to use using via want when which will with without you your".split(" "));
const words = (s: string) => s.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 1 && !STOP.has(w));
const stem = (w: string) => (w.length > 4 ? w.replace(/(ing|ies|es|s)$/, "") : w);

interface Doc { card: Card; name: Set<string>; body: Set<string> }
let index: { docs: Doc[]; df: Map<string, number> } | null = null;

function searchIndex() {
  if (index) return index;
  const df = new Map<string, number>();
  const docs = localCatalog().cards.map((card) => {
    const name = new Set(words(`${card.name} ${card.slug}`).map(stem));
    const body = new Set(words(`${card.description ?? ""} ${card.categories.join(" ")} ${card.scope_tags.join(" ")}`).map(stem));
    for (const w of new Set([...name, ...body])) df.set(w, (df.get(w) ?? 0) + 1);
    return { card, name, body };
  });
  return (index = { docs, df });
}

/** Ranked keyword match: rarer words weigh more, a hit in the name counts double. Any word may match. */
function keyword(query: string, kinds: string[] | null, limit: number): { id: string; rank: number }[] {
  const { docs, df } = searchIndex();
  const terms = [...new Set(words(query).map(stem))].filter((t) => df.has(t));
  if (!terms.length) return [];
  const weight = new Map(terms.map((t) => [t, Math.log(1 + docs.length / (df.get(t) ?? 1))]));
  const total = [...weight.values()].reduce((a, b) => a + b, 0);
  const scored: { id: string; score: number }[] = [];
  for (const d of docs) {
    if (kinds && !kinds.includes(d.card.kind)) continue;
    let score = 0;
    for (const t of terms) score += (d.name.has(t) ? 2 : d.body.has(t) ? 1 : 0) * weight.get(t)!;
    // A match must carry a real share of the query, or one common word would list half the catalog.
    if (score >= 0.34 * total) scored.push({ id: d.card.id, score });
  }
  return scored.sort((a, b) => b.score - a.score).slice(0, limit).map((s, i) => ({ id: s.id, rank: i + 1 }));
}

function exact(names: string[], limit: number) {
  const out: { id: string; rank: number; proposed: string; how: string }[] = [];
  const seen = new Set<string>();
  for (const proposed of names) {
    const n = proposed.toLowerCase();
    for (const c of localCatalog().cards) {
      const how = c.name.toLowerCase() === n ? "name" : c.slug.endsWith(`/${n}`) || c.slug.endsWith(`:${n}`) ? "slug" : null;
      if (how && !seen.has(c.id) && seen.add(c.id)) out.push({ id: c.id, rank: out.length + 1, proposed, how });
    }
  }
  return out.slice(0, limit);
}

type Args = Record<string, unknown>;
const RPC: Record<string, (a: Args) => unknown> = {
  binder_keyword: (a) => keyword(String(a.p_query ?? ""), (a.p_kinds as string[] | null) ?? null, Number(a.p_limit ?? 40)),
  binder_exact: (a) => exact((a.p_names as string[]) ?? [], Number(a.p_limit ?? 20)),
  binder_cards: (a) => ((a.p_ids as string[]) ?? []).map((id) => localCatalog().byId.get(id)).filter(Boolean).map(copy),
  // No embeddings in the built-in backend: these lists are empty, never wrong.
  binder_semantic: () => [],
  binder_history: () => [],
  similar_runs: () => [],
  bump_co_usage: () => null,
  claim_run: (a) => {
    const run = store.run.find((r) => r.id === a.p_run);
    const now = Date.now();
    if (!run || run.status !== "running" || (run.locked_until && Date.parse(String(run.locked_until)) > now)) return false;
    run.locked_until = new Date(now + Number(a.p_seconds) * 1000).toISOString();
    return true;
  },
  release_run: (a) => { const run = store.run.find((r) => r.id === a.p_run); if (run) run.locked_until = null; return null; },
};

const client = {
  from: (name: string) => new Query(name),
  rpc: async (fn: string, args: Args = {}): Promise<Reply> => {
    try {
      if (!(fn in RPC)) throw new Error(`the built-in backend has no function "${fn}"`);
      return { data: RPC[fn](args), error: null };
    } catch (e) {
      return { data: null, error: { message: e instanceof Error ? e.message : String(e) } };
    }
  },
};

/** The built-in backend, typed as the client the rest of the code expects. Only the calls listed above work. */
export const localDb = (): SupabaseClient => client as unknown as SupabaseClient;

/** Placeholder vectors: the built-in backend does not rank by meaning, so every vector is zero. */
export const localEmbed = async (texts: string[]): Promise<number[][]> => texts.map(() => new Array<number>(384).fill(0));
