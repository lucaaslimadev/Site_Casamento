export const weddingGiftReferencePattern =
  /^wedding-gift_([a-z0-9]+(?:-[a-z0-9]+)*)_([0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})$/i;

export function parseGiftIdFromExternalReference(externalReference: string | undefined) {
  if (!externalReference?.startsWith("wedding-gift_")) return undefined;
  return externalReference.match(weddingGiftReferencePattern)?.[1];
}

export function isValidExternalReference(value: string | null | undefined): value is string {
  return typeof value === "string" && weddingGiftReferencePattern.test(value);
}
