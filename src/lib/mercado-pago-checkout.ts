import { findGiftById, gifts, type Gift } from "@/src/data/gifts";
import type { GiftPaymentRepository } from "@/src/lib/repositories/gift-payment-repository";

export class CheckoutRequestError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code: string
  ) {
    super(message);
    this.name = "CheckoutRequestError";
  }
}

export class CheckoutPersistenceRecoveryError extends Error {
  constructor(
    readonly originalError: unknown,
    readonly recoveryError: unknown
  ) {
    super("Falha ao registrar e recuperar a tentativa de pagamento.");
    this.name = "CheckoutPersistenceRecoveryError";
  }
}

export type PreferenceBody = {
  items: Array<{
    id: string;
    title: string;
    description: string;
    quantity: number;
    currency_id: "BRL";
    unit_price: number;
  }>;
  external_reference: string;
  metadata: { gift_id: string; gift_name: string; wedding: string };
  back_urls: { success: string; pending: string; failure: string };
  auto_return: "approved";
  notification_url: string;
  payment_methods: {
    excluded_payment_types: Array<{ id: "ticket" | "atm" }>;
    installments: number;
  };
};

export type PreferenceGateway = {
  create(input: {
    body: PreferenceBody;
    requestOptions: { idempotencyKey: string };
  }): Promise<{
    id?: string;
    init_point?: string;
    sandbox_init_point?: string;
  }>;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function readGiftId(payload: unknown) {
  if (!isRecord(payload) || typeof payload.giftId !== "string") {
    throw new CheckoutRequestError("Selecione um presente válido.", 400, "INVALID_GIFT_ID");
  }

  const giftId = payload.giftId.trim();

  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(giftId) || giftId.length > 100) {
    throw new CheckoutRequestError("Selecione um presente válido.", 400, "INVALID_GIFT_ID");
  }

  return giftId;
}

export function resolveGiftForCheckout(giftId: string, catalog: readonly Gift[] = gifts) {
  const gift = findGiftById(giftId, catalog);

  if (!gift) {
    throw new CheckoutRequestError("Presente não encontrado.", 404, "GIFT_NOT_FOUND");
  }

  if (!gift.active) {
    throw new CheckoutRequestError("Este presente não está disponível no momento.", 409, "GIFT_INACTIVE");
  }

  return gift;
}

export function createExternalReference(giftId: string, uuid: string) {
  return `wedding-gift_${giftId}_${uuid}`;
}

export function buildPreferenceBody(gift: Gift, siteUrl: string, externalReference: string): PreferenceBody {
  return {
    items: [
      {
        id: gift.id,
        title: gift.title,
        description: gift.description,
        quantity: 1,
        currency_id: "BRL",
        unit_price: gift.price
      }
    ],
    external_reference: externalReference,
    metadata: {
      gift_id: gift.id,
      gift_name: gift.title,
      wedding: "anna-julia-e-lucas-lima"
    },
    back_urls: {
      success: `${siteUrl}/presentes/sucesso`,
      pending: `${siteUrl}/presentes/pendente`,
      failure: `${siteUrl}/presentes/erro`
    },
    auto_return: "approved",
    notification_url: `${siteUrl}/api/mercado-pago/webhook`,
    payment_methods: {
      excluded_payment_types: [{ id: "ticket" }, { id: "atm" }],
      installments: 12
    }
  };
}

function isMercadoPagoCheckoutUrl(value: string | undefined): value is string {
  if (!value) return false;

  try {
    const url = new URL(value);
    return (
      url.protocol === "https:" &&
      (url.hostname === "mercadopago.com" ||
        url.hostname.endsWith(".mercadopago.com") ||
        url.hostname === "mercadopago.com.br" ||
        url.hostname.endsWith(".mercadopago.com.br"))
    );
  } catch {
    return false;
  }
}

export function selectCheckoutUrl(
  response: Awaited<ReturnType<PreferenceGateway["create"]>>,
  environment: string | undefined
) {
  const checkoutUrl = environment === "test" ? response.sandbox_init_point : response.init_point;

  if (!isMercadoPagoCheckoutUrl(checkoutUrl)) {
    throw new CheckoutRequestError(
      "O provedor não retornou uma URL de pagamento válida.",
      502,
      "CHECKOUT_URL_MISSING"
    );
  }

  return checkoutUrl;
}

type CreateGiftPreferenceInput = {
  payload: unknown;
  gateway: PreferenceGateway;
  siteUrl: string;
  environment?: string;
  uuid: string;
  catalog?: readonly Gift[];
  paymentRepository?: Pick<
    GiftPaymentRepository,
    "createGiftPayment" | "updateGiftPaymentPreference" | "markPreferenceCreationFailed"
  >;
};

export async function createGiftPreference({
  payload,
  gateway,
  siteUrl,
  environment,
  uuid,
  catalog = gifts,
  paymentRepository
}: CreateGiftPreferenceInput) {
  const giftId = readGiftId(payload);
  const gift = resolveGiftForCheckout(giftId, catalog);
  const externalReference = createExternalReference(gift.id, uuid);

  if (paymentRepository) {
    await paymentRepository.createGiftPayment({
      giftId: gift.id,
      giftName: gift.title,
      giftPrice: gift.price,
      externalReference,
      currencyId: "BRL"
    });
  }

  try {
    const result = await gateway.create({
      body: buildPreferenceBody(gift, siteUrl, externalReference),
      requestOptions: { idempotencyKey: uuid }
    });
    const checkoutUrl = selectCheckoutUrl(result, environment);

    if (!result.id) {
      throw new CheckoutRequestError(
        "O provedor não retornou o identificador da preferência.",
        502,
        "PREFERENCE_ID_MISSING"
      );
    }

    if (paymentRepository) {
      await paymentRepository.updateGiftPaymentPreference(externalReference, result.id);
    }

    return {
      checkoutUrl,
      preferenceId: result.id,
      externalReference
    };
  } catch (error) {
    if (!paymentRepository) throw error;

    try {
      await paymentRepository.markPreferenceCreationFailed(externalReference);
    } catch (recoveryError) {
      throw new CheckoutPersistenceRecoveryError(error, recoveryError);
    }

    throw error;
  }
}
