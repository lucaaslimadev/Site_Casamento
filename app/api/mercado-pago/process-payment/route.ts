import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { CheckoutRequestError } from "@/src/lib/mercado-pago-checkout";
import { buildBrickPayment } from "@/src/lib/mercado-pago-bricks";
import { getMercadoPagoClients } from "@/src/lib/mercado-pago";
import { getPublicSiteUrl } from "@/src/lib/payment-config";
import { persistPaymentFromWebhook } from "@/src/lib/payment-persistence";
import { GiftPaymentRepositoryError } from "@/src/lib/repositories/gift-payment-repository";
import { getGiftPaymentRepository } from "@/src/lib/repositories/gift-payment-repository.server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const noStoreHeaders = { "Cache-Control": "no-store" };

export async function POST(request: Request) {
  if (!request.headers.get("content-type")?.toLowerCase().includes("application/json")) {
    return NextResponse.json({ error: "Envie os dados do pagamento em formato JSON." }, { status: 415, headers: noStoreHeaders });
  }

  try {
    const { body, externalReference } = await buildBrickPayment({
      payload: await request.json(),
      siteUrl: getPublicSiteUrl()
    });
    const { payment } = getMercadoPagoClients();
    const providerPayment = await payment.create({ body, requestOptions: { idempotencyKey: randomUUID() } });
    let persistencePending = false;

    try {
      await persistPaymentFromWebhook(providerPayment, getGiftPaymentRepository());
    } catch (error) {
      if (!(error instanceof GiftPaymentRepositoryError)) throw error;
      persistencePending = true;
      console.error("[Supabase] payment.persistence.deferred", {
        event: "payment.persistence.deferred",
        operation: error.operation,
        paymentId: providerPayment.id,
        timestamp: new Date().toISOString()
      });
    }

    return NextResponse.json(
      {
        paymentId: providerPayment.id,
        status: providerPayment.status,
        externalReference,
        persistencePending,
        pix: providerPayment.point_of_interaction?.transaction_data
          ? {
              qrCode: providerPayment.point_of_interaction.transaction_data.qr_code,
              qrCodeBase64: providerPayment.point_of_interaction.transaction_data.qr_code_base64
            }
          : undefined
      },
      { status: 201, headers: noStoreHeaders }
    );
  } catch (error) {
    if (error instanceof CheckoutRequestError) {
      return NextResponse.json({ error: error.message, code: error.code }, { status: error.status, headers: noStoreHeaders });
    }
    console.error("[MercadoPago] brick.payment.failed", { event: "brick.payment.failed", timestamp: new Date().toISOString() });
    return NextResponse.json({ error: "Não foi possível processar o pagamento agora. Tente novamente." }, { status: 502, headers: noStoreHeaders });
  }
}
