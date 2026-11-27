/**
 * The loader logo: "TECHNOVATE 8.0" on one line, text only, on pitch black —
 * wildstyle lettering with a toxic lime → deep emerald gradient, glossy pale
 * yellow-green highlights, thick black outlines, a 3D block and an emerald
 * drop shadow, wrapped in a thin bright neon-green border. No drips, no
 * splatter, no extra marks. Painted once.
 */
import { rng } from "@/lib/palette";
import { measurePiece, paintPiece, type PieceBox, type PieceOptions } from "./painter";
import { fonts } from "./compositions";

const BLACK = "#040504";
const NEON = "#39ff14";
const SHADOW = "#06381a";
const GLOSS = "rgba(240,255,176,0.78)";

/** lime → emerald faces, a dark-emerald block */
const SLIME = {
  stops: [
    [0, "#f2ffb8"],
    [0.22, "#c6ff4a"],
    [0.5, "#6ee82c"],
    [0.78, "#22b443"],
    [1, "#0b7a36"],
  ],
  extrude: "#0a5a2a",
  extrudeEdge: "#04240f",
  drip: "#7cf23a",
  speckle: "#f2ffb8",
} as unknown as NonNullable<PieceOptions["palette"]>;

export interface PoisonTitle {
  canvas: HTMLCanvasElement;
  /** bounding box of the lettering in canvas px */
  box: PieceBox;
}

/** solid silhouette of a layer in one colour, grown outward by `rad` px (a thick stroke) */
function grown(src: HTMLCanvasElement, rad: number, color: string) {
  const out = document.createElement("canvas");
  out.width = src.width;
  out.height = src.height;
  const o = out.getContext("2d")!;
  const steps = Math.max(16, Math.round(rad * 1.2));
  for (let i = 0; i < steps; i++) {
    const t = (i / steps) * Math.PI * 2;
    o.drawImage(src, Math.cos(t) * rad, Math.sin(t) * rad);
  }
  o.drawImage(src, 0, 0);
  o.globalCompositeOperation = "source-in";
  o.fillStyle = color;
  o.fillRect(0, 0, out.width, out.height);
  return out;
}

/**
 * `stacked` (tall screens): TECHNOVATE over 8.0 on two lines so the letters stay big on a
 * phone; otherwise TECHNOVATE 8.0 on one line.
 */
export function paintPoisonTitle(width: number, stacked = false): PoisonTitle {
  const W = Math.round(width);
  const H = Math.round(width * (stacked ? 0.66 : 0.32));
  const f = fonts().wild;
  const layer = () => {
    const cv = document.createElement("canvas");
    cv.width = W;
    cv.height = H;
    return cv;
  };
  const probeCtx = layer().getContext("2d")!;
  const opts = { family: f, palette: SLIME, keyline: BLACK, sticker: false, extrude: 0.11, skew: -0.12, jitter: 0, tracking: 0.01, drips: 0, weight: 0.055 } as const;

  // 1 — each line painted, then stretched to tall bold letters and placed:
  //     one line → across x 6–94 %, centred; stacked → TECHNOVATE on y 6–46 %, 8.0 on y 52–94 %
  const art = layer();
  const a = art.getContext("2d")!;
  const line = (text: string, widthFrac: number, y0f: number, y1f: number, seed: number): PieceBox => {
    const probe = measurePiece(probeCtx, { ...opts, text, x: 0, y: 0, size: 100 });
    const size = (W * widthFrac * 100) / probe.w;
    const word = { ...opts, text, x: W * 0.5, y: H * 0.6, size, seed };
    const bw = measurePiece(probeCtx, word);
    const raw = layer();
    paintPiece(raw.getContext("2d")!, word);
    const sy = Math.min(1.5, (H * (y1f - y0f)) / bw.h);
    const h = bw.h * sy;
    const y0 = (H * (y0f + y1f)) / 2 - h / 2;
    const pad = size * 0.3;
    a.drawImage(raw, 0, bw.y - pad, W, bw.h + pad * 2, 0, y0 - pad * sy, W, (bw.h + pad * 2) * sy);
    return { x: bw.x, y: y0, w: bw.w, h };
  };
  let box: PieceBox;
  let lines: PieceBox[];
  if (stacked) {
    const l2 = line("8.0", 0.42, 0.52, 0.94, 9); // the lower line first: the top line overlaps it
    const l1 = line("TECHNOVATE", 0.9, 0.06, 0.46, 41);
    lines = [l1, l2];
    box = { x: Math.min(l1.x, l2.x), y: l1.y, w: Math.max(l1.x + l1.w, l2.x + l2.w) - Math.min(l1.x, l2.x), h: l2.y + l2.h - l1.y };
  } else {
    box = line("TECHNOVATE 8.0", 0.86, 0.18, 0.74, 41);
    lines = [box];
  }
  const unit = lines[0].h / 12;

  // 2 — glossy, wet highlights on the upper faces, clipped to the lettering
  const pat = layer();
  const pc = pat.getContext("2d")!;
  const r0 = rng(5);
  pc.lineCap = "round";
  for (const bx of lines) {
    const n = Math.max(4, Math.round((bx.w / W) * 18));
    for (let i = 0; i < n; i++) {
      const x = bx.x + ((i + 0.2 + r0() * 0.5) / n) * bx.w;
      const y = bx.y + bx.h * (0.12 + r0() * 0.14);
      const len = unit * (1.2 + r0() * 1.4);
      pc.beginPath();
      pc.moveTo(x, y + len * 0.25);
      pc.quadraticCurveTo(x + len * 0.45, y - len * 0.3, x + len, y - len * 0.05);
      pc.strokeStyle = GLOSS;
      pc.lineWidth = unit * (0.42 + r0() * 0.2);
      pc.stroke();
      pc.fillStyle = GLOSS;
      pc.beginPath();
      pc.arc(x + len * 1.25, y + len * 0.05, unit * 0.22, 0, Math.PI * 2);
      pc.fill();
    }
  }
  pc.globalCompositeOperation = "destination-in";
  pc.drawImage(art, 0, 0);
  a.drawImage(pat, 0, 0);

  // 3 — on pitch black: drop shadow, thin neon border, thick black outline, the letters
  const cv = layer();
  const c = cv.getContext("2d")!;
  c.drawImage(grown(art, unit * 0.9, SHADOW), unit * 0.9, unit * 1.3);
  c.save();
  c.shadowColor = "rgba(57,255,20,0.65)";
  c.shadowBlur = unit * 2.2;
  c.drawImage(grown(art, unit * 0.95, NEON), 0, 0);
  c.restore();
  c.drawImage(grown(art, unit * 0.7, BLACK), 0, 0);
  c.drawImage(art, 0, 0);

  return { canvas: cv, box };
}
