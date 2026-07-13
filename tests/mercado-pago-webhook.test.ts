import assert from "node:assert/strict";
import test from "node:test";
import { InvalidWebhookSignatureError, WebhookSignatureValidator } from "mercadopago";
import { gifts } from "@/src/data/gifts";
import {
  readWebhookEvent,
  verifyPaymentAgainstCatalog,
  type MercadoPagoPayment
} from "@/src/lib/mercado-pago-webhook";

const gift = gifts[0];
const externalReference = `wedding-gift_${gift.id}_123e4567-e89b-42d3-a456-426614174000`;

function payment(overrides: Partial<MercadoPagoPayment> = {}): MercadoPagoPayment {
  return {
    id: 123456,
    status: "approved",
    external_reference: externalReference,
    transaction_amount: gift.price,
    currency_id: "BRL",
    metadata: { gift_id: gift.id },
    ...overrides
  };
}

test("rejeita webhook com assinatura inválida usando o helper oficial", () => {
  assert.throws(
    () =>
      WebhookSignatureValidator.validate({
        xSignature: `ts=${Date.now()},v1=invalid`,
        xRequestId: "request-id",
        dataId: "123456",
        secret: "test-secret",
        toleranceSeconds: 300
      }),
    InvalidWebhookSignatureError
  );
});

test("normaliza pagamento aprovado válido", () => {
  const result = verifyPaymentAgainstCatalog(payment());
  assert.equal(result.valid, true);
  assert.equal(result.status, "approved");
  assert.equal(result.giftId, gift.id);
});

test("normaliza pagamento pendente", () => {
  const result = verifyPaymentAgainstCatalog(payment({ status: "in_process" }));
  assert.equal(result.valid, true);
  assert.equal(result.status, "pending");
});

test("é idempotente para a mesma notificação", () => {
  const first = verifyPaymentAgainstCatalog(payment());
  const duplicate = verifyPaymentAgainstCatalog(payment());
  assert.deepEqual(duplicate, first);
});

test("rejeita valor divergente", () => {
  const result = verifyPaymentAgainstCatalog(payment({ transaction_amount: gift.price - 1 }));
  assert.equal(result.valid, false);
  assert.ok(result.issues.includes("amount_mismatch"));
});

test("rejeita moeda diferente de BRL", () => {
  const result = verifyPaymentAgainstCatalog(payment({ currency_id: "USD" }));
  assert.equal(result.valid, false);
  assert.ok(result.issues.includes("currency_mismatch"));
});

test("rejeita externalReference desconhecida", () => {
  const result = verifyPaymentAgainstCatalog(
    payment({ external_reference: "unknown", metadata: { gift_id: gift.id } })
  );
  assert.equal(result.valid, false);
  assert.ok(result.issues.includes("unknown_external_reference"));
});

test("rejeita metadata de outro presente", () => {
  const result = verifyPaymentAgainstCatalog(payment({ metadata: { gift_id: gifts[1].id } }));
  assert.equal(result.valid, false);
  assert.ok(result.issues.includes("gift_metadata_mismatch"));
});

test("aceita data.id no corpo e tópico payment", () => {
  const event = readWebhookEvent(
    new URL("https://casamento.example.com/api/mercado-pago/webhook"),
    { type: "payment", action: "payment.updated", data: { id: 123456 } }
  );
  assert.deepEqual(event, { dataId: "123456", isPayment: true });
});

test("aceita data.id e type na query string", () => {
  const event = readWebhookEvent(
    new URL("https://casamento.example.com/api/mercado-pago/webhook?data.id=654321&type=payment"),
    {}
  );
  assert.deepEqual(event, { dataId: "654321", isPayment: true });
});
