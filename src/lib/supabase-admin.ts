import "server-only";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseServerConfig } from "@/src/lib/supabase-config";
import type { Database } from "@/src/types/supabase";

let cachedClient: SupabaseClient<Database> | null = null;
let cachedConfiguration: string | null = null;

export function getSupabaseAdminClient() {
  const config = getSupabaseServerConfig({
    SUPABASE_URL: process.env.SUPABASE_URL,
    SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY
  });
  const configurationKey = `${config.url}:${config.serviceRoleKey}`;

  if (cachedClient && cachedConfiguration === configurationKey) {
    return cachedClient;
  }

  cachedClient = createClient<Database>(config.url, config.serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false
    }
  });
  cachedConfiguration = configurationKey;

  return cachedClient;
}
