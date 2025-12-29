import { createClient } from '@supabase/supabase-js';

const supabaseUrl = (import.meta as any).env?.VITE_SUPABASE_URL || 'https://gzcypffbqkmvyxvtgwus.supabase.co';
const supabaseAnonKey = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY || 'REMOVED_KEY';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

/**
 * Dynamically determines the redirect URL for authentication flows.
 * Prioritizes VITE_APP_URL, falls back to window.location.origin, 
 * then defaults to localhost for development stability.
 */
export const getRedirectUrl = () => {
  const envUrl = (import.meta as any).env?.VITE_APP_URL;
  if (envUrl) return envUrl;
  
  if (typeof window !== 'undefined') {
    return window.location.origin;
  }
  
  return 'http://localhost:3000';
};

export async function getAuthToken() {
  const { data: { session } } = await supabase.auth.getSession();
  return session?.access_token;
}