import type { Metadata } from "next";
import Link from "next/link";
import { EXAMPLE_URL, plannerAvailable, REPO_URL } from "@/lib/hosted";
import Stage from "../ui/stage";

export const metadata: Metadata = {
  title: "Plan a task · AgentRamaN",
  description: "Describe a task for your AI agent and get one task.md back.",
};

// Shown on a serverless host without a database (lib/hosted.ts): the planner cannot run there, so say so.
function Offline() {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-xl flex-col justify-center px-5 py-16">
      <Link href="/" className="font-display text-3xl leading-none tracking-tight">Agent<span className="text-laser">RamaN</span></Link>
      <h1 className="mt-10 font-display text-4xl leading-tight">The planner needs a database here</h1>
      <p className="mt-4 leading-relaxed text-muted">
        On a serverless host every request may reach a different process, so runs cannot be kept in memory. Set the two
        Supabase variables named in the README to use a database, or run the app on your own machine, where it works
        without one.
      </p>
      <div className="mt-7 flex flex-wrap gap-3">
        <a href={EXAMPLE_URL} className="btn btn-primary">Read an example task.md</a>
        <a href={`${REPO_URL}#quick-start`} className="btn btn-quiet">Quick start</a>
        <Link href="/docs" className="btn btn-quiet">Documentation</Link>
      </div>
    </div>
  );
}

// The tool is one screen: the name, two links, and the prism with its prompt box.
export default function Plan() {
  if (!plannerAvailable) return <Offline />;
  return (
    <div className="relative h-dvh overflow-hidden">
      <header className="pointer-events-none fixed inset-x-0 top-0 z-20 grid grid-cols-[1fr_auto_1fr] items-center gap-3 px-5 py-4 sm:px-7">
        <span />
        <h1 className="pointer-events-auto text-center font-display text-3xl leading-none tracking-tight sm:text-4xl">
          <Link href="/" aria-label="AgentRamaN home">Agent<span className="text-laser">RamaN</span></Link>
        </h1>
        <nav aria-label="Main" className="pointer-events-auto justify-self-end text-sm text-muted">
          <Link href="/docs" aria-label="Documentation" className="hover:text-text"><span className="sm:hidden">Docs</span><span className="hidden sm:inline">Documentation</span></Link>
        </nav>
      </header>
      <main>
        <Stage />
      </main>
    </div>
  );
}
