import { InvalidWebhookSignatureError, WebhookSignatureValidator } from "mercadopago";
import { NextResponse } from "next/server";
import { getMercadoPagoClients, getMercadoPagoWebhookSecret } from "@/src/lib/mercado-pago";
import { readWebhookEvent } from "@/src/lib/mercado-pago-webhook";
import { persistPaymentFromWebhook } from "@/src/lib/payment-persistence";
import { getGiftPaymentRepository } from "@/src/lib/repositories/gift-payment-repository.server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const noStoreHeaders = { "Cache-Control": "no-store" };

export async function POST(request: Request) {
  let body: unknown = {};

  try {
    const rawBody = await request.text();
    body = rawBody ? JSON.parse(rawBody) : {};
  } catch {
    return NextResponse.json({ error: "Notificação inválida." }, { status: 400, headers: noStoreHeaders });
  }

  const event = readWebhookEvent(new URL(request.url), body);

  if (!event.isPayment) {
    return new NextResponse(null, { status: 204, headers: noStoreHeaders });
  }

  if (!event.dataId) {
    return NextResponse.json({ error: "Notificação sem pagamento." }, { status: 400, headers: noStoreHeaders });
  }

  let webhookSecret: string;

  try {
    webhookSecret = getMercadoPagoWebhookSecret();
  } catch {
    console.error("[MercadoPago] webhook.configuration.failed", {
      event: "webhook.configuration.failed",
      timestamp: new Date().toISOString()
    });
    return NextResponse.json({ error: "Webhook não configurado." }, { status: 503, headers: noStoreHeaders });
  }

  try {
    WebhookSignatureValidator.validate({
      xSignature: request.headers.get("x-signature"),
      xRequestId: request.headers.get("x-request-id"),
      dataId: event.dataId,
      secret: webhookSecret,
      toleranceSeconds: 300
    });
  } catch (error) {
    if (error instanceof InvalidWebhookSignatureError) {
      console.warn("[MercadoPago] webhook.signature.rejected", {
        event: "webhook.signature.rejected",
        reason: error.reason,
        timestamp: new Date().toISOString()
      });
      return NextResponse.json({ error: "Assinatura inválida." }, { status: 401, headers: noStoreHeaders });
    }
    throw error;
  }

  const paymentId = Number(event.dataId);

  if (!Number.isSafeInteger(paymentId) || paymentId <= 0) {
    return NextResponse.json({ error: "Identificador inválido." }, { status: 400, headers: noStoreHeaders });
  }

  try {
    const { payment } = getMercadoPagoClients();
    const providerPayment = await payment.get({ id: paymentId });
    const result = await persistPaymentFromWebhook(
      providerPayment,
      getGiftPaymentRepository()
    );

    if (result.outcome === "inconsistent") {
      console.warn("[MercadoPago] payment.inconsistent", {
        event: "payment.inconsistent",
        paymentId: result.paymentId,
        issues: result.issues,
        timestamp: new Date().toISOString()
      });
      return new NextResponse(null, { status: 204, headers: noStoreHeaders });
    }

    if (result.outcome === "unknown_reference") {
      console.warn("[MercadoPago] payment.unknown_reference", {
        event: "payment.unknown_reference",
        paymentId: result.paymentId,
        timestamp: new Date().toISOString()
      });
      return new NextResponse(null, { status: 204, headers: noStoreHeaders });
    }

    console.info("[MercadoPago] payment.updated", {
      event: "payment.updated",
      externalReference: result.externalReference,
      paymentId: result.paymentId,
      status: result.status,
      timestamp: new Date().toISOString()
    });

    return new NextResponse(null, { status: 204, headers: noStoreHeaders });
  } catch (error) {
    const isConfigurationError =
      error instanceof Error &&
      (error.message.includes("MERCADO_PAGO_ACCESS_TOKEN não configurado") ||
        error.message.includes("SUPABASE_URL") ||
        error.message.includes("SUPABASE_SERVICE_ROLE_KEY"));

    console.error("[MercadoPago] payment.lookup.failed", {
      event: "payment.lookup.failed",
      paymentId,
      reason: isConfigurationError ? "configuration" : "provider_or_database",
      timestamp: new Date().toISOString()
    });
    return NextResponse.json(
      {
        error: isConfigurationError
          ? "Webhook sem configuração de servidor."
          : "Falha temporária ao processar o pagamento."
      },
      { status: isConfigurationError ? 503 : 502, headers: noStoreHeaders }
    );
  }
}
