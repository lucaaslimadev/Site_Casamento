"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { isValidExternalReference } from "@/src/lib/payment-reference";
import type { PublicPaymentStatus } from "@/src/lib/payment-status";

const messages: Record<PublicPaymentStatus, string> = {
  approved: "Pagamento confirmado",
  pending: "Aguardando confirmação",
  rejected: "O pagamento não foi aprovado",
  not_found: "Estamos verificando seu pagamento"
};

function isPublicPaymentStatus(value: unknown): value is PublicPaymentStatus {
  return value === "approved" || value === "pending" || value === "rejected" || value === "not_found";
}

export function PaymentStatusNotice() {
  const searchParams = useSearchParams();
  const reference = searchParams.get("external_reference");
  const [status, setStatus] = useState<PublicPaymentStatus>("not_found");

  useEffect(() => {
    if (!isValidExternalReference(reference)) return;
    const externalReference = reference;

    let stopped = false;
    const controllers: AbortController[] = [];
    const timeoutIds: number[] = [];

    async function checkStatus() {
      if (stopped) return;
      const controller = new AbortController();
      controllers.push(controller);

      try {
        const response = await fetch(
          `/api/mercado-pago/payment-status?reference=${encodeURIComponent(externalReference)}`,
          { cache: "no-store", signal: controller.signal }
        );
        const data = (await response.json()) as { status?: unknown };

        if (!stopped && response.ok && isPublicPaymentStatus(data.status)) {
          setStatus(data.status);
          if (data.status === "approved" || data.status === "rejected") stopped = true;
        }
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }

    [0, 2_000, 4_000, 8_000].forEach((delay) => {
      const timeoutId = window.setTimeout(checkStatus, delay);
      timeoutIds.push(timeoutId);
    });

    return () => {
      stopped = true;
      timeoutIds.forEach((timeoutId) => window.clearTimeout(timeoutId));
      controllers.forEach((controller) => controller.abort());
    };
  }, [reference]);

  if (!reference) return null;

  return (
    <div
      className="mx-auto mt-6 w-fit border border-[#d7b98c]/45 bg-[#fffaf3]/80 px-5 py-3 text-sm font-semibold tracking-[0.08em] text-[#7d5930]"
      role="status"
      aria-live="polite"
    >
      {messages[status]}
    </div>
  );
}
