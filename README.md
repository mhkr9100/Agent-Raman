# AgentRamaN

A planner for AI coding agents. You describe a task; AgentRamaN splits it into the separate things the task
needs, matches each one to a real tool from a catalog (MCP servers, plugins, skills, models), and writes one
`task.md` you hand to Claude Code, Codex, ChatGPT or Cursor. It plans the task and never runs it.

## Quick start

Needs Node 22 or newer. No accounts and no database are required.

```bash
git clone https://github.com/mhkr9100/Agent-Raman.git
cd Agent-Raman
npm install
npm run dev
```

Open http://localhost:3000, choose **Plan a task**, add a model key and describe your task. The key is sent with
each request and is never stored. To try it without a key, run `npm run mock:llm` in a second terminal: pick
"OpenAI-compatible", base URL `http://127.0.0.1:4010/v1`, any model id and any key of 8 or more characters, and
paste the request it prints. Replies are scripted for that request.

## What it does

- Turns your request into pass/fail acceptance criteria, each tied to the words it came from.
- Splits the task into needs and looks each one up in the catalog.
- Names only tools that exist in the catalog. When nothing fits, the need is marked as something the agent
  builds, something a person does, or unresolved.
- Writes one Markdown file: decisions to confirm, assumptions, capabilities with install lines, a runbook, a
  check per step, constraints and open questions.

An example in this layout: [`docs/RAMAN-TASK.md`](docs/RAMAN-TASK.md), the build plan of this project.

## Configuration

Everything is optional; see [`.env.example`](.env.example).

**Model.** Chosen in the browser: Anthropic, OpenAI, Google, OpenRouter, or any OpenAI-compatible endpoint
(for example a local model server). Providers are listed in `src/lib/llm.ts`.

**Backend.** Two are supported:

| | Built-in (default) | Your own Supabase project |
|---|---|---|
| Setup | none | set `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` |
| Catalog | `catalog/sample.json`: about 5,000 MCP servers and 300 plugins | whatever you crawl |
| Search | ranked keyword match | keyword plus meaning (embeddings), history of past runs |
| Runs | in memory, gone when the server stops | stored |

To use Supabase: create a project, apply the SQL in `supabase/migrations/` in order, deploy the
`supabase/functions/embed` function, put the two variables in `.env.local`, then fill the catalog with
`npm run crawl -- all`.

**Hosting.** Optional. It is a standard Next.js app and runs anywhere Node runs. On a serverless host use the
Supabase backend, because the built-in one keeps runs in the memory of a single process.

## Extend it

- **Rebuild the bundled catalog:** `npm run build:catalog`. Sources are listed at the top of
  `scripts/build-sample-catalog.ts`; add an adapter there to bundle more.
- **Add a catalog source:** one file in `crawler/sources/` that implements `SourceAdapter` (`crawler/types.ts`),
  registered in `crawler/sources/index.ts`. Test it without a database:
  `npx tsx crawler/try-adapter.ts crawler/sources/<file>.ts 300`.
- **Add a model provider:** `src/lib/llm.ts`.
- **Change the method:** the planner is in `src/lib/prism/`, the matching in `src/lib/binder/`; the method is
  described in [`docs/FRAMEWORK.md`](docs/FRAMEWORK.md).
- **Call it from an agent:** an MCP server at `/api/mcp`, an HTTP API at `/api/v1` and a skill in
  `skills/agent-raman`.

Checks: `npm run lint`, `npm run build`, `npm run test:engine`, `npm run test:agent`. Both tests run on the
built-in backend with no setup.

## Limitations

- The bundled catalog comes from two lists, the Claude plugin marketplace and awesome-mcp-servers. It has no
  skills and no models, and it is as old as its `built_on` date.
- Built-in search is by keyword only, so a need phrased very differently from a tool's description can be missed.
- An entry in the catalog is not a recommendation. Nobody has run or vetted the listed tools; read an install
  line before you run it.
- It plans one agent's task at a time, and nothing in the file has been executed.
- The agent path (MCP server, HTTP API, skill) is experimental: in a with/without test
  ([`evals/ab/RESULTS.md`](evals/ab/RESULTS.md)) plans written through it scored lower than plans the same
  models wrote alone.
- Known gaps: [`docs/BACKLOG.md`](docs/BACKLOG.md).

## Earlier versions

Two earlier, separate codebases are kept as branches and are not maintained:
[`gen-1-web-beta`](https://github.com/mhkr9100/Agent-Raman/tree/gen-1-web-beta) (a web app for arranging several
AI agents into workspaces) and [`gen-2-desktop`](https://github.com/mhkr9100/Agent-Raman/tree/gen-2-desktop) (an
Electron desktop workspace).

## Licence

MIT, see [`LICENSE`](LICENSE). That covers the code. The entries in `catalog/sample.json` are third-party data,
built from [anthropics/claude-plugins-official](https://github.com/anthropics/claude-plugins-official)
(Apache-2.0) and [punkpeye/awesome-mcp-servers](https://github.com/punkpeye/awesome-mcp-servers) (MIT), and stay
under their authors' terms.
