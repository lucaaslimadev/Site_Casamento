import assert from "node:assert/strict";
import test from "node:test";
import { gifts } from "@/src/data/gifts";
import { CheckoutRequestError } from "@/src/lib/mercado-pago-checkout";
import { buildBrickPayment, createBrickPaymentIntent } from "@/src/lib/mercado-pago-bricks";
import type { WeddingGiftPaymentRow } from "@/src/types/supabase";

const uuid = "123e4567-e89b-42d3-a456-426614174000";
const selectedGift = gifts[0];
const externalReference = `wedding-gift_${selectedGift.id}_${uuid}`;

const paymentRow: WeddingGiftPaymentRow = {
  id: "row-1",
  gift_id: selectedGift.id,
  gift_name: selectedGift.title,
  gift_price: selectedGift.price,
  external_reference: externalReference,
  preference_id: null,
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
  created_at: "2026-07-16T00:00:00.000Z",
  updated_at: "2026-07-16T00:00:00.000Z"
};

test("cria a intenção do Brick com preço vindo exclusivamente do catálogo", async () => {
  let storedPrice: number | undefined;
  const result = await createBrickPaymentIntent({
    payload: { giftId: selectedGift.id, amount: 0.01 },
    uuid,
    paymentRepository: {
      async createGiftPayment(input) {
        storedPrice = input.giftPrice;
        return paymentRow;
      }
    }
  });

  assert.equal(storedPrice, selectedGift.price);
  assert.equal(result.amount, selectedGift.price);
  assert.equal(result.externalReference, externalReference);
});

test("monta cobrança do Brick com valor e metadata seguros", async () => {
  const { body } = await buildBrickPayment({
    payload: {
      giftId: selectedGift.id,
      externalReference,
      formData: {
        token: "card-token",
        payment_method_id: "visa",
        issuer_id: "123",
        installments: 3,
        transaction_amount: 0.01,
        payer: { email: "convidado@example.com", identification: { type: "CPF", number: "12345678909" } }
      }
    },
    siteUrl: "https://casamento.example.com",
    paymentRepository: { async findGiftPaymentByExternalReference() { return paymentRow; } }
  });

  assert.equal(body.transaction_amount, selectedGift.price);
  assert.equal(body.external_reference, externalReference);
  assert.equal(body.metadata.gift_id, selectedGift.id);
  assert.equal(body.notification_url, "https://casamento.example.com/api/mercado-pago/webhook");
});

test("rejeita referência que não pertence ao presente escolhido", async () => {
  await assert.rejects(
    buildBrickPayment({
      payload: {
        giftId: selectedGift.id,
        externalReference: `wedding-gift_outro-presente_${uuid}`,
        formData: { payment_method_id: "pix", payer: { email: "convidado@example.com" } }
      },
      siteUrl: "https://casamento.example.com",
      paymentRepository: { async findGiftPaymentByExternalReference() { return paymentRow; } }
    }),
    (error: unknown) => error instanceof CheckoutRequestError && error.code === "INVALID_PAYMENT_REFERENCE"
  );
});
