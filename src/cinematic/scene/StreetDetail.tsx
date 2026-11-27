"use client";

/**
 * SET DRESSING — the street at midnight.
 *
 *  background  faded and torn paste-up posters, paint splashes and runs,
 *              meter box, conduit, junction box, wires to a utility pole
 *  middle      a focused wall-wash from the overhead streetlight, neon
 *              tubes either side of the piece, paint tins, spray cans
 *  foreground  storm drain and manhole, paper litter, crumpled paper,
 *              a cardboard box, the utility pole, a chain-link fence end
 *
 * Everything is procedural (canvas textures + simple meshes).
 */
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Part } from "../actors/Part";
import { fonts } from "@/lib/graffiti/compositions";
import { C, rng } from "@/lib/palette";

/* ---------------------------- textures ---------------------------- */

function tex(cv: HTMLCanvasElement) {
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const POSTERS: { title: string; sub: string; bg: string; fg: string; accent: string }[] = [
  { title: "CYPHER", sub: "BEATS · BARS · BREAKS", bg: "#e9dfc8", fg: "#15161a", accent: "#d46a2a" },
  { title: "OPEN MIC", sub: "BRING YOUR VERSE", bg: "#2a2b2e", fg: "#f4f2ec", accent: "#b8f03d" },
  { title: "B-BOY JAM", sub: "ALL STYLES", bg: "#d96fe0", fg: "#15161a", accent: "#f4f2ec" },
  { title: "VINYL", sub: "NIGHT SESSION", bg: "#f2c230", fg: "#15161a", accent: "#5b3fe0" },
  { title: "NO BILLS", sub: "POST NO BILLS", bg: "#c9c4b6", fg: "#3a2a20", accent: "#c21a2a" },
  { title: "ROBOTS", sub: "BUILD · BREAK · REPEAT", bg: "#5b3fe0", fg: "#f4f2ec", accent: "#b8f03d" },
];

function posterCanvas(i: number) {
  const P = POSTERS[i % POSTERS.length];
  const cv = document.createElement("canvas");
  cv.width = 256;
  cv.height = 360;
  const c = cv.getContext("2d")!;
  const r = rng(i * 17 + 3);
  // torn silhouette
  c.beginPath();
  c.moveTo(6, 8);
  for (let x = 6; x <= 250; x += 12) c.lineTo(x, 4 + r() * 10);
  for (let y = 8; y <= 352; y += 14) c.lineTo(248 + r() * 6, y);
  for (let x = 250; x >= 6; x -= 12) c.lineTo(x, 350 + r() * 8 - (r() > 0.85 ? 40 : 0));
  for (let y = 352; y >= 8; y -= 14) c.lineTo(2 + r() * 8, y);
  c.closePath();
  c.fillStyle = P.bg;
  c.fill();
  c.save();
  c.clip();
  // halftone block + headline
  c.fillStyle = P.accent;
  c.fillRect(0, 150, 256, 120);
  c.fillStyle = "rgba(0,0,0,0.25)";
  for (let y = 150; y < 270; y += 7) for (let x = (y % 14) / 2; x < 256; x += 7) c.fillRect(x, y, 2.4, 2.4);
  c.fillStyle = P.fg;
  c.font = `64px ${fonts().display}`;
  c.textAlign = "center";
  c.fillText(P.title, 128, 110, 236);
  c.font = `18px ${fonts().display}`;
  c.fillText(P.sub, 128, 310, 230);
  // age: fade, stains, scratches
  c.fillStyle = "rgba(220,210,190,0.25)";
  c.fillRect(0, 0, 256, 360);
  for (let k = 0; k < 14; k++) {
    c.fillStyle = `rgba(40,30,20,${0.08 + r() * 0.12})`;
    c.beginPath();
    c.ellipse(r() * 256, r() * 360, 10 + r() * 40, 6 + r() * 20, r() * 3, 0, Math.PI * 2);
    c.fill();
  }
  c.restore();
  return cv;
}

function splatCanvas(seed: number, color: string) {
  const cv = document.createElement("canvas");
  cv.width = cv.height = 256;
  const c = cv.getContext("2d")!;
  const r = rng(seed);
  c.fillStyle = color;
  c.globalAlpha = 0.85;
  for (let i = 0; i < 14; i++) {
    c.beginPath();
    c.arc(128 + (r() - 0.5) * 90, 110 + (r() - 0.5) * 70, 10 + r() * 34, 0, Math.PI * 2);
    c.fill();
  }
  for (let i = 0; i < 26; i++) {
    c.beginPath();
    c.arc(128 + (r() - 0.5) * 220, 110 + (r() - 0.5) * 180, 1 + r() * 5, 0, Math.PI * 2);
    c.fill();
  }
  // runs
  c.lineCap = "round";
  for (let i = 0; i < 5; i++) {
    const x = 90 + r() * 80;
    c.lineWidth = 3 + r() * 5;
    c.strokeStyle = color;
    c.beginPath();
    c.moveTo(x, 120);
    c.lineTo(x + (r() - 0.5) * 4, 150 + r() * 100);
    c.stroke();
  }
  return cv;
}

function grateCanvas() {
  const cv = document.createElement("canvas");
  cv.width = 128;
  cv.height = 64;
  const c = cv.getContext("2d")!;
  c.fillStyle = "#2a2b2e";
  c.fillRect(0, 0, 128, 64);
  c.fillStyle = "#050507";
  for (let x = 8; x < 124; x += 12) c.fillRect(x, 8, 6, 48);
  c.strokeStyle = "#5a5c61";
  c.lineWidth = 3;
  c.strokeRect(2, 2, 124, 60);
  return cv;
}

/* ---------------------------- pieces ---------------------------- */

function Posters() {
  const items = useMemo(() => {
    const r = rng(8);
    const spots: [number, number][] = [
      [-11.6, 2.2],
      [-10.7, 2.5],
      [-9.9, 1.9],
      [8.6, 2.3],
      [9.5, 2.0],
      [-21, 2.3],
      [-27.5, 2.1],
      [20.5, 2.3],
      [26, 2.0],
      [-44, 2.2],
    ];
    return spots.map(([x, y], i) => ({ x, y, rot: (r() - 0.5) * 0.14, s: 0.85 + r() * 0.4, t: tex(posterCanvas(i)) }));
  }, []);
  return (
    <group>
      {items.map((p, i) => (
        <mesh key={i} position={[p.x, p.y, 0.02 + i * 0.0006]} rotation={[0, 0, p.rot]} scale={p.s}>
          <planeGeometry args={[0.9, 1.26]} />
          <meshStandardMaterial map={p.t} transparent roughness={0.9} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
}

function Splashes() {
  const items = useMemo(() => {
    const r = rng(19);
    const cols = [C.orchid, C.acid, C.violet, C.hazard, C.orchid];
    return Array.from({ length: 14 }, (_, i) => ({
      x: -40 + r() * 70,
      y: 0.6 + r() * 4.5,
      s: 0.6 + r() * 1.2,
      rot: r() * 6,
      t: tex(splatCanvas(i * 7 + 2, cols[i % cols.length])),
    })).filter((p) => p.x < -7.4 || p.x > 7.2 || p.y > 4.6);
  }, []);
  return (
    <group>
      {items.map((p, i) => (
        <mesh key={i} position={[p.x, p.y, 0.022]} rotation={[0, 0, p.rot]} scale={p.s}>
          <planeGeometry args={[1, 1]} />
          <meshStandardMaterial map={p.t} transparent depthWrite={false} roughness={0.6} emissiveMap={p.t} emissive="#ffffff" emissiveIntensity={0.12} />
        </mesh>
      ))}
    </group>
  );
}

/** Meter box, conduit runs and a junction box on the wall. */
function Infrastructure() {
  return (
    <group>
      {/* conduit along the wall */}
      <Part geo={<cylinderGeometry args={[0.035, 0.035, 26, 10]} />} color="#5a5c61" position={[-2, 5.4, 0.12]} rotation={[0, 0, Math.PI / 2]} outline={0.01} />
      <Part geo={<cylinderGeometry args={[0.035, 0.035, 5.3, 10]} />} color="#5a5c61" position={[-11.2, 2.75, 0.12]} outline={0.01} />
      <Part geo={<cylinderGeometry args={[0.03, 0.03, 4.0, 10]} />} color="#4a4c52" position={[7.5, 3.4, 0.12]} outline={0.01} />
      {/* meter box */}
      <group position={[-11.2, 1.65, 0.18]}>
        <Part geo={<boxGeometry args={[0.6, 0.8, 0.22]} />} color="#6a6c70" />
        <Part geo={<circleGeometry args={[0.12, 24]} />} color="#d9d6cc" position={[0, 0.12, 0.112]} outline={0.008} />
        <Part geo={<boxGeometry args={[0.26, 0.06, 0.01]} />} color={C.hazard} position={[0, -0.22, 0.115]} outline={false} />
        <Part geo={<boxGeometry args={[0.14, 0.1, 0.01]} />} color={C.orchid} position={[0.18, -0.06, 0.115]} rotation={[0, 0, 0.2]} outline={false} />
      </group>
      {/* junction box with stickers */}
      <group position={[7.5, 1.35, 0.16]}>
        <Part geo={<boxGeometry args={[0.45, 0.55, 0.18]} />} color="#3a3c42" />
        <Part geo={<boxGeometry args={[0.18, 0.12, 0.01]} />} color={C.acid} position={[-0.08, 0.12, 0.092]} rotation={[0, 0, -0.15]} outline={false} />
        <Part geo={<boxGeometry args={[0.14, 0.14, 0.01]} />} color="#f4f2ec" position={[0.1, -0.1, 0.092]} rotation={[0, 0, 0.3]} outline={false} />
      </group>
    </group>
  );
}

/** Utility pole with crossarm and sagging wires back to the wall — reads in the foreground of wide shots. */
function Pole() {
  const wires = useMemo(() => {
    const ends: [THREE.Vector3, THREE.Vector3][] = [
      [new THREE.Vector3(11.2, 8.6, 5.6), new THREE.Vector3(-2, 6.6, 0.2)],
      [new THREE.Vector3(10.4, 8.6, 5.6), new THREE.Vector3(-8, 7.4, 0.2)],
      [new THREE.Vector3(12.0, 8.6, 5.6), new THREE.Vector3(30, 9.5, 5.4)],
      [new THREE.Vector3(11.2, 8.3, 5.6), new THREE.Vector3(-30, 8.8, 9)],
    ];
    return ends.map(([a, b]) => {
      const m = a.clone().lerp(b, 0.5);
      m.y -= 1.1;
      return new THREE.QuadraticBezierCurve3(a, m, b);
    });
  }, []);
  return (
    <group>
      <Part geo={<cylinderGeometry args={[0.13, 0.17, 9.2, 12]} />} color="#2a2420" position={[11.2, 4.6, 5.6]} />
      <Part geo={<boxGeometry args={[2.2, 0.14, 0.14]} />} color="#2a2420" position={[11.2, 8.6, 5.6]} />
      <Part geo={<cylinderGeometry args={[0.32, 0.32, 0.8, 16]} />} color="#5a5c61" position={[11.6, 7.6, 5.6]} />
      <Part geo={<boxGeometry args={[0.28, 0.4, 0.04]} />} color={C.hazard} position={[11.2, 2.4, 5.78]} outline={0.008} />
      {wires.map((c, i) => (
        <mesh key={i}>
          <tubeGeometry args={[c, 30, 0.018, 4, false]} />
          <meshBasicMaterial color="#050507" />
        </mesh>
      ))}
    </group>
  );
}

function Fence() {
  const t = useMemo(() => {
    const cv = document.createElement("canvas");
    cv.width = cv.height = 64;
    const c = cv.getContext("2d")!;
    c.strokeStyle = "#8a8c92";
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(64, 64);
    c.moveTo(64, 0);
    c.lineTo(0, 64);
    c.stroke();
    const x = new THREE.CanvasTexture(cv);
    x.wrapS = x.wrapT = THREE.RepeatWrapping;
    x.repeat.set(16, 9);
    return x;
  }, []);
  return (
    <group position={[16.5, 0, 9]} rotation={[0, -0.5, 0]}>
      <mesh position={[0, 1.4, 0]}>
        <planeGeometry args={[4, 2.8]} />
        <meshStandardMaterial map={t} transparent alphaTest={0.3} side={THREE.DoubleSide} color="#9a9ca3" />
      </mesh>
      {[-2, 0, 2].map((x) => (
        <Part key={x} geo={<cylinderGeometry args={[0.04, 0.04, 2.9, 8]} />} color="#5a5c61" position={[x, 1.45, 0]} outline={0.008} />
      ))}
    </group>
  );
}

/** Litter, drain, manhole, tins and cans — the ground has a life. */
function Ground() {
  const grate = useMemo(() => tex(grateCanvas()), []);
  const litter = useMemo(() => {
    const r = rng(41);
    return Array.from({ length: 44 }, () => ({
      x: -26 + r() * 46,
      z: 0.7 + r() * 9,
      rot: r() * Math.PI,
      s: 0.08 + r() * 0.16,
      c: r() > 0.7 ? "#e9dfc8" : r() > 0.4 ? "#c9c4b6" : r() > 0.2 ? "#f2c230" : "#d96fe0",
      crumple: r() > 0.72,
    }));
  }, []);
  const tins: { p: [number, number, number]; c: string; open: boolean }[] = [
    { p: [-2.6, 0.1, 1.95], c: C.orchid, open: true },
    { p: [-2.15, 0.1, 2.15], c: C.acid, open: true },
    { p: [3.1, 0.1, 2.1], c: C.violet, open: true },
    { p: [3.55, 0.1, 1.85], c: C.paper, open: false },
  ];
  const cans: { p: [number, number, number]; c: string; lying?: boolean; r?: number }[] = [
    { p: [-3.2, 0.1, 1.6], c: C.orchid },
    { p: [-1.6, 0.1, 1.9], c: C.paper, r: 0.5 },
    { p: [2.4, 0.1, 1.7], c: C.acid },
    { p: [4.1, 0.19, 2.2], c: C.violet, lying: true, r: 0.8 },
    { p: [0.6, 0.19, 2.35], c: C.hazard, lying: true, r: -1.1 },
  ];
  return (
    <group>
      {/* storm drain at the kerb + manhole in the road */}
      <mesh position={[-4.6, 0.008, 2.75]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.9, 0.42]} />
        <meshStandardMaterial map={grate} roughness={0.5} metalness={0.4} />
      </mesh>
      <mesh position={[1.8, 0.006, 6.2]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.42, 32]} />
        <meshStandardMaterial color="#2a2b2e" roughness={0.45} metalness={0.5} />
      </mesh>
      {litter.map((l, i) =>
        l.crumple ? (
          <mesh key={i} position={[l.x, l.s * 0.5, l.z]} rotation={[l.rot, l.rot * 2, 0]} scale={l.s * 0.6}>
            <icosahedronGeometry args={[1, 0]} />
            <meshStandardMaterial color={l.c} roughness={0.9} flatShading />
          </mesh>
        ) : (
          <mesh key={i} position={[l.x, 0.012 + (l.z < 2.5 ? 0.1 : 0), l.z]} rotation={[-Math.PI / 2, 0, l.rot]}>
            <planeGeometry args={[l.s * 1.4, l.s]} />
            <meshStandardMaterial color={l.c} roughness={0.9} side={THREE.DoubleSide} />
          </mesh>
        ),
      )}
      {tins.map((t, i) => (
        <group key={i} position={t.p}>
          <Part geo={<cylinderGeometry args={[0.13, 0.13, 0.22, 20]} />} color="#9a9ca3" position={[0, 0.11, 0]} outline={0.012} />
          {t.open ? (
            <Part geo={<circleGeometry args={[0.12, 20]} />} color={t.c} position={[0, 0.222, 0]} rotation={[-Math.PI / 2, 0, 0]} outline={false} />
          ) : (
            <Part geo={<cylinderGeometry args={[0.135, 0.135, 0.02, 20]} />} color="#5a5c61" position={[0, 0.23, 0]} outline={0.008} />
          )}
          {t.open && <Part geo={<boxGeometry args={[0.03, 0.12, 0.01]} />} color={t.c} position={[0.06, 0.16, 0.128]} outline={false} />}
        </group>
      ))}
      {cans.map((k, i) => (
        <group key={i} position={k.p} rotation={k.lying ? [Math.PI / 2, k.r ?? 0, Math.PI / 2 + (k.r ?? 0)] : [0, k.r ?? 0, 0]}>
          <Part geo={<cylinderGeometry args={[0.085, 0.085, 0.34, 14]} />} color={k.c} position={[0, k.lying ? 0 : 0.17, 0]} outline={0.016} />
          <Part geo={<cylinderGeometry args={[0.086, 0.086, 0.07, 14]} />} color="#0b0b0d" position={[0, k.lying ? 0.06 : 0.23, 0]} outline={false} />
          <Part geo={<cylinderGeometry args={[0.05, 0.068, 0.08, 12]} />} color="#e6e6e6" position={[0, k.lying ? 0.2 : 0.38, 0]} outline={0.01} />
        </group>
      ))}
      {/* cardboard box someone sat on */}
      <Part geo={<boxGeometry args={[0.7, 0.5, 0.55]} />} color="#8a6a44" position={[-6.9, 0.35, 1.3]} rotation={[0, 0.3, 0]} />
    </group>
  );
}


/** A focused wash from the overhead lamp onto the painting zone — light pool, dark surroundings. */
function WallWash({ level }: { level: React.RefObject<number> }) {
  const spot = useRef<THREE.SpotLight>(null);
  const target = useMemo(() => {
    const o = new THREE.Object3D();
    o.position.set(-0.3, 2.2, 0);
    return o;
  }, []);
  useFrame((s) => {
    const k = Math.sin(s.clock.elapsedTime * 23) > 0.97 ? 0.55 : 1;
    if (spot.current) spot.current.intensity = 120 * k * (level.current ?? 1);
  });
  return (
    <>
      <primitive object={target} />
      <spotLight ref={spot} position={[-0.3, 7.6, 3.4]} target={target} angle={0.62} penumbra={0.7} distance={16} decay={1.3} color="#ffc27a" intensity={120} />
    </>
  );
}

/** Neon tubes flanking the piece: purple left, acid right. */
function NeonFlank({ level }: { level: React.RefObject<number> }) {
  const a = useRef<THREE.PointLight>(null);
  const b = useRef<THREE.PointLight>(null);
  const ma = useRef<THREE.MeshBasicMaterial>(null);
  const mb = useRef<THREE.MeshBasicMaterial>(null);
  useFrame((s) => {
    const k = level.current ?? 1;
    const f = Math.sin(s.clock.elapsedTime * 29) > 0.985 ? 0.3 : 1;
    if (a.current) a.current.intensity = 18 * k * f;
    if (b.current) b.current.intensity = 16 * k;
    if (ma.current) ma.current.opacity = Math.max(0.12, k * f);
    if (mb.current) mb.current.opacity = Math.max(0.12, k);
  });
  return (
    <group>
      <mesh position={[-7.4, 4.9, 0.14]}>
        <boxGeometry args={[0.08, 3.4, 0.08]} />
        <meshBasicMaterial ref={ma} color="#b49cff" transparent />
      </mesh>
      <pointLight ref={a} position={[-7.1, 4.6, 0.9]} color="#8f6bff" distance={8} decay={1.5} intensity={18} />
      <mesh position={[7.25, 4.7, 0.14]} rotation={[0, 0, 0.12]}>
        <boxGeometry args={[0.07, 2.6, 0.07]} />
        <meshBasicMaterial ref={mb} color="#d8ff8a" transparent />
      </mesh>
      <pointLight ref={b} position={[7.0, 4.3, 0.9]} color={C.acid} distance={7} decay={1.6} intensity={16} />
    </group>
  );
}

export function StreetDetail({ neon, wash }: { neon: React.RefObject<number>; wash: React.RefObject<number> }) {
  return (
    <group>
      <Posters />
      <Splashes />
      <Infrastructure />
      <Pole />
      <Fence />
      <Ground />
      <WallWash level={wash} />
      <NeonFlank level={neon} />
    </group>
  );
}
