import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import {
  CheckoutPersistenceRecoveryError,
  CheckoutRequestError,
  createGiftPreference,
  readGiftId,
  resolveGiftForCheckout,
  type PreferenceGateway
} from "@/src/lib/mercado-pago-checkout";
import { getMercadoPagoClients } from "@/src/lib/mercado-pago";
import { getPublicSiteUrl } from "@/src/lib/payment-config";
import { getGiftPaymentRepository } from "@/src/lib/repositories/gift-payment-repository.server";
import { GiftPaymentRepositoryError } from "@/src/lib/repositories/gift-payment-repository";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const noStoreHeaders = { "Cache-Control": "no-store" };

export async function POST(request: Request) {
  if (!request.headers.get("content-type")?.toLowerCase().includes("application/json")) {
    return NextResponse.json(
      { error: "Envie os dados do presente em formato JSON." },
      { status: 415, headers: noStoreHeaders }
    );
  }

  let payload: unknown;

  try {
    payload = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Não foi possível ler os dados do presente." },
      { status: 400, headers: noStoreHeaders }
    );
  }

  try {
    resolveGiftForCheckout(readGiftId(payload));
    const { preference } = getMercadoPagoClients();
    const gateway: PreferenceGateway = {
      create: ({ body, requestOptions }) => preference.create({ body, requestOptions })
    };
    const result = await createGiftPreference({
      payload,
      gateway,
      siteUrl: getPublicSiteUrl(),
      environment: process.env.MERCADO_PAGO_ENVIRONMENT,
      uuid: randomUUID(),
      paymentRepository: getGiftPaymentRepository()
    });

    return NextResponse.json(result, { status: 201, headers: noStoreHeaders });
  } catch (error) {
    if (error instanceof CheckoutRequestError) {
      return NextResponse.json(
        { error: error.message, code: error.code },
        { status: error.status, headers: noStoreHeaders }
      );
    }

    const isConfigurationError =
      error instanceof Error &&
      (error.message.includes("não configurado") ||
        error.message.includes("NEXT_PUBLIC_SITE_URL") ||
        error.message.includes("URL pública da aplicação") ||
        error.message.includes("URL pública HTTPS"));
    const isPersistenceError =
      error instanceof GiftPaymentRepositoryError ||
      error instanceof CheckoutPersistenceRecoveryError;

    console.error("[MercadoPago] preference.create.failed", {
      event: "preference.create.failed",
      reason: isConfigurationError ? "configuration" : isPersistenceError ? "persistence" : "provider",
      timestamp: new Date().toISOString()
    });

    return NextResponse.json(
      {
        error: isConfigurationError
          ? "O pagamento ainda não está configurado. Tente novamente mais tarde."
          : "Não foi possível iniciar o pagamento agora. Tente novamente."
      },
      { status: isConfigurationError ? 503 : 502, headers: noStoreHeaders }
    );
  }
}
