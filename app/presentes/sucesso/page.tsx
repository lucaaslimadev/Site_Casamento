import type { Metadata } from "next";
import { HeartHandshake } from "lucide-react";
import { PaymentReturnPage } from "@/components/PaymentReturnPage";

export const metadata: Metadata = { title: "Presente recebido com carinho | Anna Júlia & Lucas" };

export default function GiftSuccessPage() {
  return (
    <PaymentReturnPage
      eyebrow="Obrigado por celebrar conosco"
      title="Presente recebido com carinho"
      description="Muito obrigado por fazer parte da nossa história e contribuir com um pedacinho da nossa lua de mel."
      secondaryText="A confirmação definitiva do pagamento acontece de forma automática. Em alguns casos, ela pode levar alguns instantes."
      icon={HeartHandshake}
      showPaymentStatus
      actions={[
        { href: "/#inicio", label: "Voltar para o site", primary: true },
        { href: "/#presentes", label: "Ver outros presentes" }
      ]}
    />
  );
}
