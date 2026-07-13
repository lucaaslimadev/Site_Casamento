import type { GiftPaymentStatus } from "@/src/types/gift-payment";

export type WeddingGiftPaymentRow = {
  id: string;
  gift_id: string;
  gift_name: string;
  gift_price: number;
  external_reference: string;
  preference_id: string | null;
  payment_id: string | null;
  merchant_order_id: string | null;
  status: GiftPaymentStatus;
  status_detail: string | null;
  payment_method_id: string | null;
  payment_type_id: string | null;
  transaction_amount: number | null;
  currency_id: string | null;
  payer_email: string | null;
  payer_first_name: string | null;
  payer_last_name: string | null;
  date_approved: string | null;
  created_at: string;
  updated_at: string;
};

export type WeddingGiftPaymentInsert = {
  id?: string;
  gift_id: string;
  gift_name: string;
  gift_price: number;
  external_reference: string;
  preference_id?: string | null;
  payment_id?: string | null;
  merchant_order_id?: string | null;
  status?: GiftPaymentStatus;
  status_detail?: string | null;
  payment_method_id?: string | null;
  payment_type_id?: string | null;
  transaction_amount?: number | null;
  currency_id?: string | null;
  payer_email?: string | null;
  payer_first_name?: string | null;
  payer_last_name?: string | null;
  date_approved?: string | null;
  created_at?: string;
  updated_at?: string;
};

export type WeddingGiftPaymentUpdate = Partial<Omit<WeddingGiftPaymentInsert, "external_reference">>;

export type Database = {
  public: {
    Tables: {
      wedding_gift_payments: {
        Row: WeddingGiftPaymentRow;
        Insert: WeddingGiftPaymentInsert;
        Update: WeddingGiftPaymentUpdate;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
