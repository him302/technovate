/**
 * The home page backdrop after the film: an illustrated poster scene.
 *
 *   wall    a dark wall packed with fest doodles (gears, chips, pads,
 *           headphones, vinyl, rockets, code brackets…) in muted teal, olive
 *           and rust line-art
 *   title   TECHNOVATE 8.0 across the top in two-tone graffiti — orange over
 *           teal, dark keyline, white dots and shine
 *   car     a beaten-up vintage sedan, front three-quarter, tagged, cans on
 *           the hood
 *   artist  one of the boys (the rider, back view) standing on the hood,
 *           spraying the title — drawn from the cast art
 *   light   warm spot on the artist and the lettering, orange rim light, his
 *           shadow on the wall, a heavy vignette
 *
 * Everything is generated here; no imagery is copied.
 */
import { rng } from "@/lib/palette";
import { measurePiece, paintPiece, type PieceBox, type PieceOptions } from "./painter";
import { fonts } from "./compositions";

type Ctx = CanvasRenderingContext2D;
const INK = "#0d1418";
const DOODLE = ["#3e5552", "#566a5c", "#6e6244", "#7a5238", "#4a5a6c", "#5b4f63", "#2f4448"];

/** white concrete-textured lettering, black keyline and block, black drips */
const CHALK = {
  stops: [
    [0, "#ffffff"],
    [0.6, "#f2f2f0"],
    [1, "#d9d9d6"],
  ],
  extrude: "#0b0b0b",
  extrudeEdge: "#000000",
  drip: "#0b0b0b",
  speckle: "#bdbdbd",
} as unknown as NonNullable<PieceOptions["palette"]>;

/* ------------------------------------------------------------------ */
/*  doodles                                                            */
/* ------------------------------------------------------------------ */

type Doodle = (c: Ctx, s: number, r: () => number) => void;

const ring = (c: Ctx, x: number, y: number, rad: number) => {
  c.beginPath();
  c.arc(x, y, rad, 0, Math.PI * 2);
};
const box = (c: Ctx, x: number, y: number, w: number, h: number, rad: number) => {
  c.beginPath();
  c.roundRect(x, y, w, h, rad);
};

const DOODLES: Doodle[] = [
  // vinyl record
  (c, s) => {
    ring(c, 0, 0, s * 0.5);
    c.fill();
    c.stroke();
    for (const k of [0.38, 0.28]) {
      ring(c, 0, 0, s * k);
      c.stroke();
    }
    ring(c, 0, 0, s * 0.1);
    c.fillStyle = "rgba(255,255,255,0.18)";
    c.fill();
    c.stroke();
  },
  // gear
  (c, s) => {
    c.beginPath();
    const teeth = 10;
    for (let i = 0; i <= teeth * 2; i++) {
      const a = (i / (teeth * 2)) * Math.PI * 2;
      const rad = i % 2 ? s * 0.38 : s * 0.48;
      c.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    c.closePath();
    c.fill();
    c.stroke();
    ring(c, 0, 0, s * 0.16);
    c.stroke();
  },
  // game pad
  (c, s) => {
    c.beginPath();
    c.moveTo(-s * 0.45, -s * 0.12);
    c.bezierCurveTo(-s * 0.5, s * 0.35, -s * 0.25, s * 0.38, -s * 0.15, s * 0.12);
    c.lineTo(s * 0.15, s * 0.12);
    c.bezierCurveTo(s * 0.25, s * 0.38, s * 0.5, s * 0.35, s * 0.45, -s * 0.12);
    c.bezierCurveTo(s * 0.4, -s * 0.28, -s * 0.4, -s * 0.28, -s * 0.45, -s * 0.12);
    c.fill();
    c.stroke();
    c.beginPath();
    c.moveTo(-s * 0.3, -s * 0.05);
    c.lineTo(-s * 0.16, -s * 0.05);
    c.moveTo(-s * 0.23, -s * 0.12);
    c.lineTo(-s * 0.23, s * 0.02);
    c.stroke();
    for (const [x, y] of [[0.2, -0.1], [0.3, -0.02], [0.2, 0.05]]) {
      ring(c, s * x, s * y, s * 0.035);
      c.stroke();
    }
  },
  // headphones
  (c, s) => {
    c.beginPath();
    c.arc(0, s * 0.05, s * 0.38, Math.PI * 1.05, Math.PI * 1.95);
    c.stroke();
    box(c, -s * 0.48, -s * 0.05, s * 0.18, s * 0.34, s * 0.06);
    c.fill();
    c.stroke();
    box(c, s * 0.3, -s * 0.05, s * 0.18, s * 0.34, s * 0.06);
    c.fill();
    c.stroke();
  },
  // chip
  (c, s) => {
    box(c, -s * 0.3, -s * 0.3, s * 0.6, s * 0.6, s * 0.05);
    c.fill();
    c.stroke();
    c.beginPath();
    for (let i = 0; i < 5; i++) {
      const p = -s * 0.24 + i * s * 0.12;
      c.moveTo(p, -s * 0.3);
      c.lineTo(p, -s * 0.44);
      c.moveTo(p, s * 0.3);
      c.lineTo(p, s * 0.44);
      c.moveTo(-s * 0.3, p);
      c.lineTo(-s * 0.44, p);
      c.moveTo(s * 0.3, p);
      c.lineTo(s * 0.44, p);
    }
    c.stroke();
    box(c, -s * 0.14, -s * 0.14, s * 0.28, s * 0.28, s * 0.03);
    c.stroke();
  },
  // rocket
  (c, s) => {
    c.beginPath();
    c.moveTo(0, -s * 0.5);
    c.bezierCurveTo(s * 0.2, -s * 0.3, s * 0.18, s * 0.15, s * 0.12, s * 0.28);
    c.lineTo(-s * 0.12, s * 0.28);
    c.bezierCurveTo(-s * 0.18, s * 0.15, -s * 0.2, -s * 0.3, 0, -s * 0.5);
    c.fill();
    c.stroke();
    ring(c, 0, -s * 0.12, s * 0.07);
    c.stroke();
    c.beginPath();
    c.moveTo(-s * 0.12, s * 0.12);
    c.lineTo(-s * 0.26, s * 0.34);
    c.lineTo(-s * 0.1, s * 0.28);
    c.moveTo(s * 0.12, s * 0.12);
    c.lineTo(s * 0.26, s * 0.34);
    c.lineTo(s * 0.1, s * 0.28);
    c.stroke();
  },
  // laptop
  (c, s) => {
    box(c, -s * 0.36, -s * 0.32, s * 0.72, s * 0.44, s * 0.04);
    c.fill();
    c.stroke();
    c.beginPath();
    c.moveTo(-s * 0.48, s * 0.18);
    c.lineTo(s * 0.48, s * 0.18);
    c.lineTo(s * 0.4, s * 0.26);
    c.lineTo(-s * 0.4, s * 0.26);
    c.closePath();
    c.fill();
    c.stroke();
    c.font = `${s * 0.22}px monospace`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillStyle = "rgba(255,255,255,0.35)";
    c.fillText("</>", 0, -s * 0.1);
  },
  // cassette
  (c, s) => {
    box(c, -s * 0.48, -s * 0.3, s * 0.96, s * 0.6, s * 0.05);
    c.fill();
    c.stroke();
    box(c, -s * 0.3, -s * 0.12, s * 0.6, s * 0.2, s * 0.08);
    c.stroke();
    ring(c, -s * 0.18, -s * 0.02, s * 0.06);
    c.stroke();
    ring(c, s * 0.18, -s * 0.02, s * 0.06);
    c.stroke();
  },
  // lightbulb
  (c, s) => {
    c.beginPath();
    c.arc(0, -s * 0.1, s * 0.3, Math.PI * 0.8, Math.PI * 2.2);
    c.lineTo(s * 0.12, s * 0.3);
    c.lineTo(-s * 0.12, s * 0.3);
    c.closePath();
    c.fill();
    c.stroke();
    c.beginPath();
    c.moveTo(-s * 0.12, s * 0.38);
    c.lineTo(s * 0.12, s * 0.38);
    c.stroke();
  },
  // speaker
  (c, s) => {
    box(c, -s * 0.3, -s * 0.48, s * 0.6, s * 0.96, s * 0.05);
    c.fill();
    c.stroke();
    ring(c, 0, -s * 0.22, s * 0.12);
    c.stroke();
    ring(c, 0, s * 0.18, s * 0.22);
    c.stroke();
    ring(c, 0, s * 0.18, s * 0.08);
    c.stroke();
  },
  // robot head
  (c, s) => {
    box(c, -s * 0.34, -s * 0.28, s * 0.68, s * 0.56, s * 0.1);
    c.fill();
    c.stroke();
    ring(c, -s * 0.14, -s * 0.05, s * 0.08);
    c.stroke();
    ring(c, s * 0.14, -s * 0.05, s * 0.08);
    c.stroke();
    c.beginPath();
    c.moveTo(-s * 0.14, s * 0.15);
    c.lineTo(s * 0.14, s * 0.15);
    c.moveTo(0, -s * 0.28);
    c.lineTo(0, -s * 0.44);
    c.stroke();
    ring(c, 0, -s * 0.47, s * 0.04);
    c.stroke();
  },
  // music note
  (c, s) => {
    ring(c, -s * 0.18, s * 0.26, s * 0.12);
    c.fill();
    c.stroke();
    c.beginPath();
    c.moveTo(-s * 0.07, s * 0.24);
    c.lineTo(-s * 0.07, -s * 0.4);
    c.lineTo(s * 0.3, -s * 0.5);
    c.lineTo(s * 0.3, s * 0.12);
    c.stroke();
    ring(c, s * 0.19, s * 0.14, s * 0.12);
    c.fill();
    c.stroke();
  },
  // wifi / signal
  (c, s) => {
    for (const k of [0.45, 0.31, 0.17]) {
      c.beginPath();
      c.arc(0, s * 0.25, s * k, Math.PI * 1.2, Math.PI * 1.8);
      c.stroke();
    }
    ring(c, 0, s * 0.25, s * 0.05);
    c.fill();
    c.stroke();
  },
  // mic
  (c, s) => {
    box(c, -s * 0.14, -s * 0.48, s * 0.28, s * 0.5, s * 0.14);
    c.fill();
    c.stroke();
    c.beginPath();
    c.arc(0, -s * 0.12, s * 0.24, 0, Math.PI);
    c.moveTo(0, s * 0.12);
    c.lineTo(0, s * 0.36);
    c.moveTo(-s * 0.16, s * 0.36);
    c.lineTo(s * 0.16, s * 0.36);
    c.stroke();
  },
];

function paintWall(c: Ctx, W: number, H: number) {
  const r = rng(404);
  c.fillStyle = "#1b2326";
  c.fillRect(0, 0, W, H);
  // faint brick courses under the doodles
  const bh = Math.max(10, H * 0.032);
  c.strokeStyle = "rgba(0,0,0,0.35)";
  c.lineWidth = 1;
  for (let y = 0; y < H; y += bh) {
    const off = (Math.floor(y / bh) % 2) * bh;
    c.beginPath();
    c.moveTo(0, y);
    c.lineTo(W, y);
    for (let x = -off; x < W; x += bh * 2) {
      c.moveTo(x, y);
      c.lineTo(x, y + bh);
    }
    c.stroke();
  }
  // swirl ribbons connecting the doodles
  const unit = Math.min(W, H);
  c.lineCap = "round";
  for (let i = 0; i < 26; i++) {
    const x = r() * W;
    const y = r() * H;
    const s = unit * (0.08 + r() * 0.18);
    c.strokeStyle = INK;
    c.lineWidth = unit * 0.016;
    c.beginPath();
    c.moveTo(x, y);
    c.bezierCurveTo(x + s, y - s, x + s * 1.8, y + s * 0.5, x + s * 0.6, y + s * 0.4);
    c.stroke();
    c.strokeStyle = DOODLE[Math.floor(r() * DOODLE.length)];
    c.lineWidth = unit * 0.009;
    c.stroke();
  }
  // the doodle field: dense, overlapping, every icon outlined
  const count = Math.round((W * H) / (unit * unit * 0.012));
  for (let i = 0; i < count; i++) {
    const s = unit * (0.06 + r() * 0.12);
    c.save();
    c.translate(r() * W, r() * H);
    c.rotate((r() - 0.5) * 1.2);
    c.fillStyle = DOODLE[Math.floor(r() * DOODLE.length)];
    c.strokeStyle = INK;
    c.lineWidth = Math.max(1.5, s * 0.05);
    c.lineJoin = "round";
    DOODLES[Math.floor(r() * DOODLES.length)](c, s, r);
    c.restore();
  }
  // a little light catching the line-art
  c.globalCompositeOperation = "overlay";
  c.fillStyle = "rgba(255,255,255,0.06)";
  c.fillRect(0, 0, W, H);
  c.globalCompositeOperation = "source-over";
}


/* ------------------------------------------------------------------ */
/*  the red-black spray wall                                           */
/* ------------------------------------------------------------------ */

const REDS = ["#5c0a0f", "#8e1018", "#b3141f", "#d8232c", "#ef3b3b"];

/** a soft-edged spray stroke: wide hazy pass, then the dense core */
function sprayLine(c: Ctx, draw: () => void, color: string, width: number, alpha: number) {
  c.save();
  c.lineCap = "round";
  c.lineJoin = "round";
  c.strokeStyle = color;
  c.globalAlpha = alpha * 0.35;
  c.lineWidth = width * 1.9;
  c.shadowColor = color;
  c.shadowBlur = width * 1.2;
  c.beginPath();
  draw();
  c.stroke();
  c.globalAlpha = alpha;
  c.shadowBlur = width * 0.35;
  c.lineWidth = width;
  c.beginPath();
  draw();
  c.stroke();
  c.restore();
}

/** a looping hand-style scribble, like a fast tag */
function scribble(c: Ctx, x: number, y: number, len: number, height: number, r: () => number) {
  c.moveTo(x, y);
  let px = x;
  const steps = 5 + Math.floor(r() * 6);
  for (let i = 0; i < steps; i++) {
    const nx = px + len / steps;
    const up = y - height * (0.5 + r() * 0.6);
    const down = y + height * (r() * 0.3);
    c.bezierCurveTo(px + (nx - px) * 0.2, up, px + (nx - px) * 0.7, up - height * 0.2 * r(), nx, down);
    px = nx;
  }
}

function paintSprayWall(c: Ctx, W: number, H: number) {
  const r = rng(909);
  const u = Math.min(W, H);
  // base: deep red into black, with hazy glows of brighter red
  const base = c.createLinearGradient(0, 0, W, H);
  base.addColorStop(0, "#3a0609");
  base.addColorStop(0.5, "#1c0305");
  base.addColorStop(1, "#0a0102");
  c.fillStyle = base;
  c.fillRect(0, 0, W, H);
  for (let i = 0; i < 9; i++) {
    const x = r() * W;
    const y = r() * H;
    const rad = u * (0.25 + r() * 0.45);
    const g = c.createRadialGradient(x, y, 0, x, y, rad);
    g.addColorStop(0, `rgba(${150 + r() * 60},${10 + r() * 20},${20 + r() * 15},0.5)`);
    g.addColorStop(1, "rgba(120,10,20,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
  }
  // layer 1: long sweeping strokes in reds, diagonal like fast arm movements
  for (let i = 0; i < 46; i++) {
    const x = r() * W * 1.2 - W * 0.1;
    const y = r() * H;
    const len = u * (0.3 + r() * 0.8);
    const ang = -0.5 + (r() - 0.5) * 0.9;
    const bend = (r() - 0.5) * len * 0.5;
    const ex = x + Math.cos(ang) * len;
    const ey = y + Math.sin(ang) * len;
    sprayLine(c, () => {
      c.moveTo(x, y);
      c.quadraticCurveTo((x + ex) / 2 + bend, (y + ey) / 2 - bend, ex, ey);
    }, REDS[Math.floor(r() * REDS.length)], u * (0.012 + r() * 0.035), 0.55 + r() * 0.35);
  }
  // layer 2: red hand-style scribbles
  for (let i = 0; i < 14; i++) {
    const x = r() * W * 0.9;
    const y = H * (0.1 + r() * 0.85);
    const len = u * (0.35 + r() * 0.6);
    const ht = u * (0.06 + r() * 0.12);
    c.save();
    c.translate(x, y);
    c.rotate(-0.35 + (r() - 0.5) * 0.4);
    sprayLine(c, () => scribble(c, 0, 0, len, ht, r), REDS[2 + Math.floor(r() * 3)], u * (0.006 + r() * 0.01), 0.75);
    c.restore();
  }
  // layer 3: heavy black tags with soft spray edges
  for (let i = 0; i < 7; i++) {
    const x = r() * W * 0.85;
    const y = H * (0.15 + r() * 0.8);
    const len = u * (0.5 + r() * 0.6);
    const ht = u * (0.12 + r() * 0.14);
    c.save();
    c.translate(x, y);
    c.rotate(-0.3 + (r() - 0.5) * 0.3);
    sprayLine(c, () => scribble(c, 0, 0, len, ht, r), "#060606", u * (0.014 + r() * 0.012), 0.9);
    c.restore();
  }
  // layer 4: pale accents
  for (let i = 0; i < 10; i++) {
    const x = r() * W;
    const y = r() * H;
    const len = u * (0.15 + r() * 0.4);
    const ang = -0.6 + (r() - 0.5) * 0.8;
    sprayLine(c, () => {
      c.moveTo(x, y);
      c.quadraticCurveTo(x + Math.cos(ang) * len * 0.5 + u * 0.03, y + Math.sin(ang) * len * 0.5, x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    }, "#f4e8e6", u * (0.004 + r() * 0.008), 0.55);
  }
  // drips running down from the paint
  for (let i = 0; i < 160; i++) {
    const x = r() * W;
    const y = r() * H * 0.9;
    const len = u * (0.04 + r() * 0.3);
    const w = Math.max(1.2, u * (0.002 + r() * 0.004));
    const col = r() < 0.5 ? REDS[1 + Math.floor(r() * 4)] : r() < 0.7 ? "#050505" : "#f2e6e4";
    c.fillStyle = col;
    c.globalAlpha = 0.65 + r() * 0.35;
    c.fillRect(x - w / 2, y, w, len);
    c.beginPath();
    c.arc(x, y + len, w * 1.1, 0, Math.PI * 2);
    c.fill();
  }
  c.globalAlpha = 1;
  // splatter: black, white and bright red dots
  for (let i = 0; i < 900; i++) {
    const rad = r() < 0.08 ? u * (0.004 + r() * 0.008) : u * (0.0008 + r() * 0.0025);
    c.fillStyle = r() < 0.45 ? "#050505" : r() < 0.6 ? "#f6eeec" : REDS[3 + Math.floor(r() * 2)];
    c.globalAlpha = 0.6 + r() * 0.4;
    c.beginPath();
    c.arc(r() * W, r() * H, rad, 0, Math.PI * 2);
    c.fill();
  }
  c.globalAlpha = 1;
  // canvas/plaster grain
  const n = Math.round((W * H) / 70);
  for (let i = 0; i < n; i++) {
    c.fillStyle = r() < 0.5 ? `rgba(0,0,0,${(r() * 0.18).toFixed(3)})` : `rgba(255,255,255,${(r() * 0.06).toFixed(3)})`;
    c.fillRect(r() * W, r() * H, 1 + r() * 1.5, 1 + r() * 1.5);
  }
}

/* ------------------------------------------------------------------ */
/*  title                                                              */
/* ------------------------------------------------------------------ */

function paintTitle(c: Ctx, W: number, H: number, lines: { text: string; x: number; y0: number; y1: number; maxW: number }[]) {
  // chunky white letters, thick black keyline, heavy black block down-right, black drips —
  // letters tilted a little and locked together like a hand-painted piece
  const f = fonts().piece;
  const opts = { family: f, palette: CHALK, keyline: "#050505", sticker: false, extrude: 0.17, skew: -0.04, jitter: 0.45, tracking: -0.07, drips: 0.7, weight: 0.05, keyScale: 1.7 } as const;
  const art = document.createElement("canvas");
  art.width = W;
  art.height = H;
  const a = art.getContext("2d")!;
  const boxes: PieceBox[] = [];
  for (const L of lines) {
    const tmp = document.createElement("canvas");
    tmp.width = W;
    tmp.height = H;
    const t = tmp.getContext("2d")!;
    const probe = measurePiece(t, { ...opts, text: L.text, x: 0, y: 0, size: 100 });
    const size = (L.maxW * 100) / probe.w;
    const word = { ...opts, text: L.text, x: L.x, y: H * 0.6, size, seed: 23 };
    const bw = measurePiece(t, word);
    paintPiece(t, word);
    const sy = Math.min(1.5, (L.y1 - L.y0) / bw.h);
    const h = bw.h * sy;
    const top = (L.y0 + L.y1) / 2 - h / 2;
    const pad = size * 0.7;
    a.drawImage(tmp, 0, bw.y - pad, W, bw.h + pad * 2, 0, top - pad * sy, W, (bw.h + pad * 2) * sy);
    boxes.push({ x: bw.x, y: top, w: bw.w, h });
  }
  // rough concrete inside the white faces: grain, pits and hairline cracks (clipped to the letters)
  const r = rng(12);
  const tex = document.createElement("canvas");
  tex.width = W;
  tex.height = H;
  const d = tex.getContext("2d")!;
  for (const b of boxes) {
    const n = Math.round((b.w * b.h) / 60);
    for (let i = 0; i < n; i++) {
      d.fillStyle = `rgba(40,40,40,${(r() * 0.22).toFixed(3)})`;
      d.fillRect(b.x + r() * b.w, b.y + r() * b.h, 1 + r() * 2.5, 1 + r() * 2.5);
    }
    d.strokeStyle = "rgba(60,60,60,0.35)";
    d.lineWidth = Math.max(1, b.h * 0.006);
    for (let i = 0; i < Math.round(b.w / (b.h * 0.5)); i++) {
      let x = b.x + r() * b.w;
      let y = b.y + r() * b.h;
      d.beginPath();
      d.moveTo(x, y);
      for (let k = 0; k < 5; k++) {
        x += (r() - 0.3) * b.h * 0.12;
        y += (r() - 0.5) * b.h * 0.1;
        d.lineTo(x, y);
      }
      d.stroke();
    }
  }
  d.globalCompositeOperation = "destination-in";
  d.drawImage(art, 0, 0);
  a.drawImage(tex, 0, 0);
  // black spray splatter around the piece
  for (const b of boxes) {
    for (let i = 0; i < Math.round(b.w / (b.h * 0.12)); i++) {
      const ang = r() * Math.PI * 2;
      const x = b.x + b.w / 2 + Math.cos(ang) * b.w * (0.45 + r() * 0.12);
      const y = b.y + b.h / 2 + Math.sin(ang) * b.h * (0.6 + r() * 0.4);
      c.fillStyle = "rgba(5,5,5,0.85)";
      c.beginPath();
      c.arc(x, y, b.h * (r() < 0.15 ? 0.03 + r() * 0.03 : 0.006 + r() * 0.012), 0, Math.PI * 2);
      c.fill();
    }
  }
  // a dark lift-off shadow, then the lettering
  c.save();
  c.shadowColor = "rgba(0,0,0,0.75)";
  c.shadowBlur = Math.min(W, H) * 0.03;
  c.drawImage(art, 0, 0);
  c.restore();
  c.drawImage(art, 0, 0);
  return boxes;
}

/* ------------------------------------------------------------------ */
/*  car                                                                */
/* ------------------------------------------------------------------ */

/** front-three-quarter vintage sedan in a box (x, y, w); returns the point on the hood where feet stand */
function paintCar(c: Ctx, x: number, y: number, w: number) {
  const h = w * 0.56;
  const P = (u: number, v: number): [number, number] => [x + u * w, y + v * h];
  const path = (pts: [number, number][], close = true) => {
    c.beginPath();
    pts.forEach(([px, py], i) => (i ? c.lineTo(px, py) : c.moveTo(px, py)));
    if (close) c.closePath();
  };
  const lw = Math.max(2, w * 0.006);
  c.lineJoin = "round";
  c.strokeStyle = INK;
  c.lineWidth = lw;

  const body = c.createLinearGradient(0, y, 0, y + h);
  body.addColorStop(0, "#5a5c62");
  body.addColorStop(0.5, "#34363b");
  body.addColorStop(1, "#141518");

  // wheels behind the body
  for (const [u, v, rad] of [[0.14, 0.86, 0.12], [0.52, 0.88, 0.14]] as const) {
    const [cx, cy] = P(u, v);
    c.fillStyle = "#0b0f11";
    c.beginPath();
    c.ellipse(cx, cy, w * rad * 0.78, w * rad, 0, 0, Math.PI * 2);
    c.fill();
    c.stroke();
    c.fillStyle = "#7c8a8e";
    c.beginPath();
    c.ellipse(cx, cy, w * rad * 0.42, w * rad * 0.55, 0, 0, Math.PI * 2);
    c.fill();
    c.stroke();
  }
  // cabin + roof
  c.fillStyle = body;
  path([P(0.02, 0.36), P(0.1, 0.06), P(0.42, 0.02), P(0.56, 0.3), P(0.5, 0.4)]);
  c.fill();
  c.stroke();
  // windows (dark glass, cracked windscreen)
  c.fillStyle = "#16252a";
  path([P(0.06, 0.34), P(0.12, 0.1), P(0.26, 0.08), P(0.26, 0.34)]);
  c.fill();
  c.stroke();
  path([P(0.29, 0.34), P(0.29, 0.08), P(0.41, 0.06), P(0.52, 0.3)]);
  c.fill();
  c.stroke();
  c.strokeStyle = "rgba(220,240,245,0.55)";
  c.lineWidth = lw * 0.6;
  const [kx, ky] = P(0.4, 0.17);
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    c.beginPath();
    c.moveTo(kx, ky);
    c.lineTo(kx + Math.cos(a) * w * (0.04 + (i % 3) * 0.02), ky + Math.sin(a) * w * (0.03 + (i % 2) * 0.02));
    c.stroke();
  }
  c.fillStyle = "#0b1316";
  c.beginPath();
  c.ellipse(kx, ky, w * 0.018, w * 0.014, 0, 0, Math.PI * 2);
  c.fill();
  c.strokeStyle = INK;
  c.lineWidth = lw;
  // side body
  c.fillStyle = body;
  path([P(0, 0.38), P(0.5, 0.38), P(0.58, 0.46), P(0.6, 0.86), P(0.02, 0.82)]);
  c.fill();
  c.stroke();
  // hood (top surface, in perspective)
  const hood = c.createLinearGradient(...P(0.5, 0.3), ...P(0.9, 0.46));
  hood.addColorStop(0, "#6d7076");
  hood.addColorStop(1, "#3a3c42");
  c.fillStyle = hood;
  path([P(0.5, 0.3), P(0.56, 0.3), P(1.0, 0.38), P(1.02, 0.46), P(0.58, 0.46)]);
  c.fill();
  c.stroke();
  // front face: grille, headlamps, bumper
  c.fillStyle = "#24262a";
  path([P(0.58, 0.46), P(1.02, 0.46), P(1.0, 0.8), P(0.6, 0.86)]);
  c.fill();
  c.stroke();
  c.fillStyle = "#121315";
  path([P(0.72, 0.52), P(0.92, 0.52), P(0.92, 0.7), P(0.72, 0.72)]);
  c.fill();
  c.stroke();
  c.lineWidth = lw * 0.7;
  for (let i = 1; i < 8; i++) {
    const [gx, gy] = P(0.72 + i * 0.025, 0.52);
    c.beginPath();
    c.moveTo(gx, gy);
    c.lineTo(gx, gy + h * 0.19);
    c.stroke();
  }
  c.lineWidth = lw;
  for (const u of [0.63, 0.67, 0.95, 0.99]) {
    const [hx, hy] = P(u, 0.58);
    const lamp = c.createRadialGradient(hx - w * 0.005, hy - w * 0.005, 0, hx, hy, w * 0.022);
    lamp.addColorStop(0, "#fff4d6");
    lamp.addColorStop(1, "#8fa3a6");
    c.fillStyle = lamp;
    c.beginPath();
    c.ellipse(hx, hy, w * 0.017, w * 0.024, 0, 0, Math.PI * 2);
    c.fill();
    c.stroke();
  }
  c.fillStyle = "#b9c3c6";
  path([P(0.57, 0.8), P(1.04, 0.76), P(1.04, 0.83), P(0.58, 0.88)]);
  c.fill();
  c.stroke();
  // plate
  c.fillStyle = "#e9e4d2";
  path([P(0.78, 0.78), P(0.9, 0.77), P(0.9, 0.82), P(0.78, 0.83)]);
  c.fill();
  c.stroke();
  c.fillStyle = INK;
  c.font = `${w * 0.022}px ${fonts().display}`;
  c.textAlign = "center";
  c.textBaseline = "middle";
  const [plx, ply] = P(0.84, 0.8);
  c.fillText("TV8", plx, ply);
  // door seam, handle, rust
  c.beginPath();
  c.moveTo(...P(0.28, 0.4));
  c.lineTo(...P(0.29, 0.8));
  c.stroke();
  c.fillStyle = "#b9c3c6";
  c.fillRect(...P(0.32, 0.46), w * 0.04, h * 0.02);
  // tags on the body in orange marker
  const marker = fonts().marker;
  c.save();
  c.font = `${w * 0.06}px ${marker}`;
  c.strokeStyle = "rgba(230,45,50,0.9)";
  c.lineWidth = w * 0.004;
  c.textAlign = "center";
  const [tx, ty] = P(0.16, 0.62);
  c.translate(tx, ty);
  c.rotate(-0.08);
  c.strokeText("TV8", 0, 0);
  c.font = `${w * 0.045}px ${marker}`;
  c.strokeText("NR ♥", w * 0.18, h * 0.12);
  c.restore();
  // spray cans on the hood
  for (const [u, col] of [[0.66, "#d8232c"], [0.71, "#d8232c"], [0.77, "#f2efee"]] as const) {
    const [cx, cy] = P(u, 0.36 + (u - 0.6) * 0.12);
    c.fillStyle = col;
    c.beginPath();
    c.roundRect(cx - w * 0.012, cy - w * 0.05, w * 0.024, w * 0.05, w * 0.004);
    c.fill();
    c.stroke();
    c.fillStyle = "#e6e6ea";
    c.fillRect(cx - w * 0.008, cy - w * 0.06, w * 0.016, w * 0.011);
    c.strokeRect(cx - w * 0.008, cy - w * 0.06, w * 0.016, w * 0.011);
  }
  // highlight along the roof and hood edge
  c.strokeStyle = "rgba(255,210,150,0.5)";
  c.lineWidth = lw * 0.8;
  c.beginPath();
  c.moveTo(...P(0.1, 0.06));
  c.lineTo(...P(0.42, 0.02));
  c.moveTo(...P(0.56, 0.3));
  c.lineTo(...P(1.0, 0.38));
  c.stroke();
  return P(0.62, 0.36);
}

/* ------------------------------------------------------------------ */
/*  the scene                                                          */
/* ------------------------------------------------------------------ */

export interface PosterLayout {
  /** where the spray mist starts (the nozzle) and which way it goes, for the live particles */
  nozzle: { x: number; y: number; dx: number; dy: number };
}

/**
 * Paint the whole poster into `cv` (already sized). `artist` is the boy, drawn from the cast
 * art in the shared 560 × 1100 puppet space, with the spray nozzle at `nozzle` in that space.
 */
export function paintPoster(cv: HTMLCanvasElement, artist: HTMLImageElement, artistNozzle: { x: number; y: number }): PosterLayout {
  const W = cv.width;
  const H = cv.height;
  const c = cv.getContext("2d")!;
  const tall = W / H < 1;

  paintSprayWall(c, W, H);
  // darken the wall top and bottom; the light comes in from above-right
  const shade = c.createLinearGradient(0, 0, 0, H);
  shade.addColorStop(0, "rgba(5,8,10,0.55)");
  shade.addColorStop(0.35, "rgba(5,8,10,0.15)");
  shade.addColorStop(1, "rgba(5,8,10,0.7)");
  c.fillStyle = shade;
  c.fillRect(0, 0, W, H);

  // layout
  const titleLines = tall
    ? [
        { text: "TECHNOVATE", x: W * 0.5, y0: H * 0.14, y1: H * 0.25, maxW: W * 0.97 },
        { text: "8.0", x: W * 0.52, y0: H * 0.26, y1: H * 0.37, maxW: W * 0.5 },
      ]
    : [{ text: "TECHNOVATE 8.0", x: W * 0.5, y0: H * 0.17, y1: H * 0.41, maxW: W * 0.96 }];
  const carW = tall ? W * 1.45 : W * 0.7;
  const carX = tall ? -W * 0.42 : W * 0.04;
  const carY = tall ? H * 0.62 : H * 0.5;
  const figH = tall ? H * 0.36 : H * 0.47;

  // warm light pool where the artist works
  const lx = tall ? W * 0.55 : W * 0.5;
  const ly = tall ? H * 0.38 : H * 0.36;
  const pool = c.createRadialGradient(lx, ly, 0, lx, ly, Math.max(W, H) * 0.55);
  pool.addColorStop(0, "rgba(255,120,110,0.32)");
  pool.addColorStop(0.45, "rgba(230,50,50,0.1)");
  pool.addColorStop(1, "rgba(230,50,50,0)");
  c.globalCompositeOperation = "lighter";
  c.fillStyle = pool;
  c.fillRect(0, 0, W, H);
  c.globalCompositeOperation = "source-over";

  paintTitle(c, W, H, titleLines);

  // the car, then the artist standing on its hood
  const feetCanvas = document.createElement("canvas");
  feetCanvas.width = W;
  feetCanvas.height = H;
  const [footX, footY] = paintCar(feetCanvas.getContext("2d")!, carX, carY, carW);
  const s = figH / 1016; // puppet space: head top ≈ y 64, feet y 1080
  const ax = footX - 260 * s;
  const ay = footY - 1080 * s;
  const aw = 560 * s;
  const ah = 1100 * s;

  // his shadow on the wall, thrown down-left by the light
  c.save();
  c.globalAlpha = 0.45;
  c.filter = `blur(${Math.round(figH * 0.02)}px) brightness(0)`;
  c.drawImage(artist, ax - figH * 0.08, ay + figH * 0.03, aw, ah);
  c.restore();

  c.drawImage(feetCanvas, 0, 0);

  // rim light: an orange glow around the figure, then the figure
  c.save();
  c.shadowColor = "rgba(255,60,60,0.85)";
  c.shadowBlur = figH * 0.03;
  c.drawImage(artist, ax, ay, aw, ah);
  c.restore();
  c.drawImage(artist, ax, ay, aw, ah);

  // the spray: a soft orange cone from the nozzle toward the lettering
  const nx = ax + artistNozzle.x * s;
  const ny = ay + artistNozzle.y * s;
  const tx = tall ? W * 0.7 : nx + W * 0.08;
  const ty = titleLines[titleLines.length - 1].y1 - (tall ? H * 0.02 : H * 0.03);
  const dx = tx - nx;
  const dy = ty - ny;
  const len = Math.hypot(dx, dy);
  c.save();
  c.translate(nx, ny);
  c.rotate(Math.atan2(dy, dx));
  const cone = c.createLinearGradient(0, 0, len, 0);
  cone.addColorStop(0, "rgba(255,70,70,0.55)");
  cone.addColorStop(1, "rgba(255,70,70,0)");
  c.fillStyle = cone;
  c.beginPath();
  c.moveTo(0, 0);
  c.lineTo(len, -len * 0.22);
  c.lineTo(len, len * 0.22);
  c.closePath();
  c.filter = `blur(${Math.round(len * 0.04)}px)`;
  c.fill();
  c.restore();

  // vignette
  const vg = c.createRadialGradient(W / 2, H * 0.45, Math.min(W, H) * 0.3, W / 2, H * 0.45, Math.max(W, H) * 0.8);
  vg.addColorStop(0, "rgba(0,0,0,0)");
  vg.addColorStop(1, "rgba(0,0,0,0.8)");
  c.fillStyle = vg;
  c.fillRect(0, 0, W, H);

  return { nozzle: { x: nx, y: ny, dx: dx / len, dy: dy / len } };
}
