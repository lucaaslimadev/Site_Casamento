import "server-only";

import { getSupabaseAdminClient } from "@/src/lib/supabase-admin";
import {
  createSupabaseGiftPaymentRepository,
  type GiftPaymentRepository
} from "@/src/lib/repositories/gift-payment-repository";

let cachedRepository: GiftPaymentRepository | null = null;

export function getGiftPaymentRepository() {
  if (!cachedRepository) {
    cachedRepository = createSupabaseGiftPaymentRepository(getSupabaseAdminClient());
  }

  return cachedRepository;
}
