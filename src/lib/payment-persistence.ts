import {
  normalizeMercadoPagoPayment,
  verifyPaymentAgainstCatalog,
  type MercadoPagoPayment
} from "@/src/lib/mercado-pago-webhook";
import { gifts } from "@/src/data/gifts";
import type { GiftPaymentRepository } from "@/src/lib/repositories/gift-payment-repository";

export type PersistPaymentResult =
  | { outcome: "updated"; status: string; externalReference: string; paymentId: number }
  | { outcome: "unknown_reference"; externalReference: string; paymentId: number }
  | { outcome: "inconsistent"; issues: string[]; paymentId?: number; externalReference?: string };

export async function persistPaymentFromWebhook(
  payment: MercadoPagoPayment,
  repository: GiftPaymentRepository
): Promise<PersistPaymentResult> {
  const verification = verifyPaymentAgainstCatalog(payment);

  if (
    !verification.valid ||
    !verification.paymentId ||
    !verification.externalReference ||
    !verification.giftId
  ) {
    return {
      outcome: "inconsistent",
      issues: verification.issues,
      paymentId: verification.paymentId,
      externalReference: verification.externalReference
    };
  }

  let storedPayment = await repository.findGiftPaymentByExternalReference(verification.externalReference);

  if (!storedPayment) {
    const gift = gifts.find((item) => item.id === verification.giftId);

    if (!gift) {
      return {
        outcome: "unknown_reference",
        externalReference: verification.externalReference,
        paymentId: verification.paymentId
      };
    }

    try {
      storedPayment = await repository.createGiftPayment({
        giftId: gift.id,
        giftName: gift.title,
        giftPrice: gift.price,
        externalReference: verification.externalReference,
        currencyId: "BRL"
      });
    } catch {
      // Um webhook ou a resposta síncrona pode criar o mesmo registro em paralelo.
      storedPayment = await repository.findGiftPaymentByExternalReference(verification.externalReference);
      if (!storedPayment) throw new Error("Não foi possível recuperar o registro do pagamento.");
    }
  }

  const recordIssues: string[] = [];

  if (storedPayment.gift_id !== verification.giftId) recordIssues.push("stored_gift_mismatch");
  if (storedPayment.gift_price !== payment.transaction_amount) recordIssues.push("stored_amount_mismatch");
  if (storedPayment.currency_id !== "BRL" || payment.currency_id !== "BRL") {
    recordIssues.push("stored_currency_mismatch");
  }

  if (recordIssues.length > 0) {
    return {
      outcome: "inconsistent",
      issues: recordIssues,
      paymentId: verification.paymentId,
      externalReference: verification.externalReference
    };
  }

  const normalizedPayment = normalizeMercadoPagoPayment(payment);
  const updatedPayment = await repository.upsertPaymentFromWebhook({
    ...normalizedPayment,
    paymentId: verification.paymentId,
    externalReference: verification.externalReference
  });

  return {
    outcome: "updated",
    status: updatedPayment.status,
    externalReference: verification.externalReference,
    paymentId: verification.paymentId
  };
}
