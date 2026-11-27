"use client";

/**
 * The home page backdrop once the film is over: an illustrated poster —
 * one of the boys standing on an old car, spraying TECHNOVATE 8.0 across a
 * wall packed with fest doodles, under a warm work light. Painted to a canvas
 * (src/lib/graffiti/poster.ts); live red spray mist drifts from his can.
 */
import { useEffect, useRef } from "react";
import { armSvg, bodyBackSvg, headBackSvg, PUPPET } from "@/art/puppets";
import { paintPoster, type PosterLayout } from "@/lib/graffiti/poster";
import { useExperience } from "@/store/experience";

/** spray arm raised a little higher than its painting pose, toward the lettering */
const ARM_TILT = -14;

/** place a cropped cast drawing back into the shared 560 × 1100 puppet space */
function nest(svg: string) {
  const m = svg.match(/viewBox="(-?[\d.]+) (-?[\d.]+) ([\d.]+) ([\d.]+)"/)!;
  return svg.replace(/ width="[\d.]+" height="[\d.]+"/, "").replace("<svg ", `<svg x="${m[1]}" y="${m[2]}" width="${m[3]}" height="${m[4]}" `);
}

function artistSvg() {
  const { x: sx, y: sy } = PUPPET.shoulder;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 1100" width="560" height="1100">${nest(bodyBackSvg("rider"))}<g transform="rotate(${ARM_TILT} ${sx} ${sy})">${nest(
    armSvg("rider", "#d8232c"),
  )}</g>${nest(headBackSvg("rider"))}</svg>`;
}

/** the nozzle after the arm tilt, in puppet space */
function nozzlePoint() {
  const a = (ARM_TILT * Math.PI) / 180;
  const { x: sx, y: sy } = PUPPET.shoulder;
  const dx = PUPPET.nozzle.x - sx;
  const dy = PUPPET.nozzle.y - sy;
  return { x: sx + dx * Math.cos(a) - dy * Math.sin(a), y: sy + dx * Math.sin(a) + dy * Math.cos(a) };
}

/** `instant`: appear with no fade (a skip, where no smoke covers the change) */
export function PosterScene({ show, instant = false }: { show: boolean; instant?: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const art = useRef<HTMLCanvasElement>(null);
  const fx = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let layout: PosterLayout | null = null;
    let raf = 0;
    let cancelled = false;
    const reduced = useExperience.getState().reducedMotion;
    const img = new Image();
    const url = URL.createObjectURL(new Blob([artistSvg()], { type: "image/svg+xml" }));

    const paint = () => {
      const cv = art.current;
      const f = fx.current;
      const el = root.current;
      if (!cv || !f || !el || !img.complete) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = f.width = Math.round(el.clientWidth * dpr);
      cv.height = f.height = Math.round(el.clientHeight * dpr);
      layout = paintPoster(cv, img, nozzlePoint());
    };
    img.onload = () => {
      if (cancelled) return;
      paint();
      URL.revokeObjectURL(url);
    };
    img.src = url;
    const onResize = () => paint();
    window.addEventListener("resize", onResize);

    // live spray mist from the nozzle
    const parts: { x: number; y: number; vx: number; vy: number; life: number; size: number }[] = [];
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const f = fx.current;
      if (f && layout) {
        const c = f.getContext("2d")!;
        c.clearRect(0, 0, f.width, f.height);
        const n = layout.nozzle;
        const speed = f.height * 0.55;
        for (let i = 0; i < 6; i++) {
          const spread = (Math.random() - 0.5) * 0.5;
          const ca = Math.cos(spread);
          const sa = Math.sin(spread);
          parts.push({
            x: n.x,
            y: n.y,
            vx: (n.dx * ca - n.dy * sa) * speed * (0.6 + Math.random() * 0.6),
            vy: (n.dx * sa + n.dy * ca) * speed * (0.6 + Math.random() * 0.6),
            life: 1,
            size: f.height * (0.002 + Math.random() * 0.004),
          });
        }
        for (let i = parts.length - 1; i >= 0; i--) {
          const p = parts[i];
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.vx *= 0.97;
          p.vy *= 0.97;
          p.life -= dt * 1.6;
          if (p.life <= 0) {
            parts.splice(i, 1);
            continue;
          }
          c.fillStyle = `rgba(255,${40 + Math.round(p.life * 50)},${50 + Math.round(p.life * 30)},${(p.life * 0.7).toFixed(2)})`;
          c.beginPath();
          c.arc(p.x, p.y, p.size * (1.6 - p.life * 0.6), 0, Math.PI * 2);
          c.fill();
        }
      }
      raf = requestAnimationFrame(tick);
    };
    if (!reduced) raf = requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <div
      ref={root}
      className={`pointer-events-none absolute inset-0 ${instant ? "" : "transition-opacity duration-700"}`}
      style={{ opacity: show ? 1 : 0, visibility: show ? "visible" : "hidden" }}
      aria-hidden="true"
    >
      <canvas ref={art} className="absolute inset-0 h-full w-full" />
      <canvas ref={fx} className="absolute inset-0 h-full w-full mix-blend-screen" />
    </div>
  );
}
