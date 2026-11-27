"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { paintPoisonTitle } from "@/lib/graffiti/poison";
import { sound } from "@/lib/audio";
import { useExperience } from "@/store/experience";

interface Props {
  getProgress: () => number;
  fontsReady: boolean;
  exiting: boolean;
  onExited: () => void;
  onSkip: () => void;
}

/**
 * LOADER — the TECHNOVATE 8.0 wildstyle logo on one line, text only, static on pitch black.
 * It fades in over 1.5 s and holds
 * still while the film loads; when loading completes it glows and fades
 * into the home film.
 */
export function SprayLoader({ getProgress, fontsReady, exiting, onExited, onSkip }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const glowCanvas = useRef<HTMLCanvasElement>(null);
  const pct = useRef<HTMLSpanElement>(null);

  // paint the piece once (and again on resize), then fade it in
  useEffect(() => {
    if (!fontsReady) return;
    const cv = canvas.current!;
    const gc = glowCanvas.current!;
    const draw = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      for (const c of [cv, gc]) {
        c.width = Math.round(window.innerWidth * dpr);
        c.height = Math.round(window.innerHeight * dpr);
      }
      // same footprint as the reference: the piece fills most of the frame
      // tall screens (phones, portrait tablets) stack TECHNOVATE over 8.0 so the letters stay big
      const stacked = cv.width / cv.height < 0.9;
      const pw = stacked ? Math.min(cv.width * 0.94, 2400 * dpr, (cv.height * 0.7) / 0.66) : Math.min(cv.width * 0.98, 2400 * dpr, (cv.height * 0.9) / 0.32);
      const title = paintPoisonTitle(pw, stacked);
      const ox = Math.round((cv.width - title.canvas.width) / 2);
      const oy = Math.round((cv.height - title.canvas.height) / 2);
      const ctx = cv.getContext("2d")!;
      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, cv.width, cv.height);
      ctx.drawImage(title.canvas, ox, oy);
      // a pre-blurred glow copy, faded up on exit
      const g = gc.getContext("2d")!;
      g.clearRect(0, 0, gc.width, gc.height);
      g.filter = `blur(${Math.round(24 * dpr)}px)`;
      g.drawImage(title.canvas, ox, oy);
      g.filter = "none";
    };
    draw();
    const tw = gsap.fromTo(cv, { opacity: 0, scale: 0.97, filter: "blur(6px)" }, { opacity: 1, scale: 1, filter: "blur(0px)", duration: 1.5, ease: "power2.out" });
    window.addEventListener("resize", draw);
    // a quiet percentage; nothing else moves
    let raf = 0;
    const tick = () => {
      if (pct.current) pct.current.textContent = String(Math.round(Math.min(1, getProgress()) * 100)).padStart(3, "0");
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      tw.kill();
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", draw);
    };
  }, [fontsReady, getProgress]);

  // loaded: a short glow, then dissolve into the film
  useEffect(() => {
    if (!exiting) return;
    const tl = gsap.timeline({ onComplete: onExited });
    tl.call(() => {
      if (pct.current) pct.current.textContent = "100";
      if (useExperience.getState().soundOn) sound.slap(0.35);
    })
      .to(glowCanvas.current, { opacity: 0.85, duration: 0.35, ease: "power2.out" })
      .to(root.current!.querySelectorAll("[data-ui]"), { opacity: 0, duration: 0.3 }, "<")
      .to([canvas.current, glowCanvas.current], { scale: 1.06, filter: "blur(3px)", duration: 0.9, ease: "power2.in" }, "+=0.35")
      .to(root.current, { opacity: 0, duration: 0.8, ease: "power1.inOut" }, "<0.15");
    return () => {
      tl.kill();
    };
  }, [exiting, onExited]);

  return (
    <div ref={root} className="fixed inset-0 z-[100] overflow-hidden bg-black" role="dialog" aria-label="Loading Technovate 8.0">
      <canvas ref={canvas} className="absolute inset-0 h-full w-full origin-center opacity-0" aria-hidden="true" />
      <canvas ref={glowCanvas} className="pointer-events-none absolute inset-0 h-full w-full origin-center opacity-0 mix-blend-screen" aria-hidden="true" />
      <div data-ui className="absolute inset-x-0 top-0 flex items-start justify-end p-4 sm:p-6">
        <button onClick={onSkip} className="type-label text-[#9dff3a]/70 transition-colors hover:text-[#9dff3a]">
          Skip intro →
        </button>
      </div>
      <div data-ui className="absolute inset-x-0 bottom-0 flex items-end justify-between p-4 pl-20 sm:p-8 sm:pl-24">
        <span className="type-label text-[#9dff3a]/60">IIIT Naya Raipur · 2027</span>
        <span className="type-label tabular-nums text-[#9dff3a]/60">
          <span ref={pct}>000</span>%
        </span>
      </div>
    </div>
  );
}
