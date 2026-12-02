// Whether this deployment has a catalog database attached. Read on the server when a page is rendered; the
// planner cannot work without it, so pages say so instead of offering a tool that would fail. Names only:
// the values never leave the server.
export const hostedPlanner = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);

export const REPO_URL = "https://github.com/mhkr9100/Agent-Raman";
export const EXAMPLE_URL = `${REPO_URL}/blob/main/docs/RAMAN-TASK.md`;
