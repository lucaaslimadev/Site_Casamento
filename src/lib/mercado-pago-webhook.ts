import { findGiftById, gifts, type Gift } from "@/src/data/gifts";
import { parseGiftIdFromExternalReference } from "@/src/lib/payment-reference";

export type InternalPaymentStatus =
  | "created"
  | "pending"
  | "approved"
  | "rejected"
  | "cancelled"
  | "refunded"
  | "charged_back"
  | "unknown";

export type MercadoPagoPayment = {
  id?: number;
  status?: string;
  status_detail?: string;
  external_reference?: string;
  transaction_amount?: number;
  currency_id?: string;
  payment_method_id?: string;
  payment_type_id?: string;
  date_approved?: string;
  metadata?: unknown;
  order?: { id?: string | number };
  payer?: { email?: string; first_name?: string; last_name?: string };
};

export type NormalizedPayment = {
  paymentId?: number;
  providerStatus?: string;
  status: InternalPaymentStatus;
  statusDetail?: string;
  externalReference?: string;
  transactionAmount?: number;
  currencyId?: string;
  paymentMethodId?: string;
  paymentTypeId?: string;
  dateApproved?: string;
  merchantOrderId?: string;
  payerEmail?: string;
  payerName?: string;
  payerFirstName?: string;
  payerLastName?: string;
  metadata: unknown;
};

export type PaymentVerification = {
  valid: boolean;
  giftId?: string;
  externalReference?: string;
  paymentId?: number;
  status: InternalPaymentStatus;
  issues: string[];
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function mapPaymentStatus(status: string | undefined): InternalPaymentStatus {
  switch (status) {
    case "approved":
      return "approved";
    case "pending":
    case "in_process":
    case "in_mediation":
      return "pending";
    case "rejected":
      return "rejected";
    case "cancelled":
      return "cancelled";
    case "refunded":
      return "refunded";
    case "charged_back":
      return "charged_back";
    default:
      return "unknown";
  }
}

export function normalizeMercadoPagoPayment(payment: MercadoPagoPayment): NormalizedPayment {
  const payerName = [payment.payer?.first_name, payment.payer?.last_name]
    .filter((value): value is string => Boolean(value))
    .join(" ") || undefined;

  return {
    paymentId: payment.id,
    providerStatus: payment.status,
    status: mapPaymentStatus(payment.status),
    statusDetail: payment.status_detail,
    externalReference: payment.external_reference,
    transactionAmount: payment.transaction_amount,
    currencyId: payment.currency_id,
    paymentMethodId: payment.payment_method_id,
    paymentTypeId: payment.payment_type_id,
    dateApproved: payment.date_approved,
    merchantOrderId: payment.order?.id ? String(payment.order.id) : undefined,
    payerEmail: payment.payer?.email,
    payerName,
    payerFirstName: payment.payer?.first_name,
    payerLastName: payment.payer?.last_name,
    metadata: payment.metadata
  };
}

function readMetadataGiftId(metadata: unknown) {
  if (!isRecord(metadata)) return undefined;
  const value = metadata.gift_id;
  return typeof value === "string" ? value : undefined;
}

export function verifyPaymentAgainstCatalog(
  payment: MercadoPagoPayment,
  catalog: readonly Gift[] = gifts
): PaymentVerification {
  const issues: string[] = [];
  const externalReference = payment.external_reference;
  const giftId = parseGiftIdFromExternalReference(externalReference);
  const gift = giftId ? findGiftById(giftId, catalog) : undefined;
  const metadataGiftId = readMetadataGiftId(payment.metadata);

  if (!giftId || !gift) issues.push("unknown_external_reference");
  if (!metadataGiftId || metadataGiftId !== giftId) issues.push("gift_metadata_mismatch");
  if (!gift || payment.transaction_amount !== gift.price) issues.push("amount_mismatch");
  if (payment.currency_id !== "BRL") issues.push("currency_mismatch");
  if (!payment.id) issues.push("payment_id_missing");

  return {
    valid: issues.length === 0,
    giftId,
    externalReference,
    paymentId: payment.id,
    status: mapPaymentStatus(payment.status),
    issues
  };
}

export function readWebhookEvent(url: URL, body: unknown) {
  const bodyRecord = isRecord(body) ? body : {};
  const bodyData = isRecord(bodyRecord.data) ? bodyRecord.data : {};
  const queryDataId = url.searchParams.get("data.id") ?? url.searchParams.get("id");
  const bodyDataId = typeof bodyData.id === "string" || typeof bodyData.id === "number"
    ? String(bodyData.id)
    : undefined;
  const type = url.searchParams.get("type") ?? url.searchParams.get("topic") ??
    (typeof bodyRecord.type === "string" ? bodyRecord.type : undefined);
  const action = typeof bodyRecord.action === "string" ? bodyRecord.action : undefined;

  return {
    dataId: queryDataId ?? bodyDataId,
    isPayment: type === "payment" || action?.startsWith("payment.") === true
  };
}
