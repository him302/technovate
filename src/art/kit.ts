/**
 * COMIC INK KIT
 * -------------
 * Tiny helpers for writing hand-drawn graphic-novel art as SVG strings:
 * inked shapes, cel shadows, halftone, neon rim light, and a roughening
 * filter that gives every line a hand-drawn wobble (ref 3's loose ink).
 *
 * Every illustration in src/art is a function returning an SVG string, so
 * the same art renders in the DOM (loader, lab) and rasterises into
 * textures for the 3D street.
 */

export const INK = "#0b0b0d";

export interface Doc {
  id: string;
  w: number;
  h: number;
}

/** Shared <defs>: rough ink filter, halftone dots, hatch, glow. IDs are prefixed so docs can coexist in the DOM. */
export function defs(p: string) {
  return `
  <defs>
    <filter id="${p}-rough" x="-5%" y="-5%" width="110%" height="110%">
      <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="2" seed="11" result="n"/>
      <feDisplacementMap in="SourceGraphic" in2="n" scale="3.2" xChannelSelector="R" yChannelSelector="G"/>
    </filter>
    <filter id="${p}-glow" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="4" result="b"/>
      <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
    <filter id="${p}-bloom" x="-60%" y="-60%" width="220%" height="220%">
      <feGaussianBlur stdDeviation="18"/>
    </filter>
    <pattern id="${p}-dots" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(25)">
      <circle cx="3.5" cy="3.5" r="1.35" fill="${INK}"/>
    </pattern>
    <pattern id="${p}-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)">
      <line x1="0" y1="0" x2="0" y2="6" stroke="${INK}" stroke-width="1.4"/>
    </pattern>
    <radialGradient id="${p}-lamp" cx="50%" cy="45%" r="55%">
      <stop offset="0" stop-color="#ffffff"/>
      <stop offset="0.35" stop-color="#fff3c4"/>
      <stop offset="0.75" stop-color="#ffc764"/>
      <stop offset="1" stop-color="#d98a2b"/>
    </radialGradient>
    <radialGradient id="${p}-lampoff" cx="45%" cy="40%" r="60%">
      <stop offset="0" stop-color="#d9d2bc"/>
      <stop offset="0.6" stop-color="#8f8670"/>
      <stop offset="1" stop-color="#3d382c"/>
    </radialGradient>
    <linearGradient id="${p}-chrome" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#f4f6ff"/>
      <stop offset="0.42" stop-color="#aeb6cf"/>
      <stop offset="0.5" stop-color="#2a2d3a"/>
      <stop offset="0.62" stop-color="#5a4c40"/>
      <stop offset="1" stop-color="#ffb85a"/>
    </linearGradient>
    <linearGradient id="${p}-chromeV" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#2a2d3a"/>
      <stop offset="0.3" stop-color="#e9edf8"/>
      <stop offset="0.55" stop-color="#8d95ad"/>
      <stop offset="0.8" stop-color="#1f2230"/>
      <stop offset="1" stop-color="#7a6a5a"/>
    </linearGradient>
    <linearGradient id="${p}-lens" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#2b3b86"/>
      <stop offset="0.55" stop-color="#0e1430"/>
      <stop offset="1" stop-color="#3a1f63"/>
    </linearGradient>
  </defs>`;
}

/**
 * Wrap art in an SVG document. `view` crops to a sub-rectangle of the
 * shared coordinate space (x, y, w, h) — puppet layers use this so each
 * texture holds only its own part but still lines up with the others.
 */
export function doc(d: Doc, body: string, { rough = true, view }: { rough?: boolean; view?: [number, number, number, number] } = {}) {
  const [vx, vy, vw, vh] = view ?? [0, 0, d.w, d.h];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vx} ${vy} ${vw} ${vh}" width="${vw}" height="${vh}">${defs(d.id)}<g ${
    rough ? `filter="url(#${d.id}-rough)"` : ""
  } stroke-linecap="round" stroke-linejoin="round">${body}</g></svg>`;
}

/** Filled shape with ink outline. */
export const shape = (d: string, fill: string, w = 4) => `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${w}"/>`;
/** Unstroked fill (cel shadow, highlight). */
export const fill = (d: string, f: string, op = 1) => `<path d="${d}" fill="${f}"${op < 1 ? ` opacity="${op}"` : ""} stroke="none"/>`;
/** Ink line. */
export const ink = (d: string, w = 3.5, color = INK) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}"/>`;
/** Halftone dots clipped to a shadow region. */
export const dots = (p: string, d: string, op = 0.28) => `<path d="${d}" fill="url(#${p}-dots)" opacity="${op}" stroke="none"/>`;
/** Neon rim light along an edge. */
export const rim = (p: string, d: string, color: string, w = 5) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" filter="url(#${p}-glow)" opacity="0.95"/>`;
export const g = (body: string, t = "") => `<g${t ? ` transform="${t}"` : ""}>${body}</g>`;

/** Mirror an x coordinate around a centre line. */
export const mx = (x: number, c: number) => 2 * c - x;
