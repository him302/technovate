"use client";

/**
 * 2.5D ILLUSTRATED CUT-OUTS
 * -------------------------
 * The cast and the Bullet are hand-illustrated comic art (src/art), not 3D
 * meshes. Each actor is a camera-facing card standing in the 3D street:
 *  - yaw-only billboard (stays upright, feet planted)
 *  - unlit, so the inked colours stay exactly as drawn
 *  - a red/blue strobe wash from one side when the sirens hit
 *  - a soft contact shadow on the asphalt
 * Swapping a pose = swapping the texture, like limited comic animation.
 */
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { ART, type ArtName } from "@/art";

/* ---------------------------- rasterising ---------------------------- */

const cache = new Map<string, Promise<THREE.Texture>>();

export function rasterize(name: ArtName, pxWidth: number) {
  const key = `${name}@${pxWidth}`;
  let p = cache.get(key);
  if (!p) {
    p = new Promise<THREE.Texture>((resolve, reject) => {
      const t0 = performance.now();
      const svg = ART[name]();
      const m = svg.match(/viewBox="(-?[\d.]+) (-?[\d.]+) ([\d.]+) ([\d.]+)"/);
      const vx = m ? Number(m[1]) : 0;
      const vy = m ? Number(m[2]) : 0;
      const w = m ? Number(m[3]) : 1000;
      const h = m ? Number(m[4]) : 1000;
      const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
      const img = new Image();
      img.onload = () => {
        const cv = document.createElement("canvas");
        cv.width = pxWidth;
        cv.height = Math.round((pxWidth * h) / w);
        cv.getContext("2d")!.drawImage(img, 0, 0, cv.width, cv.height);
        URL.revokeObjectURL(url);
        const t = new THREE.CanvasTexture(cv);
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 4;
        t.userData.aspect = w / h;
        t.userData.rect = { x: vx, y: vy, w, h };
        if (process.env.NODE_ENV !== "production") console.info(`[art] ${name} rasterised in ${Math.round(performance.now() - t0)}ms`);
        resolve(t);
      };
      img.onerror = reject;
      img.src = url;
    });
    cache.set(key, p);
  }
  return p;
}

/** Load a set of illustrations; returns null until all are ready. */
export function useArt(names: readonly ArtName[], pxWidth: number | ((name: ArtName) => number)) {
  const [tex, setTex] = useState<Record<string, THREE.Texture> | null>(null);
  const key = names.join(",");
  useEffect(() => {
    let alive = true;
    Promise.all(names.map((n) => rasterize(n, typeof pxWidth === "number" ? pxWidth : pxWidth(n)))).then((list) => {
      if (!alive) return;
      const rec: Record<string, THREE.Texture> = {};
      names.forEach((n, i) => (rec[n] = list[i]));
      setTex(rec);
    });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, typeof pxWidth === "number" ? pxWidth : 0]);
  return tex;
}

/* ---------------------------- the card ---------------------------- */

const vert = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const frag = /* glsl */ `
uniform sampler2D map;
uniform vec3 tint;
uniform vec3 flash;
uniform float flashAmt;
uniform float flashSide;
uniform float opacity;
varying vec2 vUv;
void main() {
  vec4 c = texture2D(map, vUv);
  if (c.a < 0.04) discard;
  vec3 col = c.rgb * tint;
  // siren light rakes across from one side
  float edge = flashSide > 0.0 ? vUv.x : 1.0 - vUv.x;
  col += flash * flashAmt * (0.25 + 0.75 * smoothstep(0.35, 1.0, edge));
  gl_FragColor = vec4(col, c.a * opacity);
  #include <colorspace_fragment>
}`;

/** The illustrated-card material: unlit inked colour, night tint, siren wash from one side. */
export function cardMaterial(map: THREE.Texture) {
  return new THREE.ShaderMaterial({
    uniforms: {
      map: { value: map },
      tint: { value: new THREE.Color(0.94, 0.92, 1.0) },
      flash: { value: new THREE.Color(0, 0, 0) },
      flashAmt: { value: 0 },
      flashSide: { value: 1 },
      opacity: { value: 1 },
    },
    vertexShader: vert,
    fragmentShader: frag,
    transparent: true,
    depthWrite: true,
    toneMapped: false,
  });
}

/** Depth material so a card casts a shadow in the shape of the drawing, not a rectangle. */
export function cardDepthMaterial(map: THREE.Texture) {
  return new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map, alphaTest: 0.5 });
}

let shadowTex: THREE.Texture | null = null;
export function contactShadow() {
  if (shadowTex) return shadowTex;
  const cv = document.createElement("canvas");
  cv.width = cv.height = 128;
  const c = cv.getContext("2d")!;
  const gr = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, "rgba(0,0,0,0.75)");
  gr.addColorStop(0.6, "rgba(0,0,0,0.35)");
  gr.addColorStop(1, "rgba(0,0,0,0)");
  c.fillStyle = gr;
  c.fillRect(0, 0, 128, 128);
  shadowTex = new THREE.CanvasTexture(cv);
  return shadowTex;
}

export interface CutoutHandle {
  root: THREE.Group;
  setArt: (name: ArtName) => void;
  setFlash: (color: THREE.ColorRepresentation, amount: number, side?: 1 | -1) => void;
  setOpacity: (v: number) => void;
  /** extra jitter (engine idle / kick-start) 0..1 */
  setShake: (v: number) => void;
  /** world-space point on the card from normalised art coords (0..1, y down) */
  pointAt: (u: number, v: number) => THREE.Vector3;
  height: number;
}

interface Props {
  textures: Record<string, THREE.Texture>;
  initial: ArtName;
  /** card height in world units */
  height: number;
  /** subtle idle breathing */
  breathe?: number;
  shadowWidth?: number;
  phase?: number;
}

export const Cutout = forwardRef<CutoutHandle, Props>(function Cutout({ textures, initial, height, breathe = 0.012, shadowWidth = 1, phase = 0 }, ref) {
  const root = useRef<THREE.Group>(null!);
  const card = useRef<THREE.Group>(null!);
  const mesh = useRef<THREE.Mesh>(null!);
  const shake = useRef(0);
  const current = useRef<ArtName>(initial);
  const tmpQ = useMemo(() => new THREE.Quaternion(), []);
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          map: { value: textures[initial] },
          tint: { value: new THREE.Color(0.94, 0.92, 1.0) },
          flash: { value: new THREE.Color(0, 0, 0) },
          flashAmt: { value: 0 },
          flashSide: { value: 1 },
          opacity: { value: 1 },
        },
        vertexShader: vert,
        fragmentShader: frag,
        transparent: true,
        depthWrite: true,
        toneMapped: false,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const aspect = (name: ArtName) => (textures[name]?.userData.aspect as number) ?? 1;
  const applyArt = (name: ArtName) => {
    current.current = name;
    mat.uniforms.map.value = textures[name];
    const a = aspect(name);
    mesh.current.scale.set(height * a, height, 1);
    mesh.current.position.y = height / 2; // feet on the ground
  };

  useImperativeHandle(ref, () => ({
    get root() {
      return root.current;
    },
    setArt: applyArt,
    setFlash: (color, amount, side = 1) => {
      (mat.uniforms.flash.value as THREE.Color).set(color);
      mat.uniforms.flashAmt.value = amount;
      mat.uniforms.flashSide.value = side;
    },
    setOpacity: (v) => {
      mat.uniforms.opacity.value = v;
    },
    setShake: (v) => {
      shake.current = v;
    },
    pointAt: (u, v) => {
      const a = aspect(current.current);
      const local = new THREE.Vector3((u - 0.5) * height * a, (1 - v) * height, 0.02);
      return card.current.localToWorld(local);
    },
    height,
  }));

  useEffect(() => {
    applyArt(initial);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useFrame((state) => {
    // yaw-only billboard: face the camera but stay upright
    const cam = state.camera.position;
    const p = root.current.getWorldPosition(new THREE.Vector3());
    const yaw = Math.atan2(cam.x - p.x, cam.z - p.z);
    const parentQ = root.current.parent ? root.current.parent.getWorldQuaternion(tmpQ) : tmpQ.identity();
    const parentYaw = new THREE.Euler().setFromQuaternion(parentQ, "YXZ").y;
    card.current.rotation.y = yaw - parentYaw - root.current.rotation.y;

    const t = state.clock.elapsedTime + phase;
    const s = 1 + Math.sin(t * 2.2) * breathe;
    card.current.scale.set(1, s, 1);
    const k = shake.current;
    card.current.position.x = k ? Math.sin(t * 61) * 0.012 * k : 0;
    card.current.position.y = k ? Math.abs(Math.sin(t * 47)) * 0.02 * k : 0;
  });

  return (
    <group ref={root}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]} scale={[height * 0.55 * shadowWidth, height * 0.22, 1]}>
        <planeGeometry />
        <meshBasicMaterial map={contactShadow()} transparent depthWrite={false} />
      </mesh>
      <group ref={card}>
        <mesh ref={mesh} material={mat} position={[0, 0, 0]}>
          <planeGeometry args={[1, 1]} />
        </mesh>
      </group>
    </group>
  );
});
