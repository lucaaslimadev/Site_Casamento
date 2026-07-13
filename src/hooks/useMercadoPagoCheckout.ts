"use client";

import { useCallback, useRef, useState } from "react";

type CheckoutResponse = {
  checkoutUrl?: unknown;
};

function isSafeCheckoutUrl(value: unknown): value is string {
  if (typeof value !== "string") return false;

  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.hostname.includes("mercadopago.com");
  } catch {
    return false;
  }
}

export function useMercadoPagoCheckout() {
  const inFlight = useRef(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reset = useCallback(() => {
    if (!inFlight.current) setError(null);
  }, []);

  const startCheckout = useCallback(async (giftId: string) => {
    if (inFlight.current) return;

    inFlight.current = true;
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/mercado-pago/create-preference", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ giftId })
      });
      const data = (await response.json().catch(() => ({}))) as CheckoutResponse;

      if (!response.ok || !isSafeCheckoutUrl(data.checkoutUrl)) {
        throw new Error("checkout_unavailable");
      }

      window.location.assign(data.checkoutUrl);
    } catch {
      inFlight.current = false;
      setIsLoading(false);
      setError("Não foi possível iniciar o pagamento. Tente novamente.");
    }
  }, []);

  return { error, isLoading, reset, startCheckout };
}
