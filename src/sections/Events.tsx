"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { events, eventCategories, type EventCategory, type FestEvent } from "@/data/events";
import { useReveal } from "@/hooks/useReveal";
import { SectionHeading } from "@/components/layout/SectionHeading";
import { Glyph } from "@/components/graffiti/Glyph";
import { ScribbleField, Tape } from "@/components/graffiti/Doodles";
import { RegisterButton } from "@/components/ui/RegisterButton";
import { toneBg, toneHex } from "@/components/ui/TagButton";
import { sound } from "@/lib/audio";
import { getLenis } from "@/lib/scroll";

const tilt = [-2.5, 1.8, -1.2, 2.6, 1.4, -2.2, 2.2, -1.6];

export function Events() {
  const root = useRef<HTMLElement>(null);
  const [filter, setFilter] = useState<EventCategory | "All">("All");
  const [open, setOpen] = useState<FestEvent | null>(null);
  useReveal(root);

  const list = filter === "All" ? events : events.filter((e) => e.category === filter);

  return (
    <section ref={root} id="events" aria-labelledby="events-title" className="relative overflow-hidden bg-asphalt py-28">
      <ScribbleField seed={12} count={12} opacity={0.22} />
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <SectionHeading id="events-title" index="02" eyebrow="The lineup" title="Pick your battle." tag="EVENTS" tagColor="#d96fe0" />
          <p data-reveal data-rot="3" className="type-label max-w-[17rem] self-start border-[3px] border-asphalt bg-orchid px-4 py-3 text-asphalt shadow-[5px_5px_0_#0b0b0d] lg:self-end">
            Provisional lineup — official events, rules &amp; dates drop soon
          </p>
        </div>

        {/* category stickers */}
        <div role="group" aria-label="Filter events by category" className="mt-14 flex flex-wrap gap-3">
          {(["All", ...eventCategories] as const).map((c, i) => {
            const on = filter === c;
            return (
              <button
                key={c}
                onClick={() => {
                  setFilter(c);
                  sound.blip(1.1 + i * 0.04);
                }}
                aria-pressed={on}
                className={`type-label border-[3px] border-asphalt px-3.5 py-2 transition-transform duration-200 hover:-translate-y-0.5 hover:-rotate-2 ${
                  on ? "bg-acid text-asphalt shadow-[4px_4px_0_#0b0b0d]" : "bg-tar text-paper shadow-[3px_3px_0_#000]"
                }`}
                style={{ rotate: `${i % 2 ? 1 : -1}deg` }}
                data-cursor="go"
              >
                {c}
              </button>
            );
          })}
        </div>

        {/* flyers */}
        <motion.ul layout className="mt-14 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-4">
          <AnimatePresence mode="popLayout">
            {list.map((e, i) => (
              <motion.li
                key={e.id}
                layout
                initial={{ opacity: 0, scale: 0.85, rotate: 0 }}
                animate={{ opacity: 1, scale: 1, rotate: tilt[i % tilt.length] }}
                exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.18 } }}
                transition={{ type: "spring", stiffness: 260, damping: 22 }}
                className={i % 2 ? "lg:translate-y-10" : ""}
              >
                <Flyer event={e} index={i} onExplore={() => setOpen(e)} />
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      </div>

      <EventDrawer event={open} onClose={() => setOpen(null)} />
    </section>
  );
}

function Flyer({ event: e, index, onExplore }: { event: FestEvent; index: number; onExplore: () => void }) {
  const dark = e.tone === "violet";
  return (
    <article className="flyer group relative h-full" onMouseEnter={() => sound.blip(0.9 + index * 0.03)}>
      <Tape className="left-1/2 -top-3.5 z-20 -translate-x-1/2" rotate={index % 2 ? 6 : -5} />
      <div className="flyer-body relative flex h-full flex-col border-[4px] border-asphalt bg-paper shadow-[8px_8px_0_#0b0b0d] transition-[transform,box-shadow] duration-300 ease-[var(--ease-snap)] group-hover:-translate-y-2 group-hover:shadow-[14px_16px_0_#0b0b0d]">
        {/* art panel */}
        <div className={`relative aspect-[5/4] overflow-hidden border-b-[4px] border-asphalt ${toneBg[e.tone]}`}>
          <div className="tex-halftone absolute inset-0 opacity-30" />
          <span className="type-display absolute -bottom-3 -right-1 text-[5.5rem] leading-none text-asphalt/15" aria-hidden="true">
            {String(index + 1).padStart(2, "0")}
          </span>
          <svg className="flyer-speed absolute inset-0 h-full w-full opacity-0 transition-opacity duration-300 group-hover:opacity-100" viewBox="0 0 100 80" preserveAspectRatio="none" aria-hidden="true">
            {Array.from({ length: 14 }, (_, k) => (
              <line key={k} x1={-10} y1={6 + k * 5.4} x2={22 + (k % 4) * 7} y2={6 + k * 5.4} stroke="#0b0b0d" strokeWidth={0.8} strokeLinecap="round" />
            ))}
          </svg>
          <Glyph name={e.art} className="absolute left-1/2 top-1/2 h-[72%] w-[72%] -translate-x-1/2 -translate-y-1/2 drop-shadow-[5px_5px_0_rgba(11,11,13,0.9)] transition-transform duration-300 ease-[var(--ease-snap)] group-hover:scale-110 group-hover:-rotate-6" />
          <span className="type-label absolute left-3 top-3 border-2 border-asphalt bg-asphalt px-2 py-1 text-paper" style={{ rotate: "-4deg" }}>
            {e.category}
          </span>
        </div>
        {/* copy */}
        <div className="flex flex-1 flex-col p-5 text-asphalt">
          <h3 className="type-display text-[1.55rem] leading-[0.95] text-asphalt">{e.title}</h3>
          <p className="mt-3 flex-1 text-[0.95rem] leading-relaxed text-concrete">{e.blurb}</p>
          <button
            onClick={onExplore}
            className={`type-label mt-5 inline-flex items-center gap-2 self-start border-[3px] border-asphalt px-3.5 py-2 transition-transform duration-200 hover:-rotate-2 hover:scale-105 ${
              dark ? "bg-violet text-white" : "bg-asphalt text-acid"
            }`}
            style={{ boxShadow: `3px 3px 0 ${toneHex[e.tone] === "#f4f2ec" ? "#5b3fe0" : toneHex[e.tone]}` }}
            aria-label={`Explore ${e.title}`}
            data-cursor="go"
          >
            Explore <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>
    </article>
  );
}

function EventDrawer({ event, onClose }: { event: FestEvent | null; onClose: () => void }) {
  const closeBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!event) return;
    const lenis = getLenis();
    lenis?.stop();
    document.body.classList.add("is-locked");
    closeBtn.current?.focus();
    const onKey = (k: KeyboardEvent) => k.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      lenis?.start();
      document.body.classList.remove("is-locked");
      window.removeEventListener("keydown", onKey);
    };
  }, [event, onClose]);

  return (
    <AnimatePresence>
      {event && (
        <motion.div className="fixed inset-0 z-[85] flex justify-end" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <button aria-label="Close" className="absolute inset-0 bg-asphalt/80" onClick={onClose} />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-labelledby="drawer-title"
            className="tex-concrete relative flex h-full w-full max-w-xl flex-col overflow-y-auto border-l-[5px] border-asphalt"
            initial={{ x: "100%", rotate: 3 }}
            animate={{ x: 0, rotate: 0 }}
            exit={{ x: "100%", rotate: 3 }}
            transition={{ type: "spring", stiffness: 200, damping: 26 }}
          >
            <div className={`relative h-64 shrink-0 border-b-[5px] border-asphalt ${toneBg[event.tone]}`}>
              <div className="tex-halftone absolute inset-0 opacity-30" />
              <Glyph name={event.art} className="absolute left-1/2 top-1/2 h-48 w-48 -translate-x-1/2 -translate-y-1/2 drop-shadow-[8px_8px_0_#0b0b0d]" />
              <button
                ref={closeBtn}
                onClick={onClose}
                className="type-label sticker-edge absolute right-5 top-5 bg-paper px-3 py-2 text-asphalt"
                data-cursor="go"
              >
                Close ✕
              </button>
            </div>
            <div className="flex-1 p-7 sm:p-10">
              <p className="type-label text-acid">{event.category}</p>
              <h3 id="drawer-title" className="type-display mt-3 text-[clamp(2.4rem,6vw,3.6rem)]">
                {event.title}
              </h3>
              <p className="mt-6 text-lg text-paper/90">{event.blurb}</p>
              <div className="relative mt-8 border-[3px] border-dashed border-dust/40 p-5">
                <p className="type-label text-orchid">Details</p>
                <p className="mt-2 text-dust">{event.details}</p>
              </div>
              <dl className="mt-8 grid grid-cols-2 gap-4">
                {[
                  ["Date", "TBA"],
                  ["Venue", "TBA"],
                  ["Team size", "TBA"],
                  ["Prizes", "TBA"],
                ].map(([k, v]) => (
                  <div key={k} className="border-l-4 border-violet pl-3">
                    <dt className="type-label text-dust">{k}</dt>
                    <dd className="type-display mt-1 text-xl text-white">{v}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-10 pb-6">
                <RegisterButton />
              </div>
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
