"use client";

import { motion } from "framer-motion";
import { CalendarDays, Clock3, ExternalLink, MapPin, Navigation } from "lucide-react";
import { AnimatedSection } from "./AnimatedSection";

const googleMapsUrl =
  "https://www.google.com/local/place/fid/0x94c72723b5bbce2f:0xacb2a8a7cdf95a97/photosphere?iu=https://streetviewpixels-pa.googleapis.com/v1/thumbnail?panoid%3D3z_wPUxOPRW18d3KM1i2-w%26cb_client%3Dsearch.gws-prod.gps%26yaw%3D269.94742%26pitch%3D0%26thumbfov%3D100%26w%3D0%26h%3D0&ik=CAISFjN6X3dQVXhPUFJXMThkM0tNMWkyLXc%3D&sa=X&ved=2ahUKEwiKs8_npdCVAxVfgGEGHblyOZoQpx96BAgcEBI";

const wazeUrl =
  "https://www.waze.com/pt-BR/live-map/directions/espaco-andrioli-r.-jandiro-villas-boas-746-botucatu?to=place.w.204146211.2041462114.3120177";

export function WeddingDaySection() {
  return (
    <AnimatedSection id="grande-dia" className="event-section section-padding">
      <div className="paper-noise absolute inset-0" />
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <motion.div
          className="event-invitation"
          initial={{ opacity: 0, y: 24, scale: 0.985 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="invitation-corner invitation-corner-tl" aria-hidden="true" />
          <span className="invitation-corner invitation-corner-tr" aria-hidden="true" />
          <span className="invitation-corner invitation-corner-bl" aria-hidden="true" />
          <span className="invitation-corner invitation-corner-br" aria-hidden="true" />

          <div className="event-invitation-content">
            <p className="event-eyebrow">NOSSO ENCONTRO ESTÁ MARCADO</p>
            <div className="event-small-divider" aria-hidden="true"><span /></div>

            <h2 className="event-title">O Grande Dia</h2>

            <div className="event-meta" aria-label="Data e horário do casamento">
              <div className="event-meta-item">
                <CalendarDays aria-hidden="true" />
                <span>07 de novembro de 2026</span>
              </div>
              <span className="event-meta-separator" aria-hidden="true" />
              <div className="event-meta-item">
                <Clock3 aria-hidden="true" />
                <span>18h00</span>
              </div>
            </div>

            <div className="event-main-divider" aria-hidden="true"><span /></div>

            <div className="event-venue">
              <div className="event-venue-title">
                <MapPin aria-hidden="true" />
                <h3>Espaço Andriolli 1</h3>
              </div>
              <address>Rua Jandiro Villas Boas, 746 · Botucatu – SP</address>
              <p>Cerimônia e recepção no mesmo local.</p>
            </div>

            <div className="event-actions">
              <a
                className="event-button event-button-primary"
                href={googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Abrir Espaço Andriolli 1 no Google Maps em uma nova aba"
              >
                <MapPin aria-hidden="true" />
                <span>Abrir no Google Maps</span>
                <ExternalLink className="event-external-icon" aria-hidden="true" />
              </a>
              <a
                className="event-button event-button-secondary"
                href={wazeUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Abrir Espaço Andriolli 1 no Waze em uma nova aba"
              >
                <Navigation aria-hidden="true" />
                <span>Abrir no Waze</span>
              </a>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatedSection>
  );
}
