"use client";

/**
 * STAGE — the home film. One persistent WebGL canvas, one street, one
 * continuous short film directed with GSAP (beats in docs/SHOTLIST.md):
 *
 *   A  opens straight on scene 2 (TECHNOVATE already up; scene 1 was cut)
 *      scene 2  through the mist: both boys painting (loops until scroll)
 *   B  scene 3  the siren, reflections, the look, extreme close-ups
 *      scene 4  the can drops, low tracking shot of the run to the bike
 *      scene 5  grip · ignition · headlamp · rear tyre as it fires · side shot
 *      scene 6  the launch with the police van behind
 *      scene 7  the silencer, the smoke, the lens engulfed
 *      scene 8  the reveal
 *
 * The cast are illustrated cut-out puppets (actors/Puppet); the Bullet is
 * one 3D model throughout; the paint on the wall is live (scene/LivePiece).
 */
import { Component, Suspense, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { gsap } from "gsap";
import { useExperience, type Tier } from "@/store/experience";
import { sound } from "@/lib/audio";
import { C, rng } from "@/lib/palette";
import { ART, type ArtName } from "@/art";
import { Cutout, rasterize, useArt, type CutoutHandle } from "./actors/Cutout";
import { Puppet, type PuppetHandle } from "./actors/Puppet";
import { PoliceVan, type VanHandle } from "./actors/Vehicles";
import { BulletRear, type BikePoint, type BulletRearHandle } from "./actors/BulletRear";
import { ExhaustSmoke, SmokeVeil, type ExhaustHandle, type VeilHandle } from "./fx/Smoke";
import { Cables, Dust, Ground, Lamps, Props, Sky, Skyline, Wall } from "./scene/Street";
import { Neon, Pavement, SidePieces } from "./scene/StreetExtras";
import { StreetDetail } from "./scene/StreetDetail";
import { LivePiece, type LivePieceHandle, type Rect } from "./scene/LivePiece";
import { MURAL, REVEAL_ORIGIN, RevealSet } from "./scene/RevealSet";
import { loadLog } from "@/lib/loadLog";
import { Focus } from "./fx/Focus";

/* ------------------------------------------------------------------ */
/*  Casting, art and blocking                                          */
/* ------------------------------------------------------------------ */

const FOV = 40;
const CAST_H = 2.35;
const PAVE_Y = 0.1;
const WALL_Z = 0.95; // where the boys stand to paint
const BIKE0 = new THREE.Vector3(-8.1, 0, 4.25); // parked, nose down the street (−x)
const BIKE_YAW = -Math.PI / 2;
const BUST_H = 640 * (0.7 / 1.55) * (CAST_H / 1100);

const FILM_ART = [
  "r_bodyBack",
  "r_bodyFront",
  "r_armOrchid",
  "r_armPaper",
  "r_headBack",
  "r_headTurn",
  "r_headTurnWorried",
  "r_headFront",
  "r_headFrontPanic",
  "r_headTurnBlink",
  "r_headTurnWorriedBlink",
  "p_bodyBack",
  "p_bodyFront",
  "p_armAcid",
  "p_armOrchid",
  "p_headBack",
  "p_headTurn",
  "p_headTurnWorried",
  "p_headFront",
  "p_headFrontPanic",
  "p_headTurnBlink",
  "p_headTurnWorriedBlink",
  "p_headFrontBlink",
  "p_headFrontPanicBlink",
  "r_bustCalm",
  "r_bustPanic",
  "p_bustCalm",
  "p_bustPanic",
  "r_run0",
  "r_run1",
  "p_run0",
  "p_run1",
  "r_run2",
  "p_run2",
  "ridersSideL",
  "ridersBack",
  "handOpen",
  "handGrip",
] as const satisfies readonly ArtName[];

const widthCache = new Map<string, number>();
function artWidth(name: ArtName, tier: Tier) {
  const k = tier === "high" ? 1 : 0.72;
  if (name.includes("bust")) return Math.round(1100 * k);
  if (name.startsWith("hand")) return Math.round(640 * k);
  if (name.startsWith("riders")) return Math.round(1100 * k);
  if (name.includes("run")) return Math.round(760 * k);
  // heads and spray arms are filmed in close-up by the idle camera: rasterise them finer
  const closeUp = name.includes("head") || name.includes("arm") ? 3 : 1;
  let w = widthCache.get(name);
  if (w === undefined) {
    const m = ART[name]().match(/viewBox="[-\d.]+ [-\d.]+ ([\d.]+)/);
    w = m ? Number(m[1]) : 400;
    widthCache.set(name, w);
  }
  return Math.round(w * 1.5 * k * closeUp);
}

/** Rasterise the cast ahead of time (called while the title card shows). */
export function preloadArt(tier: Tier) {
  return Promise.all(FILM_ART.map((n) => rasterize(n, artWidth(n, tier)))).catch(() => undefined);
}

/* ------------------------------------------------------------------ */
/*  Camera rig — absolute pose, bike-relative pose, run-tracking       */
/* ------------------------------------------------------------------ */

interface Rig {
  px: number;
  py: number;
  pz: number;
  tx: number;
  ty: number;
  tz: number;
  fov: number;
  shake: number;
  /** 0 = absolute pose, 1 = pose relative to the moving bike (world-axis offsets) */
  bike: number;
  ox: number;
  oy: number;
  oz: number;
  lx: number;
  ly: number;
  lz: number;
  /** 0..1 — low tracking shot alongside the runners */
  run: number;
  /** 0..1 — depth of field: 0 all sharp, 1 a shallow close-up lens (focus = look target) */
  dof: number;
  /** portrait screens, 0..1: how much wide shots step back along the view line to fit (the story's default) */
  pull: number;
  /** portrait screens, 0..1: how much the lens widens instead (the idle arc, which must stay on its path) */
  widen: number;
}

const blankRig = (): Rig => ({ px: 0, py: 3, pz: 16, tx: 0, ty: 2, tz: 0, fov: FOV, shake: 0, bike: 0, ox: 3, oy: 1, oz: 2, lx: -2, ly: 0.9, lz: 0, run: 0, dof: 0, pull: 1, widen: 0 });

function CameraRig({ rig, bikeRoot, runnerX }: { rig: Rig; bikeRoot: React.RefObject<THREE.Group | null>; runnerX: React.RefObject<number> }) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const gl = useThree((s) => s.gl);
  const size = useThree((s) => s.size);
  const phase = useExperience((s) => s.phase);
  const pos = useMemo(() => new THREE.Vector3(), []);
  const look = useMemo(() => new THREE.Vector3(), []);
  const bpos = useMemo(() => new THREE.Vector3(), []);
  const blook = useMemo(() => new THREE.Vector3(), []);
  const par = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (process.env.NODE_ENV !== "production") (window as unknown as { __rig: unknown }).__rig = { rig, camera, gl };
  }, [rig, camera, gl]);

  useFrame((state, dt) => {
    pos.set(rig.px, rig.py, rig.pz);
    look.set(rig.tx, rig.ty, rig.tz);
    // portrait screens: wide shots step back along the view line so the wall still fits
    const aspect = size.width / Math.max(1, size.height);
    const back = THREE.MathUtils.clamp(1.65 / aspect, 1, 2.4);
    if (back > 1 && rig.pull > 0 && rig.bike < 0.5 && rig.run < 0.5) {
      const d = pos.distanceTo(look);
      if (d > 3) pos.sub(look).multiplyScalar(1 + (back - 1) * THREE.MathUtils.smoothstep(d, 3, 9) * rig.pull).add(look);
    }
    // or keep the camera where it is and widen the lens so a landscape framing still fits a tall screen
    const widenK = THREE.MathUtils.clamp(1.65 / aspect, 1, 1.8);
    const fov = widenK > 1 && rig.widen > 0 ? THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(rig.fov) / 2) * (1 + (widenK - 1) * rig.widen))) : rig.fov;

    if (rig.bike > 0 && bikeRoot.current) {
      const b = bikeRoot.current.position;
      bpos.set(b.x + rig.ox, b.y + rig.oy, b.z + rig.oz);
      blook.set(b.x + rig.lx, b.y + rig.ly, b.z + rig.lz);
      pos.lerp(bpos, rig.bike);
      look.lerp(blook, rig.bike);
    }
    if (rig.run > 0) {
      const x = runnerX.current ?? 0;
      bpos.set(x + 2.3, 0.34, 4.9);
      blook.set(x - 0.6, 0.42, 2.2);
      pos.lerp(bpos, rig.run);
      look.lerp(blook, rig.run);
    }

    const tx = phase === "site" ? state.pointer.x * 1.2 : 0;
    const ty = phase === "site" ? state.pointer.y * 0.6 : 0;
    par.current.x += (tx - par.current.x) * Math.min(1, dt * 2.5);
    par.current.y += (ty - par.current.y) * Math.min(1, dt * 2.5);
    pos.x += par.current.x;
    pos.y += par.current.y;

    if (rig.shake > 0) {
      const t = state.clock.elapsedTime;
      pos.x += Math.sin(t * 37) * 0.05 * rig.shake;
      pos.y += Math.sin(t * 29 + 1) * 0.04 * rig.shake;
      look.x += Math.sin(t * 23 + 2) * 0.03 * rig.shake;
    }
    camera.position.copy(pos);
    camera.lookAt(look);
    if (Math.abs(camera.fov - fov) > 0.01) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
  });
  return null;
}

/* ------------------------------------------------------------------ */
/*  Paint particles: from each live nozzle to its point on the wall    */
/* ------------------------------------------------------------------ */

interface Jet {
  from: THREE.Vector3;
  to: THREE.Vector3;
  color: THREE.Color;
}

function SprayFX({ jets }: { jets: () => Jet[] }) {
  const N = 360;
  const pts = useRef<THREE.Points>(null);
  const data = useMemo(() => {
    const pos = new Float32Array(N * 3).fill(-999);
    const col = new Float32Array(N * 3);
    const vel = new Float32Array(N * 3);
    const life = new Float32Array(N);
    return { pos, col, vel, life, r: rng(8) };
  }, []);
  const cursor = useRef(0);
  const dir = useMemo(() => new THREE.Vector3(), []);
  useFrame((_, dtRaw) => {
    const dt = Math.min(dtRaw, 0.05);
    const g = pts.current?.geometry;
    if (!g) return;
    const r = data.r;
    for (const j of jets()) {
      dir.copy(j.to).sub(j.from);
      const dist = dir.length();
      dir.normalize();
      for (let k = 0; k < 7; k++) {
        const i = cursor.current++ % N;
        data.pos.set([j.from.x, j.from.y, j.from.z], i * 3);
        const sp = 5 + r() * 3;
        data.vel.set([dir.x * sp + (r() - 0.5) * 0.9, dir.y * sp + (r() - 0.5) * 0.9, dir.z * sp + (r() - 0.5) * 0.4], i * 3);
        data.life[i] = dist / sp;
        data.col.set([j.color.r, j.color.g, j.color.b], i * 3);
      }
    }
    for (let i = 0; i < N; i++) {
      if (data.life[i] <= 0) {
        data.pos[i * 3 + 1] = -999;
        continue;
      }
      data.life[i] -= dt;
      data.pos[i * 3] += data.vel[i * 3] * dt;
      data.pos[i * 3 + 1] += data.vel[i * 3 + 1] * dt;
      data.pos[i * 3 + 2] += data.vel[i * 3 + 2] * dt;
    }
    (g.attributes.position as THREE.BufferAttribute).needsUpdate = true;
    (g.attributes.color as THREE.BufferAttribute).needsUpdate = true;
  });
  return (
    <points ref={pts} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[data.pos, 3]} />
        <bufferAttribute attach="attributes-color" args={[data.col, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.035} vertexColors transparent opacity={0.85} depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  );
}

type SplashApi = { spawn: (p: THREE.Vector3) => void };

/** Wet-pavement splashes under running feet. */
function Splashes({ api }: { api: React.RefObject<SplashApi | null> }) {
  const N = 90;
  const pts = useRef<THREE.Points>(null);
  const d = useMemo(() => ({ pos: new Float32Array(N * 3).fill(-999), vel: new Float32Array(N * 3), life: new Float32Array(N), r: rng(4) }), []);
  const cur = useRef(0);
  useEffect(() => {
    (api as React.RefObject<SplashApi | null>).current = {
      spawn: (p) => {
        for (let k = 0; k < 14; k++) {
          const i = cur.current++ % N;
          d.pos.set([p.x + (d.r() - 0.5) * 0.15, p.y + 0.02, p.z + (d.r() - 0.5) * 0.15], i * 3);
          d.vel.set([(d.r() - 0.5) * 1.6, 0.8 + d.r() * 1.4, (d.r() - 0.5) * 1.6], i * 3);
          d.life[i] = 0.45;
        }
      },
    };
  }, [api, d]);
  useFrame((_, dtRaw) => {
    const dt = Math.min(dtRaw, 0.05);
    for (let i = 0; i < N; i++) {
      if (d.life[i] <= 0) {
        d.pos[i * 3 + 1] = -999;
        continue;
      }
      d.life[i] -= dt;
      d.vel[i * 3 + 1] -= 9 * dt;
      d.pos[i * 3] += d.vel[i * 3] * dt;
      d.pos[i * 3 + 1] += d.vel[i * 3 + 1] * dt;
      d.pos[i * 3 + 2] += d.vel[i * 3 + 2] * dt;
    }
    const g = pts.current?.geometry;
    if (g) (g.attributes.position as THREE.BufferAttribute).needsUpdate = true;
  });
  return (
    <points ref={pts} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[d.pos, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.03} color="#cfd6ff" transparent opacity={0.8} depthWrite={false} />
    </points>
  );
}

/** The spray can Boy 2 drops — falls, clangs, rolls toward the lens. */
function DroppedCan({ api }: { api: React.RefObject<THREE.Group | null> }) {
  return (
    <group ref={api} visible={false}>
      <mesh castShadow>
        <cylinderGeometry args={[0.085, 0.085, 0.34, 18]} />
        <meshStandardMaterial color={C.acid} roughness={0.35} metalness={0.4} />
      </mesh>
      <mesh position={[0, 0.06, 0]}>
        <cylinderGeometry args={[0.087, 0.087, 0.07, 18]} />
        <meshStandardMaterial color="#0b0b0d" />
      </mesh>
      <mesh position={[0, 0.21, 0]}>
        <cylinderGeometry args={[0.05, 0.068, 0.08, 14]} />
        <meshStandardMaterial color="#e6e6ea" metalness={0.6} roughness={0.3} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/*  FILM — the director                                                */
/* ------------------------------------------------------------------ */

/**
 * Show/hide a set without changing the number of lights in the scene.
 * three.js recompiles every lit shader when the light count changes, which
 * stalls the main thread for seconds, so lights stay put (and go dark by
 * distance or intensity) while everything else in the set is toggled.
 */
function hasLight(o: THREE.Object3D): boolean {
  if ((o as THREE.Light).isLight) return true;
  return o.children.some(hasLight);
}
function showSet(group: THREE.Object3D | null, v: boolean) {
  if (!group) return;
  group.visible = true;
  for (const c of group.children) {
    if ((c as THREE.Light).isLight) continue;
    if (hasLight(c)) showSet(c, v);
    else c.visible = v;
  }
}

interface Target {
  x: number;
  y: number;
  on: boolean;
  region: Rect | null;
}

type V = number | (() => number);

function Film({ tier, onReady, fogRef }: { tier: Tier; onReady: () => void; fogRef: React.RefObject<THREE.FogExp2 | null> }) {
  const art = useArt(FILM_ART, (n) => artWidth(n, tier));
  const shadows = tier === "high";

  const piece = useRef<LivePieceHandle>(null);
  const b1 = useRef<PuppetHandle>(null);
  const b2 = useRef<PuppetHandle>(null);
  const riders = useRef<CutoutHandle>(null);
  const hand = useRef<CutoutHandle>(null);
  const bustR = useRef<CutoutHandle>(null);
  const bustP = useRef<CutoutHandle>(null);
  const bike = useRef<BulletRearHandle>(null);
  const bikeRoot = useRef<THREE.Group>(null);
  const smoke = useRef<ExhaustHandle>(null);
  const gl = useThree((s) => s.gl);
  const veil = useRef<VeilHandle>(null);
  const van = useRef<VanHandle>(null);
  const can = useRef<THREE.Group>(null);
  const splash = useRef<SplashApi | null>(null);
  const street = useRef<THREE.Group>(null);
  const reveal = useRef<THREE.Group>(null);

  const strobe = useRef(0);
  const sirenLight = useRef<THREE.PointLight>(null);
  const neon = useRef(1);
  const wash = useRef(1);
  const veilState = useRef({ cover: 0, dissolve: 0 }).current;
  const fog = useRef({ d: 0.02 }).current;
  const t1 = useRef<Target>({ x: 0, y: 2, on: false, region: null }).current;
  const t2 = useRef<Target>({ x: 0, y: 2, on: false, region: null }).current;
  const run = useRef({ on: false, frame: 0, clock: 0 });
  const runnerX = useRef(0);
  const rig = useRef<Rig>(blankRig()).current;
  const tlA = useRef<gsap.core.Timeline | null>(null);
  const loop = useRef<gsap.core.Timeline | null>(null);
  const tlB = useRef<gsap.core.Timeline | null>(null);
  const started = useRef(false);
  const lastVan = useRef(new THREE.Vector3());
  const lastBike = useRef(new THREE.Vector3());

  const phase = useExperience((st) => st.phase);
  const replayToken = useExperience((st) => st.replayToken);
  const skipToken = useExperience((st) => st.skipToken);
  const advanceToken = useExperience((st) => st.advanceToken);

  useEffect(() => {
    if (art) {
      loadLog("film art");
      onReady();
    }
  }, [art, onReady]);

  useEffect(() => {
    if (process.env.NODE_ENV !== "production") (window as unknown as { __cast: unknown }).__cast = { b1, b2, bike, bikeRoot, piece, riders, hand, bustR, bustP, smoke, veil, van, can, rig, strobe };
  }, [rig]);

  const applyVeil = () => veil.current?.set(veilState.cover, veilState.dissolve);
  const applyFog = () => {
    if (fogRef.current) fogRef.current.density = fog.d;
  };
  const killAll = () => {
    [tlA, loop, tlB].forEach((r) => {
      r.current?.kill();
      r.current = null;
    });
    t1.on = t2.on = false;
    sound.want("spray", false);
  };
  const setDev = (tl: gsap.core.Timeline) => {
    if (process.env.NODE_ENV !== "production") (window as unknown as { __tl: unknown }).__tl = tl;
  };

  /* -------------------------- states -------------------------- */

  const placeBike = (where: "street" | "reveal") => {
    const g = bikeRoot.current;
    if (!g) return;
    if (where === "street") {
      g.position.copy(BIKE0);
      g.rotation.set(0, BIKE_YAW, 0);
    } else {
      g.position.copy(REVEAL_ORIGIN).add(new THREE.Vector3(0, 0, 11));
      g.rotation.set(0, Math.PI, 0);
    }
    g.updateMatrixWorld(true);
    lastBike.current.copy(g.position);
    bike.current?.setSpeed(0);
  };

  const ridersAt = (view: "side" | "back") => {
    const r = riders.current;
    if (!r) return;
    r.setArt(view === "side" ? "ridersSideL" : "ridersBack");
    r.root.visible = true;
    r.setOpacity(1);
  };

  const dressPainter = (p: PuppetHandle | null, who: "r" | "p", x: number) => {
    if (!p) return;
    p.root.visible = true;
    p.root.position.set(x, PAVE_Y, WALL_Z);
    p.setBody(`${who}_bodyBack` as ArtName);
    p.setHead(`${who}_headBack` as ArtName, 0);
    p.setArm(who === "r" ? "r_armOrchid" : "p_armAcid");
    p.setArmAngle(-1.3);
    p.setWalk(0);
    p.setBend(0);
    p.setShake(0);
    p.showHead(true);
    p.setOpacity(1);
    p.setFlash("#000", 0);
  };

  const common = () => {
    showSet(street.current, true);
    showSet(reveal.current, false);
    placeBike("street");
    bike.current?.setVibration(0);
    bike.current?.setHeadlight(0);
    bike.current?.setIgnition(false);
    bike.current?.setTail(false);
    for (const c of [riders, hand, bustR, bustP]) if (c.current) c.current.root.visible = false;
    if (can.current) can.current.visible = false;
    smoke.current?.clear();
    smoke.current?.setEmit(0);
    run.current.on = false;
    strobe.current = 0;
    Object.assign(rig, { bike: 0, run: 0, shake: 0, fov: FOV, dof: 0, pull: 1, widen: 0 });
    const v = van.current;
    if (v) {
      v.root.position.set(70, 0, 6.6);
      v.root.rotation.set(0, -Math.PI / 2, 0);
      v.root.visible = true; // parked out of shot: its lights must stay in the scene (see showSet)
    }
    useExperience.getState().cue({ strobe: false, speed: 0, sfx: null });
    sound.want("siren", false);
    sound.want("engine", false);
  };


  /** Scene 2 state: full street, both boys, the bike parked. */
  const toScene2 = (paintDone: boolean) => {
    common();
    useExperience.getState().setPoster(false);
    if (paintDone) piece.current?.complete();
    fog.d = 0.021;
    applyFog();
    neon.current = 1;
    wash.current = 1;
    dressPainter(b1.current, "r", -5.9);
    dressPainter(b2.current, "p", 3.7);
    Object.assign(rig, { px: -3.3, py: 2.7, pz: 14.5, tx: -2.5, ty: 1.9, tz: 0 });
    sound.want("ambience", true);
    sound.want("music", true);
    sound.setLevel("music", 1);
  };

  /** The landing: the reveal set, the Bullet parked before the mural, both boys on it. */
  const toLanding = (kill = true) => {
    // the home page is the illustrated poster: it takes over the moment the smoke fills the
    // lens (or straight away on a skip), so the 3D reveal set is never seen
    useExperience.getState().setPoster(true);
    if (kill) killAll();
    common();
    piece.current?.complete();
    showSet(street.current, false);
    showSet(reveal.current, true);
    placeBike("reveal");
    bike.current?.setHeadlight(1);
    bike.current?.setTail(true);
    bike.current?.setIgnition(true);
    for (const r of [b1, b2]) if (r.current) r.current.root.visible = false;
    ridersAt("back");
    fog.d = 0.012;
    applyFog();
    const o = REVEAL_ORIGIN;
    Object.assign(rig, { px: o.x, py: o.y + 7.2, pz: o.z + 46, tx: o.x, ty: o.y + MURAL.cy - 0.6, tz: o.z });
    Object.assign(veilState, { cover: 0, dissolve: 0 });
    applyVeil();
  };

  /* -------------------------- acting helpers -------------------------- */

  const T = (who: 1 | 2) => (who === 1 ? t1 : t2);
  const P = (who: 1 | 2) => (who === 1 ? b1.current! : b2.current!);
  const REACH = 0.52;

  /** Paint part of a region: the nozzle zig-zags through it while the body side-steps along. */
  const paint = (tl: gsap.core.Timeline, at: number, who: 1 | 2, r: Rect, from: number, to: number, dur: number) => {
    const tg = T(who);
    const prog = { p: from };
    const xAt = (p: number) => r.x0 + p * (r.x1 - r.x0);
    tl.call(
      () => {
        tg.region = r;
        tg.on = true;
        P(who).setWalk(0.22);
        sound.want("spray", true);
      },
      [],
      at,
    );
    tl.fromTo(
      prog,
      { p: from },
      {
        p: to,
        duration: dur,
        ease: "none",
        immediateRender: false,
        onUpdate: () => {
          const x = xAt(prog.p);
          const zig = Math.sin(prog.p * r.cols * Math.PI * 2 * 1.7);
          tg.x = x;
          tg.y = (r.y0 + r.y1) / 2 + zig * (r.y1 - r.y0) * 0.44;
          piece.current?.fillTo(r, x - 0.32);
        },
      },
      at,
    );
    tl.to(P(who).root.position, { x: xAt(to) - REACH, duration: dur, ease: "none" }, at);
    tl.call(
      () => {
        tg.on = false;
        P(who).setWalk(0);
        if (to >= 0.999) piece.current?.fillTo(r, r.x1 + 1);
        if (!t1.on && !t2.on) sound.want("spray", false);
      },
      [],
      at + dur,
    );
  };

  const walk = (tl: gsap.core.Timeline, at: number, who: 1 | 2, to: { x?: V; z?: V }, dur: number) => {
    tl.call(() => P(who).setWalk(0.9), [], at);
    tl.to(P(who).root.position, { ...to, duration: dur, ease: "power1.inOut" }, at);
    tl.call(() => P(who).setWalk(0), [], at + dur);
  };

  const armTo = (tl: gsap.core.Timeline, at: number, who: 1 | 2, rad: number, dur = 0.4) => {
    const a = { v: 0 };
    let from = 0;
    tl.fromTo(
      a,
      { v: 0 },
      {
        v: 1,
        duration: dur,
        ease: "power2.inOut",
        immediateRender: false,
        onStart: () => {
          from = P(who).armAngle();
        },
        onUpdate: () => P(who).setArmAngle(from + (rad - from) * a.v),
      },
      at,
    );
  };

  const shakeCan = (tl: gsap.core.Timeline, at: number, who: 1 | 2, dur: number) => {
    armTo(tl, at, who, -0.95, 0.25);
    tl.call(
      () => {
        P(who).setShake(1);
        sound.rattle(dur, 0.45);
      },
      [],
      at + 0.2,
    );
    tl.call(() => P(who).setShake(0), [], at + 0.2 + dur);
  };

  const bend = (tl: gsap.core.Timeline, at: number, who: 1 | 2, dur: number, swapTo?: ArtName) => {
    const b = { v: 0 };
    armTo(tl, at, who, -2.2, 0.3);
    tl.fromTo(b, { v: 0 }, { v: 1, duration: dur * 0.45, ease: "power2.in", immediateRender: false, onUpdate: () => P(who).setBend(b.v) }, at);
    if (swapTo) tl.call(() => P(who).setArm(swapTo), [], at + dur * 0.5);
    tl.fromTo(b, { v: 1 }, { v: 0, duration: dur * 0.45, ease: "power2.out", immediateRender: false, onUpdate: () => P(who).setBend(b.v) }, at + dur * 0.55);
  };

  const look = (tl: gsap.core.Timeline, at: number, who: 1 | 2, a: ArtName, mirror = false, fade = 0.25) => {
    tl.call(() => P(who).setHead(a, fade, mirror), [], at);
  };

  /** camera move — values may be functions, evaluated when the move starts */
  const cam = (tl: gsap.core.Timeline, at: number, p: [V, V, V], l: [V, V, V], dur: number, ease = "sine.inOut", extra: Partial<Record<keyof Rig, V>> = {}) => {
    tl.to(rig, { px: p[0], py: p[1], pz: p[2], tx: l[0], ty: l[1], tz: l[2], duration: dur, ease, ...extra }, at);
  };

  /* ---------------------- OPENING: straight into scene 2 ---------------------- */

  /** The film opens on the whole street: TECHNOVATE already up, both boys painting the rest. */
  const toOpening = () => {
    toScene2(false);
    const p = piece.current;
    if (p) {
      p.reset();
      p.fillTo(p.regions.technovate, p.regions.technovate.x1);
    }
    Object.assign(veilState, { cover: 0, dissolve: 0 });
    applyVeil();
  };

  /* ---------------------- LOOP: scene 2 until scroll ---------------------- */
  /*
   * The idle film: one 40 s camera move along a half-circle in front of the
   * wall, always travelling LEFT → RIGHT — from the parked Bullet on the far
   * left, round past Boy 1, across the TECHNOVATE lettering, past Boy 2, to the
   * far right. The camera never moves back the other way: at the end of the
   * arc the picture dips to black for a moment and the arc starts again on the
   * left.
   *
   * Shots are "framings" taken from the arc: the camera keeps travelling while
   * the lens (look target, focal length, height, depth of field) picks out the
   * subject — long-lens close-ups for faces and hands, wide lenses for the
   * wall. Each framing is timed to what that boy is doing as the arc passes him.
   *
   *   0.0 Royal Enfield detail          20.0 tracking across TECHNOVATE
   *   4.0 wide establishing             25.0 both boys, two-shot
   *   9.0 Boy 1's face, looking over    29.0 Boy 2's hand on the can, spraying
   *  12.5 Boy 1's hand on the can       33.0 Boy 2's face, looking over
   *  16.5 low angle: Boy 1 picks a can  36.5 wide: Boy 2 steps back to inspect
   */

  const ARC = { cx: -1.5, cz: 0.9, r: 10.2, a0: 155, a1: 25, len: 40 };
  const arc = useRef({ a: ARC.a0, y: 2.4 }).current;
  /** picture exposure, dipped to black where the arc restarts on the left */
  const dip = useRef({ e: 1.08 }).current;
  const placeOnArc = () => {
    const t = (arc.a * Math.PI) / 180;
    rig.px = ARC.cx + Math.cos(t) * ARC.r; // a0 (left) → a1 (right): x only ever increases
    rig.pz = ARC.cz + Math.sin(t) * ARC.r;
    rig.py = arc.y;
  };

  type Framing = { l: [V, V, V]; fov: number; dof: number; y: number };
  /** pick out a subject from the moving arc: glide the lens onto it, then let the look target drift */
  const framing = (tl: gsap.core.Timeline, at: number, dur: number, f: Framing, drift?: [V, V, V], glide = 1.3) => {
    tl.to(rig, { tx: f.l[0], ty: f.l[1], tz: f.l[2], fov: f.fov, dof: f.dof, widen: f.fov >= 40 ? 1 : 0.35, duration: glide, ease: "power2.inOut" }, at);
    tl.to(arc, { y: f.y, duration: glide, ease: "power2.inOut" }, at);
    if (drift) tl.to(rig, { tx: drift[0], ty: drift[1], tz: drift[2], duration: dur - glide, ease: "sine.inOut" }, at + glide);
  };

  const startLoop = () => {
    loop.current?.kill();
    const R = piece.current!.regions;
    const L = gsap.timeline({ repeat: -1 });
    const reduced = useExperience.getState().reducedMotion;
    // the arc never steps back along the view line on tall screens (it would leave its path)
    if (!reduced) rig.pull = 0;

    /* ---------- the boys (independent jobs, never in sync) ---------- */
    // Boy 1 (left)
    walk(L, 0, 1, { x: R.marksL.x0 - REACH + 0.2, z: WALL_Z }, 0.5);
    paint(L, 0.6, 1, R.marksL, 0, 1, 2.6);
    shakeCan(L, 3.4, 1, 0.6);
    walk(L, 4.3, 1, { x: R.year.x0 - REACH, z: WALL_Z }, 0.6);
    paint(L, 5.0, 1, R.year, 0, 1, 3.0);
    armTo(L, 8.1, 1, -2.0, 0.4);
    walk(L, 8.2, 1, { z: 1.7 }, 0.5); // steps back…
    look(L, 8.7, 1, "r_headTurn", true); // …and looks over at his friend (face close-up)
    look(L, 12.0, 1, "r_headBack");
    walk(L, 12.0, 1, { x: R.strip.x0 - REACH, z: WALL_Z }, 0.6);
    paint(L, 12.7, 1, R.strip, 0, 1, 3.4); // hand close-up
    armTo(L, 16.2, 1, -2.1, 0.4);
    bend(L, 16.5, 1, 1.4, "r_armPaper"); // low angle: picks up a can
    shakeCan(L, 18.1, 1, 0.8);
    walk(L, 19.4, 1, { x: R.marksL.x0 - REACH + 0.4, z: WALL_Z }, 0.6);
    paint(L, 20.1, 1, R.marksL, 0, 1, 2.6);
    armTo(L, 22.9, 1, -2.0, 0.4);
    look(L, 25.3, 1, "r_headTurn", true); // two-shot: they look at each other
    look(L, 26.5, 1, "r_headBack");
    walk(L, 26.7, 1, { x: R.year.x0 - REACH, z: WALL_Z }, 0.6);
    paint(L, 27.4, 1, R.year, 0, 1, 2.8);
    armTo(L, 30.3, 1, -2.0, 0.4);
    L.call(() => P(1).setArm("r_armOrchid"), [], 30.5);
    walk(L, 30.9, 1, { x: R.strip.x0 - REACH, z: WALL_Z }, 0.6);
    paint(L, 31.6, 1, R.strip, 0, 0.6, 2.2);
    shakeCan(L, 34.0, 1, 0.6);
    paint(L, 34.9, 1, R.strip, 0.6, 1, 1.6);
    armTo(L, 36.7, 1, -2.0, 0.4);
    walk(L, 37.0, 1, { z: 1.6 }, 0.6); // steps back to look at the piece
    walk(L, 38.9, 1, { z: WALL_Z }, 0.5);

    // Boy 2 (right)
    walk(L, 0, 2, { x: R.eight.x0 - REACH, z: WALL_Z }, 0.5);
    paint(L, 0.5, 2, R.eight, 0, 1, 3.0);
    armTo(L, 3.7, 2, -2.0, 0.4);
    walk(L, 3.7, 2, { x: () => P(2).root.position.x - 0.7, z: 1.5 }, 0.6);
    bend(L, 4.5, 2, 1.2, "p_armOrchid"); // changes colour
    walk(L, 5.8, 2, { x: R.marksR.x0 - REACH, z: WALL_Z }, 0.6);
    paint(L, 6.4, 2, R.marksR, 0, 0.6, 2.6);
    shakeCan(L, 9.2, 2, 0.7);
    paint(L, 10.2, 2, R.marksTop, 0, 1, 2.4); // the higher section
    armTo(L, 12.8, 2, -2.0, 0.4);
    walk(L, 13.0, 2, { x: R.eight.x0 - REACH, z: WALL_Z }, 0.5);
    paint(L, 13.6, 2, R.eight, 0.2, 0.8, 2.2);
    armTo(L, 16.0, 2, -2.0, 0.4);
    walk(L, 16.2, 2, { z: 1.4 }, 0.5);
    look(L, 17.2, 2, "p_headTurn", false);
    look(L, 18.2, 2, "p_headBack");
    walk(L, 18.4, 2, { x: R.marksR.x0 - REACH + 1.2, z: WALL_Z }, 0.5);
    paint(L, 19.0, 2, R.marksR, 0.6, 1, 2.0);
    shakeCan(L, 21.2, 2, 0.6);
    bend(L, 22.0, 2, 1.2, "p_armAcid");
    walk(L, 23.4, 2, { x: R.marksTop.x0 + 1.4, z: WALL_Z }, 0.5);
    paint(L, 24.0, 2, R.marksTop, 0.4, 1, 1.4);
    look(L, 25.6, 2, "p_headTurn", false); // two-shot: they look at each other
    look(L, 26.6, 2, "p_headBack");
    walk(L, 27.0, 2, { x: R.marksR.x0 - REACH, z: WALL_Z }, 0.6);
    paint(L, 28.8, 2, R.marksR, 0, 1, 3.6); // hand close-up
    armTo(L, 32.5, 2, -2.0, 0.4);
    walk(L, 32.6, 2, { z: 1.5 }, 0.5);
    look(L, 33.2, 2, "p_headTurn", false); // face close-up
    look(L, 36.2, 2, "p_headBack");
    walk(L, 36.4, 2, { x: () => P(2).root.position.x - 0.6, z: 1.9 }, 0.8); // steps back to inspect (wide)
    walk(L, 38.6, 2, { z: WALL_Z }, 0.5);
    shakeCan(L, 39.1, 2, 0.5);

    /* ---------- the camera ---------- */
    const h1 = () => P(1).headPoint();
    const h2 = () => P(2).headPoint();
    const x1 = () => P(1).root.position.x;
    const x2 = () => P(2).root.position.x;
    const mid = () => (x1() + x2()) / 2;
    const TR = R.technovate;
    const ty = (TR.y0 + TR.y1) / 2;
    const yr = (R.year.y0 + R.year.y1) / 2;
    const ys = (R.strip.y0 + R.strip.y1) / 2;
    const ym = (R.marksR.y0 + R.marksR.y1) / 2;

    if (reduced) {
      // reduced motion: a slow, steady two-shot, no arc
      L.to(rig, { px: -3.3, py: 2.7, pz: 14.5, tx: -1.5, ty: 1.9, tz: 0, fov: FOV, dof: 0, duration: 2, ease: "sine.inOut" }, 0);
      L.to(rig, { px: -2.9, py: 2.6, pz: 13.2, duration: 18, ease: "sine.inOut" }, 2);
      L.to(rig, { px: -3.3, py: 2.7, pz: 14.5, duration: 20, ease: "sine.inOut" }, 20);
    } else {
      // the travel: one continuous left → right move along the half-circle
      L.fromTo(arc, { a: ARC.a0 }, { a: ARC.a1, duration: ARC.len, ease: "none", immediateRender: false, onUpdate: placeOnArc }, 0);
      // a short dip to black hides the jump from the right end back to the left
      const exposure = () => (gl.toneMappingExposure = dip.e);
      L.fromTo(dip, { e: 0 }, { e: 1.08, duration: 0.7, ease: "power1.out", immediateRender: false, onUpdate: exposure }, 0);
      L.fromTo(dip, { e: 1.08 }, { e: 0, duration: 0.6, ease: "power1.in", immediateRender: false, onUpdate: exposure }, ARC.len - 0.6);

      framing(L, 0, 4.0, { l: [-8.1, 0.85, 4.25], fov: 22, dof: 0.5, y: 1.1 }, [-8.3, 0.95, 4.1], 0.6); // the Bullet
      framing(L, 4.0, 5.0, { l: [-2.4, 2.0, 0], fov: 50, dof: 0, y: 2.7 }, [-1.6, 2.0, 0]); // wide establishing
      framing(L, 9.0, 3.5, { l: [() => h1().x, () => h1().y, () => h1().z], fov: 6, dof: 0.6, y: 2.2 }); // Boy 1's face
      framing(L, 12.5, 4.0, { l: [() => x1() + 0.75, ys, 0.4], fov: 8, dof: 0.5, y: 2.0 }, [() => x1() + 1.6, ys, 0.4]); // Boy 1's hand + can
      framing(L, 16.5, 3.5, { l: [() => x1(), 0.75, 1.0], fov: 17, dof: 0.35, y: 0.4 }); // low: picking up a can
      framing(L, 20.0, 5.0, { l: [TR.x0 + 1.2, ty, 0], fov: 22, dof: 0, y: 2.3 }, [TR.x1 - 1.2, ty, 0]); // across TECHNOVATE
      framing(L, 25.0, 4.0, { l: [mid, 1.85, 0.8], fov: 46, dof: 0, y: 2.4 }); // both boys
      framing(L, 29.0, 4.0, { l: [() => x2() + 0.75, ym, 0.4], fov: 8, dof: 0.5, y: 2.1 }, [() => x2() + 1.7, ym, 0.4]); // Boy 2's hand + can
      framing(L, 33.0, 3.5, { l: [() => h2().x, () => h2().y, () => h2().z], fov: 6, dof: 0.6, y: 2.2 }); // Boy 2's face
      framing(L, 36.5, 3.5, { l: [0.2, 2.1, 0], fov: 52, dof: 0, y: 2.6 }); // wide: stepping back
      void yr;
    }
    L.to({}, { duration: 0.01 }, ARC.len - 0.01);

    loop.current = L;
    setDev(L);
    useExperience.getState().setAwaitScroll(true);
  };

  /* ---------------------- TIMELINE B: scenes 3–8 ---------------------- */

  const buildB = () => {
    const tl = gsap.timeline({ paused: true });
    const cue = useExperience.getState().cue;
    const v = van.current!;
    const bk = bike.current!;
    const root = bikeRoot.current!;
    const B = () => root.position;
    const outletRel = () => bk.outlet().pos.sub(root.position);
    const p1 = P(1);
    const p2 = P(2);
    const cn = can.current!;

    /* SCENE 3 — shot 1: a distant siren; they keep painting a beat */
    tl.call(
      () => {
        sound.setLevel("music", 0.35);
        sound.want("siren", true);
        sound.setLevel("siren", 0.12);
      },
      [],
      0,
    );
    tl.fromTo(v.root.position, { x: 70 }, { x: 30, duration: 5, ease: "power1.out", immediateRender: false }, 0);
    cam(tl, 0, [-0.9, 2.45, 12.2], [-1.0, 1.95, 0], 1.6);
    tl.call(() => loop.current?.pause(), [], 1.6);

    /* shot 2: red/blue creeps into the wet pavement, then the wall */
    cam(tl, 1.6, [1.1, 0.62, 6.0], [0.4, 0.02, 3.0], 1.1, "power2.inOut");
    tl.to(strobe, { current: 0.35, duration: 2.4, ease: "power1.in" }, 1.8);
    tl.call(() => sound.setLevel("siren", 0.28), [], 2.4);
    cam(tl, 2.9, [1.1, 1.6, 6.6], [0.2, 2.0, 0], 1.2, "sine.inOut");

    /* shot 3: Boy 2 notices — stops spraying, hand slowly down, turns to the street */
    cam(tl, 4.2, [() => p2.root.position.x + 0.9, 2.15, 3.0], [() => p2.root.position.x - 0.1, 2.0, 0.6], 0.9, "power2.inOut");
    tl.call(
      () => {
        t2.on = false;
        if (!t1.on) sound.want("spray", false);
      },
      [],
      4.4,
    );
    armTo(tl, 4.5, 2, -2.3, 1.3);
    look(tl, 5.0, 2, "p_headTurn", true, 0.45);

    /* shot 4: Boy 1 sees him, turns; they share a worried look */
    cam(tl, 5.8, [() => (p1.root.position.x + p2.root.position.x) / 2, 2.0, 12.5], [() => (p1.root.position.x + p2.root.position.x) / 2, 1.85, 0.6], 0.9, "power2.inOut");
    tl.call(
      () => {
        t1.on = false;
        sound.want("spray", false);
      },
      [],
      5.95,
    );
    armTo(tl, 6.0, 1, -2.2, 0.8);
    look(tl, 6.2, 1, "r_headTurnWorried", true, 0.3);
    look(tl, 6.65, 2, "p_headTurnWorried", false, 0.3);
    tl.to(strobe, { current: 0.6, duration: 1.2 }, 6.0);
    tl.call(() => sound.setLevel("siren", 0.5), [], 6.4);
    // the worried look: a single distant yelp as the patrol car turns in
    tl.call(() => sound.whoop(0.16, 1), [], 6.3);

    /* shot 5: they turn to the street — extreme close-ups, calm to panic */
    tl.call(
      () => {
        for (const w of [1, 2] as const) {
          const p = P(w);
          p.setBody(w === 1 ? "r_bodyFront" : "p_bodyFront");
          p.setArm(null);
          p.setHead(w === 1 ? "r_headFront" : "p_headFront", 0.15);
        }
      },
      [],
      7.4,
    );
    const face = (p: PuppetHandle) => p.headPoint();
    const placeBust = (c: CutoutHandle | null, p: PuppetHandle) => {
      if (!c) return;
      const h = face(p);
      c.root.position.set(h.x, h.y - 0.39, h.z + 0.07);
      c.root.visible = true;
    };
    cam(tl, 7.6, [() => face(p1).x + 0.05, () => face(p1).y + 0.02, () => face(p1).z + 0.72], [() => face(p1).x, () => face(p1).y, () => face(p1).z], 0.85, "power3.out");
    tl.call(
      () => {
        placeBust(bustR.current, p1);
        bustR.current?.setArt("r_bustCalm");
        p1.showHead(false);
      },
      [],
      7.85,
    );
    tl.call(
      () => {
        bustR.current?.setArt("r_bustPanic");
        sound.setLevel("siren", 0.85);
        // the police are right there: horn yelp + a hit on the panic face
        sound.stinger(0.6);
        sound.whoop(0.38, 2);
      },
      [],
      8.25,
    );
    tl.to(strobe, { current: 0.9, duration: 0.6 }, 8.2);
    tl.call(
      () => {
        placeBust(bustP.current, p2);
        bustP.current?.setArt("p_bustPanic");
        p2.showHead(false);
        sound.slap(0.4);
      },
      [],
      8.62,
    );
    cam(tl, 8.62, [() => face(p2).x - 0.06, () => face(p2).y + 0.01, () => face(p2).z + 0.7], [() => face(p2).x, () => face(p2).y, () => face(p2).z], 0.38, "power3.inOut");
    tl.to(rig, { shake: 0.6, duration: 0.2 }, 8.6);
    tl.to(rig, { shake: 0, duration: 0.6 }, 9.2);

    /* SCENE 4 — the can drops; one look at the Bullet; run */
    cam(tl, 9.35, [() => p2.root.position.x + 1.2, 1.4, 4.2], [() => p2.root.position.x - 0.4, 0.6, 1.2], 0.6, "power2.out");
    tl.call(
      () => {
        if (bustR.current) bustR.current.root.visible = false;
        if (bustP.current) bustP.current.root.visible = false;
        p1.showHead(true);
        p2.showHead(true);
        p1.setHead("r_headFrontPanic", 0.1);
        p2.setHead("p_headFrontPanic", 0.1);
        const n = p2.headPoint();
        cn.position.set(n.x + 0.35, 1.2, n.z + 0.15);
        cn.rotation.set(0.2, 0, 0.3);
        cn.visible = true;
      },
      [],
      9.55,
    );
    tl.to(cn.position, { y: 0.19, duration: 0.42, ease: "power2.in" }, 9.6);
    tl.call(() => sound.clink(0.5), [], 10.02);
    tl.to(cn.rotation, { z: Math.PI / 2, x: 0, duration: 0.25 }, 9.85);
    tl.to(cn.position, { z: 2.55, x: () => cn.position.x - 0.5, duration: 1.6, ease: "power2.out" }, 10.05);
    tl.to(cn.rotation, { y: -7, duration: 1.6, ease: "power2.out" }, 10.05);
    look(tl, 9.9, 1, "r_headTurnWorried", false, 0.2);

    tl.call(
      () => {
        run.current.on = true;
        for (const w of [1, 2] as const) {
          const p = P(w);
          p.showHead(false);
          p.setArm(null);
          p.setBody(w === 1 ? "r_run0" : "p_run0");
        }
      },
      [],
      10.3,
    );
    tl.to(p1.root.position, { x: BIKE0.x + 0.7, z: 3.05, y: 0, duration: 2.2, ease: "power1.in" }, 10.3);
    tl.to(p2.root.position, { x: BIKE0.x + 1.6, z: 3.45, y: 0, duration: 2.45, ease: "power1.in" }, 10.3);
    tl.to(rig, { run: 1, duration: 0.5, ease: "power2.inOut" }, 10.3);
    tl.to(strobe, { current: 1, duration: 1.0 }, 10.3);
    tl.call(() => cue({ strobe: true }), [], 10.5);
    tl.to(v.root.position, { x: 12, duration: 6.5, ease: "power1.inOut" }, 10.5);

    /* they reach the Bullet and climb on */
    tl.to(rig, { run: 0, duration: 0.7, ease: "power2.inOut" }, 12.55);
    cam(tl, 12.55, [BIKE0.x + 3.4, 1.65, BIKE0.z + 4.4], [BIKE0.x + 0.2, 1.05, BIKE0.z], 0.7, "power2.inOut");
    tl.call(
      () => {
        run.current.on = false;
        ridersAt("side");
        riders.current?.setOpacity(0);
      },
      [],
      12.7,
    );
    const fade = { v: 0 };
    tl.fromTo(
      fade,
      { v: 0 },
      {
        v: 1,
        duration: 0.3,
        immediateRender: false,
        onUpdate: () => {
          riders.current?.setOpacity(fade.v);
          p1.setOpacity(1 - fade.v);
          p2.setOpacity(1 - fade.v);
        },
      },
      12.72,
    );
    tl.call(
      () => {
        p1.root.visible = false;
        p2.root.visible = false;
      },
      [],
      13.05,
    );

    /* SCENE 5 — A: the hand grabs the grip */
    const at = (name: BikePoint) => bk.point(name);
    const off = (name: BikePoint, d: [number, number, number]): [V, V, V] => [() => at(name).x + d[0], () => at(name).y + d[1], () => at(name).z + d[2]];
    cam(tl, 13.3, off("grip", [0.28, 0.2, -0.62]), off("grip", [0, 0, 0]), 0.45, "power2.out");
    tl.call(
      () => {
        const h = hand.current!;
        const g = at("grip");
        h.setArt("handOpen");
        h.root.position.set(g.x + 0.32, g.y - 0.13, g.z - 0.08);
        h.root.visible = true;
        sound.whoosh(0.15);
      },
      [],
      13.45,
    );
    tl.to(hand.current!.root.position, { x: () => at("grip").x + 0.06, duration: 0.35, ease: "power2.out" }, 13.5);
    tl.call(() => hand.current?.setArt("handGrip"), [], 13.85);

    /* B: ignition — key turns, needle sweeps, neutral lamp */
    cam(tl, 14.1, off("key", [0.24, 0.2, 0.06]), off("key", [-0.04, 0, 0]), 0.4, "power2.out");
    tl.call(
      () => {
        if (hand.current) hand.current.root.visible = false;
        bk.setIgnition(true);
        sound.ignition(0.45);
      },
      [],
      14.4,
    );

    /* C: the headlamp catches */
    cam(tl, 14.9, off("lamp", [-0.62, 0.06, 0.2]), off("lamp", [0, 0, 0]), 0.4, "power2.out");
    tl.call(
      () => {
        bk.setHeadlight(1);
        sound.clunk(0.2);
      },
      [],
      15.15,
    );

    /* D: rear tyre and shocks as the engine fires */
    cam(tl, 15.7, off("rearWheel", [0.42, 0.12, 0.85]), off("rearWheel", [0, 0.12, 0]), 0.45, "power2.out");
    tl.call(() => sound.starter(0.45, 0.4), [], 15.85);
    tl.call(
      () => {
        sound.want("engine", true);
        sound.rev(80, 0.35);
        bk.setVibration(1);
        bk.setTail(true);
        smoke.current?.setEmit(0.18);
        sound.setLevel("siren", 1);
      },
      [],
      16.3,
    );
    tl.call(() => smoke.current?.setEmit(0.03), [], 16.9);

    /* E: side-on — both on the Bullet, engine idling, lights growing behind */
    cam(tl, 16.7, [() => B().x, 1.25, () => B().z + 5.4], [() => B().x, 1.0, () => B().z], 0.6, "power2.inOut");

    /* SCENE 6 — foreground bike, wet road, the van behind; launch */
    cam(tl, 17.9, [() => B().x - 2.6, 1.05, () => B().z + 4.7], [() => B().x + 5.2, 1.2, () => B().z + 0.4], 0.6, "power2.inOut", { fov: 50 });
    tl.call(
      () => {
        sound.rev(135, 1.6);
        sound.screech(0.28);
        cue({ speed: 0.45 });
        Object.assign(rig, { ox: 3.2, oy: 1.05, oz: 1.8, lx: -2.2, ly: 0.9, lz: 0 });
      },
      [],
      18.6,
    );
    tl.to(root.position, { x: BIKE0.x - 18, duration: 3.0, ease: "power2.in" }, 18.6);
    tl.to(v.root.position, { x: BIKE0.x - 4, z: 4.6, duration: 3.0, ease: "power1.in" }, 18.9);
    // pan with it, then hook on behind at the rear-side as it pulls away
    tl.to(rig, { bike: 1, fov: 44, duration: 1.6, ease: "power2.inOut" }, 19.0);
    tl.call(() => ridersAt("back"), [], 19.8);

    /* SCENE 7 — along the bike to the silencer; smoke */
    tl.to(root.position, { x: BIKE0.x - 62, duration: 4.4, ease: "none" }, 21.6);
    tl.to(
      rig,
      {
        ox: () => outletRel().x + 0.85,
        oy: () => outletRel().y + 0.12,
        oz: () => outletRel().z - 0.5,
        lx: () => outletRel().x - 0.45,
        ly: () => outletRel().y - 0.03,
        lz: () => outletRel().z + 0.05,
        duration: 2.0,
        ease: "power2.inOut",
      },
      21.6,
    );
    tl.call(
      () => {
        sound.rev(150, 1.2);
        sound.setLevel("engine", 1.4);
        cue({ speed: 0 });
      },
      [],
      22.2,
    );
    const emit = { e: 0.04 };
    tl.fromTo(emit, { e: 0.04 }, { e: 1, duration: 1.2, ease: "power1.in", immediateRender: false, onUpdate: () => smoke.current?.setEmit(emit.e) }, 22.6);
    tl.to(rig, { ox: () => outletRel().x + 0.42, oy: () => outletRel().y + 0.06, oz: () => outletRel().z - 0.24, fov: 34, duration: 1.0, ease: "power2.in" }, 23.6);
    tl.call(() => sound.riser(1.5, 0.35), [], 23.4);
    tl.fromTo(veilState, { cover: 0 }, { cover: 1, duration: 1.1, ease: "power2.in", immediateRender: false, onUpdate: applyVeil }, 23.9);

    /* SCENE 8 — the reveal */
    const o = REVEAL_ORIGIN;
    tl.call(
      () => {
        toLanding(false);
        Object.assign(veilState, { cover: 1, dissolve: 0 });
        applyVeil();
        Object.assign(rig, { px: o.x + 0.3, py: o.y + 2.6, pz: o.z + 17, tx: o.x, ty: o.y + 4.6, tz: o.z });
        sound.want("engine", true);
        sound.setLevel("engine", 0.45);
        sound.drop(0.85);
        sound.want("siren", false);
        sound.setLevel("music", 1);
      },
      [],
      25.05,
    );
    // the smoke stays closed until the poster (the home page) has faded in over it
    tl.fromTo(veilState, { dissolve: 0 }, { dissolve: 1, duration: 3.0, ease: "power1.inOut", immediateRender: false, onUpdate: applyVeil }, 26.6);
    cam(tl, 25.2, [o.x, o.y + 7.2, o.z + 46], [o.x, o.y + MURAL.cy - 0.6, o.z], 4.8, "power2.out");
    tl.call(() => useExperience.getState().setPhase("site"), [], 26.6);
    tl.call(
      () => {
        Object.assign(veilState, { cover: 0, dissolve: 0 });
        applyVeil();
        sound.want("engine", false);
      },
      [],
      30.2,
    );
    return tl;
  };

  /* -------------------------- wiring -------------------------- */

  // initial state when the canvas comes up
  useEffect(() => {
    if (!art) return;
    if (useExperience.getState().phase === "site") toLanding();
    else toOpening();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [art]);

  // the film starts when the title card hands over (once per mount)
  useEffect(() => {
    if (phase !== "intro" || !art || !piece.current || started.current) return;
    started.current = true;
    toOpening();
    sound.want("ambience", true);
    startLoop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, art]);

  // returning visitors (intro remembered as skipped) go straight to "site": land on the reveal
  useEffect(() => {
    if (phase !== "site" || !art || started.current) return;
    started.current = true;
    toLanding();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, art]);

  // replay from the landing → back to the two boys painting, waiting for a scroll
  useEffect(() => {
    if (replayToken === 0 || !art) return;
    started.current = true;
    killAll();
    toScene2(true);
    startLoop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [replayToken]);

  // the visitor scrolls → the police arrive
  useEffect(() => {
    if (advanceToken === 0 || !art) return;
    tlA.current?.kill();
    tlA.current = null;
    // hand the camera over: stop the idle coverage's moves (the boys keep painting until
    // timeline B pauses them), ease the lens back to normal while B's first move glides in
    gsap.killTweensOf(rig, "px,py,pz,tx,ty,tz,fov,dof,widen");
    gsap.killTweensOf([arc, dip]); // stop the arc travel and any dip; the boys keep going until B pauses them
    dip.e = 1.08;
    gl.toneMappingExposure = 1.08;
    gsap.to(rig, { fov: FOV, dof: 0, widen: 0, pull: 1, duration: 1.4, ease: "power2.inOut" });
    tlB.current?.kill();
    tlB.current = buildB();
    tlB.current.play(0);
    setDev(tlB.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [advanceToken]);

  useEffect(() => {
    if (skipToken === 0) return;
    started.current = true;
    toLanding();
    useExperience.getState().setAwaitScroll(false);
    useExperience.getState().setPhase("site");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [skipToken]);

  useEffect(() => () => killAll(), []); // eslint-disable-line react-hooks/exhaustive-deps

  /* -------------------------- per frame -------------------------- */

  const tmp = useMemo(() => new THREE.Vector3(), []);
  const toCam = useMemo(() => new THREE.Vector3(), []);
  const colors = useMemo(() => new Map<string, THREE.Color>(), []);

  useFrame((state, dtRaw) => {
    const dt = Math.min(dtRaw, 0.05);
    const t = state.clock.elapsedTime;

    // live painting: aim the arm, lay paint, run drips
    for (const w of [1, 2] as const) {
      const tg = T(w);
      const p = w === 1 ? b1.current : b2.current;
      if (!tg.on || !p || !tg.region) continue;
      tmp.set(tg.x, tg.y, 0.04);
      p.aimAt(tmp);
      piece.current?.spray(tg.x, tg.y, 0.3);
      if (Math.random() < dt * 1.3 && tg.y < (tg.region.y0 + tg.region.y1) / 2) piece.current?.drip(tg.x, tg.y - 0.12, tg.region.color);
    }

    // the run: stride → pass → stride → pass; a footstep and a splash only when a foot lands
    if (run.current.on) {
      run.current.clock += dt;
      if (run.current.clock > 0.085) {
        run.current.clock = 0;
        run.current.frame = (run.current.frame + 1) % 4;
        const f = run.current.frame;
        const pose = f % 2 === 1 ? 2 : f === 0 ? 0 : 1;
        b1.current?.setBody(`r_run${pose}` as ArtName);
        b2.current?.setBody(`p_run${pose}` as ArtName);
        if (pose !== 2) {
          for (const r of [b1, b2]) {
            const g = r.current?.root.position;
            if (g) splash.current?.spawn(tmp.set(g.x - 0.25, 0.02, g.z + 0.05));
          }
          sound.step(0.3);
        }
      }
      // track the trailing runner (Boy 2): he crosses the whole street; Boy 1 is ahead, nearer the Bullet
      runnerX.current = b2.current?.root.position.x ?? 0;
    }

    // the riders card sits on the Bullet, nudged toward the lens so it never sinks into the tank
    const g = bikeRoot.current;
    if (g && riders.current?.root.visible) {
      toCam.copy(state.camera.position).sub(g.position).setY(0);
      if (toCam.lengthSq() > 1e-6) toCam.normalize().multiplyScalar(0.3);
      riders.current.root.position.copy(g.position).add(toCam);
    }

    // wheel speed from real motion
    if (g && dt > 0) {
      bike.current?.setSpeed(g.position.distanceTo(lastBike.current) / dt);
      lastBike.current.copy(g.position);
    }
    const vv = van.current;
    if (vv && dt > 0) {
      vv.setSpeed(vv.root.position.distanceTo(lastVan.current) / dt);
      lastVan.current.copy(vv.root.position);
    }

    // siren light rakes across the cast and the smoke
    const on = strobe.current;
    const ph = (t * 2.4) % 1;
    const red = ph < 0.12 || (ph > 0.2 && ph < 0.32);
    const blue = (ph > 0.5 && ph < 0.62) || (ph > 0.7 && ph < 0.82);
    const col = red ? C.siren : C.strobe;
    const amt = (red || blue ? 0.5 : 0.06) * on;
    b1.current?.setFlash(col, amt);
    b2.current?.setFlash(col, amt);
    riders.current?.setFlash(col, amt, 1);
    bustR.current?.setFlash(col, amt * 0.6, 1);
    bustP.current?.setFlash(col, amt * 0.6, 1);
    smoke.current?.setFlash(col, amt);
    // the van's light bar spills onto the wet road and the wall before the van is in shot
    const sl = sirenLight.current;
    if (sl) {
      const vx = Math.min(van.current?.root.position.x ?? 30, 16);
      sl.position.set(vx, 2.2, 6.4);
      sl.color.set(col);
      sl.intensity = (red || blue ? 260 : 20) * on;
    }
  });

  const jets = useCallback((): Jet[] => {
    const out: Jet[] = [];
    for (const w of [1, 2] as const) {
      const tg = w === 1 ? t1 : t2;
      const p = w === 1 ? b1.current : b2.current;
      if (!tg.on || !p || !tg.region) continue;
      let c = colors.get(tg.region.color);
      if (!c) colors.set(tg.region.color, (c = new THREE.Color(tg.region.color)));
      out.push({ from: p.nozzle(), to: new THREE.Vector3(tg.x, tg.y, 0.05), color: c });
    }
    return out;
  }, [t1, t2, colors]);
  const exhaust = useCallback(() => (bike.current ? bike.current.outlet() : null), []);

  return (
    <>
      <CameraRig rig={rig} bikeRoot={bikeRoot} runnerX={runnerX} />
      {tier !== "low" && !useExperience.getState().reducedMotion && <Focus rig={rig} />}
      <group ref={street}>
        <Wall layout="wide" tier={tier} />
        <LivePiece ref={piece} />
        <StreetDetail neon={neon} wash={wash} />
        {art && (
          <>
            <Puppet ref={b1} textures={art} body="r_bodyBack" head="r_headBack" arm="r_armOrchid" height={CAST_H} shadows={shadows} />
            <Puppet ref={b2} textures={art} body="p_bodyBack" head="p_headBack" arm="p_armAcid" height={CAST_H} phase={1.7} shadows={shadows} />
            <Cutout ref={bustR} textures={art} initial="r_bustCalm" height={BUST_H} shadowWidth={0} breathe={0.004} />
            <Cutout ref={bustP} textures={art} initial="p_bustCalm" height={BUST_H} shadowWidth={0} breathe={0.004} />
          </>
        )}
        <DroppedCan api={can} />
        <Splashes api={splash} />
        <PoliceVan ref={van} strobe={strobe} />
        <pointLight ref={sirenLight} position={[16, 2.2, 6.4]} intensity={0} distance={42} decay={1.1} />
      </group>
      <group ref={reveal}>
        <RevealSet tier={tier} />
      </group>
      {/* the one Bullet — street, chase and reveal */}
      <group ref={bikeRoot} position={BIKE0} rotation={[0, BIKE_YAW, 0]}>
        <BulletRear ref={bike} />
      </group>
      {art && (
        <>
          <Cutout ref={riders} textures={art} initial="ridersSideL" height={CAST_H} shadowWidth={0} breathe={0.003} />
          <Cutout ref={hand} textures={art} initial="handOpen" height={0.3} shadowWidth={0} breathe={0} />
        </>
      )}
      <SprayFX jets={jets} />
      <ExhaustSmoke ref={smoke} source={exhaust} max={tier === "high" ? 200 : 120} />
      <SmokeVeil ref={veil} />
    </>
  );
}

/* ------------------------------------------------------------------ */

/**
 * Warm-up: nothing is drawn until every shader in the film is compiled.
 * Drawing first would compile each new material synchronously on the main
 * thread (seconds each on Windows/ANGLE) and freeze the loader. Hidden
 * objects (reveal set, van, close-up cards…) are briefly made visible so
 * they compile now rather than hitching mid-film. Uses parallel shader
 * compilation (KHR_parallel_shader_compile) where the GPU supports it.
 */
function Ready({ armed, onWarm }: { armed: boolean; onWarm: () => void }) {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);
  const frames = useRef(0);
  useEffect(() => {
    if (!armed) return;
    let alive = true;
    const hidden: THREE.Object3D[] = [];
    scene.traverse((o) => {
      if (!o.visible) {
        hidden.push(o);
        o.visible = true;
      }
    });
    loadLog(`compile start · programs ${gl.info.programs?.length ?? "?"}`);
    const done = () => {
      hidden.forEach((o) => (o.visible = false));
      loadLog(`compile end · programs ${gl.info.programs?.length ?? "?"}`);
      if (process.env.NODE_ENV !== "production") (window as unknown as { __progsAtCompile: string[] }).__progsAtCompile = (gl.info.programs ?? []).map((p) => `${p.name}|${p.cacheKey}`);
      if (alive) onWarm();
    };
    try {
      gl.compileAsync(scene, camera).then(done, done);
    } catch {
      done();
    }
    return () => {
      alive = false;
    };
  }, [gl, scene, camera, armed, onWarm]);
  useFrame(() => {
    if (!armed) return;
    frames.current++;
    if (frames.current <= 4) loadLog(`frame ${frames.current} · programs ${gl.info.programs?.length ?? "?"} · textures ${gl.info.memory.textures}`);
    if (frames.current >= 3 && !useExperience.getState().sceneReady) {
      loadLog("scene ready");
      useExperience.getState().setSceneReady(true);
    }
  });
  return null;
}

function World({ tier, onWarm }: { tier: Tier; onWarm: () => void }) {
  useEffect(() => loadLog("world mounted"), []);
  const shadows = tier === "high";
  const [artReady, setArtReady] = useState(false);
  const fogRef = useRef<THREE.FogExp2>(null);
  const onReady = useCallback(() => setArtReady(true), []);
  return (
    <>
      <color attach="background" args={["#050508"]} />
      <fogExp2 ref={fogRef} attach="fog" args={["#0b0914", 0.02]} />
      {/* night: dim fill so the lamp pool and neon do the work */}
      <hemisphereLight args={["#3b2f86", "#050507", 0.55]} />
      <ambientLight intensity={0.18} color="#9d8cff" />
      <directionalLight position={[-12, 18, 14]} intensity={0.45} color="#7f70e0" />
      <Sky />
      <Skyline />
      <Cables />
      <Ground tier={tier} />
      <Pavement />
      <SidePieces />
      <Neon lights={tier !== "low"} />
      <Lamps shadows={shadows} />
      <Props />
      {tier !== "low" && <Dust count={tier === "high" ? 600 : 260} />}
      <Film tier={tier} onReady={onReady} fogRef={fogRef} />
      <Ready armed={artReady} onWarm={onWarm} />
    </>
  );
}

class GLBoundary extends Component<{ children: ReactNode; onFail: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(err: unknown) {
    console.warn("[technovate] WebGL scene failed, falling back to 2D hero.", err);
    this.props.onFail();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export default function Stage({ tier, active }: { tier: Tier; active: boolean }) {
  const failGL = useExperience((s) => s.failGL);
  const [warm, setWarm] = useState(false);
  const onWarm = useCallback(() => setWarm(true), []);
  // R3F deliberately loses the context when the canvas unmounts (e.g. navigating to /about).
  // Only a loss while this canvas is still mounted and in the document is a real failure.
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);
  const fail = () => {
    if (alive.current) failGL();
  };

  return (
    <GLBoundary onFail={fail}>
      <Canvas
        className="!absolute inset-0"
        frameloop={active && warm ? "always" : "never"}
        dpr={tier === "high" ? [1, 1.75] : [1, 1.25]}
        shadows={false /* real-time shadows cost 4–8 s of shader compile on Windows; contact shadows instead */}
        camera={{ fov: FOV, near: 0.03, far: 420, position: [0, 4, 16] }}
        gl={{ antialias: tier === "high", powerPreference: "high-performance", alpha: false, stencil: false }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.08;
          const el = gl.domElement;
          el.addEventListener("webglcontextlost", (e) => {
            e.preventDefault();
            window.setTimeout(() => {
              if (alive.current && el.isConnected) fail();
            }, 0);
          });
        }}
      >
        <Suspense fallback={null}>
          <World tier={tier} onWarm={onWarm} />
        </Suspense>
      </Canvas>
    </GLBoundary>
  );
}
