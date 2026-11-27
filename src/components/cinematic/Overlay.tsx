"use client";

/**
 * DOM overlay above the canvas: ref 3's comic language (STOP! burst, speed
 * lines), siren colour wash, letterbox bars, the paint-splat wipe, and the
 * skip control. Driven entirely by store cues from the director.
 */
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { AnimatePresence, motion } from "framer-motion";
import { useExperience } from "@/store/experience";
import { writeSkip } from "@/lib/env";
import { Smoke2D } from "./Smoke2D";

export function Overlay() {
  const phase = useExperience((s) => s.phase);
  const sfx = useExperience((s) => s.sfx);
  const strobe = useExperience((s) => s.strobe);
  const speed = useExperience((s) => s.speed);
  const wipe = useExperience((s) => s.wipe);
  const skip = useExperience((s) => s.skip);
  const intro = phase === "intro";

  // Esc skips
  useEffect(() => {
    if (!intro) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        writeSkip(true);
        skip();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [intro, skip]);

  // scene 2 loops until the visitor scrolls (wheel, swipe, or arrow/space/PageDown)
  const awaitScroll = useExperience((s) => s.awaitScroll);
  const advance = useExperience((s) => s.advance);
  useEffect(() => {
    if (!awaitScroll) return;
    let touchY: number | null = null;
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) > 4) advance();
    };
    const onTouchStart = (e: TouchEvent) => {
      touchY = e.touches[0]?.clientY ?? null;
    };
    const onTouchMove = (e: TouchEvent) => {
      const y = e.touches[0]?.clientY;
      if (touchY !== null && y !== undefined && Math.abs(touchY - y) > 30) advance();
    };
    const onKey = (e: KeyboardEvent) => {
      if (["ArrowDown", "PageDown", " ", "Enter"].includes(e.key)) advance();
    };
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("keydown", onKey);
    };
  }, [awaitScroll, advance]);

  return (
    <>
      {/* scroll cue while the boys paint */}
      <AnimatePresence>
        {awaitScroll && (
          <motion.button
            key="scroll-cue"
            onClick={advance}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0, transition: { delay: 1.2, duration: 0.8 } }}
            exit={{ opacity: 0, transition: { duration: 0.3 } }}
            className="type-label fixed bottom-[calc(7svh+22px)] left-1/2 z-[70] flex -translate-x-1/2 flex-col items-center gap-2 text-paper/80 hover:text-acid"
          >
            Scroll
            <span className="block h-8 w-px origin-top animate-pulse bg-current" aria-hidden="true" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* letterbox */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[60]">
        <div
          className="absolute inset-x-0 top-0 bg-asphalt transition-[height] duration-700 ease-[var(--ease-camera)]"
          style={{ height: intro ? "7svh" : 0 }}
        />
        <div
          className="absolute inset-x-0 bottom-0 bg-asphalt transition-[height] duration-700 ease-[var(--ease-camera)]"
          style={{ height: intro ? "7svh" : 0 }}
        />
      </div>

      {/* siren wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[55] mix-blend-screen transition-opacity duration-500"
        style={{ opacity: strobe && intro ? 1 : 0 }}
      >
        <div className="siren-wash absolute inset-0" />
        <style>{`
          .siren-wash { animation: siren 0.42s steps(1) infinite; }
          @keyframes siren {
            0% { background: radial-gradient(ellipse at 100% 40%, rgba(255,42,61,0.42), transparent 60%); }
            25% { background: transparent; }
            50% { background: radial-gradient(ellipse at 100% 40%, rgba(74,155,232,0.5), transparent 60%); }
            75% { background: transparent; }
          }
        `}</style>
      </div>

      <SpeedLines amount={intro ? speed : 0} />

      {/* STOP! */}
      <AnimatePresence>
        {sfx === "stop" && intro && (
          <motion.div
            key="stop"
            aria-hidden="true"
            className="pointer-events-none fixed right-[6vw] top-[16svh] z-[65] grid place-items-center"
            initial={{ scale: 0.2, rotate: -30, opacity: 0 }}
            animate={{ scale: 1, rotate: -8, opacity: 1 }}
            exit={{ scale: 1.4, opacity: 0, transition: { duration: 0.25 } }}
            transition={{ type: "spring", stiffness: 420, damping: 13 }}
          >
            <Burst className="absolute h-[min(60vw,30rem)] w-[min(60vw,30rem)]" />
            <span
              className="type-sfx relative text-hazard"
              style={{
                fontSize: "clamp(4.5rem, 14vw, 12rem)",
                WebkitTextStroke: "0.05em #0b0b0d",
                paintOrder: "stroke fill",
                textShadow: "0.06em 0.06em 0 #0b0b0d",
              }}
            >
              STOP!
            </span>
            <span className="type-sfx absolute -left-6 top-0 text-5xl text-white" style={{ WebkitTextStroke: "3px #0b0b0d", paintOrder: "stroke fill" }}>
              !!
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bullet kick-start onomatopoeia */}
      <AnimatePresence>
        {sfx === "dug" && intro && (
          <motion.div
            key="dug"
            aria-hidden="true"
            className="pointer-events-none fixed bottom-[16svh] left-[8vw] z-[65] flex gap-3"
            initial={{ opacity: 0, scale: 0.4, rotate: 6 }}
            animate={{ opacity: 1, scale: 1, rotate: -6 }}
            exit={{ opacity: 0, y: -30, transition: { duration: 0.3 } }}
            transition={{ type: "spring", stiffness: 380, damping: 14 }}
          >
            {["DUG", "DUG", "DUG!"].map((w, i) => (
              <motion.span
                key={i}
                className="type-sfx text-acid"
                style={{ fontSize: `clamp(2.4rem, ${5 + i * 1.4}vw, ${5 + i * 1.6}rem)`, WebkitTextStroke: "0.06em #0b0b0d", paintOrder: "stroke fill", textShadow: "0.07em 0.07em 0 #0b0b0d" }}
                initial={{ y: 30, opacity: 0 }}
                animate={{ y: [0, -6, 0], opacity: 1 }}
                transition={{ delay: i * 0.22, y: { repeat: Infinity, duration: 0.18, delay: i * 0.22 } }}
              >
                {w}
              </motion.span>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      <Wipe token={wipe} />
      <Smoke2D />

      {/* skip */}
      <AnimatePresence>
        {intro && (
          <motion.button
            key="skip"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0, transition: { delay: 0.4 } }}
            exit={{ opacity: 0, y: 20 }}
            onClick={() => {
              writeSkip(true);
              skip();
            }}
            className="type-label sticker-edge fixed right-4 top-[calc(7svh+12px)] z-[70] bg-acid px-3 py-2 text-asphalt hover:-rotate-3 sm:bottom-[calc(7svh+18px)] sm:right-5 sm:top-auto sm:px-4 sm:py-2.5"
            style={{ rotate: "2deg" }}
          >
            Skip intro → <span className="ml-1 hidden opacity-60 sm:inline">esc</span>
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
}

function Burst({ className }: { className?: string }) {
  const pts = Array.from({ length: 28 }, (_, i) => {
    const a = (i / 28) * Math.PI * 2;
    const r = i % 2 ? 0.62 : 0.98;
    return `${(50 + Math.cos(a) * 50 * r).toFixed(2)},${(50 + Math.sin(a) * 50 * r).toFixed(2)}`;
  }).join(" ");
  return (
    <svg viewBox="-4 -4 108 108" className={className}>
      <polygon points={pts} fill="#0b0b0d" transform="translate(3 3)" />
      <polygon points={pts} fill="#d96fe0" stroke="#0b0b0d" strokeWidth="2.2" strokeLinejoin="round" />
      <polygon points={pts} fill="#b8f03d" stroke="#0b0b0d" strokeWidth="1.6" transform="translate(50 50) scale(0.66) translate(-50 -50)" />
    </svg>
  );
}

function SpeedLines({ amount }: { amount: number }) {
  const lines = Array.from({ length: 64 }, (_, i) => {
    const a = (i / 64) * Math.PI * 2 + (i % 3) * 0.03;
    const r0 = 26 + ((i * 37) % 13);
    const f = (v: number) => Math.round(v * 100) / 100;
    return { x1: f(50 + Math.cos(a) * r0), y1: f(50 + Math.sin(a) * r0), x2: f(50 + Math.cos(a) * 90), y2: f(50 + Math.sin(a) * 90), w: f(0.25 + ((i * 7) % 5) * 0.12) };
  });
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      className="pointer-events-none fixed inset-0 z-[56] h-full w-full transition-opacity duration-300"
      style={{ opacity: amount * 0.85 }}
    >
      <g className="speedlines">
        {lines.map((l, i) => (
          <line key={i} x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2} stroke={i % 5 === 0 ? "#b8f03d" : "#ffffff"} strokeWidth={l.w} strokeLinecap="round" />
        ))}
      </g>
      <style>{`.speedlines { animation: sl 0.12s steps(2) infinite; transform-origin: 50% 50%; } @keyframes sl { 50% { transform: rotate(2.5deg) scale(1.04); } }`}</style>
    </svg>
  );
}

/** Paint-splat wipe: two splats bloom over the screen, then clear. */
export function Wipe({ token }: { token: number }) {
  const root = useRef<SVGSVGElement>(null);
  useEffect(() => {
    if (!token || !root.current) return;
    const [a, b] = root.current.querySelectorAll("g");
    const tl = gsap.timeline();
    tl.set(root.current, { autoAlpha: 1 })
      .fromTo(a, { scale: 0, rotate: -20, transformOrigin: "50% 50%" }, { scale: 3.4, rotate: 10, duration: 0.42, ease: "power3.in" }, 0)
      .fromTo(b, { scale: 0, rotate: 30, transformOrigin: "50% 50%" }, { scale: 3.2, rotate: -6, duration: 0.42, ease: "power3.in" }, 0.08)
      .to(root.current, { autoAlpha: 0, duration: 0.5, ease: "power2.out" }, 0.85);
    return () => {
      tl.kill();
    };
  }, [token]);
  const splat =
    "M50 8 C58 20 66 6 72 18 C80 30 96 22 90 38 C86 48 100 56 88 64 C78 72 90 90 74 88 C62 86 60 100 50 92 C40 84 30 98 26 86 C22 74 4 78 10 62 C14 52 0 44 12 36 C22 30 14 12 30 14 C40 16 42 0 50 8 Z";
  return (
    <svg ref={root} aria-hidden="true" viewBox="0 0 100 100" className="pointer-events-none fixed inset-0 z-[80] h-full w-full" style={{ opacity: 0, visibility: "hidden" }} preserveAspectRatio="xMidYMid slice">
      <g>
        <path d={splat} fill="#b8f03d" stroke="#0b0b0d" strokeWidth="1.2" />
      </g>
      <g>
        <path d={splat} fill="#5b3fe0" stroke="#0b0b0d" strokeWidth="1.2" transform="translate(50 50) scale(0.8) rotate(40) translate(-50 -50)" />
      </g>
    </svg>
  );
}
