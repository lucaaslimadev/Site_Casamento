"use client";

import { Send } from "lucide-react";
import { AnimatedSection } from "./AnimatedSection";
import { SectionHeading } from "./SectionHeading";
import { rsvpFields } from "@/lib/wedding-content";

export function RsvpSection() {
  return (
    <AnimatedSection id="confirmar" className="section-padding bg-[#fffaf3]">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 sm:px-8 lg:grid-cols-[0.85fr_1.15fr]">
        <SectionHeading eyebrow="Confirmação de Presença" title="Celebre conosco" align="left">
          Sua presença é parte essencial da nossa celebração. Preencha seus dados para nos ajudar a
          organizar esse dia com todo o cuidado que ele merece.
        </SectionHeading>

        <form className="rsvp-form">
          <div className="grid gap-5 sm:grid-cols-2">
            {rsvpFields.map((field) => (
              <label className={field.id === "name" ? "field sm:col-span-2" : "field"} key={field.id}>
                <span>{field.label}</span>
                <input
                  min={field.type === "number" ? 0 : undefined}
                  name={field.id}
                  placeholder={field.placeholder}
                  type={field.type}
                />
              </label>
            ))}
            <label className="field sm:col-span-2">
              <span>Mensagem opcional</span>
              <textarea
                name="message"
                placeholder="Deixe uma mensagem para os noivos"
                rows={5}
              />
            </label>
          </div>
          <button className="button-primary mt-7 w-full justify-center sm:w-auto" type="button">
            <Send className="h-4 w-4" strokeWidth={1.5} />
            Confirmar presença
          </button>
          <p className="mt-5 text-sm leading-6 text-stone-500">
            Formulário visual pronto para futura integração com envio por API, planilha ou WhatsApp.
          </p>
        </form>
      </div>
    </AnimatedSection>
  );
}
