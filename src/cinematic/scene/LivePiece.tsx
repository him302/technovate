"use client";

/**
 * LIVE PIECE — the graffiti the boys actually paint.
 *
 * The finished piece (TECHNOVATE, 8.0, 2027, the IIIT NAYA RAIPUR strip,
 * crowns and stars) is composed once with the graffiti painter, but it is
 * only visible where a nozzle has sprayed: a mask canvas collects spray
 * dots under each boy's aim point every frame. Fresh paint runs real drips
 * down the brick. Nothing is ever swapped for a finished image — what they
 * paint in scene 1 stays on the wall for the rest of the film.
 *
 * Human scale: the piece sits where two people can reach it.
 */
import { forwardRef, useImperativeHandle, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { pbrMaps, sprayPaint } from "./pbr";
import { WALL } from "./Street";
import { fonts } from "@/lib/graffiti/compositions";
import { measurePiece, paintCloudBacking, paintMark, paintPiece, paintScribbles, paintStrip } from "@/lib/graffiti/painter";
import { C, PIECE, rng } from "@/lib/palette";

export const PIECE_AREA = { x0: -6.8, x1: 6.6, y0: 0.45, y1: 4.25 };
const W = PIECE_AREA.x1 - PIECE_AREA.x0;
const H = PIECE_AREA.y1 - PIECE_AREA.y0;
const CW = 2048;
const CH = Math.round((CW * H) / W);
const MW = 1024;
const MH = Math.round((MW * H) / W);

export interface Rect {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
  /** letters / strokes across — the painting plan zig-zags through each */
  cols: number;
  color: string;
}

export type RegionName = "technovate" | "eight" | "year" | "strip" | "marksR" | "marksL" | "marksTop";

export interface LivePieceHandle {
  regions: Record<RegionName, Rect>;
  /** spray paint at a wall point (world units) */
  spray: (x: number, y: number, radius?: number) => void;
  /** guarantee coverage behind a passing nozzle: fill region columns up to x */
  fillTo: (r: Rect, x: number) => void;
  drip: (x: number, y: number, color: string) => void;
  reset: () => void;
  complete: () => void;
}

const toPx = (x: number, y: number) => ({ x: ((x - PIECE_AREA.x0) / W) * CW, y: ((PIECE_AREA.y1 - y) / H) * CH });
const toWorld = (px: number, py: number) => ({ x: PIECE_AREA.x0 + (px / CW) * W, y: PIECE_AREA.y1 - (py / CH) * H });

function composePiece() {
  const cv = document.createElement("canvas");
  cv.width = CW;
  cv.height = CH;
  const c = cv.getContext("2d")!;
  const f = fonts();
  const regions = {} as Record<RegionName, Rect>;
  const box = (b: { x: number; y: number; w: number; h: number }, cols: number, color: string): Rect => {
    const a = toWorld(b.x, b.y + b.h);
    const z = toWorld(b.x + b.w, b.y);
    return { x0: a.x, x1: z.x, y0: a.y, y1: z.y, cols, color };
  };

  // TECHNOVATE — Boy 1, scene 1
  const tPos = toPx(-0.45, 1.78);
  const probe = measurePiece(c, { text: "TECHNOVATE", x: 0, y: 0, size: 100, family: f.piece });
  const tSize = ((8.7 / W) * CW * 100) / probe.w;
  const tBox = measurePiece(c, { text: "TECHNOVATE", x: tPos.x, y: tPos.y, size: tSize, family: f.piece });
  c.globalAlpha = 0.9;
  paintCloudBacking(c, { x: tBox.x + tBox.w * 0.06, y: tBox.y + tBox.h * 0.12, w: tBox.w * 0.88, h: tBox.h * 0.8 }, 4);
  c.globalAlpha = 1;
  paintPiece(c, { text: "TECHNOVATE", x: tPos.x, y: tPos.y, size: tSize, family: f.piece, seed: 21, palette: PIECE.orchid });
  regions.technovate = box(tBox, 10, C.magenta);

  // 8.0 — Boy 2
  const ePos = toPx(5.35, 1.2);
  const eSize = tSize * 1.05;
  paintPiece(c, { text: "8.0", x: ePos.x, y: ePos.y, size: eSize, family: f.piece, seed: 5, palette: PIECE.acid, tracking: -0.02, drips: 0.9 });
  regions.eight = box(measurePiece(c, { text: "8.0", x: ePos.x, y: ePos.y, size: eSize, family: f.piece, tracking: -0.02 }), 3, C.acidDeep);

  // 2027 — Boy 1, scene 2
  const yPos = toPx(-5.55, 0.98);
  const ySize = tSize * 0.55;
  paintPiece(c, { text: "2027", x: yPos.x, y: yPos.y, size: ySize, family: f.piece, seed: 9, palette: PIECE.paper, tracking: -0.04 });
  regions.year = box(measurePiece(c, { text: "2027", x: yPos.x, y: yPos.y, size: ySize, family: f.piece, tracking: -0.04 }), 4, C.orchid);

  // IIIT NAYA RAIPUR strip — Boy 1, scene 2
  const sPos = toPx(-0.6, 0.92);
  const strip = paintStrip(c, "IIIT NAYA RAIPUR", sPos.x, sPos.y, tSize * 0.2, f.display, -0.03);
  regions.strip = box({ x: sPos.x - strip.w / 2, y: sPos.y - strip.h / 2, w: strip.w, h: strip.h }, 6, C.paper);

  // crowns, stars, bangs — Boy 2's touch-ups (right) and Boy 1's (left/top)
  const r = rng(77);
  const mark = (kind: Parameters<typeof paintMark>[1], wx: number, wy: number, size: number, col: string, rot: number) => {
    const q = toPx(wx, wy);
    paintMark(c, kind, q.x, q.y, (size / W) * CW, col, r, rot);
  };
  mark("crown", 4.6, 3.75, 1.2, C.orchid, -0.15);
  mark("star", 6.15, 3.55, 0.7, C.acid, 0.2);
  mark("bang", 6.3, 2.25, 0.8, C.orchid, 0.1);
  mark("hatch", 3.9, 0.85, 0.6, C.acid, 0);
  regions.marksR = { x0: 3.6, x1: 6.6, y0: 0.6, y1: 4.2, cols: 4, color: C.orchid };
  mark("crown", -4.6, 3.95, 1.1, C.orchid, -0.2);
  mark("arrow", -6.1, 2.4, 0.9, C.acid, 0.2);
  mark("star", -3.3, 0.75, 0.55, C.acid, 0.3);
  regions.marksL = { x0: -6.7, x1: -3.0, y0: 0.6, y1: 4.2, cols: 4, color: C.acid };
  mark("loop", -0.8, 4.05, 1.4, C.violet, 0.05);
  mark("squiggle", 2.4, 4.05, 1.0, C.acid, -0.1);
  regions.marksTop = { x0: -2.2, x1: 3.3, y0: 3.7, y1: 4.25, cols: 3, color: C.violet };
  // a light layer of loose tags tying it together
  c.globalAlpha = 0.35;
  paintScribbles(c, CW, CH, 31, 0.25, 0.9);
  c.globalAlpha = 1;
  return { cv, regions };
}

export const LivePiece = forwardRef<LivePieceHandle>(function LivePiece(_, ref) {
  const { pieceTex, maskTex, mask, regions } = useMemo(() => {
    const { cv, regions } = composePiece();
    const pieceTex = new THREE.CanvasTexture(cv);
    pieceTex.colorSpace = THREE.SRGBColorSpace;
    pieceTex.anisotropy = 8;
    const mask = document.createElement("canvas");
    mask.width = MW;
    mask.height = MH;
    const mc = mask.getContext("2d")!;
    mc.fillStyle = "#000";
    mc.fillRect(0, 0, MW, MH);
    const maskTex = new THREE.CanvasTexture(mask);
    maskTex.colorSpace = THREE.NoColorSpace;
    return { pieceTex, maskTex, mask, regions };
  }, []);
  // the paint sits *on* the brick: same brick relief (aligned to the wall's tiling), speckled overspray at thin coverage
  const paintMat = useMemo(() => {
    const brick = pbrMaps("red_brick_03", W, H, 1.25, 8, [PIECE_AREA.x0 - WALL.left, PIECE_AREA.y0]);
    const m = new THREE.MeshStandardMaterial({
      map: pieceTex,
      alphaMap: maskTex,
      emissiveMap: pieceTex,
      emissive: new THREE.Color("#ffffff"),
      emissiveIntensity: 0.16,
      normalMap: brick.normalMap,
      normalScale: new THREE.Vector2(1.1, 1.1),
      transparent: true,
      depthWrite: false,
      roughness: 0.62,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    });
    sprayPaint(m);
    return m;
  }, [pieceTex, maskTex]);
  const dirty = useRef(false);
  const r = useMemo(() => rng(55), []);

  /* --------------------------- drips --------------------------- */
  const DRIPS = 48;
  const drips = useRef<Drip[]>(Array.from({ length: DRIPS }, () => ({ mesh: null, bead: null, age: 0, len: 0, y0: 0, alive: false })));
  const nextDrip = useRef(0);

  const mc = () => mask.getContext("2d")!;
  const api: LivePieceHandle = {
    regions,
    spray: (x, y, radius = 0.3) => {
      const c = mc();
      const p = { x: ((x - PIECE_AREA.x0) / W) * MW, y: ((PIECE_AREA.y1 - y) / H) * MH };
      const rp = (radius / W) * MW;
      c.fillStyle = "#fff";
      for (let i = 0; i < 46; i++) {
        const a = r() * Math.PI * 2;
        const d = Math.abs(r() + r() + r() - 1.5) * rp;
        c.globalAlpha = 0.35 + r() * 0.65;
        c.beginPath();
        c.arc(p.x + Math.cos(a) * d, p.y + Math.sin(a) * d * 1.2, 0.6 + r() * rp * 0.18, 0, Math.PI * 2);
        c.fill();
      }
      c.globalAlpha = 1;
      dirty.current = true;
    },
    fillTo: (rect, x) => {
      const c = mc();
      const a = { x: ((rect.x0 - PIECE_AREA.x0) / W) * MW, y: ((PIECE_AREA.y1 - rect.y1) / H) * MH };
      const b = { x: ((Math.min(x, rect.x1) - PIECE_AREA.x0) / W) * MW, y: ((PIECE_AREA.y1 - rect.y0) / H) * MH };
      if (b.x <= a.x) return;
      c.fillStyle = "#fff";
      c.fillRect(a.x - 3, a.y - 4, b.x - a.x + 3, b.y - a.y + 8);
      dirty.current = true;
    },
    drip: (x, y, color) => {
      const d = drips.current[nextDrip.current++ % DRIPS];
      if (!d.mesh || !d.bead) return;
      d.alive = true;
      d.age = 0;
      d.len = 0.18 + r() * 0.5;
      d.y0 = y;
      d.mesh.position.set(x, y, 0.05);
      d.bead.position.set(x, y, 0.052);
      (d.mesh.material as THREE.MeshBasicMaterial).color.set(color);
      (d.bead.material as THREE.MeshBasicMaterial).color.set(color);
      d.mesh.visible = d.bead.visible = true;
      d.mesh.scale.set(0.022 + r() * 0.02, 0.001, 1);
    },
    reset: () => {
      const c = mc();
      c.globalAlpha = 1;
      c.fillStyle = "#000";
      c.fillRect(0, 0, MW, MH);
      dirty.current = true;
      drips.current.forEach((d) => {
        d.alive = false;
        if (d.mesh) d.mesh.visible = false;
        if (d.bead) d.bead.visible = false;
      });
    },
    complete: () => {
      const c = mc();
      c.globalAlpha = 1;
      c.fillStyle = "#fff";
      c.fillRect(0, 0, MW, MH);
      dirty.current = true;
    },
  };
  useImperativeHandle(ref, () => api);

  useFrame((_, dtRaw) => {
    const dt = Math.min(dtRaw, 0.05);
    if (dirty.current) {
      maskTex.needsUpdate = true;
      dirty.current = false;
    }
    // drips run, slow, and stop — like real spray-paint runs
    for (const d of drips.current) {
      if (!d.alive || !d.mesh || !d.bead) continue;
      d.age += dt;
      const len = d.len * (1 - Math.exp(-d.age * 0.9));
      d.mesh.scale.y = Math.max(0.001, len);
      d.bead.position.y = d.y0 - len;
      d.bead.scale.setScalar(d.mesh.scale.x * 0.75);
    }
  });

  return (
    <group>
      <mesh position={[(PIECE_AREA.x0 + PIECE_AREA.x1) / 2, (PIECE_AREA.y0 + PIECE_AREA.y1) / 2, 0.035]} renderOrder={2}>
        <planeGeometry args={[W, H]} />
        <primitive object={paintMat} attach="material" />
      </mesh>
      <DripMeshes store={drips} />
    </group>
  );
});

interface Drip {
  mesh: THREE.Mesh | null;
  bead: THREE.Mesh | null;
  age: number;
  len: number;
  y0: number;
  alive: boolean;
}

/** Drip meshes: a thin run plus a bead at its tip, growing down from where paint was laid. */
function DripMeshes({ store }: { store: React.RefObject<Drip[]> }) {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(1, 1);
    g.translate(0, -0.5, 0); // grows downward from its top
    return g;
  }, []);
  const bead = useMemo(() => new THREE.CircleGeometry(1, 12), []);
  return (
    <group>
      {Array.from({ length: store.current?.length ?? 0 }, (_, i) => (
        <group key={i}>
          <mesh
            geometry={geo}
            visible={false}
            ref={(m) => {
              if (m && store.current) store.current[i].mesh = m;
            }}
          >
            <meshBasicMaterial color="#d96fe0" transparent opacity={0.92} />
          </mesh>
          <mesh
            geometry={bead}
            visible={false}
            ref={(m) => {
              if (m && store.current) store.current[i].bead = m;
            }}
          >
            <meshBasicMaterial color="#d96fe0" transparent opacity={0.95} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
