"use client";

/**
 * 2D painted hero — the same wall and piece as the 3D scene, painted on a
 * single canvas. Shown under the WebGL canvas while it boots, and as the
 * whole hero on low-tier devices, reduced motion, or WebGL failure.
 */
import { useEffect, useRef } from "react";
import { useExperience } from "@/store/experience";
import { paintBrick, paintGhostTags, paintTitle } from "@/lib/graffiti/compositions";
import { paintScribbles } from "@/lib/graffiti/painter";
import { ART, type ArtName } from "@/art";

/** Load an illustration as an image for the painted poster. */
function artImage(name: ArtName) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const url = URL.createObjectURL(new Blob([ART[name]()], { type: "image/svg+xml" }));
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = reject;
    img.src = url;
  });
}

export function HeroPoster() {
  const cv = useRef<HTMLCanvasElement>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const fontsReady = useExperience((s) => s.fontsReady);
  const mode = useExperience((s) => s.mode);

  useEffect(() => {
    if (!fontsReady) return;
    const canvas = cv.current!;
    let timer = 0;
    let cast: { crew: HTMLImageElement; pillion: HTMLImageElement; writer: HTMLImageElement } | null = null;
    Promise.all([artImage("crewParked"), artImage("pillionLean"), artImage("writerSpray")])
      .then(([crew, pillion, writer]) => {
        cast = { crew, pillion, writer };
        draw();
      })
      .catch(() => undefined);
    const draw = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const W = canvas.clientWidth;
      const H = canvas.clientHeight;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      const c = canvas.getContext("2d")!;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);

      // wall
      const brick = paintBrick(512);
      const pat = c.createPattern(brick.color, "repeat")!;
      const scale = Math.max(0.35, H / 1800);
      pat.setTransform(new DOMMatrix().scale(scale));
      c.fillStyle = pat;
      c.fillRect(0, 0, W, H);
      c.fillStyle = "rgba(20,10,40,0.35)";
      c.fillRect(0, 0, W, H);
      c.globalAlpha = 0.8;
      c.drawImage(paintGhostTags(2048, 512), 0, H * 0.35, W * 1.4, H * 0.5);
      c.globalAlpha = 0.25;
      paintScribbles(c, W, H, 23, 0.4, Math.max(0.4, W / 2600));
      c.globalAlpha = 1;

      // sodium lamp pool
      const lx = W * 0.18;
      const g = c.createRadialGradient(lx, H * 0.05, 0, lx, H * 0.45, H * 0.8);
      g.addColorStop(0, "rgba(255,199,100,0.32)");
      g.addColorStop(1, "rgba(255,199,100,0)");
      c.fillStyle = g;
      c.fillRect(0, 0, W, H);

      // piece
      const layout = W / H >= 0.9 ? "wide" : "tall";
      const title = document.createElement("canvas");
      paintTitle(title, layout, layout === "wide" ? 0.55 : 0.6, { scribbles: true });
      const maxW = W * (layout === "wide" ? 0.9 : 0.94);
      const maxH = H * (layout === "wide" ? 0.72 : 0.7);
      const s = Math.min(maxW / title.width, maxH / title.height);
      const tw = title.width * s;
      const th = title.height * s;
      c.drawImage(title, (W - tw) / 2, H * 0.47 - th / 2, tw, th);

      // ground + hazard curb
      const gy = H * 0.86;
      c.fillStyle = "#121215";
      c.fillRect(0, gy, W, H - gy);
      c.save();
      c.beginPath();
      c.rect(0, gy - 10, W, 14);
      c.clip();
      for (let x = -40; x < W + 40; x += 36) {
        c.fillStyle = "#f2c230";
        c.beginPath();
        c.moveTo(x, gy + 4);
        c.lineTo(x + 18, gy + 4);
        c.lineTo(x + 30, gy - 10);
        c.lineTo(x + 12, gy - 10);
        c.fill();
      }
      c.restore();

      // the illustrated crew, same art as the 3D street
      if (cast) {
        const ch = H * (layout === "wide" ? 0.31 : 0.26);
        const put = (img: HTMLImageElement, cx: number) => {
          const w = (ch * img.naturalWidth) / img.naturalHeight;
          c.drawImage(img, cx - w / 2, gy + H * 0.03 - ch, w, ch);
        };
        put(cast.crew, W * (layout === "wide" ? 0.09 : 0.2));
        put(cast.pillion, W * (layout === "wide" ? 0.185 : 0.42));
        put(cast.writer, W * (layout === "wide" ? 0.9 : 0.82));
      }

      // vignette
      const v = c.createRadialGradient(W / 2, H * 0.45, Math.min(W, H) * 0.3, W / 2, H / 2, Math.max(W, H) * 0.8);
      v.addColorStop(0, "rgba(0,0,0,0)");
      v.addColorStop(1, "rgba(0,0,0,0.75)");
      c.fillStyle = v;
      c.fillRect(0, 0, W, H);
    };
    draw();
    const onResize = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(draw, 180);
    };
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      window.clearTimeout(timer);
    };
  }, [fontsReady]);

  // subtle pointer parallax in 2D mode
  useEffect(() => {
    if (mode !== "2d" || useExperience.getState().reducedMotion) return;
    const el = wrap.current!;
    const onMove = (e: PointerEvent) => {
      const x = (e.clientX / window.innerWidth - 0.5) * -14;
      const y = (e.clientY / window.innerHeight - 0.5) * -10;
      el.style.transform = `translate3d(${x}px, ${y}px, 0) scale(1.04)`;
    };
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, [mode]);

  return (
    <div ref={wrap} className="absolute inset-0 transition-transform duration-500 ease-out" style={{ transform: "scale(1.04)" }}>
      <canvas ref={cv} className="h-full w-full" aria-hidden="true" />
    </div>
  );
}
