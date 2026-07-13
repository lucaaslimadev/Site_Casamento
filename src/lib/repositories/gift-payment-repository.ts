import type { SupabaseClient } from "@supabase/supabase-js";
import type { NormalizedPayment } from "@/src/lib/mercado-pago-webhook";
import type { Database, WeddingGiftPaymentRow } from "@/src/types/supabase";
import type { GiftPaymentStatus } from "@/src/types/gift-payment";

const tableName = "wedding_gift_payments" as const;
const privatePaymentFields =
  "id,gift_id,gift_name,gift_price,external_reference,preference_id,payment_id,merchant_order_id,status,status_detail,payment_method_id,payment_type_id,transaction_amount,currency_id,payer_email,payer_first_name,payer_last_name,date_approved,created_at,updated_at";

export { type GiftPaymentStatus } from "@/src/types/gift-payment";

export class GiftPaymentRepositoryError extends Error {
  constructor(readonly operation: string, options?: { cause?: unknown }) {
    super(`Falha na persistência de pagamento durante ${operation}.`, options);
    this.name = "GiftPaymentRepositoryError";
  }
}

export type CreateGiftPaymentInput = {
  giftId: string;
  giftName: string;
  giftPrice: number;
  externalReference: string;
  currencyId: "BRL";
};

export type WebhookPaymentInput = NormalizedPayment & {
  paymentId: number;
  externalReference: string;
};

export interface GiftPaymentRepository {
  createGiftPayment(input: CreateGiftPaymentInput): Promise<WeddingGiftPaymentRow>;
  updateGiftPaymentPreference(
    externalReference: string,
    preferenceId: string
  ): Promise<WeddingGiftPaymentRow>;
  markPreferenceCreationFailed(externalReference: string): Promise<WeddingGiftPaymentRow>;
  findGiftPaymentByExternalReference(
    externalReference: string
  ): Promise<WeddingGiftPaymentRow | null>;
  findGiftPaymentByPaymentId(paymentId: string): Promise<WeddingGiftPaymentRow | null>;
  upsertPaymentFromWebhook(input: WebhookPaymentInput): Promise<WeddingGiftPaymentRow>;
  getPublicPaymentStatus(externalReference: string): Promise<GiftPaymentStatus | null>;
}

function resultOrThrow<T>(
  data: T | null,
  error: unknown,
  operation: string
): T {
  if (error || !data) {
    throw new GiftPaymentRepositoryError(operation, { cause: error });
  }

  return data;
}

export function shouldApplyPaymentStatus(
  currentStatus: GiftPaymentStatus,
  nextStatus: GiftPaymentStatus
) {
  if (currentStatus === nextStatus) return true;
  if (currentStatus === "refunded" || currentStatus === "charged_back") return false;
  if (currentStatus === "approved") {
    return nextStatus === "refunded" || nextStatus === "charged_back";
  }
  return true;
}

export function createSupabaseGiftPaymentRepository(
  client: SupabaseClient<Database>
): GiftPaymentRepository {
  async function findGiftPaymentByExternalReference(externalReference: string) {
    const { data, error } = await client
      .from(tableName)
      .select(privatePaymentFields)
      .eq("external_reference", externalReference)
      .maybeSingle();

    if (error) {
      throw new GiftPaymentRepositoryError("find_by_external_reference", { cause: error });
    }

    return data;
  }

  async function findGiftPaymentByPaymentId(paymentId: string) {
    const { data, error } = await client
      .from(tableName)
      .select(privatePaymentFields)
      .eq("payment_id", paymentId)
      .maybeSingle();

    if (error) {
      throw new GiftPaymentRepositoryError("find_by_payment_id", { cause: error });
    }

    return data;
  }

  return {
    async createGiftPayment(input) {
      const { data, error } = await client
        .from(tableName)
        .insert({
          gift_id: input.giftId,
          gift_name: input.giftName,
          gift_price: input.giftPrice,
          external_reference: input.externalReference,
          status: "created",
          currency_id: input.currencyId
        })
        .select(privatePaymentFields)
        .single();

      return resultOrThrow(data, error, "create");
    },

    async updateGiftPaymentPreference(externalReference, preferenceId) {
      const { data, error } = await client
        .from(tableName)
        .update({ preference_id: preferenceId })
        .eq("external_reference", externalReference)
        .select(privatePaymentFields)
        .single();

      return resultOrThrow(data, error, "update_preference");
    },

    async markPreferenceCreationFailed(externalReference) {
      const { data, error } = await client
        .from(tableName)
        .update({ status: "unknown", status_detail: "preference_creation_failed" })
        .eq("external_reference", externalReference)
        .select(privatePaymentFields)
        .single();

      return resultOrThrow(data, error, "mark_preference_failed");
    },

    findGiftPaymentByExternalReference,
    findGiftPaymentByPaymentId,

    async upsertPaymentFromWebhook(input) {
      const existing = await findGiftPaymentByExternalReference(input.externalReference);

      if (!existing) {
        throw new GiftPaymentRepositoryError("webhook_unknown_reference");
      }

      const paymentId = String(input.paymentId);
      const rowWithPaymentId = await findGiftPaymentByPaymentId(paymentId);

      if (rowWithPaymentId && rowWithPaymentId.external_reference !== input.externalReference) {
        throw new GiftPaymentRepositoryError("webhook_payment_id_conflict");
      }

      if (!shouldApplyPaymentStatus(existing.status, input.status)) {
        return existing;
      }

      const { data, error } = await client
        .from(tableName)
        .update({
          payment_id: paymentId,
          merchant_order_id: input.merchantOrderId ?? null,
          status: input.status,
          status_detail: input.statusDetail ?? null,
          payment_method_id: input.paymentMethodId ?? null,
          payment_type_id: input.paymentTypeId ?? null,
          transaction_amount: input.transactionAmount ?? null,
          currency_id: input.currencyId ?? null,
          payer_email: input.payerEmail ?? null,
          payer_first_name: input.payerFirstName ?? null,
          payer_last_name: input.payerLastName ?? null,
          date_approved: input.dateApproved ?? null
        })
        .eq("external_reference", input.externalReference)
        .select(privatePaymentFields)
        .single();

      return resultOrThrow(data, error, "upsert_webhook");
    },

    async getPublicPaymentStatus(externalReference) {
      const { data, error } = await client
        .from(tableName)
        .select("status")
        .eq("external_reference", externalReference)
        .maybeSingle();

      if (error) {
        throw new GiftPaymentRepositoryError("get_public_status", { cause: error });
      }

      return data?.status ?? null;
    }
  };
}
