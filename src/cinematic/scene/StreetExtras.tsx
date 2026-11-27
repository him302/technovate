"use client";

/**
 * Street depth and detail: concrete pavement with a kerb, neon tube signs
 * washing the brick in purple and acid, and extra graffiti pieces painted
 * down the alley so the whole street reads as one painted world.
 */
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { fonts } from "@/lib/graffiti/compositions";
import { measurePiece, paintPiece, paintScribbles } from "@/lib/graffiti/painter";
import { C, PIECE, rng } from "@/lib/palette";
import { WALL } from "./Street";
import { pbrMaps, wetGround } from "./pbr";

/* ---------------------------- pavement ---------------------------- */

export function Pavement() {
  const t = useMemo(() => {
    const cv = document.createElement("canvas");
    cv.width = 1024;
    cv.height = 128;
    const c = cv.getContext("2d")!;
    const r = rng(31);
    c.fillStyle = "#3a3b40";
    c.fillRect(0, 0, 1024, 128);
    for (let i = 0; i < 9000; i++) {
      const v = 40 + Math.floor(r() * 40);
      c.fillStyle = `rgba(${v},${v},${v + 4},${0.3 + r() * 0.4})`;
      c.fillRect(r() * 1024, r() * 128, 1 + r() * 2, 1 + r() * 2);
    }
    // slab joints
    c.strokeStyle = "rgba(10,10,12,0.85)";
    c.lineWidth = 3;
    for (let x = 0; x <= 1024; x += 128) {
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x, 128);
      c.stroke();
    }
    c.beginPath();
    c.moveTo(0, 64);
    c.lineTo(1024, 64);
    c.stroke();
    // stains and stickers
    for (let i = 0; i < 26; i++) {
      c.fillStyle = `rgba(0,0,0,${0.15 + r() * 0.25})`;
      c.beginPath();
      c.ellipse(r() * 1024, r() * 128, 6 + r() * 26, 4 + r() * 14, r() * 3, 0, Math.PI * 2);
      c.fill();
    }
    const stick = [C.acid, C.orchid, C.violet, C.hazard];
    for (let i = 0; i < 10; i++) {
      c.save();
      c.translate(r() * 1024, r() * 128);
      c.rotate(r() * 3);
      c.fillStyle = stick[i % stick.length];
      c.fillRect(-7, -5, 14, 10);
      c.restore();
    }
    const tx = new THREE.CanvasTexture(cv);
    tx.colorSpace = THREE.SRGBColorSpace;
    tx.wrapS = THREE.RepeatWrapping;
    tx.repeat.set(14, 1);
    return tx;
  }, []);
  const width = WALL.right - WALL.left;
  const cx = (WALL.left + WALL.right) / 2;
  // photographic concrete slabs (CC0) with the painted stains/stickers layered on top
  const slab = useMemo(() => {
    const m = pbrMaps("concrete_pavement", width, 1.9, 2.0, 8);
    const mt = new THREE.MeshStandardMaterial({ ...m, color: "#8f8e94", roughness: 1, metalness: 0 });
    wetGround(mt, 0.55);
    return mt;
  }, [width]);
  return (
    <group>
      <mesh position={[cx, 0.05, 1.5]} receiveShadow>
        <boxGeometry args={[width, 0.1, 1.9]} />
        <meshStandardMaterial color="#2c2d31" roughness={0.9} />
      </mesh>
      <mesh position={[cx, 0.1005, 1.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={slab}>
        <planeGeometry args={[width, 1.9]} />
      </mesh>
      <mesh position={[cx, 0.101, 1.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[width, 1.9]} />
        <meshStandardMaterial map={t} transparent opacity={0.35} depthWrite={false} roughness={0.9} />
      </mesh>
      <mesh position={[cx, 0.07, 2.5]} receiveShadow>
        <boxGeometry args={[width, 0.14, 0.18]} />
        <meshStandardMaterial color="#56575d" roughness={0.9} />
      </mesh>
    </group>
  );
}

/* ---------------------------- neon ---------------------------- */

function NeonTube({ points, color, position, light = true }: { points: [number, number][]; color: string; position: [number, number, number]; light?: boolean }) {
  const curve = useMemo(() => new THREE.CatmullRomCurve3(points.map(([x, y]) => new THREE.Vector3(x, y, 0)), false, "catmullrom", 0.1), [points]);
  const flick = useRef<THREE.MeshBasicMaterial>(null);
  const pl = useRef<THREE.PointLight>(null);
  const seed = useMemo(() => Math.random() * 10, []);
  useFrame((s) => {
    const t = s.clock.elapsedTime + seed;
    const k = Math.sin(t * 31) > 0.97 ? 0.4 : 1;
    if (flick.current) flick.current.opacity = k;
    if (pl.current) pl.current.intensity = 26 * k;
  });
  return (
    <group position={position}>
      <mesh>
        <tubeGeometry args={[curve, 64, 0.05, 6, false]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      <mesh>
        <tubeGeometry args={[curve, 64, 0.11, 6, false]} />
        <meshBasicMaterial ref={flick} color={color} transparent opacity={1} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>
      {light && <pointLight ref={pl} position={[0, 0, 0.6]} color={color} intensity={26} distance={9} decay={1.6} />}
    </group>
  );
}

export function Neon({ lights = true }: { lights?: boolean }) {
  return (
    <group>
      <NeonTube light={lights} color={C.acid} position={[-13.2, 4.2, 0.12]} points={[[0, 1.2], [-0.45, 0.2], [0.15, 0.25], [-0.35, -1.0]]} />
      <NeonTube light={lights} color="#9d7bff" position={[12.6, 5.2, 0.12]} points={[[-0.9, -0.4], [-0.9, 0.5], [-0.45, 0.05], [0, 0.65], [0.45, 0.05], [0.9, 0.5], [0.9, -0.4], [-0.9, -0.4]]} />
      <NeonTube light={false} color={C.orchid} position={[-24, 3.4, 0.12]} points={[[1.2, 0], [-1.0, 0], [-0.55, 0.45], [-1.0, 0], [-0.55, -0.45]]} />
      <NeonTube light={false} color={C.acid} position={[-41, 4.6, 0.12]} points={[[-0.8, 0], [-0.3, 0.6], [0.2, -0.6], [0.7, 0.6], [1.0, 0]]} />
    </group>
  );
}

/* ---------------------------- more pieces ---------------------------- */

export function SidePieces() {
  const pieces = useMemo(() => {
    const f = fonts();
    const make = (text: string, pal: keyof typeof PIECE, seed: number) => {
      const cv = document.createElement("canvas");
      cv.width = 1024;
      cv.height = 512;
      const c = cv.getContext("2d")!;
      paintScribbles(c, 1024, 512, seed, 0.25, 0.5);
      const probe = measurePiece(c, { text, x: 0, y: 0, size: 100, family: f.piece });
      const size = Math.min(((1024 * 0.84) / probe.w) * 100, 300);
      paintPiece(c, { text, x: 512, y: 330, size, family: f.piece, seed, palette: PIECE[pal] });
      const t = new THREE.CanvasTexture(cv);
      t.colorSpace = THREE.SRGBColorSpace;
      return t;
    };
    return [
      { x: 19.5, y: 3.6, w: 7, t: make("RAW", "violet", 3) },
      { x: -19.5, y: 6.4, w: 7.5, t: make("CREW", "acid", 7) },
      { x: -33, y: 3.4, w: 8.5, t: make("HIP HOP", "orchid", 12) },
      { x: -50, y: 5.2, w: 7, t: make("NOVA", "paper", 15) },
      { x: -64, y: 3.6, w: 7.5, t: make("8.0", "acid", 19) },
    ];
  }, []);
  return (
    <group>
      {pieces.map((p, i) => (
        <mesh key={i} position={[p.x, p.y, 0.025]}>
          <planeGeometry args={[p.w, p.w / 2]} />
          <meshStandardMaterial map={p.t} emissiveMap={p.t} emissive="#ffffff" emissiveIntensity={0.32} transparent depthWrite={false} roughness={0.7} />
        </mesh>
      ))}
    </group>
  );
}
