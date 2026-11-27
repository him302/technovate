"use client";

/**
 * EXHAUST SMOKE
 * -------------
 * Two layers that together make the transition:
 *
 *  <ExhaustSmoke>  World-space volumetric puffs from the silencer outlet.
 *                  Instanced camera-facing cards with a baked fbm puff atlas,
 *                  per-particle growth / curl / rotation / fade, depth-sorted,
 *                  soft near the lens, lit by the street (neon + strobes).
 *
 *  <SmokeVeil>     Full-screen animated smoke (domain-warped fbm shader). It
 *                  thickens as the camera drives into the cloud, holds fully
 *                  opaque, then dissolves through the noise — holes open and
 *                  widen — to reveal the landing. Not a flat fade.
 */
import { forwardRef, useImperativeHandle, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { rng } from "@/lib/palette";

/* ---------------------------- puff atlas ---------------------------- */

let atlas: THREE.Texture | null = null;

/** 2×2 atlas of soft puffs: multi-octave value noise under a ragged radial mask. */
function puffAtlas() {
  if (atlas) return atlas;
  const S = 256;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S * 2;
  const c = cv.getContext("2d")!;
  const img = c.createImageData(S * 2, S * 2);
  const grid = (seed: number, n: number) => {
    const r = rng(seed);
    return Array.from({ length: (n + 1) * (n + 1) }, () => r());
  };
  const sample = (gr: number[], n: number, x: number, y: number) => {
    const gx = x * n;
    const gy = y * n;
    const x0 = Math.floor(gx);
    const y0 = Math.floor(gy);
    const fx = gx - x0;
    const fy = gy - y0;
    const sx = fx * fx * (3 - 2 * fx);
    const sy = fy * fy * (3 - 2 * fy);
    const i = (xx: number, yy: number) => gr[Math.min(n, yy) * (n + 1) + Math.min(n, xx)];
    const a = i(x0, y0) + (i(x0 + 1, y0) - i(x0, y0)) * sx;
    const b = i(x0, y0 + 1) + (i(x0 + 1, y0 + 1) - i(x0, y0 + 1)) * sx;
    return a + (b - a) * sy;
  };
  for (let cell = 0; cell < 4; cell++) {
    const octs = [4, 8, 16, 32].map((n, k) => ({ n, g: grid(cell * 97 + k * 13 + 1, n), w: 1 / (k + 1) ** 1.2 }));
    const wsum = octs.reduce((a, o) => a + o.w, 0);
    const ox = (cell % 2) * S;
    const oy = Math.floor(cell / 2) * S;
    const ang = rng(cell + 40);
    const lobes = Array.from({ length: 5 }, () => ({ a: ang() * Math.PI * 2, r: 0.18 + ang() * 0.14, d: 0.12 + ang() * 0.16 }));
    for (let y = 0; y < S; y++)
      for (let x = 0; x < S; x++) {
        const u = x / S;
        const v = y / S;
        let n = 0;
        for (const o of octs) n += sample(o.g, o.n, u, v) * o.w;
        n /= wsum;
        // cauliflower silhouette: union of soft lobes
        let mask = 0;
        const dx = u - 0.5;
        const dy = v - 0.5;
        mask = Math.max(mask, 1 - Math.hypot(dx, dy) / 0.34);
        for (const l of lobes) {
          const cx = Math.cos(l.a) * l.d;
          const cy = Math.sin(l.a) * l.d;
          mask = Math.max(mask, 1 - Math.hypot(dx - cx, dy - cy) / l.r);
        }
        mask = Math.max(0, Math.min(1, mask));
        const edge = Math.max(0, Math.min(1, mask * 1.6 - (1 - n) * 0.9));
        const alpha = edge ** 1.4;
        const shade = 0.55 + n * 0.45; // brighter billows, darker pockets
        const idx = ((oy + y) * S * 2 + (ox + x)) * 4;
        img.data[idx] = Math.round(shade * 255);
        img.data[idx + 1] = Math.round(shade * 255);
        img.data[idx + 2] = Math.round(shade * 255);
        img.data[idx + 3] = Math.round(alpha * 255);
      }
  }
  c.putImageData(img, 0, 0);
  atlas = new THREE.CanvasTexture(cv);
  atlas.colorSpace = THREE.NoColorSpace;
  atlas.generateMipmaps = true;
  atlas.minFilter = THREE.LinearMipmapLinearFilter;
  return atlas;
}

/* ---------------------------- world smoke ---------------------------- */

const smokeVert = /* glsl */ `
attribute vec3 aOffset;
attribute float aScale;
attribute float aRot;
attribute float aAlpha;
attribute float aCell;
attribute float aHeat;
varying vec2 vUv;
varying float vAlpha;
varying float vHeat;
varying float vDepth;
varying vec3 vWorld;
varying float vSeed;
varying float vScale;
varying vec2 vLocal;
void main() {
  vLocal = uv;
  vSeed = aRot * 3.7 + aCell * 11.0;
  vScale = aScale;
  vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
  vec3 up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
  float c = cos(aRot), s = sin(aRot);
  vec2 p = mat2(c, -s, s, c) * position.xy * aScale;
  vec3 world = aOffset + right * p.x + up * p.y;
  vec4 mv = viewMatrix * vec4(world, 1.0);
  gl_Position = projectionMatrix * mv;
  vec2 cell = vec2(mod(aCell, 2.0), floor(aCell / 2.0));
  vUv = (uv + cell) * 0.5;
  vAlpha = aAlpha;
  vHeat = aHeat;
  vDepth = -mv.z;
  vWorld = world;
}`;

const smokeFrag = /* glsl */ `
uniform sampler2D map;
uniform float time;
uniform vec3 lightA;   // neon from the wall side
uniform vec3 lightB;   // sodium / headlight bounce
uniform vec3 flash;    // police strobe
uniform float flashAmt;
uniform vec3 tail;     // red tail-lamp glow near the outlet
varying vec2 vUv;
varying float vAlpha;
varying float vHeat;
varying float vDepth;
varying vec3 vWorld;
varying float vSeed;
varying float vScale;
varying vec2 vLocal;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * noise(p); p = p * 2.07 + 13.3; a *= 0.5; }
  return v;
}

void main() {
  vec4 t = texture2D(map, vUv);
  // procedural billow detail on top of the baked puff, scaled with the puff so
  // big near-camera cards keep rolling structure instead of going soft
  vec2 q = vUv * (3.0 + vScale * 1.5) + vSeed;
  float w = fbm(q + vec2(time * 0.08, -time * 0.05));
  float detail = fbm(q * 1.9 + w * 2.2 - vec2(0.0, time * 0.12));
  // never a hard card edge: round soft falloff on every quad
  float round = smoothstep(0.5, 0.28, length(vLocal - 0.5));
  // break the body up — billows and gaps, not a flat disc
  float body = smoothstep(0.32, 0.78, detail + (t.a - 0.5) * 0.55);
  float a = t.a * vAlpha * body * round;
  // thin out as puffs reach the lens; the full-screen veil does the engulfing
  a *= smoothstep(0.14, 0.85, vDepth);
  if (a < 0.003) discard;
  float billow = clamp(t.r * 0.45 + detail * 0.75, 0.0, 1.0);
  vec3 base = mix(vec3(0.12, 0.11, 0.16), vec3(0.82, 0.8, 0.88), billow);
  vec3 lit = base * (0.5 + 0.5 * lightB) + lightA * 0.25 * billow * billow;
  lit += flash * flashAmt * 0.4 * billow;
  lit += tail * vHeat * 0.5;
  lit = mix(lit, lit * vec3(1.05, 0.98, 0.92), vHeat);
  gl_FragColor = vec4(lit, a);
  #include <colorspace_fragment>
}`;

interface P {
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  age: number;
  life: number;
  size: number;
  grow: number;
  rot: number;
  spin: number;
  cell: number;
  peak: number;
  alive: boolean;
}

export interface ExhaustHandle {
  /** emission rate 0..1 (1 = engine firing hard) */
  setEmit: (v: number) => void;
  setFlash: (c: THREE.ColorRepresentation, amount: number) => void;
  clear: () => void;
}

export const ExhaustSmoke = forwardRef<ExhaustHandle, { source: () => { pos: THREE.Vector3; dir: THREE.Vector3 } | null; max?: number }>(function ExhaustSmoke(
  { source, max = 180 },
  ref,
) {
  const mesh = useRef<THREE.Mesh>(null!);
  const emit = useRef(0);
  const acc = useRef(0);
  const r = useMemo(() => rng(77), []);
  const parts = useMemo<P[]>(
    () =>
      Array.from({ length: max }, () => ({
        pos: new THREE.Vector3(),
        vel: new THREE.Vector3(),
        age: 0,
        life: 1,
        size: 1,
        grow: 1,
        rot: 0,
        spin: 0,
        cell: 0,
        peak: 0,
        alive: false,
      })),
    [max],
  );
  const order = useMemo(() => new Array<number>(max).fill(0), [max]);

  const { geo, mat, attrs } = useMemo(() => {
    const g = new THREE.InstancedBufferGeometry();
    const base = new THREE.PlaneGeometry(1, 1);
    g.index = base.index;
    g.setAttribute("position", base.getAttribute("position"));
    g.setAttribute("uv", base.getAttribute("uv"));
    const mk = (n: number) => new THREE.InstancedBufferAttribute(new Float32Array(max * n), n).setUsage(THREE.DynamicDrawUsage);
    const at = { aOffset: mk(3), aScale: mk(1), aRot: mk(1), aAlpha: mk(1), aCell: mk(1), aHeat: mk(1) };
    Object.entries(at).forEach(([k, v]) => g.setAttribute(k, v));
    g.instanceCount = 0;
    const m = new THREE.ShaderMaterial({
      uniforms: {
        map: { value: puffAtlas() },
        time: { value: 0 },
        lightA: { value: new THREE.Color("#8f6bff") },
        lightB: { value: new THREE.Color("#ffd29a") },
        flash: { value: new THREE.Color("#4a9be8") },
        flashAmt: { value: 0 },
        tail: { value: new THREE.Color("#ff2a3d") },
      },
      vertexShader: smokeVert,
      fragmentShader: smokeFrag,
      transparent: true,
      depthWrite: false,
      toneMapped: false,
    });
    return { geo: g, mat: m, attrs: at };
  }, [max]);

  useImperativeHandle(ref, () => ({
    setEmit: (v) => {
      emit.current = v;
    },
    setFlash: (c, a) => {
      (mat.uniforms.flash.value as THREE.Color).set(c);
      mat.uniforms.flashAmt.value = a;
    },
    clear: () => parts.forEach((p) => (p.alive = false)),
  }));

  const spawn = (pos: THREE.Vector3, dir: THREE.Vector3, burst: number) => {
    const p = parts.find((q) => !q.alive);
    if (!p) return;
    const side = new THREE.Vector3().crossVectors(dir, new THREE.Vector3(0, 1, 0)).normalize();
    p.alive = true;
    p.age = 0;
    p.life = 2.6 + r() * 2.2;
    p.pos.copy(pos).addScaledVector(dir, 0.02);
    const speed = (0.45 + r() * 0.75) * (0.7 + burst * 0.5);
    p.vel
      .copy(dir)
      .multiplyScalar(speed)
      .addScaledVector(side, (r() - 0.5) * 0.45)
      .add(new THREE.Vector3(0, 0.05 + r() * 0.2, 0));
    p.size = 0.07 + r() * 0.06;
    p.grow = 0.35 + r() * 0.55 + burst * 0.35;
    p.rot = r() * Math.PI * 2;
    p.spin = (r() - 0.5) * 0.9;
    p.cell = Math.floor(r() * 4);
    p.peak = 0.55 + r() * 0.35;
  };

  useFrame((state, dtRaw) => {
    const dt = Math.min(dtRaw, 0.05);
    const t = state.clock.elapsedTime;
    mat.uniforms.time.value = t;
    const src = source();
    if (src && emit.current > 0) {
      acc.current += dt * (10 + 55 * emit.current);
      while (acc.current >= 1) {
        acc.current -= 1;
        spawn(src.pos, src.dir, emit.current);
      }
    }
    const cam = state.camera.position;
    let n = 0;
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i];
      if (!p.alive) continue;
      p.age += dt;
      if (p.age >= p.life) {
        p.alive = false;
        continue;
      }
      // drag, buoyancy and a cheap curl so the plume rolls instead of sliding
      p.vel.multiplyScalar(1 - dt * 0.9);
      p.vel.y += dt * 0.18;
      const k = p.pos.x * 1.7 + t * 0.6;
      p.vel.x += Math.sin(p.pos.y * 2.3 + t) * dt * 0.35;
      p.vel.z += Math.cos(k) * dt * 0.35;
      p.pos.addScaledVector(p.vel, dt);
      p.size += p.grow * dt * (1.0 + p.age * 0.6);
      p.rot += p.spin * dt;
      order[n++] = i;
    }
    // back-to-front for correct blending
    const sorted = order.slice(0, n).sort((a, b) => parts[b].pos.distanceToSquared(cam) - parts[a].pos.distanceToSquared(cam));
    sorted.forEach((idx, j) => {
      const p = parts[idx];
      const life = p.age / p.life;
      const fadeIn = Math.min(1, p.age / 0.18);
      const fadeOut = 1 - Math.max(0, (life - 0.55) / 0.45);
      attrs.aOffset.setXYZ(j, p.pos.x, p.pos.y, p.pos.z);
      attrs.aScale.setX(j, Math.min(p.size, 2.4));
      attrs.aRot.setX(j, p.rot);
      attrs.aAlpha.setX(j, p.peak * fadeIn * fadeOut);
      attrs.aCell.setX(j, p.cell);
      attrs.aHeat.setX(j, Math.max(0, 1 - p.age / 0.5));
    });
    geo.instanceCount = n;
    Object.values(attrs).forEach((a) => (a.needsUpdate = true));
  });

  return <mesh ref={mesh} geometry={geo} material={mat} frustumCulled={false} renderOrder={5} />;
});

/* ---------------------------- full-screen veil ---------------------------- */

const veilVert = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy * 2.0, 0.0, 1.0);
}`;

const veilFrag = /* glsl */ `
uniform float time;
uniform float cover;     // 0 = clear … 1 = fully engulfed
uniform float dissolve;  // 0 = solid … 1 = gone (noise-driven holes)
uniform vec2 aspect;
uniform vec3 tintA;
uniform vec3 tintB;
varying vec2 vUv;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++) { v += a * noise(p); p = p * 2.03 + 17.1; a *= 0.5; }
  return v;
}
void main() {
  vec2 p = (vUv - 0.5) * aspect * 2.2;
  float t = time * 0.18;
  // domain warp: billows that roll and curl
  vec2 q = vec2(fbm(p + vec2(0.0, t)), fbm(p + vec2(5.2, -t * 1.3)));
  vec2 r = vec2(fbm(p + 3.0 * q + vec2(1.7, 9.2) + t * 0.6), fbm(p + 3.0 * q + vec2(8.3, 2.8) - t * 0.5));
  float d = fbm(p + 2.6 * r);
  // engulf from the outlet side first (lower centre), then everywhere
  float radial = length((vUv - vec2(0.38, 0.46)) * aspect);
  float engulf = smoothstep(cover * 1.9 + 0.05, cover * 1.9 - 0.55, radial + (d - 0.5) * 0.9);
  float density = mix(engulf, 1.0, smoothstep(0.75, 1.0, cover));
  // dissolve: holes open where the noise is thinnest and spread
  float holes = smoothstep(dissolve * 1.25 - 0.18, dissolve * 1.25 + 0.02, d + r.x * 0.25);
  density *= holes;
  vec3 col = mix(vec3(0.13, 0.12, 0.17), vec3(0.74, 0.72, 0.8), d);
  col += tintA * pow(r.y, 2.0) * 0.28 + tintB * pow(q.x, 3.0) * 0.18;
  float alpha = clamp(density * (0.75 + d * 0.35), 0.0, 1.0);
  gl_FragColor = vec4(col, alpha);
  #include <colorspace_fragment>
}`;

export interface VeilHandle {
  set: (cover: number, dissolve: number) => void;
}

/** A screen-filling smoke layer drawn last; driven by the director's timeline. */
export const SmokeVeil = forwardRef<VeilHandle>(function SmokeVeil(_, ref) {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          time: { value: 0 },
          cover: { value: 0 },
          dissolve: { value: 0 },
          aspect: { value: new THREE.Vector2(1, 1) },
          tintA: { value: new THREE.Color("#8f6bff") },
          tintB: { value: new THREE.Color("#b8f03d") },
        },
        vertexShader: veilVert,
        fragmentShader: veilFrag,
        transparent: true,
        depthTest: false,
        depthWrite: false,
        toneMapped: false,
      }),
    [],
  );
  const mesh = useRef<THREE.Mesh>(null!);

  useImperativeHandle(ref, () => ({
    set: (cover, dissolve) => {
      mat.uniforms.cover.value = cover;
      mat.uniforms.dissolve.value = dissolve;
    },
  }));

  useFrame((state) => {
    mat.uniforms.time.value = state.clock.elapsedTime;
    const { width, height } = state.size;
    mat.uniforms.aspect.value.set(width / Math.max(width, height), height / Math.max(width, height));
    mesh.current.visible = mat.uniforms.cover.value > 0.001 && mat.uniforms.dissolve.value < 0.999;
  });

  return (
    <mesh ref={mesh} material={mat} frustumCulled={false} renderOrder={999}>
      <planeGeometry args={[1, 1]} />
    </mesh>
  );
});
