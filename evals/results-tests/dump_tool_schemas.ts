// Dumps the agent path's tool input schemas (zod → JSON Schema) and the MCP tool descriptions, so the R arm
// offers Sonnet exactly the tools an MCP client would see. The calls themselves go to the local /api/v1.
import { writeFileSync } from "node:fs";
import { z } from "zod";
import { findSchema, getSchema, planSchema } from "../../src/lib/prism/agent-api";
const tools = [
  { name: "raman_find", description: "Finds catalog items (MCP servers, skills, plugins, models) that may cover a need. Up to 5 needs per call. Returns candidates with install lines, the credential names they declare, and why an item cannot be used under the given executor or runtime. A candidate is not coverage: you decide whether it covers the whole need.", input_schema: z.toJSONSchema(findSchema) },
  { name: "raman_get", description: "Returns the full catalog rows for up to 20 ids or slugs from raman_find (longer description, all install lines, sources, licence).", input_schema: z.toJSONSchema(getSchema) },
  { name: "raman_check", description: "Runs AgentRamaN's code gates on a plan (format: raman_guide). Verifies every catalog id, refuses items that cannot run where the step runs, and lists untraced criteria, empty categories and steps without a check. Returns problems to fix and warnings. Stores nothing.", input_schema: z.toJSONSchema(planSchema) },
  { name: "raman_render", description: "Renders the task.md for a plan. Call after raman_check reports no problems; remaining problems are returned and shown inside the file. Give the file to the user unchanged. Stores nothing.", input_schema: z.toJSONSchema(planSchema) },
];
for (const t of tools) delete (t.input_schema as Record<string, unknown>)["$schema"];
writeFileSync("evals/results-tests/raw/raman_tools.json", JSON.stringify(tools, null, 1));
console.log(tools.map((t) => `${t.name} ${JSON.stringify(t.input_schema).length}`).join("\n"));
