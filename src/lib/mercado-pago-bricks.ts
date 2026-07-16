import { findGiftById, gifts, type Gift } from "@/src/data/gifts";
import {
  CheckoutRequestError,
  createExternalReference,
  readGiftId,
  resolveGiftForCheckout
} from "@/src/lib/mercado-pago-checkout";
import { isValidExternalReference, parseGiftIdFromExternalReference } from "@/src/lib/payment-reference";
import type { GiftPaymentRepository } from "@/src/lib/repositories/gift-payment-repository";

type UnknownRecord = Record<string, unknown>;

export type BrickPaymentInput = {
  externalReference: string;
  giftId: string;
  formData: UnknownRecord;
};

export type BrickPaymentBody = {
  transaction_amount: number;
  description: string;
  payment_method_id: string;
  token?: string;
  issuer_id?: number;
  installments?: number;
  payer: {
    email: string;
    identification?: { type: string; number: string };
  };
  external_reference: string;
  metadata: { gift_id: string; gift_name: string; wedding: string };
  notification_url: string;
};

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readString(value: unknown, field: string, maxLength = 255) {
  if (typeof value !== "string" || !value.trim() || value.trim().length > maxLength) {
    throw new CheckoutRequestError("Não foi possível validar os dados do pagamento.", 400, `INVALID_${field}`);
  }

  return value.trim();
}

function readOptionalString(value: unknown, field: string, maxLength = 255) {
  if (value === undefined || value === null || value === "") return undefined;
  return readString(value, field, maxLength);
}

function readPositiveInteger(value: unknown, field: string, maximum: number) {
  const parsed = typeof value === "number" ? value : Number(value);
  if (!Number.isInteger(parsed) || parsed < 1 || parsed > maximum) {
    throw new CheckoutRequestError("Não foi possível validar os dados do pagamento.", 400, `INVALID_${field}`);
  }
  return parsed;
}

function getGiftFromReference(externalReference: string, giftId: string, catalog: readonly Gift[]) {
  if (!isValidExternalReference(externalReference) || parseGiftIdFromExternalReference(externalReference) !== giftId) {
    throw new CheckoutRequestError("A sessão de pagamento expirou. Tente novamente.", 400, "INVALID_PAYMENT_REFERENCE");
  }

  return resolveGiftForCheckout(giftId, catalog);
}

export async function createBrickPaymentIntent({
  payload,
  uuid,
  paymentRepository,
  catalog = gifts
}: {
  payload: unknown;
  uuid: string;
  paymentRepository: Pick<GiftPaymentRepository, "createGiftPayment">;
  catalog?: readonly Gift[];
}) {
  const giftId = readGiftId(payload);
  const gift = resolveGiftForCheckout(giftId, catalog);
  const externalReference = createExternalReference(gift.id, uuid);

  await paymentRepository.createGiftPayment({
    giftId: gift.id,
    giftName: gift.title,
    giftPrice: gift.price,
    externalReference,
    currencyId: "BRL"
  });

  return { externalReference, amount: gift.price, giftId: gift.id };
}

export async function buildBrickPayment({
  payload,
  siteUrl,
  paymentRepository,
  catalog = gifts
}: {
  payload: unknown;
  siteUrl: string;
  paymentRepository: Pick<GiftPaymentRepository, "findGiftPaymentByExternalReference">;
  catalog?: readonly Gift[];
}) {
  if (!isRecord(payload) || !isRecord(payload.formData)) {
    throw new CheckoutRequestError("Não foi possível validar os dados do pagamento.", 400, "INVALID_PAYMENT_DATA");
  }

  const externalReference = readString(payload.externalReference, "PAYMENT_REFERENCE", 180);
  const giftId = readGiftId({ giftId: payload.giftId });
  const gift = getGiftFromReference(externalReference, giftId, catalog);
  const storedPayment = await paymentRepository.findGiftPaymentByExternalReference(externalReference);

  if (!storedPayment || storedPayment.gift_id !== gift.id || storedPayment.gift_price !== gift.price) {
    throw new CheckoutRequestError("A sessão de pagamento expirou. Tente novamente.", 409, "PAYMENT_SESSION_NOT_FOUND");
  }

  const formData = payload.formData;
  const paymentMethodId = readString(formData.payment_method_id, "PAYMENT_METHOD", 80);
  const token = readOptionalString(formData.token, "CARD_TOKEN", 300);
  const email = readString(isRecord(formData.payer) ? formData.payer.email : undefined, "PAYER_EMAIL", 254);
  const payer = isRecord(formData.payer) ? formData.payer : {};
  const identification = isRecord(payer.identification) ? payer.identification : undefined;
  const identificationType = identification ? readOptionalString(identification.type, "IDENTIFICATION_TYPE", 20) : undefined;
  const identificationNumber = identification ? readOptionalString(identification.number, "IDENTIFICATION_NUMBER", 40) : undefined;

  if ((identificationType && !identificationNumber) || (!identificationType && identificationNumber)) {
    throw new CheckoutRequestError("Não foi possível validar os dados do pagamento.", 400, "INVALID_IDENTIFICATION");
  }

  const body: BrickPaymentBody = {
    transaction_amount: gift.price,
    description: gift.title,
    payment_method_id: paymentMethodId,
    ...(token ? { token } : {}),
    ...(formData.issuer_id !== undefined ? { issuer_id: readPositiveInteger(formData.issuer_id, "ISSUER", 99_999_999) } : {}),
    ...(formData.installments !== undefined ? { installments: readPositiveInteger(formData.installments, "INSTALLMENTS", 12) } : {}),
    payer: {
      email,
      ...(identificationType && identificationNumber
        ? { identification: { type: identificationType, number: identificationNumber } }
        : {})
    },
    external_reference: externalReference,
    metadata: {
      gift_id: gift.id,
      gift_name: gift.title,
      wedding: "anna-julia-e-lucas-lima"
    },
    notification_url: `${siteUrl}/api/mercado-pago/webhook`
  };

  return { body, externalReference };
}

export function getGiftForBrick(giftId: string, catalog: readonly Gift[] = gifts) {
  return findGiftById(giftId, catalog);
}
