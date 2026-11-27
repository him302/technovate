/**
 * Full compositions built from the painter: the hero wall title, the brick
 * wall itself, asphalt, and city-window textures. All procedural — no
 * downloaded imagery, nothing to license.
 */
import { C, PIECE, rng } from "@/lib/palette";
import {
  measurePiece,
  paintCloudBacking,
  paintMark,
  paintPiece,
  paintScribbles,
  paintStrip,
  resolveFamily,
} from "./painter";

export type TitleLayout = "wide" | "tall";

export function fonts() {
  return {
    piece: resolveFamily("--font-piece-src", "'Luckiest Guy'"),
    display: resolveFamily("--font-archivo", "'Archivo Black'"),
    sfx: resolveFamily("--font-sfx-src", "'Bangers'"),
    wild: resolveFamily("--font-wild-src", "'Sedgwick Ave Display'"),
    marker: resolveFamily("--font-marker-src", "'Permanent Marker'"),
  };
}

export function titleCanvasSize(layout: TitleLayout, scale = 1) {
  return layout === "wide"
    ? { w: Math.round(4096 * scale), h: Math.round(2048 * scale) }
    : { w: Math.round(2048 * scale), h: Math.round(2730 * scale) };
}

/**
 * The main wall piece: TECHNOVATE 8.0 / 2027 / IIIT NAYA RAIPUR.
 * Painted on a transparent canvas so it can sit on any wall.
 */
export function paintTitle(canvas: HTMLCanvasElement, layout: TitleLayout, scale = 1, opts: { scribbles?: boolean } = {}) {
  const { w, h } = titleCanvasSize(layout, scale);
  canvas.width = w;
  canvas.height = h;
  const c = canvas.getContext("2d")!;
  c.clearRect(0, 0, w, h);
  const f = fonts();
  const k = w / (layout === "wide" ? 4096 : 2048);

  if (opts.scribbles !== false) paintScribbles(c, w, h, 11, 0.55, 1.6 * k);

  if (layout === "wide") {
    // fit TECHNOVATE to ~88% of width
    const probe = measurePiece(c, { text: "TECHNOVATE", x: 0, y: 0, size: 100, family: f.piece });
    const size = Math.min(((w * 0.86) / probe.w) * 100, h * 0.42);
    const y1 = h * 0.53;
    const box = measurePiece(c, { text: "TECHNOVATE", x: w / 2, y: y1, size, family: f.piece });
    paintCloudBacking(c, { x: box.x + box.w * 0.08, y: box.y + box.h * 0.12, w: box.w * 0.84, h: box.h * 0.78 }, 4);
    paintPiece(c, { text: "TECHNOVATE", x: w / 2, y: y1, size, family: f.piece, seed: 21, palette: PIECE.orchid });

    // row two
    const s2 = size * 0.66;
    paintPiece(c, { text: "8.0", x: w * 0.76, y: h * 0.92, size: s2, family: f.piece, seed: 5, palette: PIECE.acid, tracking: -0.02, drips: 0.8 });
    paintPiece(c, { text: "2027", x: w * 0.25, y: h * 0.86, size: size * 0.42, family: f.piece, seed: 9, palette: PIECE.paper, tracking: -0.04 });
    paintStrip(c, "IIIT NAYA RAIPUR", w * 0.5, h * 0.8, size * 0.15, f.display, -0.035);

    // foreground marks
    const r = rng(77);
    paintMark(c, "crown", box.x + box.w * 0.1, box.y + box.h * 0.02, size * 0.42, C.orchid, r, -0.2);
    paintMark(c, "star", box.x + box.w * 0.97, box.y + box.h * 0.08, size * 0.32, C.acid, r, 0.2);
    paintMark(c, "bang", w * 0.9, h * 0.72, size * 0.36, C.orchid, r, 0.15);
    paintMark(c, "arrow", w * 0.58, h * 0.92, size * 0.42, C.acid, r, 0.1);
    paintMark(c, "hatch", box.x + box.w * 0.02, h * 0.82, size * 0.3, C.acid, r, 0);
  } else {
    const probe = measurePiece(c, { text: "TECHNO", x: 0, y: 0, size: 100, family: f.piece });
    const size = ((w * 0.88) / probe.w) * 100;
    const y1 = h * 0.3;
    const y2 = h * 0.52;
    const b1 = measurePiece(c, { text: "TECHNO", x: w / 2, y: y1, size, family: f.piece });
    paintCloudBacking(c, { x: b1.x + b1.w * 0.05, y: b1.y + b1.h * 0.1, w: b1.w * 0.9, h: (y2 - y1) + b1.h * 0.8 }, 4);
    paintPiece(c, { text: "TECHNO", x: w / 2, y: y1, size, family: f.piece, seed: 21, palette: PIECE.orchid });
    paintPiece(c, { text: "VATE", x: w * 0.54, y: y2, size, family: f.piece, seed: 33, palette: PIECE.orchid });
    paintPiece(c, { text: "8.0", x: w * 0.66, y: h * 0.76, size: size * 0.95, family: f.piece, seed: 5, palette: PIECE.acid, drips: 0.8 });
    paintPiece(c, { text: "2027", x: w * 0.24, y: h * 0.7, size: size * 0.42, family: f.piece, seed: 9, palette: PIECE.paper });
    paintStrip(c, "IIIT NAYA RAIPUR", w * 0.5, h * 0.9, size * 0.2, f.display, -0.04);
    const r = rng(77);
    paintMark(c, "crown", w * 0.18, h * 0.12, size * 0.55, C.orchid, r, -0.2);
    paintMark(c, "star", w * 0.88, h * 0.14, size * 0.4, C.acid, r, 0.2);
    paintMark(c, "bang", w * 0.12, h * 0.56, size * 0.42, C.acid, r, 0.1);
  }
  return canvas;
}

/* ------------------------------------------------------------------ */
/*  Brick wall — painted dark brick with whitewash, grime, ghost tags  */
/* ------------------------------------------------------------------ */

export function paintBrick(size = 1024, seed = 3) {
  const color = document.createElement("canvas");
  const bump = document.createElement("canvas");
  color.width = color.height = bump.width = bump.height = size;
  const c = color.getContext("2d")!;
  const b = bump.getContext("2d")!;
  const rand = rng(seed);
  const rows = 16;
  const bh = size / rows;
  const bw = bh * 2.1;
  const mortar = Math.max(2, bh * 0.12);

  c.fillStyle = "#2b2624";
  c.fillRect(0, 0, size, size);
  b.fillStyle = "#1c1c1c";
  b.fillRect(0, 0, size, size);

  for (let r = 0; r < rows; r++) {
    const off = r % 2 ? bw / 2 : 0;
    for (let x = -bw; x < size + bw; x += bw) {
      const lum = 0.75 + rand() * 0.5;
      const warm = rand();
      const base = warm > 0.7 ? [92, 52, 40] : warm > 0.35 ? [74, 50, 46] : [62, 58, 60];
      c.fillStyle = `rgb(${base.map((v) => Math.round(v * lum)).join(",")})`;
      const bx = x + off + mortar / 2;
      const by = r * bh + mortar / 2;
      c.fillRect(bx, by, bw - mortar, bh - mortar);
      // per-brick tone variation
      c.fillStyle = `rgba(0,0,0,${rand() * 0.25})`;
      c.fillRect(bx, by + (bh - mortar) * 0.55, bw - mortar, (bh - mortar) * 0.45);
      const g = Math.round(150 + rand() * 80);
      b.fillStyle = `rgb(${g},${g},${g})`;
      b.fillRect(bx, by, bw - mortar, bh - mortar);
    }
  }

  // speckle / pits
  for (let i = 0; i < size * 18; i++) {
    const x = rand() * size;
    const y = rand() * size;
    c.fillStyle = rand() > 0.5 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.18)";
    c.fillRect(x, y, 1 + rand() * 2, 1 + rand() * 2);
    b.fillStyle = rand() > 0.5 ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.2)";
    b.fillRect(x, y, 1 + rand() * 2, 1 + rand() * 2);
  }

  // old whitewash patches (ref 5's painted brick)
  for (let i = 0; i < 5; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = size * (0.08 + rand() * 0.16);
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, "rgba(220,214,205,0.22)");
    g.addColorStop(1, "rgba(220,214,205,0)");
    c.fillStyle = g;
    c.fillRect(x - r, y - r, r * 2, r * 2);
  }

  // vertical water streaks
  for (let i = 0; i < 26; i++) {
    const x = rand() * size;
    const g = c.createLinearGradient(0, 0, 0, size);
    g.addColorStop(0, "rgba(0,0,0,0.35)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = g;
    c.fillRect(x, 0, 2 + rand() * 7, size * (0.2 + rand() * 0.8));
  }

  return { color, bump };
}

/** Ghosted old black-outline tags (ref 5 background graffiti). Painted onto the wall plane, not tiled. */
export function paintGhostTags(w: number, h: number, seed = 8) {
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  const c = cv.getContext("2d")!;
  const rand = rng(seed);
  const f = fonts();
  const words = ["RAW", "KRU", "BLAZ", "ZEK", "NOVA", "FLX", "ONE", "DEKO", "SKY", "VYB"];
  for (let i = 0; i < 26; i++) {
    const s = h * (0.06 + rand() * 0.12);
    c.save();
    c.translate(rand() * w, h * 0.2 + rand() * h * 0.75);
    c.rotate((rand() - 0.5) * 0.4);
    c.font = `${s}px ${f.piece}`;
    c.lineJoin = "round";
    c.lineWidth = s * 0.05;
    const tone = rand();
    c.strokeStyle = tone > 0.75 ? "rgba(217,111,224,0.28)" : tone > 0.55 ? "rgba(184,240,61,0.22)" : "rgba(5,5,8,0.55)";
    c.strokeText(words[Math.floor(rand() * words.length)], 0, 0);
    if (rand() > 0.6) {
      c.fillStyle = "rgba(240,236,228,0.08)";
      c.fillText(words[Math.floor(rand() * words.length)], s * 0.1, s * 0.1);
    }
    c.restore();
  }
  // a few marker tags
  for (let i = 0; i < 40; i++) {
    c.save();
    c.translate(rand() * w, h * 0.45 + rand() * h * 0.5);
    c.rotate((rand() - 0.5) * 0.5);
    c.strokeStyle = "rgba(5,5,8,0.6)";
    c.lineWidth = 3 + rand() * 4;
    c.lineCap = "round";
    c.beginPath();
    let x = 0;
    c.moveTo(0, 0);
    for (let k = 0; k < 5; k++) {
      x += 20 + rand() * 30;
      c.quadraticCurveTo(x - 10, -30 - rand() * 40, x, (rand() - 0.5) * 20);
    }
    c.stroke();
    c.restore();
  }
  return cv;
}

/* ------------------------------------------------------------------ */
/*  Asphalt — with puddle roughness map for light reflections          */
/* ------------------------------------------------------------------ */

export function paintAsphalt(size = 1024, seed = 12) {
  const color = document.createElement("canvas");
  const rough = document.createElement("canvas");
  color.width = color.height = rough.width = rough.height = size;
  const c = color.getContext("2d")!;
  const r = rough.getContext("2d")!;
  const rand = rng(seed);
  c.fillStyle = "#1a1a1d";
  c.fillRect(0, 0, size, size);
  r.fillStyle = "#8a8a8a"; // wet street: glossy enough for siren + headlight streaks
  r.fillRect(0, 0, size, size);

  for (let i = 0; i < size * 40; i++) {
    const v = Math.round(rand() * 60);
    c.fillStyle = `rgba(${v + 20},${v + 20},${v + 24},${0.25 + rand() * 0.3})`;
    c.fillRect(rand() * size, rand() * size, 1 + rand() * 2.5, 1 + rand() * 2.5);
  }
  // cracks
  c.strokeStyle = "rgba(0,0,0,0.6)";
  for (let i = 0; i < 14; i++) {
    c.lineWidth = 1 + rand() * 2;
    c.beginPath();
    let x = rand() * size;
    let y = rand() * size;
    c.moveTo(x, y);
    for (let k = 0; k < 8; k++) {
      x += (rand() - 0.5) * 80;
      y += (rand() - 0.5) * 80;
      c.lineTo(x, y);
    }
    c.stroke();
  }
  // puddles: darker + glossy
  for (let i = 0; i < 6; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const rx = size * (0.05 + rand() * 0.1);
    const ry = rx * (0.4 + rand() * 0.4);
    c.fillStyle = "rgba(5,5,10,0.55)";
    c.beginPath();
    c.ellipse(x, y, rx, ry, rand() * 3, 0, Math.PI * 2);
    c.fill();
    r.fillStyle = "#0c0c0c";
    r.beginPath();
    r.ellipse(x, y, rx, ry, rand() * 3, 0, Math.PI * 2);
    r.fill();
  }
  return { color, rough };
}

/** Building facade with lit windows for the skyline behind the wall. */
export function paintWindows(w = 256, h = 512, seed = 1) {
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  const c = cv.getContext("2d")!;
  const rand = rng(seed);
  c.fillStyle = "#0e0e12";
  c.fillRect(0, 0, w, h);
  const cols = 5;
  const rows = 14;
  const cw = w / cols;
  const rh = h / rows;
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < cols; x++) {
      const on = rand();
      c.fillStyle =
        on > 0.82 ? "#ffcf7a" : on > 0.76 ? "#b49cff" : on > 0.72 ? "#7fe0ff" : "#15151b";
      c.fillRect(x * cw + cw * 0.22, y * rh + rh * 0.25, cw * 0.56, rh * 0.5);
    }
  return cv;
}

/** Radial glow sprite for lamps, headlights and strobes. */
export function paintGlow(size = 128, color = "#ffffff") {
  const cv = document.createElement("canvas");
  cv.width = cv.height = size;
  const c = cv.getContext("2d")!;
  const g = c.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, color);
  g.addColorStop(0.25, color + "88");
  g.addColorStop(1, color + "00");
  c.fillStyle = g;
  c.fillRect(0, 0, size, size);
  return cv;
}

/** Text panel texture, e.g. POLICE on the van. */
export function paintLabel(text: string, w: number, h: number, bg: string, fg: string) {
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  const c = cv.getContext("2d")!;
  c.fillStyle = bg;
  c.fillRect(0, 0, w, h);
  c.fillStyle = C.strobe;
  c.fillRect(0, h * 0.62, w, h * 0.16);
  c.fillStyle = fg;
  c.font = `${h * 0.32}px ${fonts().display}`;
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillText(text, w / 2, h * 0.36);
  return cv;
}
