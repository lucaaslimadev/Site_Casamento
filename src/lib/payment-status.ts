import { isValidExternalReference } from "@/src/lib/payment-reference";
import type { GiftPaymentRepository } from "@/src/lib/repositories/gift-payment-repository";
import type { GiftPaymentStatus } from "@/src/types/gift-payment";

export type PublicPaymentStatus = "approved" | "pending" | "rejected" | "not_found";

export class PaymentStatusRequestError extends Error {
  readonly status = 400;

  constructor() {
    super("Referência de pagamento inválida.");
    this.name = "PaymentStatusRequestError";
  }
}

export function toPublicPaymentStatus(
  status: GiftPaymentStatus | null
): PublicPaymentStatus {
  if (!status) return "not_found";
  if (status === "approved") return "approved";
  if (status === "created" || status === "pending" || status === "unknown") return "pending";
  return "rejected";
}

export async function readPublicPaymentStatus(
  reference: string | null,
  repository: Pick<GiftPaymentRepository, "getPublicPaymentStatus">
) {
  if (!isValidExternalReference(reference)) {
    throw new PaymentStatusRequestError();
  }

  const status = await repository.getPublicPaymentStatus(reference);
  return { status: toPublicPaymentStatus(status) };
}
