import { requireConfiguredValue } from "@/src/lib/payment-config";

export type SupabaseServerConfig = {
  url: string;
  serviceRoleKey: string;
};

type SupabaseEnvironment = {
  SUPABASE_URL?: string;
  SUPABASE_SERVICE_ROLE_KEY?: string;
};

export function getSupabaseServerConfig(
  environment: SupabaseEnvironment
): SupabaseServerConfig {
  const rawUrl = requireConfiguredValue(environment.SUPABASE_URL, "SUPABASE_URL");
  const serviceRoleKey = requireConfiguredValue(
    environment.SUPABASE_SERVICE_ROLE_KEY,
    "SUPABASE_SERVICE_ROLE_KEY"
  );

  let url: URL;

  try {
    url = new URL(rawUrl);
  } catch {
    throw new Error("SUPABASE_URL precisa ser uma URL válida.");
  }

  if (url.protocol !== "https:") {
    throw new Error("SUPABASE_URL precisa usar HTTPS.");
  }

  return { url: url.toString().replace(/\/$/, ""), serviceRoleKey };
}
