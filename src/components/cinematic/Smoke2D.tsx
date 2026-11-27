"use client";

/**
 * Exhaust-smoke transition for the 2D path (low-tier devices / no WebGL).
 * Canvas puff sprites — soft multi-lobe clouds with grain — billow out of
 * the bike's position, engulf the screen, hold, then break apart at
 * different speeds so the landing shows through the gaps.
 */
import { useEffect, useRef } from "react";
import { useExperience } from "@/store/experience";
import { rng } from "@/lib/palette";

function makePuff(seed: number, size = 192) {
  const cv = document.createElement("canvas");
  cv.width = cv.height = size;
  const c = cv.getContext("2d")!;
  const r = rng(seed);
  for (let i = 0; i < 9; i++) {
    const x = size / 2 + (r() - 0.5) * size * 0.36;
    const y = size / 2 + (r() - 0.5) * size * 0.36;
    const rad = size * (0.18 + r() * 0.16);
    const g = c.createRadialGradient(x, y, 0, x, y, rad);
    const v = 150 + Math.floor(r() * 60);
    g.addColorStop(0, `rgba(${v},${v},${v + 10},0.55)`);
    g.addColorStop(0.6, `rgba(${v - 40},${v - 40},${v - 26},0.25)`);
    g.addColorStop(1, `rgba(${v - 60},${v - 60},${v - 50},0)`);
    c.fillStyle = g;
    c.fillRect(0, 0, size, size);
  }
  // grain so it reads as smoke, not airbrush
  const img = c.getImageData(0, 0, size, size);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (r() - 0.5) * 40;
    img.data[i] += n;
    img.data[i + 1] += n;
    img.data[i + 2] += n;
    img.data[i + 3] *= 0.75 + r() * 0.25;
  }
  c.putImageData(img, 0, 0);
  return cv;
}

export function Smoke2D() {
  const token = useExperience((s) => s.smoke);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!token) return;
    const cv = canvas.current!;
    const ctx = cv.getContext("2d")!;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const W = window.innerWidth;
    const H = window.innerHeight;
    cv.width = W * dpr;
    cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const puffs = [0, 1, 2, 3].map((i) => makePuff(i * 31 + 7));
    const r = rng(token * 13);
    const origin = { x: W * 0.14, y: H * 0.82 };
    const parts = Array.from({ length: 90 }, (_, i) => ({
      img: puffs[i % 4],
      delay: r() * 0.9,
      tx: r() * W,
      ty: r() * H,
      size: Math.max(W, H) * (0.22 + r() * 0.3),
      rot: r() * 6,
      spin: (r() - 0.5) * 0.6,
      out: 1.6 + r() * 1.4,
    }));
    const start = performance.now();
    let raf = 0;
    const loop = (now: number) => {
      const t = (now - start) / 1000;
      ctx.clearRect(0, 0, W, H);
      // a dense base layer so the screen is truly covered at the peak
      const cover = Math.min(1, Math.max(0, (t - 0.6) / 0.8)) * (1 - Math.min(1, Math.max(0, (t - 1.7) / 1.0)));
      if (cover > 0) {
        const g = ctx.createRadialGradient(origin.x, origin.y, 0, W / 2, H / 2, Math.max(W, H));
        g.addColorStop(0, `rgba(170,168,182,${0.95 * cover})`);
        g.addColorStop(1, `rgba(90,86,104,${0.92 * cover})`);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
      }
      let alive = cover > 0;
      for (const p of parts) {
        const lt = t - p.delay;
        if (lt <= 0) {
          alive = true;
          continue;
        }
        const grow = Math.min(1, lt / 1.1);
        const e = 1 - (1 - grow) ** 3;
        const x = origin.x + (p.tx - origin.x) * e;
        const y = origin.y + (p.ty - origin.y) * e;
        const fade = lt < 0.25 ? lt / 0.25 : lt > p.out ? Math.max(0, 1 - (lt - p.out) / 0.8) : 1;
        if (fade <= 0) continue;
        alive = true;
        const s = p.size * (0.35 + e * 0.9 + Math.max(0, lt - p.out) * 0.5);
        ctx.save();
        ctx.globalAlpha = 0.85 * fade;
        ctx.translate(x, y);
        ctx.rotate(p.rot + p.spin * lt);
        ctx.drawImage(p.img, -s / 2, -s / 2, s, s);
        ctx.restore();
      }
      ctx.globalAlpha = 1;
      if (alive && t < 5) raf = requestAnimationFrame(loop);
      else ctx.clearRect(0, 0, W, H);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [token]);

  return <canvas ref={canvas} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[80] h-full w-full" />;
}
