import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { gifts } from "@/src/data/gifts";
import { persistPaymentFromWebhook } from "@/src/lib/payment-persistence";
import { readPublicPaymentStatus } from "@/src/lib/payment-status";
import {
  GiftPaymentRepositoryError,
  shouldApplyPaymentStatus,
  type GiftPaymentRepository,
  type WebhookPaymentInput
} from "@/src/lib/repositories/gift-payment-repository";
import { getSupabaseServerConfig } from "@/src/lib/supabase-config";
import type { MercadoPagoPayment } from "@/src/lib/mercado-pago-webhook";
import type { WeddingGiftPaymentRow } from "@/src/types/supabase";

const gift = gifts[0];
const reference = `wedding-gift_${gift.id}_123e4567-e89b-42d3-a456-426614174000`;

function initialRow(overrides: Partial<WeddingGiftPaymentRow> = {}): WeddingGiftPaymentRow {
  return {
    id: "row-1",
    gift_id: gift.id,
    gift_name: gift.title,
    gift_price: gift.price,
    external_reference: reference,
    preference_id: "preference-1",
    payment_id: null,
    merchant_order_id: null,
    status: "created",
    status_detail: null,
    payment_method_id: null,
    payment_type_id: null,
    transaction_amount: null,
    currency_id: "BRL",
    payer_email: null,
    payer_first_name: null,
    payer_last_name: null,
    date_approved: null,
    created_at: "2026-07-13T00:00:00.000Z",
    updated_at: "2026-07-13T00:00:00.000Z",
    ...overrides
  };
}

class MemoryGiftPaymentRepository implements GiftPaymentRepository {
  readonly rows = new Map<string, WeddingGiftPaymentRow>();

  constructor(rows: WeddingGiftPaymentRow[] = [initialRow()]) {
    rows.forEach((row) => this.rows.set(row.external_reference, row));
  }

  async createGiftPayment(input: Parameters<GiftPaymentRepository["createGiftPayment"]>[0]) {
    const row = initialRow({
      gift_id: input.giftId,
      gift_name: input.giftName,
      gift_price: input.giftPrice,
      external_reference: input.externalReference,
      preference_id: null
    });
    this.rows.set(row.external_reference, row);
    return row;
  }

  async updateGiftPaymentPreference(externalReference: string, preferenceId: string) {
    const row = this.requireRow(externalReference);
    const updated = { ...row, preference_id: preferenceId };
    this.rows.set(externalReference, updated);
    return updated;
  }

  async markPreferenceCreationFailed(externalReference: string) {
    const row = this.requireRow(externalReference);
    const updated: WeddingGiftPaymentRow = { ...row, status: "unknown" };
    this.rows.set(externalReference, updated);
    return updated;
  }

  async findGiftPaymentByExternalReference(externalReference: string) {
    return this.rows.get(externalReference) ?? null;
  }

  async findGiftPaymentByPaymentId(paymentId: string) {
    return [...this.rows.values()].find((row) => row.payment_id === paymentId) ?? null;
  }

  async upsertPaymentFromWebhook(input: WebhookPaymentInput) {
    const row = this.requireRow(input.externalReference);
    const paymentId = String(input.paymentId);
    const conflictingRow = await this.findGiftPaymentByPaymentId(paymentId);

    if (conflictingRow && conflictingRow.external_reference !== input.externalReference) {
      throw new GiftPaymentRepositoryError("webhook_payment_id_conflict");
    }

    if (!shouldApplyPaymentStatus(row.status, input.status)) return row;

    const updated: WeddingGiftPaymentRow = {
      ...row,
      payment_id: paymentId,
      status: input.status,
      status_detail: input.statusDetail ?? null,
      transaction_amount: input.transactionAmount ?? null,
      currency_id: input.currencyId ?? null,
      payer_email: input.payerEmail ?? null,
      payer_first_name: input.payerFirstName ?? null,
      payer_last_name: input.payerLastName ?? null
    };
    this.rows.set(input.externalReference, updated);
    return updated;
  }

  async getPublicPaymentStatus(externalReference: string) {
    return this.rows.get(externalReference)?.status ?? null;
  }

  private requireRow(externalReference: string) {
    const row = this.rows.get(externalReference);
    if (!row) throw new GiftPaymentRepositoryError("row_not_found");
    return row;
  }
}

function payment(status: string, overrides: Partial<MercadoPagoPayment> = {}): MercadoPagoPayment {
  return {
    id: 987654,
    status,
    status_detail: status === "approved" ? "accredited" : "pending_contingency",
    external_reference: reference,
    transaction_amount: gift.price,
    currency_id: "BRL",
    payment_method_id: "pix",
    payment_type_id: "bank_transfer",
    metadata: { gift_id: gift.id },
    payer: { email: "private@example.com", first_name: "Convidado", last_name: "Teste" },
    ...overrides
  };
}

for (const [providerStatus, expectedStatus] of [
  ["approved", "approved"],
  ["pending", "pending"],
  ["rejected", "rejected"]
] as const) {
  test(`persiste webhook ${providerStatus}`, async () => {
    const repository = new MemoryGiftPaymentRepository();
    const result = await persistPaymentFromWebhook(payment(providerStatus), repository);
    assert.equal(result.outcome, "updated");
    assert.equal(repository.rows.get(reference)?.status, expectedStatus);
    assert.equal(repository.rows.get(reference)?.payment_id, "987654");
  });
}

test("webhook duplicado atualiza a mesma linha sem criar duplicidade", async () => {
  const repository = new MemoryGiftPaymentRepository();
  await persistPaymentFromWebhook(payment("approved"), repository);
  await persistPaymentFromWebhook(payment("approved"), repository);
  assert.equal(repository.rows.size, 1);
  assert.equal(repository.rows.get(reference)?.status, "approved");
});

test("não regride approved para pending, mas permite refunded", () => {
  assert.equal(shouldApplyPaymentStatus("approved", "pending"), false);
  assert.equal(shouldApplyPaymentStatus("approved", "refunded"), true);
});

test("webhook recupera pagamento válido que foi criado enquanto o banco estava indisponível", async () => {
  const repository = new MemoryGiftPaymentRepository([]);
  const result = await persistPaymentFromWebhook(payment("approved"), repository);
  assert.equal(result.outcome, "updated");
  assert.equal(repository.rows.size, 1);
  assert.equal(repository.rows.get(reference)?.status, "approved");
});

test("paymentId já ligado a outra referência é rejeitado", async () => {
  const otherReference = `wedding-gift_${gifts[1].id}_223e4567-e89b-42d3-a456-426614174000`;
  const repository = new MemoryGiftPaymentRepository([
    initialRow(),
    initialRow({ id: "row-2", external_reference: otherReference, payment_id: "987654" })
  ]);

  await assert.rejects(
    persistPaymentFromWebhook(payment("approved"), repository),
    (error: unknown) =>
      error instanceof GiftPaymentRepositoryError &&
      error.operation === "webhook_payment_id_conflict"
  );
});

test("status público retorna somente o estado normalizado", async () => {
  const repository = new MemoryGiftPaymentRepository([initialRow({ status: "approved" })]);
  const result = await readPublicPaymentStatus(reference, repository);
  assert.deepEqual(result, { status: "approved" });
  assert.equal("payer_email" in result, false);
  assert.equal("payment_id" in result, false);
});

test("status público usa not_found sem revelar registros", async () => {
  const repository = new MemoryGiftPaymentRepository([]);
  assert.deepEqual(await readPublicPaymentStatus(reference, repository), { status: "not_found" });
});

test("falha claramente quando variáveis administrativas estão ausentes", () => {
  assert.throws(() => getSupabaseServerConfig({}), /SUPABASE_URL não configurado/);
  assert.throws(
    () => getSupabaseServerConfig({ SUPABASE_URL: "https://project.supabase.co" }),
    /SUPABASE_SERVICE_ROLE_KEY não configurado/
  );
});

test("frontend não importa cliente administrativo nem service role", async () => {
  const frontendSources = await Promise.all([
    readFile("components/PaymentStatusNotice.tsx", "utf8"),
    readFile("components/GiftPaymentModal.tsx", "utf8"),
    readFile("src/hooks/useMercadoPagoCheckout.ts", "utf8")
  ]);
  const frontendBundleSource = frontendSources.join("\n");
  assert.doesNotMatch(frontendBundleSource, /supabase-admin|SUPABASE_SERVICE_ROLE_KEY|createClient/);
});

test("migration habilita RLS sem policy pública", async () => {
  const migration = await readFile(
    "supabase/migrations/20260713_create_wedding_gift_payments.sql",
    "utf8"
  );
  assert.match(migration, /enable row level security/i);
  assert.match(migration, /revoke all .* from anon, authenticated/i);
  assert.doesNotMatch(migration, /create\s+policy/i);
});
