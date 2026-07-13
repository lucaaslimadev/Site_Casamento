"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { Gift as GiftIcon } from "lucide-react";
import { PremiumTiltCard } from "@/components/ui/PremiumTiltCard";
import type { Gift } from "@/src/data/gifts";

type GiftCardProps = {
  gift: Gift;
  onPresent: (gift: Gift) => void;
};

const currencyFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  maximumFractionDigits: 2
});

export function GiftCard({ gift, onPresent }: GiftCardProps) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 12 }}
      transition={{ duration: 0.28 }}
    >
      <PremiumTiltCard className="h-full">
        <article className="gift-list-card">
          <div className="gift-list-image">
            <Image
              src={gift.image}
              alt={`Imagem divertida do presente: ${gift.title}`}
              fill
              sizes="(max-width: 768px) 92vw, (max-width: 1280px) 44vw, 360px"
              className="object-cover"
            />
          </div>

          <div className="flex flex-1 flex-col p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <span className="gift-tag">{gift.category}</span>
              <span className="font-serif text-2xl text-[#d7b98c]">A | L</span>
            </div>

            <h3 className="mt-5 font-serif text-3xl font-medium leading-tight text-[#1f1a17]">
              {gift.title}
            </h3>
            <p className="mt-3 text-sm leading-7 text-[#3d2f25]/72">{gift.description}</p>

            <div className="mt-auto pt-6">
              <p className="font-serif text-4xl text-[#9a713e]">{currencyFormatter.format(gift.price)}</p>
              <p className="mt-3 text-xs leading-5 text-[#3d2f25]/65">
                Pague com Pix ou cartão pelo Mercado Pago.
              </p>
              <button className="button-primary mt-5 w-full" type="button" onClick={() => onPresent(gift)}>
                <GiftIcon className="h-4 w-4" strokeWidth={1.5} />
                Presentear
              </button>
            </div>
          </div>
        </article>
      </PremiumTiltCard>
    </motion.div>
  );
}
