import type { Metadata } from "next";
import { RefreshCcw } from "lucide-react";
import { PaymentReturnPage } from "@/components/PaymentReturnPage";

export const metadata: Metadata = { title: "Pagamento não concluído | Anna Júlia & Lucas" };

export default function GiftFailurePage() {
  return (
    <PaymentReturnPage
      eyebrow="Você pode tentar novamente"
      title="O pagamento não foi concluído"
      description="Nenhum problema. Você pode tentar novamente ou escolher outro presente."
      icon={RefreshCcw}
      actions={[
        { href: "/#presentes", label: "Tentar novamente", primary: true },
        { href: "/#presentes", label: "Voltar para os presentes" }
      ]}
    />
  );
}
