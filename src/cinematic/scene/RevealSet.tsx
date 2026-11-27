"use client";

/**
 * THE REVEAL — a new place at the end of the run: a towering concrete wall
 * with the massive mural WELCOME TO / TECHNOVATE 8.0 / 2027 / IIIT NAYA
 * RAIPUR, floodlights sweeping it, scaffolding, neon trim, a wet plaza.
 * Built far from the street (hidden by distance + fog) and reached only
 * through the smoke.
 */
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { paintBrick, paintTitle } from "@/lib/graffiti/compositions";
import { C } from "@/lib/palette";

export const REVEAL_ORIGIN = new THREE.Vector3(0, 0, -320);
/** mural centre in set-local coordinates */
export const MURAL = { cx: 0, cy: 10.6, w: 34, z: 0.06 };

function Beam({ x, color, phase, light = true }: { x: number; color: string; phase: number; light?: boolean }) {
  const head = useRef<THREE.Group>(null!);
  const spot = useRef<THREE.SpotLight>(null);
  const target = useMemo(() => new THREE.Object3D(), []);
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        uniforms: { c: { value: new THREE.Color(color) }, o: { value: 0.22 } },
        vertexShader: "varying float vY; void main(){ vY = position.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
        fragmentShader: "uniform vec3 c; uniform float o; varying float vY; void main(){ float a = smoothstep(14.0, -14.0, vY); gl_FragColor = vec4(c, a*o); }",
      }),
    [color],
  );
  useFrame((s) => {
    const t = s.clock.elapsedTime * 0.35 + phase;
    head.current.rotation.z = Math.sin(t) * 0.35;
    head.current.rotation.x = -0.55 + Math.cos(t * 0.8) * 0.12;
    const tip = new THREE.Vector3(0, 28, 0).applyEuler(head.current.rotation).add(head.current.position);
    target.position.copy(tip);
  });
  return (
    <group position={[x, 0, 9]}>
      <mesh position={[0, 0.6, 0]}>
        <boxGeometry args={[0.9, 1.2, 0.9]} />
        <meshStandardMaterial color="#15161a" roughness={0.6} metalness={0.4} />
      </mesh>
      <group ref={head} position={[0, 1.4, 0]}>
        <mesh position={[0, 14, 0]} material={mat}>
          <coneGeometry args={[3.2, 28, 24, 1, true]} />
        </mesh>
        <mesh position={[0, 0.2, 0]}>
          <cylinderGeometry args={[0.5, 0.42, 0.4, 20]} />
          <meshBasicMaterial color="#fff6dc" />
        </mesh>
      </group>
      <primitive object={target} />
      {light && <spotLight ref={spot} position={[0, 1.6, 0]} target={target} angle={0.2} penumbra={0.4} distance={60} decay={1} color={color} intensity={260} />}
    </group>
  );
}

export function RevealSet({ tier }: { tier: string }) {
  const { brick, mural } = useMemo(() => {
    const b = paintBrick(512);
    const bt = new THREE.CanvasTexture(b.color);
    bt.colorSpace = THREE.SRGBColorSpace;
    bt.wrapS = bt.wrapT = THREE.RepeatWrapping;
    bt.repeat.set(10, 5);
    const cv = document.createElement("canvas");
    paintTitle(cv, "wide", tier === "high" ? 1 : 0.7);
    // WELCOME TO strip painted across the top of the mural
    const c = cv.getContext("2d")!;
    const w = cv.width;
    c.save();
    c.translate(w * 0.5, cv.height * 0.12);
    c.rotate(-0.02);
    c.fillStyle = "#0b0b0d";
    c.fillRect(-w * 0.21 + 12, -cv.height * 0.055 + 12, w * 0.42, cv.height * 0.11);
    c.fillStyle = "#f4f2ec";
    c.fillRect(-w * 0.21, -cv.height * 0.055, w * 0.42, cv.height * 0.11);
    c.lineWidth = w * 0.004;
    c.strokeStyle = "#0b0b0d";
    c.strokeRect(-w * 0.21, -cv.height * 0.055, w * 0.42, cv.height * 0.11);
    c.fillStyle = "#0b0b0d";
    c.font = `${Math.round(cv.height * 0.075)}px "Arial Black", Arial, sans-serif`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText("WELCOME  TO", 0, cv.height * 0.004);
    c.restore();
    const mt = new THREE.CanvasTexture(cv);
    mt.colorSpace = THREE.SRGBColorSpace;
    mt.anisotropy = 8;
    return { brick: bt, mural: mt };
  }, [tier]);
  const muralH = (MURAL.w * 2048) / 4096;

  return (
    <group position={REVEAL_ORIGIN}>
      {/* the wall */}
      <mesh position={[0, 12, 0]} receiveShadow>
        <planeGeometry args={[70, 24]} />
        <meshStandardMaterial map={brick} color="#8d8792" roughness={0.9} />
      </mesh>
      <mesh position={[MURAL.cx, MURAL.cy, MURAL.z]}>
        <planeGeometry args={[MURAL.w, muralH]} />
        <meshStandardMaterial map={mural} emissiveMap={mural} emissive="#ffffff" emissiveIntensity={0.55} transparent depthWrite={false} roughness={0.6} />
      </mesh>
      {/* neon trim along the wall top */}
      <mesh position={[0, 21.6, 0.2]}>
        <boxGeometry args={[60, 0.1, 0.1]} />
        <meshBasicMaterial color="#d8ff8a" />
      </mesh>
      <pointLight position={[0, 2, 3]} color="#8f6bff" intensity={60} distance={30} decay={1.2} />
      {/* scaffolding either side */}
      {[-24, 24].map((x) => (
        <group key={x} position={[x, 0, 1.6]}>
          {[0, 1, 2, 3].map((i) => (
            <mesh key={i} position={[(i % 2) * 3 - 1.5, 10, (i > 1 ? 1 : 0) * 1.4]}>
              <cylinderGeometry args={[0.07, 0.07, 20, 8]} />
              <meshStandardMaterial color="#5a5c61" metalness={0.6} roughness={0.4} />
            </mesh>
          ))}
          {[3, 7, 11, 15, 19].map((y) => (
            <mesh key={y} position={[0, y, 0.7]}>
              <boxGeometry args={[3.4, 0.12, 1.6]} />
              <meshStandardMaterial color="#3a3c42" metalness={0.4} roughness={0.6} />
            </mesh>
          ))}
        </group>
      ))}
      {/* wet plaza */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 20]} receiveShadow>
        <planeGeometry args={[90, 44]} />
        <meshStandardMaterial color="#18181d" roughness={0.18} metalness={0.55} />
      </mesh>
      {/* sweeping floodlights */}
      <Beam x={-14} color="#ffe2b0" phase={0} light={false} />
      <Beam x={-5} color={C.orchid} phase={1.7} />
      <Beam x={5} color={C.acid} phase={3.1} />
      <Beam x={14} color="#ffe2b0" phase={4.4} light={false} />
    </group>
  );
}
