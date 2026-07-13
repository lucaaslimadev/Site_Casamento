"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, LoaderCircle, ShieldCheck, X } from "lucide-react";
import { useEffect, useId, useRef } from "react";
import type { Gift } from "@/src/data/gifts";
import { useMercadoPagoCheckout } from "@/src/hooks/useMercadoPagoCheckout";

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

export function GiftPaymentModal({ gift, onClose }: GiftPaymentModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const isLoadingRef = useRef(false);
  const onCloseRef = useRef(onClose);
  const titleId = useId();
  const descriptionId = useId();
  const { error, isLoading, reset, startCheckout } = useMercadoPagoCheckout();
  isLoadingRef.current = isLoading;
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!gift) return;

    reset();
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
  }, [gift, reset]);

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
                O pagamento será processado com segurança pelo Mercado Pago. Você poderá escolher
                Pix ou cartão na próxima etapa.
              </p>
            </div>

            <div className="mt-7 grid gap-3 sm:grid-cols-[1fr_auto]">
              <button
                className="button-primary w-full"
                type="button"
                disabled={isLoading}
                onClick={() => startCheckout(gift.id)}
              >
                {isLoading ? (
                  <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                )}
                {isLoading ? "Abrindo pagamento…" : "Continuar para o pagamento"}
              </button>
              <button
                className="button-secondary w-full sm:w-auto"
                type="button"
                disabled={isLoading}
                onClick={onClose}
              >
                Voltar
              </button>
            </div>

            <p className="mt-5 min-h-6 text-sm leading-6 text-[#9b3f35]" role="status" aria-live="polite">
              {error}
            </p>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
