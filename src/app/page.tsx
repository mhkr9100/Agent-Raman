import Link from "next/link";
import { EXAMPLE_URL, hostedPlanner, REPO_URL } from "@/lib/hosted";

// The homepage: what AgentRamaN is, who it is for, how it works, and where it stands. The tool itself is /plan.
// Every claim here restates the repo: README.md, src/lib/prism/guide.ts, src/app/docs/page.tsx, evals/ab/RESULTS.md.
// Catalog counts: `select kind, count(*) from capability group by kind`, verified_on 2026-11-10.

const STEPS = [
  { n: "01", title: "Read the request", text: "Your words become pass/fail acceptance criteria, each tied to the exact phrase it came from. At most three questions go back to you: the ones only you can answer." },
  { n: "02", title: "Scatter it into needs", text: "The task is split until one tool, one piece of agent work or one human action covers each need. Twelve categories are walked, from tools and credentials to licensing and freshness, so nothing is skipped silently." },
  { n: "03", title: "Bind each need to a real tool", text: "Code, not the model, looks each need up in the catalog and checks that the item can run where the step runs, for the agent you chose. When nothing fits, the need is marked build, human or unresolved." },
  { n: "04", title: "Check, then write the file", text: "Gates catch criteria that land in no step, tools that are not in the catalog and steps without a check. Then one task.md is written. AgentRamaN stops there." },
];

const SECTIONS = [
  ["Confirm before starting", "the questions only you can answer, with the default assumed for each"],
  ["Assumptions", "everything that was assumed, so nothing is decided behind your back"],
  ["System prompt and environment", "the agent's role and the variable names it needs. Names only, never values"],
  ["Capabilities", "the tools picked from the catalog, where each comes from and how to install it"],
  ["Runbook", "the steps in order, with the points where the agent must stop and ask"],
  ["Checks", "how to tell that each step, and the whole task, worked"],
  ["Constraints", "what the agent must not do"],
  ["Open questions", "what could not be resolved, and who owns each item"],
];

const RAYS = [
  { y: 70, color: "var(--laser)", label: "a catalog tool covers it", end: 560 },
  { y: 120, color: "var(--laser)", label: "", end: 560 },
  { y: 170, color: "var(--stokes)", label: "the agent builds it", end: 560 },
  { y: 220, color: "var(--person)", label: "needs a person", end: 560 },
  { y: 270, color: "var(--gap)", label: "unresolved, and the file says so", end: 400 },
];

// The main action: the planner when this deployment has its catalog, otherwise a worked example on GitHub.
function Primary({ className = "btn btn-primary" }: { className?: string }) {
  return hostedPlanner
    ? <Link href="/plan" className={className}>Plan a task</Link>
    : <a href={EXAMPLE_URL} className={className}>See an example task.md</a>;
}

function Prism() {
  return (
    <svg viewBox="0 0 600 340" role="img" aria-labelledby="prism-title" className="h-auto w-full">
      <title id="prism-title">One request enters a prism and leaves as one ray per need: green for a catalog tool, amber for work the agent builds, blue for a person, red and cut short for unresolved.</title>
      <line x1="0" y1="170" x2="232" y2="170" stroke="var(--laser)" strokeWidth="3" strokeLinecap="round" />
      {RAYS.map((r) => (
        <line key={r.y} x1="262" y1="170" x2={r.end} y2={r.y} stroke={r.color} strokeWidth="2" strokeLinecap="round" opacity="0.9" />
      ))}
      <polygon points="250,95 310,225 190,225" fill="var(--panel)" stroke="var(--muted)" strokeWidth="1.5" strokeLinejoin="round" />
      <text className="hidden sm:block" x="4" y="156" fill="var(--muted)" fontSize="12" fontFamily="var(--font-geist-mono), monospace">your request</text>
      {RAYS.filter((r) => r.label).map((r) => (
        <text className="hidden sm:block" key={r.y} x={r.end + 6} y={r.y + 4} fill={r.color} fontSize="11" fontFamily="var(--font-geist-mono), monospace" textAnchor="end" dy={r.y < 170 ? -10 : 16} dx={-6}>{r.label}</text>
      ))}
    </svg>
  );
}

export default function Home() {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 pb-24 sm:px-7">
      <header className="flex items-center justify-between py-5">
        <Link href="/" className="font-display text-2xl leading-none tracking-tight sm:text-3xl">Agent<span className="text-laser">RamaN</span></Link>
        <nav aria-label="Main" className="flex items-center gap-5 text-sm text-muted">
          <Link href="/docs" className="hover:text-text">Docs</Link>
          <Primary className="btn btn-primary px-3 py-1.5" />
        </nav>
      </header>

      <main>
        <section className="grid items-center gap-8 pt-10 sm:pt-16 lg:grid-cols-[1.05fr_1fr]">
          <div>
            <p className="label">A personal project · a planner for AI agents</p>
            <h1 className="mt-3 font-display text-5xl leading-[1.02] tracking-tight sm:text-6xl">
              Spec tools tell your agent what to build. This tells it what to build <span className="text-laser">with</span>.
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted">
              Describe a task. AgentRamaN splits it into every need hidden inside it, binds each need to a real MCP server, skill,
              plugin or model from its own crawled catalog, and writes one <strong className="font-medium text-text">task.md</strong> for
              Claude Code, Codex, ChatGPT or Cursor. It never runs the task.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Primary />
              <Link href="/docs" className="btn btn-quiet">Read the docs</Link>
            </div>
            <p className="mt-4 text-sm text-faint">
              {hostedPlanner
                ? "Free and non-commercial. You bring your own model key; it is sent per request and never stored."
                : "The planner is not hosted on this site. It runs locally from the source, with your own model key."}
            </p>
          </div>
          <div>
            <Prism />
            <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[11px] sm:hidden">
              {RAYS.filter((r) => r.label).map((r) => <li key={r.y} style={{ color: r.color }}>{r.label}</li>)}
            </ul>
          </div>
        </section>

        <section aria-labelledby="who" className="pt-20">
          <p className="label">Who it is for</p>
          <h2 id="who" className="mt-2 font-display text-3xl leading-tight sm:text-4xl">People who hand real work to a coding agent</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            {[
              ["You know the outcome, not the toolchain", "You can say what done looks like. You do not want to search registries for which MCP server or skill actually covers each part."],
              ["You have been burned by invented tools", "Only items that exist in the catalog are named. A missing tool is a valid result, written down as build, human or unresolved."],
              ["You want to read the plan before it runs", "Decisions, assumptions, credentials by name, side effects and a pass/fail check per step are on the page before any step starts."],
            ].map(([t, d]) => (
              <div key={t} className="rounded-xl border border-rule bg-panel p-5">
                <h3 className="font-medium">{t}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{d}</p>
              </div>
            ))}
          </div>
        </section>

        <section aria-labelledby="how" className="pt-20">
          <p className="label">How it works</p>
          <h2 id="how" className="mt-2 font-display text-3xl leading-tight sm:text-4xl">One beam in, one ray per need out</h2>
          <ol className="mt-6 grid gap-x-8 sm:grid-cols-2">
            {STEPS.map((s) => (
              <li key={s.n} className="border-t border-rule py-5">
                <p className="font-mono text-xs text-faint">{s.n}</p>
                <h3 className="mt-1 font-medium">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{s.text}</p>
              </li>
            ))}
          </ol>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
            The model proposes; code decides. Tool rows in the file are written by the binder from catalog data, never by the model.
          </p>
        </section>

        <section aria-labelledby="file" className="pt-20">
          <p className="label">What you get</p>
          <h2 id="file" className="mt-2 font-display text-3xl leading-tight sm:text-4xl">One plain Markdown file</h2>
          <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_1fr]">
            <ul className="flex flex-col">
              {SECTIONS.map(([t, d]) => (
                <li key={t} className="border-t border-rule py-3 text-sm leading-relaxed last:border-b">
                  <strong className="font-medium text-text">{t}</strong><span className="text-muted">: {d}.</span>
                </li>
              ))}
            </ul>
            <div className="self-start rounded-xl border border-rule bg-panel p-5">
              <p className="label">The catalog behind it</p>
              <dl className="mt-4 grid grid-cols-2 gap-4">
                {[["72,000", "skills"], ["62,000", "MCP servers"], ["9,000", "models"], ["300", "plugins"]].map(([n, k]) => (
                  <div key={k}>
                    <dt className="font-display text-4xl leading-none">{n}</dt>
                    <dd className="mt-1 text-sm text-muted">{k}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-4 text-sm leading-relaxed text-muted">
                Approximate counts on 10 November 2026, crawled from public registries. The crawler is paused, so newer items are missing. An entry is not a recommendation: nobody here
                has run, hosted or vetted the listed items. Read an install line before you run it.
              </p>
            </div>
          </div>
        </section>

        <section aria-labelledby="status" className="pt-20">
          <p className="label">Where it stands</p>
          <h2 id="status" className="mt-2 font-display text-3xl leading-tight sm:text-4xl">What it is, and what it is not</h2>
          <ul className="mt-5 flex max-w-3xl list-disc flex-col gap-2 pl-5 leading-relaxed text-muted">
            <li>This is a personal project, not a product or a company. It plans one agent&apos;s task at a time.</li>
            <li>
              In the project&apos;s own with/without test on 10 November 2026, plans that agents wrote through AgentRamaN&apos;s MCP path scored lower
              than plans the same models wrote alone. So the MCP server, HTTP API and skill are built but kept closed. The test judged the plan as a document; it did not run the plans.
            </li>
            <li>No licence has been chosen yet. Until one is, all rights are reserved.</li>
          </ul>
        </section>

        <section className="mt-20 rounded-2xl border border-rule bg-panel px-6 py-10 text-center">
          <h2 className="font-display text-3xl leading-tight sm:text-4xl">Describe the task. Get the file.</h2>
          <p className="mx-auto mt-3 max-w-xl text-muted">
            {hostedPlanner
              ? "Pick your agent, add your model key, and watch the request scatter into needs."
              : "The build plan of this project was written in the same layout. It is the quickest way to see what a task file looks like."}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Primary />
            <a href={REPO_URL} className="btn btn-quiet">View the source</a>
          </div>
        </section>
      </main>

      <footer className="mt-12 flex flex-wrap justify-between gap-2 border-t border-rule pt-5 text-sm text-faint">
        <span>A personal project by <a href="https://github.com/mhkr9100" className="hover:text-text">mhkr9100</a>. AgentRamaN plans the task; your agent does the work.</span>
        <span><Link href="/docs" className="hover:text-text">Documentation</Link></span>
      </footer>
    </div>
  );
}
