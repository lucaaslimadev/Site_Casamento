import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { CheckoutRequestError } from "@/src/lib/mercado-pago-checkout";
import { createBrickPaymentIntent } from "@/src/lib/mercado-pago-bricks";
import { getGiftPaymentRepository } from "@/src/lib/repositories/gift-payment-repository.server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const noStoreHeaders = { "Cache-Control": "no-store" };

export async function POST(request: Request) {
  if (!request.headers.get("content-type")?.toLowerCase().includes("application/json")) {
    return NextResponse.json({ error: "Envie os dados do presente em formato JSON." }, { status: 415, headers: noStoreHeaders });
  }

  try {
    const result = await createBrickPaymentIntent({
      payload: await request.json(),
      uuid: randomUUID(),
      paymentRepository: getGiftPaymentRepository()
    });
    return NextResponse.json(result, { status: 201, headers: noStoreHeaders });
  } catch (error) {
    if (error instanceof CheckoutRequestError) {
      return NextResponse.json({ error: error.message, code: error.code }, { status: error.status, headers: noStoreHeaders });
    }
    console.error("[MercadoPago] brick.intent.failed", { event: "brick.intent.failed", timestamp: new Date().toISOString() });
    return NextResponse.json({ error: "Não foi possível preparar o pagamento agora. Tente novamente." }, { status: 502, headers: noStoreHeaders });
  }
}
