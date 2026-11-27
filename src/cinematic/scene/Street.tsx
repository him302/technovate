"use client";

/**
 * THE ALLEY — brick wall with the hero piece, wet asphalt, hazard curb,
 * skyline, cables, lamps and street clutter. All textures are painted
 * procedurally at load (see lib/graffiti/compositions).
 */
import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { RoundedBoxGeometry } from "@react-three/drei";
import * as THREE from "three";
import { pbrMaps, weatherWall, wetGround } from "./pbr";
import { Part } from "../actors/Part";
import {
  paintAsphalt,
  paintBrick,
  paintGhostTags,
  paintGlow,
  paintTitle,
  paintWindows,
  titleCanvasSize,
  type TitleLayout,
} from "@/lib/graffiti/compositions";
import { paintMark } from "@/lib/graffiti/painter";
import { C, rng } from "@/lib/palette";
import type { Tier } from "@/store/experience";

export const WALL = { left: -78, right: 34, height: 12.5 };

/** Where the title sits and how big it is, per layout. */
export function titleFrame(layout: TitleLayout) {
  return layout === "wide" ? { w: 17.5, h: 8.75, cx: 0, cy: 5.7 } : { w: 9.2, h: 12.26, cx: 0, cy: 6.9 };
}

function tex(cv: HTMLCanvasElement, repeat?: [number, number], srgb = true, aniso = 8) {
  const t = new THREE.CanvasTexture(cv);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat[0], repeat[1]);
  }
  t.anisotropy = aniso;
  return t;
}

export function Wall({ layout, tier }: { layout: TitleLayout; tier: Tier }) {
  const gl = useThree((s) => s.gl);
  const aniso = Math.min(8, gl.capabilities.getMaxAnisotropy());
  const width = WALL.right - WALL.left;
  const cx = (WALL.left + WALL.right) / 2;

  // photographic red brick (CC0) + procedural weathering: streaks, grime, damp
  const brickMat = useMemo(() => {
    const m = pbrMaps("red_brick_03", width, WALL.height, 1.25, aniso);
    const mat = new THREE.MeshStandardMaterial({ ...m, color: "#d8cfcf", roughness: 1, metalness: 0, aoMapIntensity: 1, normalScale: new THREE.Vector2(1.4, 1.4) });
    weatherWall(mat, WALL.height);
    return mat;
  }, [width, aniso]);

  const ghost = useMemo(() => tex(paintGhostTags(4096, 512), undefined, true, aniso), [aniso]);

  useEffect(
    () => () => {
      brickMat.dispose();
      ghost.dispose();
    },
    [brickMat, ghost],
  );


  return (
    <group>
      <mesh position={[cx, WALL.height / 2, 0]} receiveShadow material={brickMat}>
        <planeGeometry args={[width, WALL.height]} />
      </mesh>
      {/* old ghosted tags along the alley */}
      <mesh position={[-22, 3.4, 0.01]}>
        <planeGeometry args={[64, 8]} />
        <meshStandardMaterial map={ghost} transparent depthWrite={false} roughness={1} />
      </mesh>
      {/* wall cap */}
      <Part geo={<boxGeometry args={[width, 0.35, 0.7]} />} color="#2a2b2e" position={[cx, WALL.height + 0.17, 0.1]} shadow={false} />
      {/* hazard curb along the wall base (ref 4) */}
      <HazardCurb x={cx} width={width} />
    </group>
  );
}

function HazardCurb({ x, width }: { x: number; width: number }) {
  const t = useMemo(() => {
    const cv = document.createElement("canvas");
    cv.width = 256;
    cv.height = 32;
    const c = cv.getContext("2d")!;
    c.fillStyle = C.hazard;
    c.fillRect(0, 0, 256, 32);
    c.fillStyle = "#121214";
    for (let i = -2; i < 10; i++) {
      c.beginPath();
      c.moveTo(i * 32, 32);
      c.lineTo(i * 32 + 16, 32);
      c.lineTo(i * 32 + 32, 0);
      c.lineTo(i * 32 + 16, 0);
      c.fill();
    }
    const tx = new THREE.CanvasTexture(cv);
    tx.colorSpace = THREE.SRGBColorSpace;
    tx.wrapS = THREE.RepeatWrapping;
    tx.repeat.set(width / 2.4, 1);
    return tx;
  }, [width]);
  return (
    <mesh position={[x, 0.11, 0.28]} receiveShadow>
      <boxGeometry args={[width, 0.22, 0.56]} />
      <meshStandardMaterial map={t} roughness={0.8} />
    </mesh>
  );
}

export function Ground({ tier }: { tier: Tier }) {
  // photographic damaged asphalt (CC0), wet in patches: puddles go mirror-smooth
  const mat = useMemo(() => {
    const m = pbrMaps("road_damaged", 140, 40, 4.2, tier === "high" ? 8 : 4, [-92, -40]);
    const mt = new THREE.MeshStandardMaterial({ ...m, color: "#a6a3a8", roughness: 1, metalness: 0.08, normalScale: new THREE.Vector2(1.2, 1.2) });
    wetGround(mt, 1);
    return mt;
  }, [tier]);
  useEffect(() => () => mat.dispose(), [mat]);
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-22, 0, 20]} receiveShadow material={mat}>
      <planeGeometry args={[140, 40]} />
    </mesh>
  );
}

/* ---------------------------- skyline ---------------------------- */

export function Skyline() {
  const buildings = useMemo(() => {
    const r = rng(42);
    const list: { x: number; z: number; w: number; h: number; d: number; seed: number }[] = [];
    for (let x = -95; x < 50; ) {
      const w = 6 + r() * 9;
      list.push({ x: x + w / 2, z: -6 - r() * 14, w, h: 16 + r() * 22, d: 6 + r() * 6, seed: Math.floor(r() * 1000) });
      x += w + r() * 2;
    }
    return list;
  }, []);
  const mats = useMemo(
    () =>
      [1, 2, 3, 4].map((s) => {
        const t = tex(paintWindows(256, 512, s), [2, 3]);
        return new THREE.MeshStandardMaterial({ color: "#0d0d12", emissive: "#ffffff", emissiveMap: t, emissiveIntensity: 0.55, roughness: 1 });
      }),
    [],
  );
  return (
    <group>
      {buildings.map((b, i) => (
        <mesh key={i} position={[b.x, b.h / 2, b.z]} material={mats[b.seed % mats.length]}>
          <boxGeometry args={[b.w, b.h, b.d]} />
        </mesh>
      ))}
    </group>
  );
}

/** Sky dome: deep violet glow at the horizon fading to black. */
export function Sky() {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: { top: { value: new THREE.Color("#050508") }, bottom: { value: new THREE.Color("#2a1458") } },
        vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
        fragmentShader:
          "uniform vec3 top; uniform vec3 bottom; varying vec3 vP; void main(){ float h = clamp(vP.y*1.6+0.15,0.0,1.0); gl_FragColor = vec4(mix(bottom, top, pow(h,0.6)),1.0); }",
      }),
    [],
  );
  return (
    <mesh material={mat} position={[-20, 0, 0]}>
      <sphereGeometry args={[160, 24, 16]} />
    </mesh>
  );
}

/** Sagging overhead cables — tight urban framing. */
export function Cables() {
  const curves = useMemo(() => {
    const r = rng(9);
    return Array.from({ length: 7 }, (_, i) => {
      const x0 = -70 + i * 15 + r() * 6;
      const a = new THREE.Vector3(x0, 11.8 + r() * 2, 0.4);
      const b = new THREE.Vector3(x0 + 8 + r() * 10, 13 + r() * 3, 24);
      const m = a.clone().lerp(b, 0.5);
      m.y -= 1.6 + r() * 1.4;
      return new THREE.QuadraticBezierCurve3(a, m, b);
    });
  }, []);
  return (
    <group>
      {curves.map((c, i) => (
        <mesh key={i}>
          <tubeGeometry args={[c, 24, 0.025, 4, false]} />
          <meshBasicMaterial color="#050507" />
        </mesh>
      ))}
    </group>
  );
}

/* ---------------------------- lamps ---------------------------- */

const glowCache: Record<string, THREE.Texture> = {};
function glowTex(color: string) {
  if (!glowCache[color]) glowCache[color] = new THREE.CanvasTexture(paintGlow(128, color));
  return glowCache[color];
}

function coneMaterial(color: string) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: { c: { value: new THREE.Color(color) }, o: { value: 0.16 } },
    vertexShader: "varying float vY; void main(){ vY = position.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
    fragmentShader: "uniform vec3 c; uniform float o; varying float vY; void main(){ float a = smoothstep(-3.5, 3.0, vY); gl_FragColor = vec4(c, a*o); }",
  });
}

export function StreetLamp({ x, hero = false, shadows = false, wall = false }: { x: number; hero?: boolean; shadows?: boolean; wall?: boolean }) {
  const spot = useRef<THREE.SpotLight>(null);
  const head = useRef<THREE.MeshToonMaterial>(null);
  const glow = useRef<THREE.Sprite>(null);
  const cone = useMemo(() => coneMaterial(C.headlight), []);
  const target = useMemo(() => {
    const o = new THREE.Object3D();
    o.position.set(x + 1.6, 0, 3.4);
    return o;
  }, [x]);
  const seed = useMemo(() => Math.random() * 100, []);

  useFrame((state) => {
    const t = state.clock.elapsedTime + seed;
    // sodium flicker: mostly steady, occasional stutter
    const stutter = Math.sin(t * 23) > 0.96 || (Math.sin(t * 0.7) > 0.985 && Math.sin(t * 40) > 0);
    const k = stutter ? 0.35 : 1;
    if (spot.current) spot.current.intensity = (hero ? 170 : 34) * k;
    if (head.current) head.current.emissiveIntensity = 2.4 * k;
    if (glow.current) glow.current.material.opacity = 0.85 * k;
    cone.uniforms.o.value = 0.13 * k;
  });

  return (
    <group>
      {wall ? (
        <>
          {/* wall bracket: plate + gooseneck reaching out over the pavement */}
          <Part geo={<boxGeometry args={[0.36, 0.5, 0.06]} />} color="#1d1e22" position={[x + 1.7, 8.0, 0.04]} />
          <Part geo={<cylinderGeometry args={[0.05, 0.05, 0.75, 8]} />} color="#1d1e22" position={[x + 1.7, 7.85, 0.3]} rotation={[Math.PI / 2 - 0.35, 0, 0]} />
        </>
      ) : (
        <>
          <Part geo={<cylinderGeometry args={[0.09, 0.12, 7.6, 10]} />} color="#1d1e22" position={[x, 3.8, 0.55]} />
          <Part geo={<cylinderGeometry args={[0.06, 0.06, 1.9, 8]} />} color="#1d1e22" position={[x + 0.85, 7.5, 0.55]} rotation={[0, 0, Math.PI / 2 - 0.25]} />
        </>
      )}
      <group position={[x + 1.7, 7.4, 0.55]}>
        <Part geo={<cylinderGeometry args={[0.12, 0.42, 0.34, 14]} />} color="#2a2b2e" />
        <mesh position={[0, -0.18, 0]}>
          <cylinderGeometry args={[0.36, 0.36, 0.04, 14]} />
          <meshToonMaterial ref={head} color={C.headlight} emissive={C.headlight} emissiveIntensity={2.4} />
        </mesh>
        <sprite ref={glow} position={[0, -0.3, 0.1]} scale={3.4}>
          <spriteMaterial map={glowTex(C.headlight)} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
        </sprite>
        {/* fake volumetric cone */}
        <mesh position={[0, -3.7, 0]} material={cone}>
          <coneGeometry args={[2.7, 7, 24, 1, true]} />
        </mesh>
      </group>
      <primitive object={target} />
      {/* only the hero lamp is a real light: every extra light lengthens every shader.
          The others paint their pool onto the road with an additive decal. */}
      {!hero && (
        <mesh position={[x + 1.7, 0.012, 2.6]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={1}>
          <circleGeometry args={[3.6, 32]} />
          <meshBasicMaterial map={glowTex(C.headlight)} transparent opacity={0.55} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
        </mesh>
      )}
      {hero && <spotLight
        ref={spot}
        position={[x + 1.7, 7.2, 0.6]}
        target={target}
        angle={0.82}
        penumbra={0.75}
        distance={hero ? 26 : 16}
        decay={1.4}
        color={C.headlight}
        intensity={hero ? 140 : 60}
        castShadow={shadows && hero}
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
      />}
    </group>
  );
}

/* ---------------------------- props ---------------------------- */

function SprayCan({ position, color, lying = false, r = 0 }: { position: [number, number, number]; color: string; lying?: boolean; r?: number }) {
  return (
    <group position={position} rotation={lying ? [Math.PI / 2, r, Math.PI / 2 + r] : [0, r, 0]}>
      <Part geo={<cylinderGeometry args={[0.085, 0.085, 0.34, 14]} />} color={color} position={[0, lying ? 0 : 0.17, 0]} outline={0.016} />
      <Part geo={<cylinderGeometry args={[0.086, 0.086, 0.07, 14]} />} color="#0b0b0d" position={[0, lying ? 0.06 : 0.23, 0]} outline={false} />
      <Part geo={<cylinderGeometry args={[0.05, 0.068, 0.08, 12]} />} color="#e6e6e6" position={[0, lying ? 0.2 : 0.38, 0]} outline={0.01} />
    </group>
  );
}

function Dumpster({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <Part geo={<RoundedBoxGeometry args={[2.8, 1.45, 1.4]} radius={0.06} />} color="#2f4a3a" position={[0, 0.85, 0]} />
      <Part geo={<boxGeometry args={[2.9, 0.08, 1.55]} />} color="#24382c" position={[0, 1.62, -0.1]} rotation={[0.28, 0, 0]} />
      <Part geo={<boxGeometry args={[0.6, 0.4, 0.02]} />} color={C.orchid} position={[-0.6, 1.0, 0.71]} rotation={[0, 0, 0.12]} outline={0.01} />
      <Part geo={<boxGeometry args={[0.45, 0.3, 0.02]} />} color={C.acid} position={[0.7, 0.75, 0.71]} rotation={[0, 0, -0.2]} outline={0.01} />
      {[-1.1, 1.1].map((x) => (
        <Part key={x} geo={<cylinderGeometry args={[0.1, 0.1, 0.08, 10]} />} color="#141417" position={[x, 0.1, 0.5]} rotation={[0, 0, Math.PI / 2]} outline={0.01} />
      ))}
    </group>
  );
}

function Bin({ position, color = "#3a3c42" }: { position: [number, number, number]; color?: string }) {
  return (
    <group position={position}>
      <Part geo={<cylinderGeometry args={[0.36, 0.3, 1.0, 16]} />} color={color} position={[0, 0.5, 0]} />
      <Part geo={<cylinderGeometry args={[0.4, 0.4, 0.08, 16]} />} color="#2a2b2e" position={[0, 1.04, 0]} rotation={[0.2, 0, 0.1]} />
    </group>
  );
}

function Crate({ position, r = 0, color = "#8a5a32" }: { position: [number, number, number]; r?: number; color?: string }) {
  return <Part geo={<boxGeometry args={[0.9, 0.7, 0.9]} />} color={color} position={position} rotation={[0, r, 0]} />;
}

function Cone({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <Part geo={<boxGeometry args={[0.55, 0.05, 0.55]} />} color="#141417" position={[0, 0.025, 0]} outline={0.01} />
      <Part geo={<coneGeometry args={[0.22, 0.75, 14]} />} color="#ff6a1a" position={[0, 0.42, 0]} />
      <Part geo={<cylinderGeometry args={[0.13, 0.16, 0.12, 14]} />} color="#f4f2ec" position={[0, 0.48, 0]} outline={false} />
    </group>
  );
}

function Boombox({ position, r = 0 }: { position: [number, number, number]; r?: number }) {
  return (
    <group position={position} rotation={[0, r, 0]}>
      <Part geo={<RoundedBoxGeometry args={[0.9, 0.48, 0.26]} radius={0.04} />} color="#9a9ca3" position={[0, 0.24, 0]} />
      {[-0.25, 0.25].map((x) => (
        <group key={x} position={[x, 0.24, 0.135]}>
          <Part geo={<circleGeometry args={[0.15, 18]} />} color="#141417" outline={false} />
          <Part geo={<circleGeometry args={[0.06, 12]} />} color={C.acid} position={[0, 0, 0.005]} outline={false} />
        </group>
      ))}
      <Part geo={<torusGeometry args={[0.32, 0.025, 6, 16, Math.PI]} />} color="#141417" position={[0, 0.5, 0]} outline={false} />
    </group>
  );
}

function Pipe({ x, h = 11 }: { x: number; h?: number }) {
  return (
    <group>
      <Part geo={<cylinderGeometry args={[0.1, 0.1, h, 10]} />} color="#3a3c42" position={[x, h / 2, 0.18]} />
      {[2, 5, 8].map((y) => (
        <Part key={y} geo={<boxGeometry args={[0.32, 0.08, 0.3]} />} color="#2a2b2e" position={[x, y, 0.12]} outline={0.01} />
      ))}
    </group>
  );
}

function ACUnit({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <Part geo={<boxGeometry args={[1.3, 0.9, 0.7]} />} color="#9a9ca3" />
      <Part geo={<circleGeometry args={[0.3, 16]} />} color="#2a2b2e" position={[0.2, 0, 0.36]} outline={false} />
    </group>
  );
}

/** A fresh tag the writer is painting live — reveals with `progress`. */
export function FreshTag({ progress }: { progress: React.RefObject<number> }) {
  const mat = useRef<THREE.MeshStandardMaterial>(null);
  const t = useMemo(() => {
    const cv = document.createElement("canvas");
    cv.width = 512;
    cv.height = 512;
    const c = cv.getContext("2d")!;
    const r = rng(3);
    paintMark(c, "crown", 256, 200, 300, C.acid, r, -0.1);
    paintMark(c, "bang", 256, 380, 220, C.orchid, r, 0.1);
    const x = new THREE.CanvasTexture(cv);
    x.colorSpace = THREE.SRGBColorSpace;
    return x;
  }, []);
  useFrame(() => {
    if (mat.current) mat.current.opacity = THREE.MathUtils.clamp(progress.current ?? 0, 0, 1);
  });
  return (
    <mesh position={[7.9, 2.35, 0.04]}>
      <planeGeometry args={[1.8, 1.8]} />
      <meshStandardMaterial ref={mat} map={t} emissiveMap={t} emissive="#ffffff" emissiveIntensity={0.5} transparent depthWrite={false} opacity={0} />
    </mesh>
  );
}

export function Props() {
  const cans: { p: [number, number, number]; c: string; lying?: boolean; r?: number }[] = [
    { p: [6.6, 0, 1.6], c: C.orchid },
    { p: [6.9, 0, 2.0], c: C.violet, r: 0.4 },
    { p: [7.4, 0.085, 2.3], c: C.acid, lying: true, r: 0.6 },
    { p: [6.2, 0.085, 2.6], c: C.hazard, lying: true, r: -0.9 },
    { p: [-3.4, 0, 1.0], c: C.orchid, r: 1 },
    { p: [-2.9, 0.085, 1.5], c: C.violet, lying: true, r: 2.2 },
  ];
  // clutter along the escape route
  const route = useMemo(() => {
    const r = rng(17);
    const items: { kind: "bin" | "crate" | "cone" | "lamp" | "pipe"; x: number; z: number; r: number }[] = [];
    for (let x = -16; x > -76; x -= 4 + r() * 5) {
      const k = r();
      items.push({ kind: k > 0.75 ? "crate" : k > 0.5 ? "bin" : k > 0.32 ? "pipe" : "cone", x, z: k > 0.32 ? 0.9 + r() * 0.8 : 5 + r() * 4, r: r() * 2 });
    }
    return items;
  }, []);

  return (
    <group>
      <Dumpster position={[11.6, 0, 1.0]} />
      <Bin position={[14.2, 0, 0.8]} />
      <Bin position={[-12.8, 0, 0.9]} color="#2f4a3a" />
      <Crate position={[-15, 0.35, 1.0]} r={0.3} />
      <Crate position={[-15.3, 1.05, 1.1]} r={-0.2} color="#6e4a2a" />
      <Crate position={[-14.2, 0.35, 1.6]} r={0.8} />
      {cans.map((k, i) => (
        <SprayCan key={i} position={k.p} color={k.c} lying={k.lying} r={k.r} />
      ))}
      <Boombox position={[-4.6, 0, 1.2]} r={0.35} />
      <Cone position={[4, 0, 9]} />
      <Cone position={[-1, 0, 10.5]} />
      <Pipe x={9.6} />
      <Pipe x={-11.5} h={12.4} />
      <ACUnit position={[12.5, 9.5, 0.4]} />
      <ACUnit position={[-13.5, 10.3, 0.4]} />
      {route.map((it, i) =>
        it.kind === "bin" ? (
          <Bin key={i} position={[it.x, 0, it.z]} />
        ) : it.kind === "crate" ? (
          <Crate key={i} position={[it.x, 0.35, it.z]} r={it.r} />
        ) : it.kind === "pipe" ? (
          <Pipe key={i} x={it.x} />
        ) : (
          <Cone key={i} position={[it.x, 0, it.z]} />
        ),
      )}
    </group>
  );
}

/** Lamps: one hero lamp casts real light, the rest are emissive + cheap spots. */
export function Lamps({ shadows }: { shadows: boolean }) {
  return (
    <group>
      <StreetLamp x={-1.9} hero wall shadows={shadows} />
      <StreetLamp x={17} />
      <StreetLamp x={-18} />
      <StreetLamp x={-37} />
      <StreetLamp x={-57} />
    </group>
  );
}

/** Floating dust in the lamp light. */
export function Dust({ count = 500 }: { count?: number }) {
  const points = useRef<THREE.Points>(null);
  const { positions, speeds } = useMemo(() => {
    const r = rng(5);
    const positions = new Float32Array(count * 3);
    const speeds = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = -30 + r() * 50;
      positions[i * 3 + 1] = r() * 10;
      positions[i * 3 + 2] = 0.5 + r() * 12;
      speeds[i] = 0.05 + r() * 0.2;
    }
    return { positions, speeds };
  }, [count]);
  useFrame((state, dt) => {
    const p = points.current?.geometry.attributes.position as THREE.BufferAttribute | undefined;
    if (!p) return;
    const t = state.clock.elapsedTime;
    for (let i = 0; i < count; i++) {
      let y = p.getY(i) + speeds[i] * dt;
      if (y > 10) y = 0;
      p.setY(i, y);
      p.setX(i, p.getX(i) + Math.sin(t * 0.5 + i) * 0.002);
    }
    p.needsUpdate = true;
  });
  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.045} color="#ffe2b0" transparent opacity={0.55} depthWrite={false} blending={THREE.AdditiveBlending} sizeAttenuation />
    </points>
  );
}
