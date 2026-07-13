import type { Metadata } from "next";
import { Clock3 } from "lucide-react";
import { PaymentReturnPage } from "@/components/PaymentReturnPage";

export const metadata: Metadata = { title: "Pagamento em processamento | Anna Júlia & Lucas" };

export default function GiftPendingPage() {
  return (
    <PaymentReturnPage
      eyebrow="Estamos aguardando a confirmação"
      title="Seu pagamento está sendo processado"
      description="Assim que o Mercado Pago concluir a análise ou confirmar o Pix, nosso webhook fará a confirmação segura do pagamento."
      icon={Clock3}
      showPaymentStatus
      actions={[{ href: "/#inicio", label: "Voltar para o site", primary: true }]}
    />
  );
}
