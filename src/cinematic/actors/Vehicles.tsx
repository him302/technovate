"use client";

/**
 * Procedural toon police van (ref 3). Faces local +z. The getaway bike lives in Bike.tsx.
 */
import { forwardRef, useImperativeHandle, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBoxGeometry } from "@react-three/drei";
import * as THREE from "three";
import { Part } from "./Part";
import { paintGlow, paintLabel } from "@/lib/graffiti/compositions";
import { C } from "@/lib/palette";

/* ------------------------------------------------------------------ */

export interface VanHandle {
  root: THREE.Group;
  setSpeed: (v: number) => void;
}

export const PoliceVan = forwardRef<VanHandle, { strobe: React.RefObject<number> }>(function PoliceVan({ strobe }, ref) {
  const root = useRef<THREE.Group>(null!);
  const red = useRef<THREE.PointLight>(null);
  const blue = useRef<THREE.PointLight>(null);
  const redBar = useRef<THREE.MeshToonMaterial>(null);
  const blueBar = useRef<THREE.MeshToonMaterial>(null);
  const redGlow = useRef<THREE.Sprite>(null);
  const blueGlow = useRef<THREE.Sprite>(null);
  const wheels = useRef<THREE.Group[]>([]);
  const speed = useRef(0);
  const side = useMemo(() => {
    const t = new THREE.CanvasTexture(paintLabel("POLICE", 1024, 256, "#e8ebf2", "#10131c"));
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
  const redTex = useMemo(() => new THREE.CanvasTexture(paintGlow(128, "#ff2a3d")), []);
  const blueTex = useMemo(() => new THREE.CanvasTexture(paintGlow(128, "#4a9be8")), []);

  useImperativeHandle(ref, () => ({
    get root() {
      return root.current;
    },
    setSpeed: (v) => {
      speed.current = v;
    },
  }));

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    const on = strobe.current ?? 0;
    // double-flash pattern, red and blue alternating
    const ph = (t * 2.4) % 1;
    const r = ph < 0.12 || (ph > 0.2 && ph < 0.32) ? 1 : 0;
    const b = (ph > 0.5 && ph < 0.62) || (ph > 0.7 && ph < 0.82) ? 1 : 0;
    if (red.current) red.current.intensity = r * on * 160;
    if (blue.current) blue.current.intensity = b * on * 160;
    if (redBar.current) redBar.current.emissiveIntensity = 0.3 + r * on * 4;
    if (blueBar.current) blueBar.current.emissiveIntensity = 0.3 + b * on * 4;
    if (redGlow.current) redGlow.current.material.opacity = r * on;
    if (blueGlow.current) blueGlow.current.material.opacity = b * on;
    const a = (speed.current / 0.45) * dt;
    wheels.current.forEach((w) => w && (w.rotation.x += a));
  });

  const sideMat = useMemo(() => new THREE.MeshToonMaterial({ map: side, gradientMap: undefined }), [side]);

  return (
    <group ref={root}>
      {/* body */}
      <Part geo={<RoundedBoxGeometry args={[2.1, 1.7, 4.8]} radius={0.18} />} color="#dfe3ec" position={[0, 1.42, 0]} />
      {/* side panels with POLICE */}
      <mesh position={[1.061, 1.25, -0.4]} rotation={[0, Math.PI / 2, 0]} material={sideMat}>
        <planeGeometry args={[3.2, 0.8]} />
      </mesh>
      <mesh position={[-1.061, 1.25, -0.4]} rotation={[0, -Math.PI / 2, 0]} material={sideMat}>
        <planeGeometry args={[3.2, 0.8]} />
      </mesh>
      {/* windshield + side windows */}
      <Part geo={<boxGeometry args={[1.9, 0.62, 0.05]} />} color="#1a2340" position={[0, 1.88, 2.41]} rotation={[-0.12, 0, 0]} outline={0.015} />
      <Part geo={<boxGeometry args={[0.05, 0.5, 1.0]} />} color="#1a2340" position={[1.06, 1.88, 1.6]} outline={0.012} />
      <Part geo={<boxGeometry args={[0.05, 0.5, 1.0]} />} color="#1a2340" position={[-1.06, 1.88, 1.6]} outline={0.012} />
      {/* bumper + grille */}
      <Part geo={<boxGeometry args={[2.15, 0.3, 0.2]} />} color="#2a2b2e" position={[0, 0.62, 2.45]} />
      <Part geo={<boxGeometry args={[1.3, 0.3, 0.05]} />} color="#141417" position={[0, 0.98, 2.42]} outline={0.01} />
      {/* headlights */}
      {[-0.78, 0.78].map((x) => (
        <Part key={x} geo={<boxGeometry args={[0.36, 0.18, 0.05]} />} color={C.headlight} emissive={C.headlight} emissiveIntensity={2.5} position={[x, 1.0, 2.42]} outline={0.01} />
      ))}
      {/* light bar */}
      <Part geo={<boxGeometry args={[1.6, 0.12, 0.4]} />} color="#141417" position={[0, 2.33, 0.9]} />
      <mesh position={[-0.42, 2.45, 0.9]}>
        <boxGeometry args={[0.72, 0.16, 0.34]} />
        <meshToonMaterial ref={redBar} color={C.siren} emissive={C.siren} emissiveIntensity={0.3} />
      </mesh>
      <mesh position={[0.42, 2.45, 0.9]}>
        <boxGeometry args={[0.72, 0.16, 0.34]} />
        <meshToonMaterial ref={blueBar} color={C.strobe} emissive={C.strobe} emissiveIntensity={0.3} />
      </mesh>
      <sprite ref={redGlow} position={[-0.42, 2.5, 1.1]} scale={3.2}>
        <spriteMaterial map={redTex} transparent depthWrite={false} blending={THREE.AdditiveBlending} opacity={0} />
      </sprite>
      <sprite ref={blueGlow} position={[0.42, 2.5, 1.1]} scale={3.2}>
        <spriteMaterial map={blueTex} transparent depthWrite={false} blending={THREE.AdditiveBlending} opacity={0} />
      </sprite>
      {/* the light bar's spill on the street comes from the film's single siren light (Stage), not two lights here */}
      {/* wheels */}
      {[
        [1.0, 1.55],
        [-1.0, 1.55],
        [1.0, -1.55],
        [-1.0, -1.55],
      ].map(([x, z], i) => (
        <group key={i} position={[x, 0.45, z]}>
          <group ref={(g) => { if (g) wheels.current[i] = g; }}>
            <Part geo={<cylinderGeometry args={[0.45, 0.45, 0.3, 18]} />} color="#141417" rotation={[0, 0, Math.PI / 2]} />
            <Part geo={<boxGeometry args={[0.32, 0.5, 0.08]} />} color="#5a5c61" outline={false} />
          </group>
        </group>
      ))}
    </group>
  );
});
