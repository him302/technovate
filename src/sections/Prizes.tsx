"use client";

import { useEffect, useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import { site } from "@/data/site";
import { useReveal } from "@/hooks/useReveal";
import { gsap, ScrollTrigger } from "@/lib/scroll";
import { SectionHeading } from "@/components/layout/SectionHeading";
import { Crown, ScribbleField, Splat, Star } from "@/components/graffiti/Doodles";
import { sound } from "@/lib/audio";

const fmt = new Intl.NumberFormat("en-IN");

/**
 * Prize pool. With site.prizePool.amount === null the counter scrambles and
 * resolves to a sealed "??,??,???" with a REVEAL SOON stamp — never a guessed
 * figure. Set the amount in data/site.ts and it counts up to the real number.
 */
export function Prizes() {
  const root = useRef<HTMLElement>(null);
  const tilt = useRef<HTMLDivElement>(null);
  const [display, setDisplay] = useState(site.prizePool.amount === null ? "??,??,???" : "0");
  const [sealed, setSealed] = useState(false);
  useReveal(root);

  useGSAP(
    () => {
      const amount = site.prizePool.amount;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const trigger = { trigger: root.current, start: "top 55%", once: true };
      if (amount === null) {
        if (reduced) {
          setSealed(true);
          return;
        }
        const st = { p: 0 };
        gsap.to(st, {
          p: 1,
          duration: 1.8,
          ease: "power2.out",
          scrollTrigger: trigger,
          onStart: () => sound.spray(0.5, 0.2),
          onUpdate: () => {
            const n = Math.floor(Math.random() * 9_999_999);
            const s = fmt.format(n).padStart(9, "0");
            const keep = Math.floor(st.p * s.length);
            setDisplay("??,??,???".slice(0, keep) + s.slice(keep));
          },
          onComplete: () => {
            setDisplay("??,??,???");
            setSealed(true);
            sound.slap(0.5);
          },
        });
      } else {
        const st = { v: 0 };
        gsap.to(st, {
          v: amount,
          duration: reduced ? 0 : 2.2,
          ease: "power3.out",
          scrollTrigger: trigger,
          onUpdate: () => setDisplay(fmt.format(Math.round(st.v))),
        });
      }
      if (!reduced) gsap.from(".prize-burst", { scale: 0, duration: 1, ease: "back.out(1.7)", scrollTrigger: trigger });
    },
    { scope: root },
  );

  // 3D tilt toward the pointer
  useEffect(() => {
    const el = tilt.current;
    if (!el || window.matchMedia("(pointer: coarse), (prefers-reduced-motion: reduce)").matches) return;
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - (r.left + r.width / 2)) / r.width;
      const y = (e.clientY - (r.top + r.height / 2)) / r.height;
      el.style.transform = `perspective(1000px) rotateY(${x * 14}deg) rotateX(${-y * 12}deg)`;
    };
    const reset = () => (el.style.transform = "perspective(1000px)");
    window.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", reset);
    return () => {
      window.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", reset);
    };
  }, []);

  const tiers = [
    { t: "Winners", c: "#b8f03d", r: -3 },
    { t: "Runners-up", c: "#d96fe0", r: 2 },
    { t: "Special mentions", c: "#5b3fe0", r: -1.5 },
  ];

  return (
    <section ref={root} id="prizes" aria-labelledby="prizes-title" className="relative overflow-hidden bg-asphalt py-32">
      <ScribbleField seed={41} count={14} opacity={0.3} />
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading id="prizes-title" index="04" eyebrow="The stakes" title="Prize pool." tag="WIN" tagColor="#b8f03d" align="center" />

        <div className="relative mt-20 grid place-items-center">
          {/* starburst */}
          <svg data-spin="40" viewBox="0 0 200 200" className="prize-burst absolute h-[min(120vw,52rem)] w-[min(120vw,52rem)] opacity-90" aria-hidden="true">
            <polygon
              points={Array.from({ length: 36 }, (_, i) => {
                const a = (i / 36) * Math.PI * 2;
                const r = i % 2 ? 58 : 98;
                return `${(100 + Math.cos(a) * r).toFixed(2)},${(100 + Math.sin(a) * r).toFixed(2)}`;
              }).join(" ")}
              fill="#5b3fe0"
              stroke="#0b0b0d"
              strokeWidth="2"
            />
            <polygon
              points={Array.from({ length: 36 }, (_, i) => {
                const a = (i / 36) * Math.PI * 2 + 0.09;
                const r = i % 2 ? 44 : 74;
                return `${(100 + Math.cos(a) * r).toFixed(2)},${(100 + Math.sin(a) * r).toFixed(2)}`;
              }).join(" ")}
              fill="#d96fe0"
              stroke="#0b0b0d"
              strokeWidth="2"
            />
          </svg>
          <Splat className="absolute -left-10 top-0 h-40 w-40" color="#b8f03d" seed={9} />
          <Crown className="absolute right-[8%] top-[-6%] h-24 w-32 rotate-12" color="#f2c230" />
          <Star className="absolute bottom-0 left-[12%] h-16 w-16" color="#b8f03d" />

          <div ref={tilt} className="relative py-16 text-center transition-transform duration-200 ease-out" style={{ transformStyle: "preserve-3d" }}>
            <p className="type-label text-white" style={{ transform: "translateZ(40px)" }}>
              Total prize pool
            </p>
            <p
              className="type-display relative mt-2 whitespace-nowrap leading-none text-acid"
              style={{
                fontSize: "clamp(2.4rem, 12vw, 11rem)",
                transform: "translateZ(80px)",
                textShadow:
                  "3px 3px 0 #0b0b0d, 6px 6px 0 #d96fe0, 9px 9px 0 #d96fe0, 12px 12px 0 #0b0b0d, 15px 15px 0 #0b0b0d, 0 0 60px rgba(184,240,61,0.45)",
              }}
              aria-live="polite"
            >
              <span className="mr-[0.05em] text-white" style={{ textShadow: "3px 3px 0 #0b0b0d, 6px 6px 0 #5b3fe0, 9px 9px 0 #0b0b0d" }}>
                {site.prizePool.currency}
              </span>
              <span className="tabular-nums">{display}</span>
              {site.prizePool.amount === null && <span className="sr-only">Prize pool to be announced</span>}
            </p>
            {site.prizePool.amount === null && (
              <span
                aria-hidden="true"
                className="type-display absolute left-1/2 top-1/2 border-[5px] border-asphalt bg-orchid px-6 py-2 text-[clamp(1.2rem,3.4vw,2.4rem)] text-asphalt shadow-[8px_8px_0_#0b0b0d] transition-all duration-300 ease-[var(--ease-snap)]"
                style={{
                  transform: `translate(-50%, -10%) translateZ(120px) rotate(-8deg) scale(${sealed ? 1 : 2.4})`,
                  opacity: sealed ? 1 : 0,
                }}
              >
                Reveal soon
              </span>
            )}
          </div>
        </div>

        <ul className="relative mt-20 grid gap-8 sm:grid-cols-3">
          {tiers.map((t) => (
            <li key={t.t} data-reveal data-rot={t.r} className="border-[4px] border-asphalt bg-paper p-6 text-asphalt shadow-[8px_8px_0_#0b0b0d]">
              <span className="block h-2 w-14" style={{ background: t.c }} />
              <p className="type-display mt-4 text-2xl">{t.t}</p>
              <p className="type-display mt-2 text-5xl" style={{ color: t.c, WebkitTextStroke: "2px #0b0b0d" }}>
                TBA
              </p>
              <p className="mt-3 text-sm text-concrete-lit">Per-event prizes are announced with the official lineup.</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

void ScrollTrigger;
