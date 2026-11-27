"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useGSAP } from "@gsap/react";
import { schedule } from "@/data/content";
import { useReveal } from "@/hooks/useReveal";
import { gsap, ScrollTrigger } from "@/lib/scroll";
import { SectionHeading } from "@/components/layout/SectionHeading";
import { ScribbleField, TornEdge } from "@/components/graffiti/Doodles";
import { toneHex } from "@/components/ui/TagButton";
import { sound } from "@/lib/audio";

export function Schedule() {
  const root = useRef<HTMLElement>(null);
  const line = useRef<HTMLDivElement>(null);
  const [day, setDay] = useState(0);
  useReveal(root);

  // the drip line paints down as you scroll through the timeline
  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.fromTo(
        line.current,
        { scaleY: 0 },
        { scaleY: 1, ease: "none", scrollTrigger: { trigger: line.current, start: "top 75%", end: "bottom 60%", scrub: 0.6 } },
      );
    },
    { scope: root },
  );

  const d = schedule[day];

  return (
    <section ref={root} id="schedule" aria-labelledby="schedule-title" className="tex-concrete tex-grain relative overflow-hidden pb-32 pt-32">
      <TornEdge className="absolute inset-x-0 top-0 z-[2] h-10 w-full" color="#0b0b0d" />
      <div data-speed="0.2" className="absolute inset-0">
        <ScribbleField seed={27} count={12} opacity={0.25} />
      </div>
      <div className="relative z-[3] mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading id="schedule-title" index="03" eyebrow="Timings provisional · dates TBA" title="Mark the calendar." tag="PLAN" tagColor="#f2c230" underline="#d96fe0" />

        {/* day tabs — tape labels */}
        <div role="tablist" aria-label="Festival days" className="mt-14 flex flex-wrap gap-4">
          {schedule.map((s, i) => {
            const on = i === day;
            return (
              <button
                key={s.label}
                role="tab"
                aria-selected={on}
                aria-controls="schedule-panel"
                onClick={() => {
                  setDay(i);
                  sound.blip(1 + i * 0.1);
                }}
                className={`group relative border-[4px] border-asphalt px-5 py-3 text-left transition-transform duration-200 ease-[var(--ease-snap)] hover:-translate-y-1 ${
                  on ? "bg-acid text-asphalt shadow-[6px_6px_0_#0b0b0d]" : "bg-paper/90 text-asphalt shadow-[3px_3px_0_#0b0b0d]"
                }`}
                style={{ rotate: `${[-2, 1.5, -1][i] ?? 0}deg` }}
                data-cursor="go"
              >
                <span className="type-display block text-2xl leading-none">{s.label}</span>
                <span className="type-label mt-1 block opacity-70">
                  {s.theme} · {s.date ?? "Date TBA"}
                </span>
              </button>
            );
          })}
        </div>

        {/* timeline */}
        <div id="schedule-panel" role="tabpanel" className="relative mt-16">
          <div className="absolute bottom-0 left-[22px] top-0 w-2 md:left-1/2 md:-translate-x-1/2" aria-hidden="true">
            <div className="absolute inset-0 bg-concrete" />
            <div ref={line} className="absolute inset-0 origin-top bg-acid" style={{ boxShadow: "var(--glow-acid)" }} />
          </div>
          <AnimatePresence mode="wait">
            <motion.ol key={day} className="relative space-y-10 md:space-y-4" initial="hide" animate="show" exit="hide">
              {d.items.map((it, i) => {
                const right = i % 2 === 1;
                return (
                  <motion.li
                    key={it.title}
                    variants={{
                      hide: { opacity: 0, x: right ? 40 : -40, rotate: 0 },
                      show: { opacity: 1, x: 0, rotate: right ? 1 : -1, transition: { delay: i * 0.07, type: "spring", stiffness: 220, damping: 20 } },
                    }}
                    className={`relative pl-16 md:w-1/2 md:pl-0 ${right ? "md:ml-auto md:pl-14" : "md:pr-14"}`}
                  >
                    {/* paint drop on the line */}
                    <span
                      aria-hidden="true"
                      className={`absolute left-[12px] top-6 h-7 w-7 rounded-full border-[4px] border-asphalt md:top-7 ${right ? "md:-left-[14px]" : "md:left-auto md:-right-[14px]"}`}
                      style={{ background: toneHex[it.tone], boxShadow: `0 0 14px ${toneHex[it.tone]}` }}
                    />
                    <article className={`border-[4px] border-asphalt bg-tar p-5 shadow-[6px_6px_0_#000] ${right ? "" : "md:text-right"}`}>
                      <div className={`flex items-baseline gap-4 ${right ? "" : "md:flex-row-reverse"}`}>
                        <time className="type-display type-extrude-acid text-[2.1rem] leading-none">{it.time}</time>
                        <span className="type-label border-2 border-asphalt px-2 py-0.5 text-asphalt" style={{ background: toneHex[it.tone] }}>
                          {it.tag}
                        </span>
                      </div>
                      <h3 className="type-display mt-3 text-[1.45rem] leading-tight text-white">{it.title}</h3>
                      <p className={`mt-2 flex items-center gap-1.5 text-sm text-dust ${right ? "" : "md:justify-end"}`}>
                        <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
                          <path d="M12 22s7-7.2 7-12.2A7 7 0 0 0 5 9.8C5 14.8 12 22 12 22Z" fill="#d96fe0" stroke="#0b0b0d" strokeWidth="2" />
                          <circle cx="12" cy="10" r="2.6" fill="#0b0b0d" />
                        </svg>
                        {it.venue}
                      </p>
                    </article>
                  </motion.li>
                );
              })}
            </motion.ol>
          </AnimatePresence>
        </div>

        <p data-reveal className="type-marker mt-14 text-center text-xl text-dust">
          Full schedule drops with the official announcement. Timings above are placeholders.
        </p>
      </div>
    </section>
  );
}

// keep ScrollTrigger registered for tree-shaking safety
void ScrollTrigger;
