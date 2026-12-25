import { createBrowserClient } from "@supabase/ssr";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

// Browser client (client-side). Kept separate from lib/supabase.ts, which
// imports next/headers and is server-only.
export const createClient = () => {
  return createBrowserClient(SUPABASE_URL, SUPABASE_ANON_KEY);
};
