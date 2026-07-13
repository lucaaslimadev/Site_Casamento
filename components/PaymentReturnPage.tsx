import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { Suspense } from "react";
import { PaymentStatusNotice } from "@/components/PaymentStatusNotice";

type ReturnAction = {
  href: string;
  label: string;
  primary?: boolean;
};

type PaymentReturnPageProps = {
  eyebrow: string;
  title: string;
  description: string;
  secondaryText?: string;
  icon: LucideIcon;
  actions: ReturnAction[];
  showPaymentStatus?: boolean;
};

export function PaymentReturnPage({
  eyebrow,
  title,
  description,
  secondaryText,
  icon: Icon,
  actions,
  showPaymentStatus = false
}: PaymentReturnPageProps) {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#f3eadc] px-4 py-16 text-[#1f1a17] sm:px-8">
      <div className="paper-noise absolute inset-0" aria-hidden="true" />
      <div className="absolute -left-32 top-8 h-80 w-80 rounded-full bg-[#d7b98c]/22 blur-3xl" aria-hidden="true" />
      <div className="absolute -right-32 bottom-8 h-96 w-96 rounded-full bg-white/65 blur-3xl" aria-hidden="true" />

      <section className="relative w-full max-w-3xl border border-[#d7b98c]/55 bg-[#fbf7f0]/96 px-6 py-12 text-center shadow-[0_35px_100px_rgba(61,47,37,0.16)] sm:px-12 sm:py-16">
        <span className="invitation-corner invitation-corner-tl" aria-hidden="true" />
        <span className="invitation-corner invitation-corner-tr" aria-hidden="true" />
        <span className="invitation-corner invitation-corner-bl" aria-hidden="true" />
        <span className="invitation-corner invitation-corner-br" aria-hidden="true" />

        <Link href="/#inicio" className="font-serif text-xl tracking-[0.3em] text-[#9f7441]" aria-label="Voltar ao início">
          A | L
        </Link>
        <div className="mx-auto mt-8 flex h-16 w-16 items-center justify-center rounded-full border border-[#d7b98c]/55 bg-[#fffaf3] text-[#9f7441]">
          <Icon className="h-7 w-7" strokeWidth={1.35} aria-hidden="true" />
        </div>
        <p className="eyebrow mt-7">{eyebrow}</p>
        <h1 className="mx-auto mt-5 max-w-2xl font-serif text-5xl font-medium leading-[0.98] sm:text-6xl">
          {title}
        </h1>
        <p className="mx-auto mt-7 max-w-xl text-base leading-8 text-[#3d2f25]/78">{description}</p>
        {secondaryText ? (
          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-[#3d2f25]/62">{secondaryText}</p>
        ) : null}
        {showPaymentStatus ? (
          <Suspense fallback={null}>
            <PaymentStatusNotice />
          </Suspense>
        ) : null}

        <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
          {actions.map((action) => (
            <Link
              key={`${action.href}-${action.label}`}
              href={action.href}
              className={action.primary ? "button-primary" : "button-secondary"}
            >
              {action.label}
            </Link>
          ))}
        </div>

        <p className="mt-10 font-serif text-lg italic text-[#9a713e]">Com carinho, Anna Júlia & Lucas</p>
      </section>
    </main>
  );
}
