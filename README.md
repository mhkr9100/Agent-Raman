# AgentRamaN

A planner for AI coding agents. You describe a task; AgentRamaN splits it into the separate things the task
needs, matches each one to a real tool from its own catalog (MCP servers, skills, plugins, models), and writes
one `task.md` you hand to Claude Code, Codex, ChatGPT or Cursor. It plans the task and never runs it.

A personal project. Site: https://agent-raman.vercel.app

## What it does

- Turns your request into pass/fail acceptance criteria, each tied to the words it came from.
- Splits the task into needs and looks each one up in a catalog crawled from public registries.
- Names only tools that exist in that catalog. When nothing fits, the need is marked as something the agent
  builds, something a person does, or unresolved.
- Writes one Markdown file: decisions to confirm, assumptions, capabilities with install lines, a runbook, a
  check per step, constraints and open questions.

An example in this layout: [`docs/RAMAN-TASK.md`](docs/RAMAN-TASK.md), the build plan of this project.

## Run it locally

Needs Node 22 or newer and a Supabase project with the migrations in `supabase/migrations/` applied.

```bash
npm install
cp .env.example .env.local   # fill in the Supabase values
npm run dev
```

Open http://localhost:3000, add your own model key (Anthropic, OpenAI, Google, OpenRouter or any
OpenAI-compatible endpoint) and describe a task. The key is sent with each request and never stored.

Checks: `npm run lint`, `npm run build`, `npm run test:engine`, `npm run test:agent`.
Catalog crawler: `npm run crawl -- <source|all> [--dry-run] [--limit N]`.

## How it is built

- **Web app and API:** Next.js (App Router) on Vercel, in `src/app/`.
- **Planner:** `src/lib/prism/` (the engine and the `task.md` renderer) and `src/lib/binder/` (catalog search and
  matching). The model proposes; code decides what goes into the file.
- **Catalog:** Supabase Postgres with pgvector and full-text search; `gte-small` embeddings.
- **Crawler:** `crawler/`, one adapter per public registry.
- **Method:** [`docs/FRAMEWORK.md`](docs/FRAMEWORK.md).

## Status

- The web app, the planner, the catalog and the crawler are built. The hosted site is the project page; the
  planner itself runs locally, because the site has no database attached.
- The catalog was last counted on 10 November 2026 (about 72,000 skills, 62,000 MCP servers, 9,000 models and
  300 plugins). The daily crawl is switched off.
- An MCP server and a skill for calling the planner from inside an agent are also in the repo
  (`src/app/api/mcp`, `skills/agent-raman`). They are not published: in the project's own with/without test
  ([`evals/ab/RESULTS.md`](evals/ab/RESULTS.md)) plans written through them scored lower than plans the same
  models wrote alone.
- Known gaps: [`docs/BACKLOG.md`](docs/BACKLOG.md).

## Earlier versions

Two earlier, separate codebases are kept as branches and are not maintained.

| Branch | What it was | Active |
|---|---|---|
| [`gen-1-web-beta`](https://github.com/mhkr9100/Agent-Raman/tree/gen-1-web-beta) | RamN AI (Beta): a web app for arranging several AI agents into workspaces | Feb to Mar 2026 |
| [`gen-2-desktop`](https://github.com/mhkr9100/Agent-Raman/tree/gen-2-desktop) | Raman AI: an Electron desktop workspace with local storage and a local model runtime | Mar to Oct 2026 |

## Licence

No licence has been chosen. All rights are reserved.
