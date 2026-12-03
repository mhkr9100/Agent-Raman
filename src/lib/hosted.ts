// Whether the planner can run in this process. It always can on a normal server (`npm run dev`, `next start`):
// without a database it uses the built-in backend, which keeps runs in memory. On a serverless host each
// request may reach a different process, so there the planner needs the Supabase backend. Pages read this
// on the server and say so instead of offering a tool that would fail. Names only: values stay on the server.
const hasDatabase = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
const serverless = Boolean(process.env.VERCEL || process.env.NETLIFY || process.env.AWS_LAMBDA_FUNCTION_NAME);
export const plannerAvailable = hasDatabase || !serverless;

export const REPO_URL = "https://github.com/mhkr9100/Agent-Raman";
export const EXAMPLE_URL = `${REPO_URL}/blob/main/docs/RAMAN-TASK.md`;
