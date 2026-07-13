import "server-only";

import { MercadoPagoConfig, Payment, Preference } from "mercadopago";
import { requireConfiguredValue } from "@/src/lib/payment-config";

type MercadoPagoClients = {
  payment: Payment;
  preference: Preference;
};

let cachedAccessToken: string | null = null;
let cachedClients: MercadoPagoClients | null = null;

export function getMercadoPagoClients(): MercadoPagoClients {
  const accessToken = requireConfiguredValue(
    process.env.MERCADO_PAGO_ACCESS_TOKEN,
    "MERCADO_PAGO_ACCESS_TOKEN"
  );

  if (cachedClients && cachedAccessToken === accessToken) {
    return cachedClients;
  }

  const client = new MercadoPagoConfig({
    accessToken,
    options: { timeout: 10_000 }
  });

  cachedAccessToken = accessToken;
  cachedClients = {
    payment: new Payment(client),
    preference: new Preference(client)
  };

  return cachedClients;
}

export function getMercadoPagoWebhookSecret() {
  return requireConfiguredValue(
    process.env.MERCADO_PAGO_WEBHOOK_SECRET,
    "MERCADO_PAGO_WEBHOOK_SECRET"
  );
}
