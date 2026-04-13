import { createClient } from "@supabase/supabase-js";
import { env, isSupabaseConfigured } from "@/lib/env";

export function getSupabaseServerClient() {
  if (!isSupabaseConfigured()) {
    return null;
  }

  return createClient(env.supabaseUrl, env.supabaseServiceKey || env.supabaseAnonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false
    }
  });
}
