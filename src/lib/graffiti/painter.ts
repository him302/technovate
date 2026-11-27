/**
 * GRAFFITI PAINTER
 * ----------------
 * Paints graffiti "pieces" onto a 2D canvas, following the ref 2 recipe
 * (creative direction §4.2), outside in:
 *
 *   white sticker outline → thick black keyline → violet block extrude (ref 4)
 *   → paint drips → gradient face → spray speckle → gloss highlights
 *
 * One painter feeds the 3D wall texture, the loader, the 2D fallback hero and
 * the small DOM pieces, so the lettering is identical everywhere.
 */
import { C, PIECE, rng, type PiecePalette } from "@/lib/palette";

type Ctx = CanvasRenderingContext2D;

export interface PieceOptions {
  text: string;
  /** centre x of the word */
  x: number;
  /** baseline y */
  y: number;
  size: number;
  family: string;
  palette?: PiecePalette;
  seed?: number;
  /** letter overlap as a fraction of size (negative = overlap) */
  tracking?: number;
  /** rotation / scale / baseline jitter amount 0..1 */
  jitter?: number;
  /** probability a letter drips */
  drips?: number;
  extrude?: number;
  sticker?: boolean;
  /** overall skew in radians, for forward-leaning wildstyle energy */
  skew?: number;
  /** outline colour (default black) */
  keyline?: string;
  /** outer sticker outline colour (default white) */
  stickerColor?: string;
  /** extra letter weight as a fraction of size: fattens every glyph (face, extrude, keyline) */
  weight?: number;
  /** keyline thickness multiplier (1 = default); thicker lines keep touching letters readable */
  keyScale?: number;
}

export interface PieceBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface LetterLayout {
  ch: string;
  cx: number;
  by: number;
  rot: number;
  scale: number;
  w: number;
}

const scratch = (() => {
  let c: HTMLCanvasElement | null = null;
  return () => {
    if (!c) c = document.createElement("canvas");
    return c;
  };
})();

/** Resolve a next/font CSS variable to a usable font-family string. */
export function resolveFamily(cssVar: string, fallback: string) {
  if (typeof window === "undefined") return fallback;
  const v = getComputedStyle(document.documentElement).getPropertyValue(cssVar).trim();
  return v || fallback;
}

export async function ensureFonts(families: string[], timeoutMs = 2500) {
  if (typeof document === "undefined" || !document.fonts) return;
  const loads = families.map((f) => document.fonts.load(`100px ${f}`).catch(() => undefined));
  await Promise.race([Promise.all(loads), new Promise((r) => setTimeout(r, timeoutMs))]);
}

function layoutWord(ctx: Ctx, o: Required<Omit<PieceOptions, "palette">>, rand: () => number): LetterLayout[] {
  ctx.font = `${o.size}px ${o.family}`;
  const chars = [...o.text];
  const widths = chars.map((ch) => (ch === " " ? o.size * 0.28 : ctx.measureText(ch).width + o.weight * o.size));
  const scales = chars.map(() => 1 + (rand() - 0.5) * 0.16 * o.jitter);
  const gap = o.tracking * o.size;
  const total = widths.reduce((a, w, i) => a + w * scales[i], 0) + gap * (chars.length - 1);
  let cursor = o.x - total / 2;
  return chars.map((ch, i) => {
    const w = widths[i] * scales[i];
    const cx = cursor + w / 2;
    cursor += w + gap;
    return {
      ch,
      cx,
      by: o.y + (rand() - 0.5) * o.size * 0.09 * o.jitter,
      rot: (rand() - 0.5) * 0.16 * o.jitter,
      scale: scales[i],
      w,
    };
  });
}

/** Measure a piece without painting it. */
export function measurePiece(ctx: Ctx, opts: PieceOptions): PieceBox {
  const o = withDefaults(opts);
  const letters = layoutWord(ctx, o, rng(o.seed));
  const left = letters[0].cx - letters[0].w / 2;
  const last = letters[letters.length - 1];
  const right = last.cx + last.w / 2;
  const pad = o.size * 0.16;
  return { x: left - pad, y: o.y - o.size * 0.95, w: right - left + pad * 2, h: o.size * 1.35 };
}

function withDefaults(o: PieceOptions): Required<Omit<PieceOptions, "palette">> {
  return {
    text: o.text,
    x: o.x,
    y: o.y,
    size: o.size,
    family: o.family,
    seed: o.seed ?? 7,
    tracking: o.tracking ?? -0.06,
    jitter: o.jitter ?? 1,
    drips: o.drips ?? 0.45,
    extrude: o.extrude ?? 0.085,
    sticker: o.sticker ?? true,
    skew: o.skew ?? -0.08,
    keyline: o.keyline ?? C.asphalt,
    stickerColor: o.stickerColor ?? C.white,
    weight: o.weight ?? 0,
    keyScale: o.keyScale ?? 1,
  };
}

function faceGradient(ctx: Ctx, size: number, pal: PiecePalette) {
  const g = ctx.createLinearGradient(0, -size * 0.78, 0, size * 0.05);
  pal.stops.forEach(([t, c]) => g.addColorStop(t, c));
  return g;
}

/** Paint a single letter's face (fill + speckle + gloss) into a scratch canvas, return it. */
function paintFace(L: LetterLayout, o: Required<Omit<PieceOptions, "palette">>, pal: PiecePalette, rand: () => number) {
  const s = o.size;
  const cw = Math.ceil(L.w + s * 0.6);
  const ch = Math.ceil(s * 1.5);
  const cv = scratch();
  cv.width = cw;
  cv.height = ch;
  const c = cv.getContext("2d")!;
  c.clearRect(0, 0, cw, ch);
  c.font = `${s}px ${o.family}`;
  c.textAlign = "center";
  c.textBaseline = "alphabetic";
  const ox = cw / 2;
  const oy = s * 1.1;
  c.save();
  c.translate(ox, oy);
  c.fillStyle = faceGradient(c, s, pal);
  c.fillText(L.ch, 0, 0);
  if (o.weight > 0) {
    // fatten the glyph with its own gradient
    c.lineJoin = "round";
    c.strokeStyle = faceGradient(c, s, pal);
    c.lineWidth = s * o.weight;
    c.strokeText(L.ch, 0, 0);
  }
  c.restore();

  c.globalCompositeOperation = "source-atop";

  // spray speckle — the can never lays perfectly flat paint
  const dots = Math.floor((L.w * s) / 260);
  for (let i = 0; i < dots; i++) {
    const r = rand() * s * 0.012 + 0.6;
    c.globalAlpha = rand() * 0.35;
    c.fillStyle = rand() > 0.55 ? pal.speckle : "#1a0b2e";
    c.beginPath();
    c.arc(rand() * cw, rand() * ch, r, 0, Math.PI * 2);
    c.fill();
  }

  // lower-body shade band (form shadow)
  c.globalAlpha = 0.35;
  const shade = c.createLinearGradient(0, oy - s * 0.2, 0, oy);
  shade.addColorStop(0, "rgba(20,6,40,0)");
  shade.addColorStop(1, "rgba(20,6,40,0.9)");
  c.fillStyle = shade;
  c.fillRect(0, oy - s * 0.25, cw, s * 0.3);

  // gloss: a curved streak + hard dots, upper-left (ref 2 / ref 4)
  c.globalAlpha = 0.92;
  c.strokeStyle = "#ffffff";
  c.lineCap = "round";
  c.lineWidth = s * 0.045;
  c.beginPath();
  const gx = ox - L.w * 0.28;
  const gy = oy - s * 0.62;
  c.moveTo(gx, gy + s * 0.22);
  c.quadraticCurveTo(gx + s * 0.02, gy, gx + L.w * 0.22, gy - s * 0.02);
  c.stroke();
  c.fillStyle = "#ffffff";
  c.beginPath();
  c.ellipse(gx + L.w * 0.34, gy - s * 0.01, s * 0.03, s * 0.022, -0.3, 0, Math.PI * 2);
  c.fill();
  if (rand() > 0.4) {
    c.beginPath();
    c.ellipse(ox + L.w * 0.18, oy - s * 0.2, s * 0.018, s * 0.04, 0.4, 0, Math.PI * 2);
    c.fill();
  }
  c.globalAlpha = 1;
  c.globalCompositeOperation = "source-over";

  return { cv, ox, oy };
}

/** Find x offsets (relative to glyph centre) where the glyph has ink on its bottom edge. */
function inkColumns(cv: HTMLCanvasElement, ox: number, oy: number) {
  const c = cv.getContext("2d")!;
  const row = Math.max(0, Math.floor(oy - 4));
  const data = c.getImageData(0, row, cv.width, 1).data;
  const cols: number[] = [];
  for (let x = 0; x < cv.width; x += 3) if (data[x * 4 + 3] > 200) cols.push(x - ox);
  return cols;
}

function drip(c: Ctx, x: number, y: number, len: number, w: number, color: string, outline: number, keyline: string = C.asphalt) {
  const path = new Path2D();
  path.moveTo(x - w, y - w * 2);
  path.lineTo(x - w * 0.9, y + len - w);
  path.arc(x, y + len - w * 0.2, w * 1.35, Math.PI * 0.95, Math.PI * 0.05, true);
  path.lineTo(x + w * 0.9, y - w * 2);
  path.closePath();
  c.lineJoin = "round";
  c.strokeStyle = keyline;
  c.lineWidth = outline * 2;
  c.stroke(path);
  c.fillStyle = color;
  c.fill(path);
  c.fillStyle = "rgba(255,255,255,0.85)";
  c.beginPath();
  c.ellipse(x - w * 0.35, y + len - w * 0.6, w * 0.32, w * 0.5, 0, 0, Math.PI * 2);
  c.fill();
}

/**
 * Paint a full graffiti piece. Returns its bounding box.
 * `reveal` (0..1) optionally limits painting to the first N letters for staged animations.
 */
export function paintPiece(ctx: Ctx, opts: PieceOptions): PieceBox {
  const o = withDefaults(opts);
  const pal = opts.palette ?? PIECE.orchid;
  const rand = rng(o.seed);
  const letters = layoutWord(ctx, o, rand);
  const s = o.size;
  const E = s * o.extrude;
  const ex = E * 0.55;
  const ey = E * 0.85;
  const Wt = s * o.weight; // extra glyph weight (stroke width)
  const K = Math.max(3, s * 0.05 * o.keyScale) + Wt / 2; // keyline thickness, outside the fattened glyph
  const S = Math.max(4, s * 0.06); // sticker outline thickness

  ctx.save();
  ctx.font = `${s}px ${o.family}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.lineJoin = "round";
  ctx.miterLimit = 2;

  const each = (fn: (L: LetterLayout) => void) =>
    letters.forEach((L) => {
      if (L.ch === " ") return;
      ctx.save();
      ctx.translate(L.cx, L.by);
      ctx.transform(1, 0, o.skew, 1, 0, 0);
      ctx.rotate(L.rot);
      ctx.scale(L.scale, L.scale);
      fn(L);
      ctx.restore();
    });

  // A — unified white sticker outline around the whole piece
  if (o.sticker) {
    ctx.strokeStyle = o.stickerColor;
    ctx.lineWidth = (K + S) * 2;
    each((L) => {
      for (let t = 0; t <= 1; t += 0.34) ctx.strokeText(L.ch, ex * t, ey * t);
    });
  }
  // B — unified keyline silhouette
  ctx.strokeStyle = o.keyline;
  ctx.lineWidth = K * 2;
  each((L) => {
    for (let t = 0; t <= 1; t += 0.25) ctx.strokeText(L.ch, ex * t, ey * t);
  });

  // C — per letter, in order, so later letters overlap earlier ones with a hard line
  const dripRand = rng(o.seed * 31 + 3);
  each((L) => {
    ctx.strokeStyle = o.keyline;
    ctx.lineWidth = K * 2;
    for (let t = 0; t <= 1; t += 0.25) ctx.strokeText(L.ch, ex * t, ey * t);

    // block extrude
    const steps = Math.min(36, Math.ceil(E));
    for (let i = steps; i >= 1; i--) {
      ctx.fillStyle = i === steps ? pal.extrudeEdge : pal.extrude;
      ctx.fillText(L.ch, (ex * i) / steps, (ey * i) / steps);
      if (Wt > 0) {
        ctx.strokeStyle = ctx.fillStyle;
        ctx.lineWidth = Wt;
        ctx.strokeText(L.ch, (ex * i) / steps, (ey * i) / steps);
      }
    }

    const face = paintFace(L, o, pal, rand);

    // drips run from the face bottom over the extrude
    if (dripRand() < o.drips) {
      const cols = inkColumns(face.cv, face.ox, face.oy);
      if (cols.length) {
        const n = dripRand() > 0.65 ? 2 : 1;
        for (let k = 0; k < n; k++) {
          const dx = cols[Math.floor(dripRand() * cols.length)];
          const len = s * (0.12 + dripRand() * 0.34);
          const w = s * (0.026 + dripRand() * 0.026);
          drip(ctx, dx, -s * 0.02, len, w, pal.drip, K * 0.55, o.keyline);
        }
      }
    }

    ctx.drawImage(face.cv, -face.ox, -face.oy);

    // crisp inner keyline between face and extrude (fattened letters are already
    // outlined by the outer keyline; a glyph-edge line would cut through their faces)
    if (Wt === 0) {
      ctx.strokeStyle = o.keyline;
      ctx.lineWidth = Math.max(1.5, K * 0.45);
      ctx.strokeText(L.ch, 0, 0);
    }
  });

  ctx.restore();
  return measurePiece(ctx, opts);
}

/* ------------------------------------------------------------------ */
/*  Supporting marks — ref 1 scribble layer, ref 2 cloud backing       */
/* ------------------------------------------------------------------ */

function sprayStroke(c: Ctx, color: string, width: number, draw: () => void, glow = 1) {
  c.save();
  c.strokeStyle = color;
  c.lineWidth = width;
  c.lineCap = "round";
  c.lineJoin = "round";
  c.shadowColor = color;
  c.shadowBlur = width * 1.6 * glow;
  c.beginPath();
  draw();
  c.stroke();
  c.shadowBlur = 0;
  c.globalAlpha = 0.9;
  c.lineWidth = width * 0.55;
  c.beginPath();
  draw();
  c.stroke();
  c.restore();
}

function sprayDrips(c: Ctx, x: number, y: number, color: string, width: number, rand: () => number) {
  const n = 1 + Math.floor(rand() * 2);
  c.save();
  c.strokeStyle = color;
  c.lineCap = "round";
  for (let i = 0; i < n; i++) {
    const dx = x + (rand() - 0.5) * width * 3;
    const len = width * (3 + rand() * 9);
    c.lineWidth = width * (0.25 + rand() * 0.25);
    c.beginPath();
    c.moveTo(dx, y);
    c.lineTo(dx, y + len);
    c.stroke();
    c.fillStyle = color;
    c.beginPath();
    c.arc(dx, y + len, c.lineWidth * 0.9, 0, Math.PI * 2);
    c.fill();
  }
  c.restore();
}

export type MarkKind = "loop" | "crown" | "star" | "x" | "arrow" | "squiggle" | "hatch" | "bang" | "circle" | "heart";

export function paintMark(c: Ctx, kind: MarkKind, x: number, y: number, size: number, color: string, rand: () => number, rot = 0) {
  const w = Math.max(2, size * 0.075);
  c.save();
  c.translate(x, y);
  c.rotate(rot);
  const s = size;
  switch (kind) {
    case "loop":
      sprayStroke(c, color, w, () => {
        c.moveTo(-s * 0.6, s * 0.2);
        for (let i = 0; i < 4; i++) {
          const px = -s * 0.5 + i * s * 0.32;
          c.bezierCurveTo(px + s * 0.3, -s * 0.5, px - s * 0.25, -s * 0.5, px + s * 0.05, s * 0.2);
        }
      });
      break;
    case "crown":
      sprayStroke(c, color, w, () => {
        c.moveTo(-s * 0.5, s * 0.25);
        c.lineTo(-s * 0.5, -s * 0.2);
        c.lineTo(-s * 0.25, s * 0.05);
        c.lineTo(0, -s * 0.35);
        c.lineTo(s * 0.25, s * 0.05);
        c.lineTo(s * 0.5, -s * 0.2);
        c.lineTo(s * 0.5, s * 0.25);
        c.closePath();
      });
      for (const px of [-0.5, 0, 0.5]) {
        c.fillStyle = color;
        c.beginPath();
        c.arc(px * s, (px === 0 ? -0.35 : -0.2) * s - w * 1.6, w * 0.9, 0, Math.PI * 2);
        c.fill();
      }
      break;
    case "star":
      sprayStroke(c, color, w, () => {
        for (let i = 0; i <= 5; i++) {
          const a = -Math.PI / 2 + (i * 4 * Math.PI) / 5;
          const px = Math.cos(a) * s * 0.45;
          const py = Math.sin(a) * s * 0.45;
          if (i === 0) c.moveTo(px, py);
          else c.lineTo(px, py);
        }
      });
      break;
    case "x":
      sprayStroke(c, color, w * 1.8, () => {
        c.moveTo(-s * 0.4, -s * 0.4);
        c.lineTo(s * 0.4, s * 0.4);
        c.moveTo(s * 0.4, -s * 0.4);
        c.lineTo(-s * 0.4, s * 0.4);
      });
      sprayDrips(c, s * 0.38, s * 0.4, color, w, rand);
      break;
    case "arrow":
      sprayStroke(c, color, w, () => {
        c.moveTo(-s * 0.5, s * 0.15);
        c.quadraticCurveTo(-s * 0.05, -s * 0.35, s * 0.45, -s * 0.05);
        c.moveTo(s * 0.22, -s * 0.22);
        c.lineTo(s * 0.45, -s * 0.05);
        c.lineTo(s * 0.2, s * 0.12);
      });
      break;
    case "squiggle":
      sprayStroke(c, color, w, () => {
        c.moveTo(-s * 0.6, 0);
        for (let i = 0; i < 6; i++) c.quadraticCurveTo(-s * 0.5 + i * s * 0.2, (i % 2 ? 1 : -1) * s * 0.25, -s * 0.4 + i * s * 0.2, 0);
      });
      break;
    case "hatch":
      for (let i = 0; i < 4; i++)
        sprayStroke(c, color, w * 1.1, () => {
          c.moveTo(-s * 0.4 + i * s * 0.18, s * 0.3);
          c.lineTo(-s * 0.1 + i * s * 0.18, -s * 0.3);
        });
      break;
    case "bang":
      for (const dx of [-0.14, 0.14]) {
        sprayStroke(c, color, w * 1.4, () => {
          c.moveTo(dx * s, -s * 0.45);
          c.lineTo(dx * s * 0.8, s * 0.12);
        });
        c.fillStyle = color;
        c.beginPath();
        c.arc(dx * s * 0.78, s * 0.34, w * 1.1, 0, Math.PI * 2);
        c.fill();
      }
      break;
    case "circle":
      sprayStroke(c, color, w, () => {
        c.ellipse(0, 0, s * 0.45, s * 0.36, 0.2, 0.3, Math.PI * 2.15);
      });
      break;
    case "heart":
      sprayStroke(c, color, w, () => {
        c.moveTo(0, s * 0.35);
        c.bezierCurveTo(-s * 0.6, -s * 0.05, -s * 0.3, -s * 0.5, 0, -s * 0.15);
        c.bezierCurveTo(s * 0.3, -s * 0.5, s * 0.6, -s * 0.05, 0, s * 0.35);
      });
      break;
  }
  c.restore();
}

/** Ref 1 — loose layered scribbles across a region, avoiding nothing (it's a wall). */
export function paintScribbles(c: Ctx, w: number, h: number, seed: number, density = 1, scale = 1) {
  const rand = rng(seed);
  const colors = [C.acid, C.orchid, C.violet, C.orchid, C.acid];
  const kinds: MarkKind[] = ["loop", "crown", "star", "x", "arrow", "squiggle", "hatch", "bang", "circle", "heart"];
  const n = Math.round(((w * h) / 90000) * density);
  for (let i = 0; i < n; i++) {
    const kind = kinds[Math.floor(rand() * kinds.length)];
    const col = colors[Math.floor(rand() * colors.length)];
    c.globalAlpha = 0.55 + rand() * 0.45;
    paintMark(c, kind, rand() * w, rand() * h, (60 + rand() * 160) * scale, col, rand, (rand() - 0.5) * 1.2);
  }
  // long sweeping strokes
  for (let i = 0; i < Math.max(2, n / 5); i++) {
    const col = colors[Math.floor(rand() * colors.length)];
    const x = rand() * w;
    const y = rand() * h;
    const len = (300 + rand() * 600) * scale;
    c.globalAlpha = 0.7;
    sprayStroke(c, col, (8 + rand() * 14) * scale, () => {
      c.moveTo(x, y);
      c.bezierCurveTo(x + len * 0.3, y - len * 0.4, x + len * 0.7, y + len * 0.3, x + len, y - len * 0.1);
    });
  }
  c.globalAlpha = 1;
}

/** Ref 2 — the lime "cloud" backing behind a piece. */
export function paintCloudBacking(c: Ctx, box: PieceBox, seed: number, color: string = C.acid, shade: string = C.acidDeep) {
  const rand = rng(seed);
  const blobs: [number, number, number][] = [];
  const cx = box.x + box.w / 2;
  const cy = box.y + box.h / 2;
  const n = 26;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const rx = box.w * 0.5;
    const ry = box.h * 0.52;
    const r = box.h * (0.16 + rand() * 0.14);
    blobs.push([cx + Math.cos(a) * rx * (0.86 + rand() * 0.14), cy + Math.sin(a) * ry * (0.8 + rand() * 0.2), r]);
  }
  blobs.push([cx, cy, box.h * 0.5]);
  for (let i = 0; i < 6; i++) blobs.push([box.x + box.w * (0.1 + i * 0.16), cy, box.h * 0.5]);

  const lw = Math.max(4, box.h * 0.035);
  c.save();
  // outline
  c.fillStyle = C.asphalt;
  blobs.forEach(([x, y, r]) => {
    c.beginPath();
    c.arc(x, y, r + lw, 0, Math.PI * 2);
    c.fill();
  });
  c.fillStyle = shade;
  blobs.forEach(([x, y, r]) => {
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
  });
  c.fillStyle = color;
  blobs.forEach(([x, y, r]) => {
    c.beginPath();
    c.arc(x - r * 0.12, y - r * 0.14, r * 0.82, 0, Math.PI * 2);
    c.fill();
  });
  // leaf flecks
  c.strokeStyle = C.asphalt;
  c.lineWidth = lw * 0.5;
  for (let i = 0; i < 18; i++) {
    const [x, y, r] = blobs[Math.floor(rand() * (blobs.length - 7))];
    c.beginPath();
    c.arc(x, y, r * 0.5, -2.4, -1.4);
    c.stroke();
  }
  c.restore();
}

/** Clean type label on a white sticker strip (ref 1 clean-type-over-chaos rule). */
export function paintStrip(c: Ctx, text: string, x: number, y: number, size: number, family: string, rot = -0.03, bg: string = C.paper, fg: string = C.asphalt) {
  c.save();
  c.translate(x, y);
  c.rotate(rot);
  c.font = `${size}px ${family}`;
  c.textAlign = "center";
  c.textBaseline = "middle";
  const tw = c.measureText(text).width;
  const padX = size * 0.6;
  const h = size * 1.55;
  // hard shadow
  c.fillStyle = C.asphalt;
  c.fillRect(-tw / 2 - padX + size * 0.14, -h / 2 + size * 0.14, tw + padX * 2, h);
  c.fillStyle = bg;
  c.fillRect(-tw / 2 - padX, -h / 2, tw + padX * 2, h);
  c.lineWidth = Math.max(3, size * 0.08);
  c.strokeStyle = C.asphalt;
  c.strokeRect(-tw / 2 - padX, -h / 2, tw + padX * 2, h);
  // tape
  c.fillStyle = "rgba(233, 225, 196, 0.85)";
  c.save();
  c.translate(-tw / 2 - padX, -h / 2);
  c.rotate(-0.6);
  c.fillRect(-size * 0.7, -size * 0.25, size * 1.4, size * 0.5);
  c.restore();
  c.save();
  c.translate(tw / 2 + padX, h / 2);
  c.rotate(-0.6);
  c.fillRect(-size * 0.7, -size * 0.25, size * 1.4, size * 0.5);
  c.restore();
  c.fillStyle = fg;
  c.fillText(text, 0, size * 0.04);
  c.restore();
  return { w: tw + padX * 2, h };
}
