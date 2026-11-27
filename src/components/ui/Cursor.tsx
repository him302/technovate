"use client";

/**
 * Spray-can cursor (fine pointers only). Hold the mouse to spray paint on
 * the page — dots fade out after a moment. Disabled on touch and for
 * reduced motion.
 */
import { useEffect, useRef, useState } from "react";
import { sound } from "@/lib/audio";

const COLORS = ["#b8f03d", "#d96fe0", "#5b3fe0", "#f4f2ec"];

export function Cursor() {
  const [enabled, setEnabled] = useState(false);
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setEnabled(fine && !reduced);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    document.documentElement.classList.add("has-cursor");
    const cv = canvas.current!;
    const ctx = cv.getContext("2d")!;
    let dpr = 1;
    const size = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = window.innerWidth * dpr;
      cv.height = window.innerHeight * dpr;
    };
    size();

    let mx = -100,
      my = -100,
      rx = -100,
      ry = -100,
      down = false,
      hover = false,
      colorIdx = 0,
      lastHiss = 0;
    const drops: { x: number; y: number; r: number; c: string; life: number }[] = [];

    const onMove = (e: PointerEvent) => {
      mx = e.clientX;
      my = e.clientY;
      const t = e.target as HTMLElement | null;
      hover = !!t?.closest("a, button, [data-cursor], input, select, textarea, [role='button']");
    };
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      down = true;
      colorIdx = (colorIdx + 1) % COLORS.length;
    };
    const onUp = () => (down = false);
    const onLeave = () => {
      mx = my = -100;
    };

    let raf = 0;
    const loop = (now: number) => {
      rx += (mx - rx) * 0.2;
      ry += (my - ry) * 0.2;
      if (dot.current) dot.current.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
      if (ring.current) {
        const s = hover ? 1.9 : down ? 0.7 : 1;
        ring.current.style.transform = `translate3d(${rx}px, ${ry}px, 0) scale(${s})`;
        ring.current.style.borderColor = hover ? "#d96fe0" : "#b8f03d";
      }

      if (down && !hover) {
        const c = COLORS[colorIdx];
        for (let i = 0; i < 14; i++) {
          const a = Math.random() * Math.PI * 2;
          const d = Math.abs(Math.random() + Math.random() - 1) * 26;
          drops.push({ x: mx + Math.cos(a) * d, y: my + Math.sin(a) * d, r: 0.6 + Math.random() * 2.2, c, life: 1 });
        }
        if (now - lastHiss > 400) {
          sound.spray(0.35, 0.18);
          lastHiss = now;
        }
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cv.width, cv.height);
      for (let i = drops.length - 1; i >= 0; i--) {
        const p = drops[i];
        p.life -= 0.012;
        if (p.life <= 0) {
          drops.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = Math.min(1, p.life * 1.6) * 0.85;
        ctx.fillStyle = p.c;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      if (drops.length > 2400) drops.splice(0, drops.length - 2400);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    document.addEventListener("pointerleave", onLeave);
    window.addEventListener("resize", size);
    return () => {
      cancelAnimationFrame(raf);
      document.documentElement.classList.remove("has-cursor");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("resize", size);
    };
  }, [enabled]);

  if (!enabled) return null;
  return (
    <>
      <canvas ref={canvas} className="pointer-events-none fixed inset-0 z-[95] h-full w-full" aria-hidden="true" />
      <div ref={ring} aria-hidden="true" className="pointer-events-none fixed left-0 top-0 z-[120] -ml-5 -mt-5 h-10 w-10 rounded-full border-[3px] border-acid transition-[border-color] duration-200" style={{ boxShadow: "0 0 12px rgba(184,240,61,0.45)" }} />
      <div ref={dot} aria-hidden="true" className="pointer-events-none fixed left-0 top-0 z-[121] -ml-1 -mt-1 h-2 w-2 rounded-full bg-white mix-blend-difference" />
    </>
  );
}
