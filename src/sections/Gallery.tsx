"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { gallery, type GalleryItem } from "@/data/content";
import { useReveal } from "@/hooks/useReveal";
import { SectionHeading } from "@/components/layout/SectionHeading";
import { Glyph } from "@/components/graffiti/Glyph";
import { Crown, ScribbleField, Star, Tape } from "@/components/graffiti/Doodles";
import { toneHex } from "@/components/ui/TagButton";
import { getLenis } from "@/lib/scroll";
import { sound } from "@/lib/audio";

const layout = [
  { r: -6, y: 0 },
  { r: 4, y: 40 },
  { r: -2, y: -10 },
  { r: 7, y: 30 },
  { r: 3, y: -20 },
  { r: -5, y: 20 },
  { r: 6, y: -6 },
  { r: -3, y: 34 },
];

/** Placeholder "photo" — illustrated scene in the fest palette, ready to swap for a real image. */
function Shot({ item, big = false }: { item: GalleryItem; big?: boolean }) {
  if (item.src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={item.src} alt={item.caption} className="h-full w-full object-cover" loading="lazy" />;
  }
  const c = toneHex[item.tone];
  return (
    <div className="relative h-full w-full overflow-hidden" style={{ background: `linear-gradient(160deg, ${c} 0%, #15161a 120%)` }}>
      <div className="tex-halftone absolute inset-0 opacity-40" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.35),transparent_50%)]" />
      <Glyph name={item.art} className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 drop-shadow-[6px_6px_0_#0b0b0d] ${big ? "h-[60%] w-[60%]" : "h-[66%] w-[66%]"}`} />
      <span className="type-label absolute bottom-2 left-2 bg-asphalt/80 px-1.5 py-0.5 text-[0.6rem] text-paper">Photo slot</span>
    </div>
  );
}

export function Gallery() {
  const root = useRef<HTMLElement>(null);
  const [idx, setIdx] = useState<number | null>(null);
  useReveal(root);

  const close = useCallback(() => setIdx(null), []);
  const step = useCallback((d: number) => setIdx((i) => (i === null ? i : (i + d + gallery.length) % gallery.length)), []);

  useEffect(() => {
    if (idx === null) return;
    const lenis = getLenis();
    lenis?.stop();
    document.body.classList.add("is-locked");
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      lenis?.start();
      document.body.classList.remove("is-locked");
      window.removeEventListener("keydown", onKey);
    };
  }, [idx, close, step]);

  return (
    <section ref={root} id="gallery" aria-labelledby="gallery-title" className="relative overflow-hidden bg-asphalt pb-36 pt-32">
      <ScribbleField seed={63} count={14} opacity={0.22} />
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <SectionHeading id="gallery-title" index="06" eyebrow="The proof" title="Caught on camera." tag="FLASH" tagColor="#f2c230" underline="#5b3fe0" />
          <p data-reveal data-rot="-3" className="type-marker max-w-xs text-xl text-acid">
            Illustrated placeholders for now — real fest shots get taped up here.
          </p>
        </div>

        <ul className="mt-20 grid grid-cols-2 gap-x-5 gap-y-10 sm:gap-x-8 md:grid-cols-3 lg:grid-cols-4">
          {gallery.map((g, i) => {
            const l = layout[i % layout.length];
            return (
              <li key={g.id} data-reveal data-rot={l.r} style={{ marginTop: l.y }} className="relative">
                <motion.button
                  layoutId={`shot-${g.id}`}
                  onClick={() => {
                    setIdx(i);
                    sound.whoosh(0.25);
                  }}
                  onMouseEnter={() => sound.blip(1.2)}
                  className="polaroid group relative block w-full bg-paper p-2.5 pb-12 text-left shadow-[8px_10px_0_rgba(0,0,0,0.6)] transition-[transform,box-shadow] duration-300 ease-[var(--ease-snap)] hover:z-10 hover:shadow-[14px_18px_0_rgba(0,0,0,0.6)] sm:p-3 sm:pb-14"
                  aria-label={`Open photo: ${g.caption}`}
                  data-cursor="go"
                >
                  <Tape className={`-top-3 ${i % 2 ? "right-4" : "left-4"} z-10`} rotate={i % 2 ? 14 : -10} />
                  <div className="aspect-square overflow-hidden border-2 border-asphalt">
                    <div className="h-full w-full transition-transform duration-500 group-hover:scale-110">
                      <Shot item={g} />
                    </div>
                  </div>
                  <span className="type-marker absolute bottom-3 left-3 right-3 text-base text-asphalt sm:bottom-4 sm:text-lg">{g.caption}</span>
                  {i % 3 === 0 && <Star className="absolute -right-4 -top-5 h-10 w-10 rotate-12" />}
                  {i % 4 === 1 && <Crown className="absolute -left-5 -top-6 h-10 w-14 -rotate-12" />}
                </motion.button>
              </li>
            );
          })}
        </ul>
      </div>
      <style>{`.polaroid:hover { transform: rotate(0deg) scale(1.06) translateY(-6px); }`}</style>

      <AnimatePresence>
        {idx !== null && (
          <motion.div
            className="fixed inset-0 z-[85] grid place-items-center p-4 sm:p-10"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-label={gallery[idx].caption}
          >
            <button aria-label="Close" className="absolute inset-0 bg-asphalt/90" onClick={close} />
            <motion.figure
              key={gallery[idx].id}
              layoutId={`shot-${gallery[idx].id}`}
              className="relative w-[min(88vw,72vh)] bg-paper p-3 pb-16 shadow-[16px_16px_0_#000] sm:p-4 sm:pb-20"
              initial={{ rotate: -4 }}
              animate={{ rotate: -1.5 }}
              transition={{ type: "spring", stiffness: 200, damping: 24 }}
            >
              <Tape className="left-1/2 -top-3 z-10 -translate-x-1/2" rotate={-4} />
              <div className="aspect-square overflow-hidden border-2 border-asphalt">
                <Shot item={gallery[idx]} big />
              </div>
              <figcaption className="type-marker absolute bottom-4 left-5 right-5 flex items-center justify-between text-2xl text-asphalt sm:bottom-6">
                {gallery[idx].caption}
                <span className="type-label text-concrete-lit">
                  {idx + 1} / {gallery.length}
                </span>
              </figcaption>
            </motion.figure>
            <div className="pointer-events-none absolute inset-x-4 top-1/2 flex -translate-y-1/2 justify-between sm:inset-x-10">
              {[-1, 1].map((d) => (
                <button
                  key={d}
                  onClick={() => step(d)}
                  className="type-display pointer-events-auto grid h-14 w-14 place-items-center border-[4px] border-asphalt bg-acid text-2xl text-asphalt shadow-[5px_5px_0_#000] transition-transform hover:scale-110"
                  aria-label={d < 0 ? "Previous photo" : "Next photo"}
                  data-cursor="go"
                >
                  {d < 0 ? "←" : "→"}
                </button>
              ))}
            </div>
            <button onClick={close} className="type-label sticker-edge absolute right-5 top-5 bg-orchid px-3 py-2 text-asphalt" data-cursor="go">
              Close ✕
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
