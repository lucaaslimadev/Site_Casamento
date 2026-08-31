"use client";

import { motion } from "framer-motion";
import { Heart } from "lucide-react";
import { useMemo, useState } from "react";
import { giftCategories, gifts, type Gift } from "@/src/data/gifts";
import { AnimatedSection } from "./AnimatedSection";
import { GiftCard } from "./GiftCard";
import { GiftPaymentModal } from "./GiftPaymentModal";

const featuredGiftIds = [
  "primeiro-lugar-fila-buffet",
  "rolo-macarrao-emergencias",
  "jogo-panelas-moderno",
  "capacete-contra-rolo",
  "cobertor-coberta-razao",
  "calmantes-dia-casamento",
  "engordar-porquinho",
  "bar-do-noivo"
];

function BotanicalSprig({ side }: { side: "left" | "right" }) {
  return (
    <span className={`gift-botanical gift-botanical-${side}`} aria-hidden="true">
      <span className="gift-botanical-stem" />
      <span className="gift-leaf gift-leaf-1" />
      <span className="gift-leaf gift-leaf-2" />
      <span className="gift-leaf gift-leaf-3" />
      <span className="gift-leaf gift-leaf-4" />
      <span className="gift-leaf gift-leaf-5" />
    </span>
  );
}

export function GiftsSection() {
  const [activeCategory, setActiveCategory] = useState<(typeof giftCategories)[number]>("Todos");
  const [selectedGift, setSelectedGift] = useState<Gift | null>(null);

  const filteredGifts = useMemo(() => {
    const orderedGifts =
      activeCategory === "Todos"
        ? [
            ...featuredGiftIds
              .map((id) => gifts.find((gift) => gift.id === id))
              .filter((gift): gift is Gift => Boolean(gift)),
            ...gifts.filter((gift) => !featuredGiftIds.includes(gift.id))
          ]
        : gifts;

    return activeCategory === "Todos"
      ? orderedGifts
      : orderedGifts.filter((gift) => gift.category === activeCategory);
  }, [activeCategory]);

  function handleCategoryChange(category: (typeof giftCategories)[number]) {
    setActiveCategory(category);
  }

  return (
    <AnimatedSection id="presentes" className="gift-shop-section section-padding">
      <div className="paper-noise absolute inset-0" />
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <motion.header
          className="gift-shop-header"
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="gift-shop-label">A LOJA DIVERTIDA DOS NOIVOS</p>
          <div className="gift-heart-divider" aria-hidden="true">
            <span />
            <Heart />
            <span />
          </div>

          <div className="gift-story-panel">
            <span className="invitation-corner invitation-corner-tl" aria-hidden="true" />
            <span className="invitation-corner invitation-corner-tr" aria-hidden="true" />
            <span className="invitation-corner invitation-corner-bl" aria-hidden="true" />
            <span className="invitation-corner invitation-corner-br" aria-hidden="true" />
            <span className="gift-heart-seal" aria-hidden="true"><Heart /></span>
            <BotanicalSprig side="left" />
            <BotanicalSprig side="right" />
            <span className="gift-quote-mark gift-quote-open" aria-hidden="true">“</span>
            <span className="gift-quote-mark gift-quote-close" aria-hidden="true">”</span>

            <div className="gift-story-content">
              <h2>Celebre este novo capítulo com a gente</h2>
              <div className="gift-story-divider" aria-hidden="true">
                <span />
                <Heart />
                <span />
              </div>
              <p>Cada presente se transforma em uma lembrança de quem fez parte do nosso grande dia.</p>
            </div>
          </div>
        </motion.header>

        <div className="gift-filters" aria-label="Filtrar presentes por categoria">
          {giftCategories.map((category) => (
            <button
              className={category === activeCategory ? "filter-chip filter-chip-active" : "filter-chip"}
              type="button"
              key={category}
              aria-pressed={category === activeCategory}
              onClick={() => handleCategoryChange(category)}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="gift-list-summary" aria-live="polite">
          <span />
          <p>
            {activeCategory === "Todos"
              ? `Explore todos os ${filteredGifts.length} presentes da nossa lista`
              : `${filteredGifts.length} presentes em ${activeCategory}`}
          </p>
          <span />
        </div>

        <motion.div layout className="gift-list-grid mt-10">
          {filteredGifts.map((gift) => (
            <GiftCard gift={gift} key={gift.id} onPresent={setSelectedGift} />
          ))}
        </motion.div>

        <div className="mt-12 flex flex-col items-center gap-4 text-center">
          <p className="text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-[#9a713e]">
            Escolha o presente que mais combina com você.
          </p>
        </div>
      </div>

      <GiftPaymentModal gift={selectedGift} onClose={() => setSelectedGift(null)} />
    </AnimatedSection>
  );
}
