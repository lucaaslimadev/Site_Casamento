import assert from "node:assert/strict";
import test from "node:test";
import { gifts } from "@/src/data/gifts";
import {
  CheckoutRequestError,
  createGiftPreference,
  type PreferenceBody,
  type PreferenceGateway
} from "@/src/lib/mercado-pago-checkout";
import { requireConfiguredValue } from "@/src/lib/payment-config";
import {
  GiftPaymentRepositoryError,
  type GiftPaymentRepository
} from "@/src/lib/repositories/gift-payment-repository";

const uuid = "123e4567-e89b-42d3-a456-426614174000";
const siteUrl = "https://casamento.example.com";

type CheckoutRepository = Pick<
  GiftPaymentRepository,
  "createGiftPayment" | "updateGiftPaymentPreference" | "markPreferenceCreationFailed"
>;

function checkoutRepository(events: string[], overrides: Partial<CheckoutRepository> = {}): CheckoutRepository {
  const row = {
    id: "row-1",
    gift_id: gifts[0].id,
    gift_name: gifts[0].title,
    gift_price: gifts[0].price,
    external_reference: `wedding-gift_${gifts[0].id}_${uuid}`,
    preference_id: null,
    payment_id: null,
    merchant_order_id: null,
    status: "created" as const,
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
    updated_at: "2026-07-13T00:00:00.000Z"
  };

  return {
    async createGiftPayment() {
      events.push("repository.create");
      return row;
    },
    async updateGiftPaymentPreference() {
      events.push("repository.preference");
      return { ...row, preference_id: "preference-1" };
    },
    async markPreferenceCreationFailed() {
      events.push("repository.failed");
      return { ...row, status: "unknown" as const };
    },
    ...overrides
  };
}

function gatewayReturning(
  response: Awaited<ReturnType<PreferenceGateway["create"]>>,
  onCreate?: (body: PreferenceBody) => void
): PreferenceGateway {
  return {
    async create({ body }) {
      onCreate?.(body);
      return response;
    }
  };
}

test("cria preferência usando exclusivamente os dados do catálogo", async () => {
  const selectedGift = gifts[0];
  let sentBody: PreferenceBody | undefined;

  const result = await createGiftPreference({
    payload: { giftId: selectedGift.id, price: 1, title: "Valor adulterado" },
    gateway: gatewayReturning(
      {
        id: "preference-1",
        sandbox_init_point: "https://sandbox.mercadopago.com/checkout/test"
      },
      (body) => {
        sentBody = body;
      }
    ),
    siteUrl,
    environment: "test",
    uuid
  });

  assert.equal(sentBody?.items[0].unit_price, selectedGift.price);
  assert.equal(sentBody?.items[0].title, selectedGift.title);
  assert.equal(sentBody?.external_reference, `wedding-gift_${selectedGift.id}_${uuid}`);
  assert.equal(result.preferenceId, "preference-1");
  assert.match(result.checkoutUrl, /^https:\/\/sandbox\.mercadopago\.com/);
});

test("rejeita presente inexistente", async () => {
  await assert.rejects(
    createGiftPreference({
      payload: { giftId: "nao-existe" },
      gateway: gatewayReturning({}),
      siteUrl,
      uuid
    }),
    (error: unknown) => error instanceof CheckoutRequestError && error.status === 404
  );
});

test("rejeita presente inativo", async () => {
  const inactiveGift = { ...gifts[0], active: false };

  await assert.rejects(
    createGiftPreference({
      payload: { giftId: inactiveGift.id },
      gateway: gatewayReturning({}),
      siteUrl,
      uuid,
      catalog: [inactiveGift]
    }),
    (error: unknown) => error instanceof CheckoutRequestError && error.status === 409
  );
});

test("rejeita payload sem giftId válido", async () => {
  await assert.rejects(
    createGiftPreference({ payload: { price: 10 }, gateway: gatewayReturning({}), siteUrl, uuid }),
    (error: unknown) => error instanceof CheckoutRequestError && error.status === 400
  );
});

test("falha claramente quando a credencial não está configurada", () => {
  assert.throws(
    () => requireConfiguredValue(undefined, "MERCADO_PAGO_ACCESS_TOKEN"),
    /MERCADO_PAGO_ACCESS_TOKEN não configurado/
  );
});

test("rejeita resposta sem URL do Checkout Pro", async () => {
  await assert.rejects(
    createGiftPreference({
      payload: { giftId: gifts[0].id },
      gateway: gatewayReturning({ id: "preference-1" }),
      siteUrl,
      uuid
    }),
    (error: unknown) => error instanceof CheckoutRequestError && error.code === "CHECKOUT_URL_MISSING"
  );
});

test("cria o registro antes de chamar o Mercado Pago e salva preferenceId", async () => {
  const events: string[] = [];
  const repository = checkoutRepository(events);
  const gateway: PreferenceGateway = {
    async create() {
      events.push("gateway.create");
      return {
        id: "preference-1",
        sandbox_init_point: "https://sandbox.mercadopago.com/checkout/test"
      };
    }
  };

  await createGiftPreference({
    payload: { giftId: gifts[0].id },
    gateway,
    siteUrl,
    environment: "test",
    uuid,
    paymentRepository: repository
  });

  assert.deepEqual(events, ["repository.create", "gateway.create", "repository.preference"]);
});

test("não chama o Mercado Pago quando a inserção no Supabase falha", async () => {
  let gatewayCalled = false;
  const repository = checkoutRepository([], {
    async createGiftPayment() {
      throw new GiftPaymentRepositoryError("create");
    }
  });

  await assert.rejects(
    createGiftPreference({
      payload: { giftId: gifts[0].id },
      gateway: {
        async create() {
          gatewayCalled = true;
          return {};
        }
      },
      siteUrl,
      uuid,
      paymentRepository: repository
    }),
    GiftPaymentRepositoryError
  );

  assert.equal(gatewayCalled, false);
});

test("marca a tentativa como unknown quando o Mercado Pago falha", async () => {
  const events: string[] = [];
  const repository = checkoutRepository(events);

  await assert.rejects(
    createGiftPreference({
      payload: { giftId: gifts[0].id },
      gateway: {
        async create() {
          events.push("gateway.create");
          throw new Error("provider unavailable");
        }
      },
      siteUrl,
      uuid,
      paymentRepository: repository
    }),
    /provider unavailable/
  );

  assert.deepEqual(events, ["repository.create", "gateway.create", "repository.failed"]);
});
