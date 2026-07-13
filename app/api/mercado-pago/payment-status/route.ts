import { NextResponse } from "next/server";
import {
  PaymentStatusRequestError,
  readPublicPaymentStatus
} from "@/src/lib/payment-status";
import { getGiftPaymentRepository } from "@/src/lib/repositories/gift-payment-repository.server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const noStoreHeaders = { "Cache-Control": "no-store" };

export async function GET(request: Request) {
  const reference = new URL(request.url).searchParams.get("reference");

  try {
    const result = await readPublicPaymentStatus(reference, getGiftPaymentRepository());
    return NextResponse.json(result, { headers: noStoreHeaders });
  } catch (error) {
    if (error instanceof PaymentStatusRequestError) {
      return NextResponse.json(
        { status: "not_found" },
        { status: error.status, headers: noStoreHeaders }
      );
    }

    const isConfigurationError =
      error instanceof Error &&
      (error.message.includes("SUPABASE_URL") ||
        error.message.includes("SUPABASE_SERVICE_ROLE_KEY"));

    console.error("[Supabase] payment_status.failed", {
      event: "payment_status.failed",
      reason: isConfigurationError ? "configuration" : "database",
      timestamp: new Date().toISOString()
    });

    return NextResponse.json(
      { status: "not_found" },
      { status: isConfigurationError ? 503 : 502, headers: noStoreHeaders }
    );
  }
}
