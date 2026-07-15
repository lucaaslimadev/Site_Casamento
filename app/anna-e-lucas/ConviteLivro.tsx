"use client";

import { type PointerEvent as ReactPointerEvent, useEffect, useRef, useState } from "react";
import { PageFlip } from "page-flip";

import styles from "./ConviteLivro.module.css";

const LINKS = {
  maps: "COLOCAR_LINK_GOOGLE_MAPS_AQUI",
  rsvp: "COLOCAR_LINK_CONFIRMACAO_AQUI",
  gifts: "COLOCAR_LINK_PRESENTES_AQUI",
  site: "https://site-casamento-two-kohl.vercel.app/",
  manual: "COLOCAR_LINK_MANUAL_AQUI",
};

type HotspotKey = keyof typeof LINKS;

const AUDIO_PATH = "/convite-anna-lucas/audio/musica.mp3";

type Hotspot = {
  key: HotspotKey;
  label: string;
  left: number;
  top: number;
  width: number;
  height: number;
};

type PageData = {
  src: string;
  alt: string;
  hotspots?: Hotspot[];
};

const PAGES: PageData[] = [
  {
    src: "/convite-anna-lucas/pages/01-capa-convite-anna-e-lucas.webp",
    alt: "Capa do convite de casamento de Anna e Lucas",
  },
  {
    src: "/convite-anna-lucas/pages/04-save-the-date.webp",
    alt: "Save the date do casamento de Anna e Lucas",
  },
  {
    src: "/convite-anna-lucas/pages/03-convite-principal-data-local.webp",
    alt: "Convite principal com data, horário e local do casamento",
  },
  {
    src: "/convite-anna-lucas/pages/02-menu-interativo-site.png",
    alt: "Acesso ao site do casamento de Anna e Lucas",
    hotspots: [
      { key: "site", label: "Abrir o site do casamento", left: 35.5, top: 69.5, width: 29, height: 17 },
    ],
  },
  {
    src: "/convite-anna-lucas/pages/05-esperamos-por-voce.webp",
    alt: "Mensagem esperamos por você",
  },
  {
    src: "/convite-anna-lucas/pages/06-encerramento-com-amor.webp",
    alt: "Encerramento do convite com amor",
  },
];

const PLACEHOLDER_LABELS: Record<string, string> = {
  maps: "Como chegar",
  rsvp: "Confirmar presença",
  gifts: "Presentes",
  site: "Nosso site",
  manual: "Manual dos convidados",
};

type ModalState = {
  open: boolean;
  title: string;
  message: string;
};

export function ConviteLivro() {
  const flipBookRef = useRef<HTMLDivElement>(null);
  const pageFlipRef = useRef<PageFlip | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const currentPageRef = useRef(0);
  const tapRef = useRef({ x: 0, y: 0, t: 0, moved: false, active: false });
  const lastFlipAtRef = useRef(0);
  const [isEnvelopeOpen, setIsEnvelopeOpen] = useState(false);
  const [isEnvelopeOpening, setIsEnvelopeOpening] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const [isFlipping, setIsFlipping] = useState(false);
  const [isAudioAvailable, setIsAudioAvailable] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [modal, setModal] = useState<ModalState>({
    open: false,
    title: "Link em breve",
    message:
      "Este atalho já está preparado e poderá ser ativado assim que o link definitivo for informado.",
  });

  useEffect(() => {
    const flipBook = flipBookRef.current;

    if (!flipBook) {
      return;
    }

    flipBook.replaceChildren();

    // Limita o DPR a 3 para nao estourar memoria/tempo de desenho em telas 4x.
    const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 1), 3);

    // Modo CANVAS (loadFromImages): o flip e desenhado no canvas, ficando fluido e
    // estavel no mobile (sem os repaints/piscadas do modo HTML). A page-flip
    // dimensiona o canvas em pixels CSS (ignora o devicePixelRatio); por isso
    // interceptamos o tamanho do buffer mais abaixo para renderizar em alta
    // resolucao e preservar a nitidez do desktop.
    const pageFlip = new PageFlip(flipBook, {
      width: 1882,
      height: 3344,
      size: "stretch",
      minWidth: 280,
      maxWidth: 430,
      minHeight: 498,
      maxHeight: 764,
      autoSize: false,
      usePortrait: true,
      showCover: false,
      drawShadow: true,
      maxShadowOpacity: 0.6,
      flippingTime: 800,
      swipeDistance: 24,
      mobileScrollSupport: false,
      clickEventForward: true,
      // Mantemos o clique/arraste nativos (necessario para o flipPrev funcionar
      // e para o clique no desktop). No mobile, a page-flip ignora toques rapidos
      // (zona morta de ~250ms), entao cobrimos esse caso em handlePointer* abaixo.
      disableFlipByClick: false,
      showPageCorners: true,
    });

    pageFlipRef.current = pageFlip;

    pageFlip.on("init", (event) => {
      const page = (event.data as { page: number }).page;
      currentPageRef.current = page;
      setCurrentPage(page);
    });
    pageFlip.on("flip", (event) => {
      const page = event.data as number;
      currentPageRef.current = page;
      setCurrentPage(page);
    });
    pageFlip.on("changeState", (event) => {
      // Esconde a camada de botoes enquanto a pagina esta virando.
      setIsFlipping((event.data as string) !== "read");
    });

    pageFlip.loadFromImages(PAGES.map((page) => page.src));

    // Buffer do canvas em alta resolucao: o atributo width/height passa a ser
    // multiplicado pelo devicePixelRatio e o contexto e escalado de volta, entao
    // a page-flip continua desenhando em coordenadas CSS, mas com nitidez real.
    // O interceptor sobrevive aos resizes internos da page-flip.
    let restoreCanvas: (() => void) | null = null;
    const canvas = flipBook.querySelector("canvas") as HTMLCanvasElement | null;
    const ctx = canvas?.getContext("2d") ?? null;
    const proto = HTMLCanvasElement.prototype;
    const wDesc = Object.getOwnPropertyDescriptor(proto, "width");
    const hDesc = Object.getOwnPropertyDescriptor(proto, "height");

    if (canvas && ctx && wDesc?.get && wDesc.set && hDesc?.get && hDesc.set) {
      const getW = wDesc.get;
      const setW = wDesc.set;
      const getH = hDesc.get;
      const setH = hDesc.set;

      let logicalW = getW.call(canvas) as number;
      let logicalH = getH.call(canvas) as number;

      const applyContext = () => {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
      };

      Object.defineProperty(canvas, "width", {
        configurable: true,
        get() {
          return logicalW;
        },
        set(value: number) {
          logicalW = value;
          setW.call(canvas, Math.max(1, Math.round(value * dpr)));
          applyContext();
        },
      });
      Object.defineProperty(canvas, "height", {
        configurable: true,
        get() {
          return logicalH;
        },
        set(value: number) {
          logicalH = value;
          setH.call(canvas, Math.max(1, Math.round(value * dpr)));
          applyContext();
        },
      });

      restoreCanvas = () => {
        delete (canvas as unknown as { width?: number }).width;
        delete (canvas as unknown as { height?: number }).height;
      };

      // Reaplica o tamanho atual (agora ja escalado) e redesenha nitido.
      const cs = getComputedStyle(canvas);
      canvas.width = parseInt(cs.width, 10) || logicalW;
      canvas.height = parseInt(cs.height, 10) || logicalH;
      // update() existe em runtime mas nao consta nos typings da page-flip.
      (pageFlip as unknown as { update?: () => void }).update?.();
    }

    return () => {
      pageFlipRef.current = null;
      restoreCanvas?.();
      // destroy() existe em runtime mas nao consta nos typings da page-flip;
      // chamamos de forma segura para remover os listeners (resize, touch, etc.).
      (pageFlip as unknown as { destroy?: () => void }).destroy?.();
      flipBook.replaceChildren();
    };
  }, []);

  useEffect(() => {
    const audio = new Audio(AUDIO_PATH);
    audio.loop = true;
    audio.preload = "none";
    audioRef.current = audio;

    fetch(AUDIO_PATH, { method: "HEAD" })
      .then((response) => {
        const contentType = response.headers.get("content-type") || "";
        setIsAudioAvailable(response.ok && contentType.startsWith("audio/"));
      })
      .catch(() => setIsAudioAvailable(false));

    return () => {
      audio.pause();
      audioRef.current = null;
    };
  }, []);

  const progress = ((currentPage + 1) / PAGES.length) * 100;
  const hint =
    currentPage === 0 ? "Puxe o canto ou arraste para folhear" : "Arraste a folha para avançar ou voltar";

  function openHotspot(key: HotspotKey) {
    const link = LINKS[key];

    if (link && !link.startsWith("COLOCAR_LINK_") && !link.startsWith("#")) {
      window.open(link, "_blank", "noopener,noreferrer");
      return;
    }

    setModal({
      open: true,
      title: PLACEHOLDER_LABELS[key] || "Link em breve",
      message:
        "Este atalho já está posicionado no convite. Troque a constante LINKS no arquivo app/anna-e-lucas/ConviteLivro.tsx pelo endereço definitivo para ativá-lo.",
    });
  }

  function flipTo(direction: "next" | "previous") {
    const pageFlip = pageFlipRef.current;

    if (!pageFlip) {
      return;
    }

    const page = currentPageRef.current;

    if (direction === "previous") {
      if (page <= 0) return;
      lastFlipAtRef.current = Date.now();
      pageFlip.flipPrev("bottom");
    } else {
      if (page >= PAGES.length - 1) return;
      lastFlipAtRef.current = Date.now();
      pageFlip.flipNext("bottom");
    }
  }

  // Toque rapido para virar (apenas no MOBILE): tocar na metade direita avanca,
  // na esquerda volta. No desktop o clique nativo da page-flip ja resolve. Aqui
  // so cobrimos o toque rapido (< 250ms), que a page-flip ignora no celular.
  // Nao conflita com swipe/arraste (que movem o dedo) nem com hotspots (botoes).
  function handlePointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "touch" || (event.target as HTMLElement).closest("button")) {
      tapRef.current.active = false;
      return;
    }
    tapRef.current = { x: event.clientX, y: event.clientY, t: Date.now(), moved: false, active: true };
  }

  function handlePointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    const tap = tapRef.current;
    if (!tap.active) return;
    if (Math.abs(event.clientX - tap.x) > 10 || Math.abs(event.clientY - tap.y) > 10) {
      tap.moved = true;
    }
  }

  function handlePointerUp(event: ReactPointerEvent<HTMLDivElement>) {
    const { active, moved, t } = tapRef.current;
    tapRef.current.active = false;

    // < 250ms: abaixo do limiar de swipe/arraste da page-flip, evitando virada dupla.
    if (!active || moved || Date.now() - t >= 250) {
      return;
    }
    // Ignora toques enquanto uma virada esta acontecendo (evita encadear/piscar).
    if (Date.now() - lastFlipAtRef.current < 800) {
      return;
    }

    const rect = event.currentTarget.getBoundingClientRect();
    const relativeX = event.clientX - rect.left;

    if (relativeX < rect.width * 0.4) {
      flipTo("previous");
    } else {
      flipTo("next");
    }
  }

  async function toggleAudio() {
    const audio = audioRef.current;

    if (!audio) {
      return;
    }

    try {
      if (audio.paused) {
        await audio.play();
        setIsPlaying(true);
      } else {
        audio.pause();
        setIsPlaying(false);
      }
    } catch {
      setIsAudioAvailable(false);
    }
  }

  function openEnvelope() {
    if (isEnvelopeOpening) {
      return;
    }

    setIsEnvelopeOpening(true);
    window.setTimeout(() => setIsEnvelopeOpen(true), 2700);
  }

  return (
    <main className={styles.shell} aria-label="Convite de casamento Anna e Lucas">
      {!isEnvelopeOpen ? (
        <section
          className={`${styles.envelopeStage} ${isEnvelopeOpening ? styles.envelopeStageOpening : ""}`}
          aria-label="Abertura do convite"
        >
          <div className={`${styles.envelopeScene} ${isEnvelopeOpening ? styles.envelopeOpening : ""}`}>
            <div className={styles.envelopeBackdrop} aria-hidden="true" />
            <div className={styles.envelopeGlow} aria-hidden="true" />
            <div className={styles.envelopeInterior} aria-hidden="true" />
            <div className={styles.envelopeLetter} aria-hidden="true">
              <img src={PAGES[0].src} alt="" />
            </div>
            <div className={styles.envelopeCard} aria-hidden="true" />
            <div className={styles.envelopeFlap} aria-hidden="true" />
            <button
              className={styles.envelopeSeal}
              type="button"
              onClick={openEnvelope}
              disabled={isEnvelopeOpening}
              aria-label="Abrir convite de casamento de Anna e Lucas"
            >
              <span aria-hidden="true">A&amp;L</span>
            </button>
          </div>
        </section>
      ) : null}

      <div className={styles.topbar} aria-label="Informações do casamento">
        <p className={styles.names}>Anna e Lucas</p>
        <p className={styles.date}>07.11.2026 · 17:30</p>
      </div>

      {isAudioAvailable ? (
        <button
          className={`${styles.audioToggle} ${isPlaying ? styles.isPlaying : ""}`}
          type="button"
          onClick={toggleAudio}
          aria-label={isPlaying ? "Desligar música" : "Ligar música"}
        >
          <span className={styles.audioMark} aria-hidden="true" />
        </button>
      ) : null}

      <section className={styles.bookStage} aria-label="Livro digital do convite">
        <div
          className={styles.bookFrame}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={() => { tapRef.current.active = false; }}
        >
          <div className={styles.bookEdge} aria-hidden="true" />
          <div className={styles.flipBook} ref={flipBookRef} />

          {(PAGES[currentPage]?.hotspots?.length ?? 0) > 0 && !isFlipping ? (
            <div className={styles.hotspotLayer}>
              {(PAGES[currentPage]?.hotspots ?? []).map((hotspot) => (
                <button
                  key={hotspot.key}
                  type="button"
                  className={styles.hotspot}
                  style={{
                    left: `${hotspot.left}%`,
                    top: `${hotspot.top}%`,
                    width: `${hotspot.width}%`,
                    height: `${hotspot.height}%`,
                  }}
                  aria-label={hotspot.label}
                  onClick={(event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    openHotspot(hotspot.key);
                  }}
                />
              ))}
            </div>
          ) : null}
        </div>
      </section>

      <footer className={styles.controls} aria-label="Controles de leitura">
        <button
          className={`${styles.controlButton} ${styles.previousButton}`}
          type="button"
          onClick={() => flipTo("previous")}
          disabled={currentPage === 0}
          aria-label="Página anterior"
        >
          <span aria-hidden="true" />
        </button>

        <div className={styles.controlsCenter}>
          <p className={styles.hint}>{hint}</p>
          <div className={styles.progress} aria-hidden="true">
            <span className={styles.progressBar} style={{ inlineSize: `${progress}%` }} />
          </div>
          <p className={styles.count} aria-live="polite">
            {currentPage + 1} / {PAGES.length}
          </p>
        </div>

        <button
          className={`${styles.controlButton} ${styles.nextButton}`}
          type="button"
          onClick={() => flipTo("next")}
          disabled={currentPage === PAGES.length - 1}
          aria-label="Próxima página"
        >
          <span aria-hidden="true" />
        </button>
      </footer>

      {modal.open ? (
        <div className={styles.modalBackdrop} role="presentation" onClick={() => setModal({ ...modal, open: false })}>
          <section
            className={styles.modalPanel}
            role="dialog"
            aria-modal="true"
            aria-labelledby="anna-lucas-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className={styles.modalClose}
              type="button"
              onClick={() => setModal({ ...modal, open: false })}
              aria-label="Fechar"
            />
            <p className={styles.modalEyebrow}>Anna e Lucas</p>
            <h2 id="anna-lucas-modal-title">{modal.title}</h2>
            <p>{modal.message}</p>
          </section>
        </div>
      ) : null}
    </main>
  );
}
