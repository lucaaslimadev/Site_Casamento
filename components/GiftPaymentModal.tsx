"use client";

import { AnimatePresence, motion } from "framer-motion";
import { initMercadoPago, Payment } from "@mercadopago/sdk-react";
import { ArrowRight, CheckCircle2, LoaderCircle, ShieldCheck, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import type { Gift } from "@/src/data/gifts";

type GiftPaymentModalProps = {
  gift: Gift | null;
  onClose: () => void;
};

const currencyFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  maximumFractionDigits: 2
});

const focusableSelector =
  'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

const mercadoPagoPublicKey = process.env.NEXT_PUBLIC_MERCADO_PAGO_PUBLIC_KEY;

if (mercadoPagoPublicKey) {
  initMercadoPago(mercadoPagoPublicKey, { locale: "pt-BR" });
}

type PaymentIntent = {
  externalReference: string;
  amount: number;
  giftId: string;
};

type PaymentResult = {
  status?: string;
  pix?: { qrCode?: string; qrCodeBase64?: string };
};

function getBrickFormData(submission: unknown) {
  if (
    typeof submission === "object" &&
    submission !== null &&
    "formData" in submission &&
    typeof submission.formData === "object" &&
    submission.formData !== null
  ) {
    return submission.formData;
  }

  return submission;
}

export function GiftPaymentModal({ gift, onClose }: GiftPaymentModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const isLoadingRef = useRef(false);
  const onCloseRef = useRef(onClose);
  const titleId = useId();
  const descriptionId = useId();
  const [intent, setIntent] = useState<PaymentIntent | null>(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [paymentResult, setPaymentResult] = useState<PaymentResult | null>(null);
  isLoadingRef.current = isLoading;
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!gift) return;

    setIntent(null);
    setError("");
    setIsLoading(false);
    setPaymentResult(null);
    const previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusables = dialogRef.current?.querySelectorAll<HTMLElement>(focusableSelector);
    focusables?.[0]?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !isLoadingRef.current) {
        event.preventDefault();
        onCloseRef.current();
        return;
      }

      if (event.key !== "Tab") return;

      const currentFocusables = Array.from(
        dialogRef.current?.querySelectorAll<HTMLElement>(focusableSelector) ?? []
      );

      if (currentFocusables.length === 0) return;

      const first = currentFocusables[0];
      const last = currentFocusables[currentFocusables.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus();
    };
  }, [gift]);

  async function preparePayment() {
    if (!gift) return;
    if (!mercadoPagoPublicKey) {
      setError("O pagamento ainda não está configurado. Tente novamente mais tarde.");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const response = await fetch("/api/mercado-pago/create-payment-intent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ giftId: gift.id })
      });
      const data = (await response.json().catch(() => ({}))) as PaymentIntent & { error?: string };

      if (!response.ok || !data.externalReference || data.giftId !== gift.id || data.amount !== gift.price) {
        throw new Error(data.error || "Não foi possível preparar o pagamento.");
      }

      setIntent(data);
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "Não foi possível preparar o pagamento.");
    } finally {
      setIsLoading(false);
    }
  }

  async function submitPayment(submission: unknown) {
    if (!gift || !intent) return;

    setError("");
    const response = await fetch("/api/mercado-pago/process-payment", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        giftId: gift.id,
        externalReference: intent.externalReference,
        formData: getBrickFormData(submission)
      })
    });
    const data = (await response.json().catch(() => ({}))) as PaymentResult & { error?: string };

    if (!response.ok) {
      const message = data.error || "Não foi possível processar o pagamento agora. Tente novamente.";
      setError(message);
      throw new Error(message);
    }

    setPaymentResult(data);
  }

  return (
    <AnimatePresence>
      {gift ? (
        <motion.div
          className="fixed inset-0 z-[90] flex items-center justify-center bg-[#1f1a17]/78 p-4 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !isLoading) onClose();
          }}
        >
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={descriptionId}
            aria-busy={isLoading}
            className="relative max-h-[calc(100svh-2rem)] w-full max-w-xl overflow-y-auto border border-[#d7b98c]/50 bg-[#fbf7f0] p-6 shadow-[0_34px_100px_rgba(0,0,0,0.36)] sm:p-8"
            initial={{ opacity: 0, y: 22, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.98 }}
            transition={{ duration: 0.28 }}
          >
            <span className="invitation-corner invitation-corner-tl" aria-hidden="true" />
            <span className="invitation-corner invitation-corner-tr" aria-hidden="true" />
            <span className="invitation-corner invitation-corner-bl" aria-hidden="true" />
            <span className="invitation-corner invitation-corner-br" aria-hidden="true" />

            <button
              className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center border border-[#d7b98c]/45 text-[#3d2f25] transition hover:bg-[#f3eadc] disabled:cursor-not-allowed disabled:opacity-40"
              type="button"
              aria-label="Fechar confirmação do presente"
              disabled={isLoading}
              onClick={onClose}
            >
              <X className="h-5 w-5" strokeWidth={1.5} />
            </button>

            <p className="eyebrow pr-12 text-left">Um gesto de carinho</p>
            <h3 id={titleId} className="mt-4 pr-12 font-serif text-4xl font-medium leading-tight text-[#1f1a17] sm:text-5xl">
              Você escolheu um presente especial
            </h3>

            <div className="mt-7 border border-[#d7b98c]/32 bg-[#fffaf3]/78 p-5 sm:p-6">
              <p className="font-serif text-3xl leading-tight text-[#1f1a17]">{gift.title}</p>
              <p className="mt-3 text-sm leading-7 text-[#3d2f25]/72">{gift.description}</p>
              <p className="mt-5 font-serif text-4xl text-[#9a713e]">
                {currencyFormatter.format(gift.price)}
              </p>
            </div>

            <div id={descriptionId} className="mt-6 flex gap-3 text-sm leading-7 text-[#3d2f25]/72">
              <ShieldCheck className="mt-1 h-5 w-5 shrink-0 text-[#9f7441]" strokeWidth={1.5} aria-hidden="true" />
              <p>
                O pagamento acontece aqui no site, com segurança do Mercado Pago. Escolha Pix ou
                cartão para concluir sua contribuição.
              </p>
            </div>

            {!intent && !paymentResult ? (
              <div className="mt-7 grid gap-3 sm:grid-cols-[1fr_auto]">
                <button className="button-primary w-full" type="button" disabled={isLoading} onClick={preparePayment}>
                  {isLoading ? <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" /> : <ArrowRight className="h-4 w-4" aria-hidden="true" />}
                  {isLoading ? "Preparando pagamento…" : "Escolher forma de pagamento"}
                </button>
                <button className="button-secondary w-full sm:w-auto" type="button" disabled={isLoading} onClick={onClose}>
                  Voltar
                </button>
              </div>
            ) : null}

            {intent && !paymentResult ? (
              <div className="mt-7 border-t border-[#d7b98c]/35 pt-6">
                <div className="mb-5 border border-[#d7b98c]/30 bg-[#fffaf3]/80 p-4 text-sm leading-6 text-[#3d2f25]/75">
                  <p className="font-medium text-[#3d2f25]">Como funciona</p>
                  <ul className="mt-2 grid gap-2 pl-5 marker:text-[#9f7441]">
                    <li>
                      <strong>Pix:</strong> informe o e-mail apenas para identificação. Ao clicar em
                      “Pagar”, o QR Code e o código copia-e-cola aparecem aqui mesmo — sem esperar
                      um e-mail.
                    </li>
                    <li>
                      <strong>Cartão:</strong> escolha essa opção, preencha os dados e selecione as
                      parcelas disponíveis. “Pagar” só confirma a contribuição depois dessa etapa.
                    </li>
                  </ul>
                </div>
                <Payment
                  initialization={{ amount: intent.amount }}
                  customization={{
                    paymentMethods: {
                      maxInstallments: 12,
                      creditCard: "all",
                      debitCard: "all",
                      bankTransfer: "all",
                      types: { excluded: ["ticket", "atm"] }
                    }
                  }}
                  locale="pt-BR"
                  onSubmit={submitPayment}
                  onError={() => setError("Não foi possível carregar as formas de pagamento. Tente novamente.")}
                />
              </div>
            ) : null}

            {paymentResult ? (
              <div className="mt-7 border border-[#b99766]/45 bg-[#fffaf3] p-5 text-center">
                <CheckCircle2 className="mx-auto h-7 w-7 text-[#8e6a3b]" strokeWidth={1.4} aria-hidden="true" />
                <p className="mt-3 font-serif text-2xl text-[#1f1a17]">
                  {paymentResult.status === "approved" ? "Pagamento confirmado" : "Pagamento em processamento"}
                </p>
                {paymentResult.pix?.qrCodeBase64 ? (
                  <>
                    <img className="mx-auto mt-5 h-44 w-44" src={`data:image/png;base64,${paymentResult.pix.qrCodeBase64}`} alt="QR Code Pix" />
                    <p className="mt-4 text-sm leading-6 text-[#3d2f25]/72">Escaneie o QR Code ou copie o código Pix abaixo.</p>
                    <textarea className="mt-3 w-full border border-[#d7b98c]/45 bg-white p-3 text-xs text-[#3d2f25]" readOnly value={paymentResult.pix.qrCode ?? ""} aria-label="Código Pix copia e cola" />
                  </>
                ) : null}
                <button className="button-secondary mt-5" type="button" onClick={onClose}>Fechar</button>
              </div>
            ) : null}

            <p className="mt-5 min-h-6 text-sm leading-6 text-[#9b3f35]" role="status" aria-live="polite">
              {error}
            </p>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
