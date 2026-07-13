export function requireConfiguredValue(value: string | undefined, variableName: string) {
  const normalizedValue = value?.trim();

  if (!normalizedValue) {
    throw new Error(`${variableName} não configurado.`);
  }

  return normalizedValue;
}

type SiteUrlEnvironment = Partial<Pick<
  NodeJS.ProcessEnv,
  "NEXT_PUBLIC_SITE_URL" | "VERCEL_PROJECT_PRODUCTION_URL" | "VERCEL_URL" | "NODE_ENV"
>>;

export function getSiteUrl(environment: SiteUrlEnvironment = process.env) {
  const configuredValue = environment.NEXT_PUBLIC_SITE_URL?.trim();
  const vercelHost =
    environment.VERCEL_PROJECT_PRODUCTION_URL?.trim() || environment.VERCEL_URL?.trim();

  if (configuredValue) return configuredValue.replace(/\/$/, "");
  if (vercelHost) return `https://${vercelHost.replace(/^https?:\/\//, "").replace(/\/$/, "")}`;
  return "http://localhost:3000";
}

export function getPublicSiteUrl(environment: SiteUrlEnvironment = process.env) {
  const configuredValue = getSiteUrl(environment);
  let siteUrl: URL;

  try {
    siteUrl = new URL(configuredValue);
  } catch {
    throw new Error("A URL pública da aplicação precisa ser válida.");
  }

  const isLocalhost = siteUrl.hostname === "localhost" || siteUrl.hostname === "127.0.0.1";

  if (siteUrl.protocol !== "https:" || isLocalhost) {
    throw new Error("A aplicação precisa de uma URL pública HTTPS para o Checkout Pro.");
  }

  siteUrl.pathname = siteUrl.pathname.replace(/\/$/, "");
  siteUrl.search = "";
  siteUrl.hash = "";

  return siteUrl.toString().replace(/\/$/, "");
}
