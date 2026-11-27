import * as THREE from "three";

/**
 * Toon rendering helpers (architecture §2.1).
 * Graphic-novel treatment: hard 3-band shading with a deep shadow band,
 * thick inverted-hull keylines (drei <Outlines>), and painted matcaps for
 * chrome and gloss paint so metal reads like comic-book chrome, not PBR.
 */

let ramp: THREE.DataTexture | null = null;

/** Hard steps: deep shadow / mid / lit. Strong shadows per the character brief. */
export function toonRamp() {
  if (ramp) return ramp;
  const data = new Uint8Array([58, 58, 64, 255, 150, 150, 156, 255, 255, 255, 255, 255]);
  ramp = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
  ramp.minFilter = THREE.NearestFilter;
  ramp.magFilter = THREE.NearestFilter;
  ramp.generateMipmaps = false;
  ramp.needsUpdate = true;
  return ramp;
}

const cache = new Map<string, THREE.Material>();

export function toon(color: string, emissive?: string, emissiveIntensity = 1) {
  const key = `t|${color}|${emissive ?? ""}|${emissiveIntensity}`;
  let m = cache.get(key) as THREE.MeshToonMaterial | undefined;
  if (!m) {
    m = new THREE.MeshToonMaterial({ color, gradientMap: toonRamp() });
    if (emissive) {
      m.emissive = new THREE.Color(emissive);
      m.emissiveIntensity = emissiveIntensity;
    }
    cache.set(key, m);
  }
  return m;
}

/** Flat unlit colour — for eyes, prints and tiny details that shouldn't shade. */
export function flat(color: string) {
  const key = `f|${color}`;
  let m = cache.get(key);
  if (!m) {
    m = new THREE.MeshBasicMaterial({ color });
    cache.set(key, m);
  }
  return m;
}

export const OUTLINE = { color: "#050507", thickness: 0.03 } as const;

/* ------------------------------------------------------------------ */
/*  Painted matcaps — comic chrome and gloss-black paint               */
/* ------------------------------------------------------------------ */

function sphereCanvas(size: number, paint: (c: CanvasRenderingContext2D, s: number) => void) {
  const cv = document.createElement("canvas");
  cv.width = cv.height = size;
  const c = cv.getContext("2d")!;
  c.save();
  c.beginPath();
  c.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
  c.clip();
  paint(c, size);
  c.restore();
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function chromeMaterial() {
  const key = "matcap|chrome";
  let m = cache.get(key);
  if (!m) {
    const tex = sphereCanvas(256, (c, s) => {
      // sky / horizon / street bands, hard-edged like inked chrome
      const g = c.createLinearGradient(0, 0, 0, s);
      g.addColorStop(0, "#f4f6ff");
      g.addColorStop(0.34, "#b9c2dc");
      g.addColorStop(0.47, "#2a2d3a");
      g.addColorStop(0.53, "#14151b");
      g.addColorStop(0.62, "#6a5a4a");
      g.addColorStop(0.85, "#ffb85a");
      g.addColorStop(1, "#5a3a20");
      c.fillStyle = g;
      c.fillRect(0, 0, s, s);
      // violet rim from the night sky
      const r = c.createRadialGradient(s / 2, s / 2, s * 0.36, s / 2, s / 2, s / 2);
      r.addColorStop(0, "rgba(91,63,224,0)");
      r.addColorStop(1, "rgba(120,90,255,0.65)");
      c.fillStyle = r;
      c.fillRect(0, 0, s, s);
      // hard specular
      c.fillStyle = "#ffffff";
      c.beginPath();
      c.ellipse(s * 0.32, s * 0.26, s * 0.12, s * 0.06, -0.6, 0, Math.PI * 2);
      c.fill();
      c.beginPath();
      c.ellipse(s * 0.66, s * 0.2, s * 0.04, s * 0.025, -0.3, 0, Math.PI * 2);
      c.fill();
    });
    m = new THREE.MeshMatcapMaterial({ matcap: tex });
    cache.set(key, m);
  }
  return m;
}

export function glossPaintMaterial(base = "#0c0c10") {
  const key = `matcap|gloss|${base}`;
  let m = cache.get(key);
  if (!m) {
    const tex = sphereCanvas(256, (c, s) => {
      c.fillStyle = base;
      c.fillRect(0, 0, s, s);
      const r = c.createRadialGradient(s * 0.45, s * 0.45, s * 0.2, s / 2, s / 2, s / 2);
      r.addColorStop(0, "rgba(0,0,0,0)");
      r.addColorStop(0.8, "rgba(91,63,224,0.25)");
      r.addColorStop(1, "rgba(160,130,255,0.75)");
      c.fillStyle = r;
      c.fillRect(0, 0, s, s);
      // sodium-lamp reflection low on the paint
      c.fillStyle = "rgba(255,190,100,0.55)";
      c.beginPath();
      c.ellipse(s * 0.62, s * 0.82, s * 0.14, s * 0.04, 0.3, 0, Math.PI * 2);
      c.fill();
      // hard white streak
      c.strokeStyle = "#ffffff";
      c.lineCap = "round";
      c.lineWidth = s * 0.05;
      c.beginPath();
      c.arc(s / 2, s / 2, s * 0.34, Math.PI * 1.08, Math.PI * 1.42);
      c.stroke();
      c.fillStyle = "#ffffff";
      c.beginPath();
      c.arc(s * 0.6, s * 0.2, s * 0.025, 0, Math.PI * 2);
      c.fill();
    });
    m = new THREE.MeshMatcapMaterial({ matcap: tex });
    cache.set(key, m);
  }
  return m;
}

/* ------------------------------------------------------------------ */
/*  Small canvas prints (tee graphics, jersey backs, tank art)         */
/* ------------------------------------------------------------------ */

const texCache = new Map<string, THREE.Texture>();

export function printTexture(key: string, w: number, h: number, paint: (c: CanvasRenderingContext2D, w: number, h: number) => void) {
  let t = texCache.get(key);
  if (!t) {
    const cv = document.createElement("canvas");
    cv.width = w;
    cv.height = h;
    const c = cv.getContext("2d")!;
    paint(c, w, h);
    t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    texCache.set(key, t);
  }
  return t;
}
