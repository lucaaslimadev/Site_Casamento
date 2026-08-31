import assert from "node:assert/strict";
import test from "node:test";
import { gifts } from "@/src/data/gifts";
import { CheckoutRequestError } from "@/src/lib/mercado-pago-checkout";
import { buildBrickPayment, createBrickPaymentIntent } from "@/src/lib/mercado-pago-bricks";

const uuid = "123e4567-e89b-42d3-a456-426614174000";
const selectedGift = gifts[0];
const externalReference = `wedding-gift_${selectedGift.id}_${uuid}`;

test("cria a intenção do Brick com preço vindo exclusivamente do catálogo e sem depender do banco", async () => {
  const result = await createBrickPaymentIntent({
    payload: { giftId: selectedGift.id, amount: 0.01 },
    uuid
  });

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
    siteUrl: "https://casamento.example.com"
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
      siteUrl: "https://casamento.example.com"
    }),
    (error: unknown) => error instanceof CheckoutRequestError && error.code === "INVALID_PAYMENT_REFERENCE"
  );
});
