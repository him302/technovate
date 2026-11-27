"use client";

/**
 * THE BULLET — DETAIL MODEL FOR THE SILENCER CLOSE-UP
 * ---------------------------------------------------
 * The wide shots use the illustrated front-view bike. When the camera whips
 * round to the rear-side angle, this physically-based model takes over:
 * Royal Enfield Classic 350 / Bullet-style rear half — long chrome
 * silencer, spoked rear wheel with drum hub, twin chrome-sprung shocks,
 * valanced mudguard, tail lamp, grab rail, pillion pad, side box,
 * swingarm and a glimpse of the finned single.
 *
 * Built in metres facing +z (right side, with the exhaust, is −x), then
 * scaled to match the illustrated cast. Chrome and gloss paint reflect a
 * baked neon-street environment so metal catches sodium, purple and acid
 * light as the camera moves.
 */
import { forwardRef, useImperativeHandle, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { RoundedBoxGeometry } from "@react-three/drei";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/** metres → world units (the illustrated cast is drawn at the same scale) */
export const BULLET_SCALE = 1.19;
/** the detail model sits a little further from the wall than the card, so the rear tyre clears the kerb */
export const BULLET_OFFSET_Z = 0.55;
const R_WHEEL = 0.33;
const REAR_Z = -0.68;
/** silencer outlet in bike-local metres */
export const SILENCER_OUT = new THREE.Vector3(-0.205, 0.377, -1.02);
const UP = new THREE.Vector3(0, 1, 0);

export type BikePoint = "grip" | "key" | "lamp" | "speedo" | "rearWheel" | "shock" | "seat" | "pillion" | "tank";

/** Local (metre) positions of points the camera frames in the startup shots. */
const POINTS: Record<BikePoint, [number, number, number]> = {
  grip: [-0.36, 1.18, 0.39],
  key: [0.06, 1.075, 0.535],
  lamp: [0, 0.97, 0.68],
  speedo: [0, 1.1, 0.48],
  rearWheel: [-0.05, 0.33, -0.68],
  shock: [-0.13, 0.56, -0.52],
  seat: [0, 0.89, -0.2],
  pillion: [0, 0.87, -0.6],
  tank: [0, 0.95, 0.2],
};

export interface BulletRearHandle {
  root: THREE.Group;
  /** world-space silencer outlet and its exhaust direction */
  outlet: () => { pos: THREE.Vector3; dir: THREE.Vector3 };
  /** 0 = parked, ~0.3 = kick-start jolts, 1 = running */
  setVibration: (v: number) => void;
  setTail: (on: boolean) => void;
  /** road speed in world units/s: spins both wheels and works the shocks */
  setSpeed: (v: number) => void;
  /** 0..1 headlamp level (flickers as it catches) */
  setHeadlight: (v: number) => void;
  /** ignition: key turns, speedo needle sweeps, green neutral lamp lights */
  setIgnition: (on: boolean) => void;
  point: (name: BikePoint) => THREE.Vector3;
}

/* ---------------------------- neon street env map ---------------------------- */

function useStreetEnv() {
  const gl = useThree((s) => s.gl);
  return useMemo(() => {
    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#07060c");
    const strip = (color: string, w: number, h: number, pos: [number, number, number], intensity = 4) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity), side: THREE.DoubleSide }));
      m.position.set(...pos);
      m.lookAt(0, 0, 0);
      scene.add(m);
    };
    strip("#ffb347", 3, 1.6, [-4, 5, 3], 6); // sodium lamp
    strip("#9d7bff", 8, 0.5, [0, 2, -6], 5); // purple neon on the wall
    strip("#b8f03d", 0.4, 5, [6, 2, -2], 4); // acid neon tube
    strip("#d96fe0", 3, 0.4, [-6, 1, -3], 4); // pink sign
    strip("#4a9be8", 2, 1.2, [5, 1.5, 5], 4); // police strobe
    strip("#ff2a3d", 1.2, 1.2, [3, 1.2, 6], 3); // police red
    strip("#2a2440", 20, 6, [0, -4, 0], 1); // wet asphalt bounce
    const pmrem = new THREE.PMREMGenerator(gl);
    const env = pmrem.fromScene(scene, 0.02).texture;
    pmrem.dispose();
    return env;
  }, [gl]);
}

/* ---------------------------- geometry helpers ---------------------------- */

function rod(a: THREE.Vector3, b: THREE.Vector3, r: number, seg = 10) {
  const d = b.clone().sub(a);
  const g = new THREE.CylinderGeometry(r, r, d.length(), seg);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, d.clone().normalize()));
  const m = a.clone().add(b).multiplyScalar(0.5);
  g.translate(m.x, m.y, m.z);
  return g;
}

function spokes() {
  const parts: THREE.BufferGeometry[] = [];
  const n = 40;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const side = i % 2 ? 1 : -1;
    const A = new THREE.Vector3(0.05 * side, Math.sin(a) * 0.07, Math.cos(a) * 0.07);
    const b = a + 0.42 * side;
    const B = new THREE.Vector3(0.012 * side, Math.sin(b) * 0.232, Math.cos(b) * 0.232);
    parts.push(rod(A, B, 0.0022, 4));
  }
  return mergeGeometries(parts)!;
}

function treads() {
  // fine, flush tread blocks in a staggered pattern — classic road tyre, not a knobbly
  const parts: THREE.BufferGeometry[] = [];
  const n = 110;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    for (const s of [-1, 1]) {
      const g = new THREE.BoxGeometry(0.026, 0.0045, 0.011);
      g.rotateX(a);
      const off = i % 2 ? 0.006 : -0.006;
      g.translate(0.021 * s + off, Math.sin(a) * (R_WHEEL - 0.001), Math.cos(a) * (R_WHEEL - 0.001));
      parts.push(g);
    }
  }
  return mergeGeometries(parts)!;
}

function helix(r: number, h: number, turns: number) {
  const pts: THREE.Vector3[] = [];
  const n = turns * 16;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const a = t * turns * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(a) * r, t * h - h / 2, Math.sin(a) * r));
  }
  return new THREE.CatmullRomCurve3(pts);
}

/** Silencer profile, lathed around its own axis: long body, taper, end cap with recessed outlet. */
function silencer() {
  const p: THREE.Vector2[] = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.03, 0.0),
    new THREE.Vector2(0.034, 0.02),
    new THREE.Vector2(0.052, 0.09),
    new THREE.Vector2(0.056, 0.12),
    new THREE.Vector2(0.056, 0.64),
    new THREE.Vector2(0.054, 0.66),
    new THREE.Vector2(0.046, 0.74),
    new THREE.Vector2(0.044, 0.76),
    new THREE.Vector2(0.046, 0.775),
    new THREE.Vector2(0.046, 0.785),
    new THREE.Vector2(0.03, 0.786),
    new THREE.Vector2(0.024, 0.77),
    new THREE.Vector2(0.024, 0.74),
  ];
  const g = new THREE.LatheGeometry(p, 48);
  return g; // axis along +y, outlet end at y = 0.786
}

function drumHub() {
  const p = [
    [0.02, -0.075],
    [0.06, -0.075],
    [0.095, -0.06],
    [0.098, -0.02],
    [0.085, 0.0],
    [0.07, 0.03],
    [0.075, 0.06],
    [0.04, 0.075],
    [0.02, 0.075],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  const g = new THREE.LatheGeometry(p, 40);
  g.rotateZ(Math.PI / 2); // axis along x
  return g;
}

function numberPlate() {
  const cv = document.createElement("canvas");
  cv.width = 256;
  cv.height = 96;
  const c = cv.getContext("2d")!;
  c.fillStyle = "#f4f2ec";
  c.fillRect(0, 0, 256, 96);
  c.strokeStyle = "#0b0b0d";
  c.lineWidth = 6;
  c.strokeRect(4, 4, 248, 88);
  c.fillStyle = "#0b0b0d";
  c.font = "bold 46px Arial Black, Arial, sans-serif";
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillText("CG TV 08", 128, 50);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}


function speedoDial() {
  const cv = document.createElement("canvas");
  cv.width = cv.height = 128;
  const c = cv.getContext("2d")!;
  c.fillStyle = "#f2efe6";
  c.beginPath();
  c.arc(64, 64, 64, 0, Math.PI * 2);
  c.fill();
  c.strokeStyle = "#111";
  c.lineWidth = 3;
  for (let i = 0; i <= 12; i++) {
    const a = Math.PI * 0.75 + (i / 12) * Math.PI * 1.5;
    c.beginPath();
    c.moveTo(64 + Math.cos(a) * 50, 64 + Math.sin(a) * 50);
    c.lineTo(64 + Math.cos(a) * (i % 2 ? 56 : 58), 64 + Math.sin(a) * (i % 2 ? 56 : 58));
    c.stroke();
  }
  c.fillStyle = "#c21a2a";
  c.font = "bold 14px Arial";
  c.textAlign = "center";
  c.fillText("km/h", 64, 92);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function crashGuard(side: 1 | -1) {
  return new THREE.TubeGeometry(
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.07 * side, 0.66, 0.42),
      new THREE.Vector3(0.24 * side, 0.6, 0.4),
      new THREE.Vector3(0.31 * side, 0.45, 0.33),
      new THREE.Vector3(0.29 * side, 0.3, 0.2),
      new THREE.Vector3(0.12 * side, 0.26, 0.1),
    ]),
    50,
    0.014,
    10,
    false,
  );
}

/* ---------------------------- the model ---------------------------- */

export const BulletRear = forwardRef<BulletRearHandle>(function BulletRear(_, ref) {
  const root = useRef<THREE.Group>(null!);
  const body = useRef<THREE.Group>(null!);
  const wheel = useRef<THREE.Group>(null!);
  const tail = useRef<THREE.MeshStandardMaterial>(null);
  const tailLight = useRef<THREE.PointLight>(null);
  const vib = useRef(0);
  const tailOn = useRef(false);
  const frontWheel = useRef<THREE.Group>(null!);
  const speed = useRef(0);
  const lampWant = useRef(0);
  const lampVal = useRef(0);
  const ign = useRef(false);
  const ignT = useRef(0);
  const keyRef = useRef<THREE.Group>(null!);
  const needle = useRef<THREE.Group>(null!);
  const neutral = useRef<THREE.MeshStandardMaterial>(null);
  const lens = useRef<THREE.MeshStandardMaterial>(null);
  const beam = useRef<THREE.SpotLight>(null);
  const glow = useRef<THREE.Sprite>(null);
  const shocks = useRef<THREE.Group[]>([]);
  const lastT = useRef(0);
  const beamTarget = useMemo(() => {
    const o = new THREE.Object3D();
    o.position.set(0, 0.2, 6);
    return o;
  }, []);
  const glowTex = useMemo(() => {
    const cv = document.createElement("canvas");
    cv.width = cv.height = 128;
    const c = cv.getContext("2d")!;
    const gr = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, "rgba(255,236,190,1)");
    gr.addColorStop(0.25, "rgba(255,199,100,0.6)");
    gr.addColorStop(1, "rgba(255,199,100,0)");
    c.fillStyle = gr;
    c.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(cv);
  }, []);
  const env = useStreetEnv();

  const mat = useMemo(() => {
    const chrome = new THREE.MeshStandardMaterial({ color: "#ffffff", metalness: 1, roughness: 0.07, envMap: env, envMapIntensity: 1.8 });
    const satin = new THREE.MeshStandardMaterial({ color: "#c9ced8", metalness: 0.9, roughness: 0.32, envMap: env });
    const paint = new THREE.MeshPhysicalMaterial({ color: "#0b0b10", metalness: 0.35, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.04, envMap: env, envMapIntensity: 1.4 });
    const frame = new THREE.MeshStandardMaterial({ color: "#0e0e12", metalness: 0.4, roughness: 0.45, envMap: env });
    const rubber = new THREE.MeshStandardMaterial({ color: "#121214", metalness: 0, roughness: 0.88 });
    const leather = new THREE.MeshStandardMaterial({ color: "#16110e", metalness: 0, roughness: 0.55, envMap: env, envMapIntensity: 0.4 });
    const alu = new THREE.MeshStandardMaterial({ color: "#9aa1ad", metalness: 0.85, roughness: 0.38, envMap: env });
    const black = new THREE.MeshStandardMaterial({ color: "#07070a", metalness: 0.2, roughness: 0.6 });
    return { chrome, satin, paint, frame, rubber, leather, alu, black };
  }, [env]);

  const geo = useMemo(() => {
    const g = {
      spokes: spokes(),
      treads: treads(),
      silencer: silencer(),
      hub: drumHub(),
      spring: new THREE.TubeGeometry(helix(0.034, 0.24, 7), 140, 0.0065, 6, false),
      header: new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(-0.05, 0.64, 0.26),
          new THREE.Vector3(-0.14, 0.56, 0.32),
          new THREE.Vector3(-0.2, 0.4, 0.2),
          new THREE.Vector3(-0.205, 0.32, 0.0),
          new THREE.Vector3(-0.205, 0.322, -0.22),
        ]),
        60,
        0.021,
        14,
        false,
      ),
      rail: new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(0.13, 0.86, -0.42),
          new THREE.Vector3(0.14, 0.9, -0.74),
          new THREE.Vector3(0.0, 0.92, -0.86),
          new THREE.Vector3(-0.14, 0.9, -0.74),
          new THREE.Vector3(-0.13, 0.86, -0.42),
        ]),
        60,
        0.011,
        8,
        false,
      ),
      fins: mergeGeometries(
        Array.from({ length: 9 }, (_, i) => {
          const r = 0.13 - i * 0.004;
          const c = new THREE.CylinderGeometry(r, r, 0.012, 28);
          c.translate(0, i * 0.03, 0);
          return c;
        }),
      )!,
      plate: numberPlate(),
      dial: speedoDial(),
      bar: new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(-0.43, 1.185, 0.385),
          new THREE.Vector3(-0.3, 1.17, 0.405),
          new THREE.Vector3(-0.16, 1.125, 0.47),
          new THREE.Vector3(0, 1.115, 0.49),
          new THREE.Vector3(0.16, 1.125, 0.47),
          new THREE.Vector3(0.3, 1.17, 0.405),
          new THREE.Vector3(0.43, 1.185, 0.385),
        ]),
        80,
        0.012,
        10,
        false,
      ),
      guardL: crashGuard(1),
      guardR: crashGuard(-1),
    };
    return g;
  }, []);

  useImperativeHandle(ref, () => ({
    get root() {
      return root.current;
    },
    outlet: () => {
      const pos = body.current.localToWorld(SILENCER_OUT.clone());
      const q = body.current.getWorldQuaternion(new THREE.Quaternion());
      const dir = new THREE.Vector3(0, 0.07, -1).applyQuaternion(q).normalize();
      return { pos, dir };
    },
    setVibration: (v) => {
      vib.current = v;
    },
    setTail: (on) => {
      tailOn.current = on;
    },
    setSpeed: (v) => {
      speed.current = v;
    },
    setHeadlight: (v) => {
      lampWant.current = v;
    },
    setIgnition: (on) => {
      ign.current = on;
      ignT.current = 0;
    },
    point: (name) => body.current.localToWorld(new THREE.Vector3(...POINTS[name])),
  }));

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const v = vib.current;
    // single-cylinder thump: low-frequency judder, not a buzz
    const thump = Math.max(0, Math.sin(t * 2 * Math.PI * 12.5)) ** 3;
    body.current.position.y = v * (0.0025 * thump + 0.0008 * Math.sin(t * 177));
    body.current.position.x = v * 0.0008 * Math.sin(t * 131);
    body.current.rotation.z = v * 0.0016 * Math.sin(t * 2 * Math.PI * 12.5);
    if (tail.current) tail.current.emissiveIntensity = tailOn.current ? 4 + Math.sin(t * 9) * 0.3 : 1.2;
    if (tailLight.current) tailLight.current.intensity = tailOn.current ? 6 : 1.5;

    const dt = Math.min(Math.max(t - lastT.current, 0), 0.05);
    lastT.current = t;
    // wheels roll with road speed (world units -> metres)
    const spin = (speed.current / BULLET_SCALE / R_WHEEL) * dt;
    wheel.current.rotation.x += spin;
    frontWheel.current.rotation.x += spin;
    // shocks: idle judder plus travel over the road
    const travel = v * 0.012 * thump + Math.min(1, speed.current / 12) * 0.02 * Math.sin(t * 9.3);
    shocks.current.forEach((sh, i) => sh && (sh.scale.y = 1 - travel * (i ? 1.1 : 0.9)));

    // ignition: key turns, needle sweeps full scale and settles, neutral lamp glows
    ignT.current += dt;
    keyRef.current.rotation.y += ((ign.current ? -Math.PI / 2 : 0) - keyRef.current.rotation.y) * Math.min(1, dt * 14);
    const sweep = ign.current ? (ignT.current < 0.45 ? ignT.current / 0.45 : Math.max(0.08, 1 - (ignT.current - 0.45) / 0.5)) : 0;
    needle.current.rotation.z = 2.2 - sweep * 4.0 - Math.min(1, speed.current / 30) * 3.4;
    if (neutral.current) neutral.current.emissiveIntensity = ign.current && speed.current < 0.5 ? 3.5 : 0.05;

    // headlamp catches with a flicker
    lampVal.current += (lampWant.current - lampVal.current) * Math.min(1, dt * 5);
    const flick = lampWant.current > 0 && lampVal.current < 0.85 ? (Math.sin(t * 80) > 0.1 ? 1 : 0.2) : 1;
    const lv = lampVal.current * flick;
    if (lens.current) lens.current.emissiveIntensity = 0.15 + lv * 6;
    if (beam.current) beam.current.intensity = lv * 140;
    if (glow.current) {
      glow.current.material.opacity = lv * 0.95;
      glow.current.scale.setScalar(0.15 + lv * 0.9);
    }
  });

  const shock = (x: number, i: number) => (
    <group ref={(gr) => void (gr && (shocks.current[i] = gr))} position={[x, 0.56, -0.52]} rotation={[-0.36, 0, 0]}>
      <mesh material={mat.chrome} geometry={geo.spring} />
      <mesh material={mat.chrome}>
        <cylinderGeometry args={[0.012, 0.012, 0.36, 12]} />
      </mesh>
      <mesh material={mat.chrome} position={[0, 0.15, 0]}>
        <cylinderGeometry args={[0.042, 0.042, 0.1, 24]} />
      </mesh>
      <mesh material={mat.black} position={[0, 0.205, 0]}>
        <cylinderGeometry args={[0.026, 0.03, 0.03, 16]} />
      </mesh>
      <mesh material={mat.satin} position={[0, -0.17, 0]} rotation={[0, 0, Math.PI / 2]}>
        <torusGeometry args={[0.018, 0.007, 8, 16]} />
      </mesh>
    </group>
  );

  return (
    <group ref={root} scale={BULLET_SCALE}>
      <group ref={body}>
        {/* ---------------- rear wheel ---------------- */}
        <group ref={wheel} position={[0, R_WHEEL, REAR_Z]}>
          <mesh material={mat.rubber} rotation={[0, Math.PI / 2, 0]} scale={[1, 1, 1.15]}>
            <torusGeometry args={[R_WHEEL - 0.058, 0.062, 24, 72]} />
          </mesh>
          <mesh material={mat.rubber} geometry={geo.treads} />
          <mesh material={mat.chrome} rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[0.24, 0.011, 10, 72]} />
          </mesh>
          {[-0.022, 0.022].map((x) => (
            <mesh key={x} material={mat.chrome} position={[x, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
              <torusGeometry args={[0.247, 0.006, 8, 72]} />
            </mesh>
          ))}
          <mesh material={mat.chrome} geometry={geo.spokes} />
          <mesh material={mat.alu} geometry={geo.hub} />
          <mesh material={mat.chrome} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.024, 0.024, 0.2, 16]} />
          </mesh>
          {/* brake torque arm */}
          <mesh material={mat.frame} position={[0.09, 0.02, 0.12]} rotation={[0.2, 0, 0]}>
            <boxGeometry args={[0.012, 0.02, 0.26]} />
          </mesh>
        </group>

        {/* ---------------- valanced rear mudguard ---------------- */}
        <mesh material={mat.paint} position={[0, R_WHEEL, REAR_Z]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.37, 0.37, 0.15, 48, 1, true, 0.55, 2.55]} />
        </mesh>
        <mesh material={mat.paint} position={[0, R_WHEEL, REAR_Z]} rotation={[0, 0, Math.PI / 2]} scale={[0.985, 0.985, 0.985]}>
          <cylinderGeometry args={[0.37, 0.37, 0.15, 48, 1, true, 0.55, 2.55]} />
        </mesh>
        {[-0.085, 0.085].map((x) => (
          <group key={x}>
            <mesh material={mat.chrome} geometry={rod(new THREE.Vector3(x, R_WHEEL, REAR_Z), new THREE.Vector3(x, 0.66, -0.96), 0.007)} />
            <mesh material={mat.chrome} geometry={rod(new THREE.Vector3(x, 0.52, -0.42), new THREE.Vector3(x, 0.62, -0.98), 0.006)} />
          </group>
        ))}

        {/* ---------------- tail lamp + plate ---------------- */}
        <group position={[0, 0.71, -1.02]} rotation={[0.35, 0, 0]}>
          <mesh material={mat.chrome} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.05, 0.042, 0.05, 28]} />
          </mesh>
          <mesh position={[0, 0, -0.027]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.042, 0.042, 0.006, 28]} />
            <meshStandardMaterial ref={tail} color="#7a0a12" emissive="#ff1c2e" emissiveIntensity={1.2} roughness={0.25} />
          </mesh>
          <pointLight ref={tailLight} position={[0, 0, -0.15]} color="#ff2a3d" intensity={1.5} distance={2.2} decay={2} />
        </group>
        <mesh position={[0, 0.58, -1.06]} rotation={[0.25, Math.PI, 0]}>
          <planeGeometry args={[0.22, 0.083]} />
          <meshStandardMaterial map={geo.plate} roughness={0.5} />
        </mesh>

        {/* ---------------- grab rail, pillion pad, saddle ---------------- */}
        <mesh material={mat.chrome} geometry={geo.rail} />
        <mesh material={mat.leather} position={[0, 0.865, -0.6]}>
          <RoundedBoxGeometry args={[0.27, 0.07, 0.3]} radius={0.03} smoothness={4} />
        </mesh>
        <mesh material={mat.leather} position={[0, 0.885, -0.2]} rotation={[0.05, 0, 0]}>
          <RoundedBoxGeometry args={[0.3, 0.08, 0.34]} radius={0.035} smoothness={4} />
        </mesh>
        {[-0.09, 0.09].map((x) => (
          <mesh key={x} material={mat.chrome} position={[x, 0.82, -0.3]} geometry={geo.spring} scale={[0.65, 0.32, 0.65]} />
        ))}

        {/* ---------------- twin shocks, swingarm, frame ---------------- */}
        {shock(-0.13, 0)}
        {shock(0.13, 1)}
        {[-0.115, 0.115].map((x) => (
          <group key={x}>
            <mesh material={mat.frame} geometry={rod(new THREE.Vector3(x, 0.36, -0.12), new THREE.Vector3(x, R_WHEEL, REAR_Z), 0.022)} />
            <mesh material={mat.frame} geometry={rod(new THREE.Vector3(x * 0.85, 0.84, -0.32), new THREE.Vector3(x, 0.62, -0.62), 0.016)} />
          </group>
        ))}
        <mesh material={mat.frame} geometry={rod(new THREE.Vector3(0, 0.84, 0.4), new THREE.Vector3(0, 0.84, -0.34), 0.026)} />
        {/* chain guard (left side) */}
        <mesh material={mat.paint} position={[0.125, 0.39, -0.4]} rotation={[0.04, 0, 0]}>
          <RoundedBoxGeometry args={[0.03, 0.07, 0.52]} radius={0.012} smoothness={2} />
        </mesh>

        {/* ---------------- side boxes with badge ---------------- */}
        {[-1, 1].map((s) => (
          <group key={s} position={[0.155 * s, 0.64, -0.28]}>
            <mesh material={mat.paint}>
              <RoundedBoxGeometry args={[0.075, 0.22, 0.26]} radius={0.03} smoothness={4} />
            </mesh>
            <mesh material={mat.chrome} position={[0.039 * s, 0.01, 0]} rotation={[0, (Math.PI / 2) * s, 0]}>
              <circleGeometry args={[0.04, 28]} />
            </mesh>
            <mesh material={mat.black} position={[0.04 * s, 0.01, 0]} rotation={[0, (Math.PI / 2) * s, 0]}>
              <ringGeometry args={[0.028, 0.032, 28]} />
            </mesh>
          </group>
        ))}

        {/* ---------------- the silencer (right side, −x) ---------------- */}
        <mesh material={mat.chrome} geometry={geo.header} />
        <group position={[-0.205, 0.322, -0.235]} rotation={[-Math.PI / 2 + 0.07, 0, 0]}>
          <mesh material={mat.chrome} geometry={geo.silencer} />
          {/* dark throat inside the outlet */}
          <mesh position={[0, 0.745, 0]} material={mat.black}>
            <cylinderGeometry args={[0.022, 0.022, 0.06, 20]} />
          </mesh>
          {/* mounting bracket */}
          <mesh material={mat.satin} position={[0.05, 0.36, 0]}>
            <boxGeometry args={[0.05, 0.03, 0.006]} />
          </mesh>
          {/* heat-straw tint ring near the joint */}
          <mesh position={[0, 0.03, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.036, 0.006, 8, 32]} />
            <meshStandardMaterial color="#c9a36a" metalness={1} roughness={0.2} envMap={env} />
          </mesh>
        </group>
        <mesh material={mat.satin} geometry={rod(new THREE.Vector3(-0.205, 0.36, -0.62), new THREE.Vector3(-0.15, 0.56, -0.56), 0.008)} />
        {/* kick-start lever + footpegs */}
        <mesh material={mat.chrome} geometry={rod(new THREE.Vector3(-0.17, 0.44, -0.2), new THREE.Vector3(-0.21, 0.3, -0.04), 0.012)} />
        {[-1, 1].map((s) => (
          <group key={s}>
            <mesh material={mat.rubber} geometry={rod(new THREE.Vector3(0.1 * s, 0.44, -0.46), new THREE.Vector3(0.22 * s, 0.44, -0.46), 0.016)} />
            <mesh material={mat.rubber} geometry={rod(new THREE.Vector3(0.1 * s, 0.32, 0.0), new THREE.Vector3(0.25 * s, 0.32, 0.0), 0.018)} />
          </group>
        ))}

        {/* ---------------- a glimpse of the engine ---------------- */}
        <group position={[0, 0.48, 0.12]} rotation={[0.22, 0, 0]}>
          <mesh material={mat.alu} geometry={geo.fins} />
          <mesh material={mat.black} position={[0, 0.12, 0]}>
            <cylinderGeometry args={[0.09, 0.09, 0.26, 20]} />
          </mesh>
        </group>
        <mesh material={mat.alu} position={[0, 0.38, -0.02]}>
          <RoundedBoxGeometry args={[0.26, 0.24, 0.42]} radius={0.06} smoothness={4} />
        </mesh>
        <mesh material={mat.chrome} position={[-0.135, 0.38, 0.02]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.12, 0.12, 0.02, 40]} />
        </mesh>

        {/* ================= FRONT HALF ================= */}
        {/* front wheel */}
        <group ref={frontWheel} position={[0, R_WHEEL, 0.69]}>
          <mesh material={mat.rubber} rotation={[0, Math.PI / 2, 0]} scale={[1, 1, 1.05]}>
            <torusGeometry args={[R_WHEEL - 0.055, 0.055, 24, 72]} />
          </mesh>
          <mesh material={mat.rubber} geometry={geo.treads} />
          <mesh material={mat.chrome} rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[0.24, 0.011, 10, 72]} />
          </mesh>
          <mesh material={mat.chrome} geometry={geo.spokes} />
          <mesh material={mat.alu} geometry={geo.hub} />
        </group>
        {/* deep front mudguard + stays */}
        <mesh material={mat.paint} position={[0, R_WHEEL, 0.69]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.365, 0.365, 0.13, 48, 1, true, -0.4, 2.4]} />
        </mesh>
        <mesh material={mat.paint} position={[0, R_WHEEL, 0.69]} rotation={[0, 0, Math.PI / 2]} scale={0.985}>
          <cylinderGeometry args={[0.365, 0.365, 0.13, 48, 1, true, -0.4, 2.4]} />
        </mesh>
        {[-0.075, 0.075].map((x) => (
          <mesh key={x} material={mat.chrome} geometry={rod(new THREE.Vector3(x, R_WHEEL, 0.69), new THREE.Vector3(x, 0.6, 0.98), 0.006)} />
        ))}
        {/* fork */}
        {[-0.1, 0.1].map((x) => (
          <group key={x}>
            <mesh material={mat.chrome} geometry={rod(new THREE.Vector3(x, R_WHEEL, 0.69), new THREE.Vector3(x, 0.98, 0.47), 0.026)} />
            <mesh material={mat.satin} geometry={rod(new THREE.Vector3(x, R_WHEEL + 0.02, 0.685), new THREE.Vector3(x, 0.62, 0.6), 0.034)} />
          </group>
        ))}
        {/* headlamp nacelle (casquette), bucket, chrome rim, lens */}
        <mesh material={mat.paint} position={[0, 1.0, 0.52]}>
          <RoundedBoxGeometry args={[0.3, 0.14, 0.2]} radius={0.05} smoothness={4} />
        </mesh>
        <group position={[0, 0.97, 0.6]} rotation={[Math.PI / 2, 0, 0]}>
          <mesh material={mat.paint}>
            <cylinderGeometry args={[0.1, 0.085, 0.16, 40]} />
          </mesh>
          <mesh material={mat.chrome} position={[0, 0.085, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.096, 0.014, 12, 48]} />
          </mesh>
          <mesh position={[0, 0.087, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.088, 40]} />
            <meshStandardMaterial ref={lens} color="#d9d2bc" emissive="#ffd890" emissiveIntensity={0.15} roughness={0.15} metalness={0.2} />
          </mesh>
        </group>
        <sprite ref={glow} position={[0, 0.97, 0.72]}>
          <spriteMaterial map={glowTex} transparent depthWrite={false} blending={THREE.AdditiveBlending} opacity={0} />
        </sprite>
        <primitive object={beamTarget} />
        <spotLight ref={beam} position={[0, 0.97, 0.7]} target={beamTarget} angle={0.48} penumbra={0.55} distance={24} decay={1.3} color="#ffc764" intensity={0} />
        {/* tiger-eye pilot lamps */}
        {[-0.16, 0.16].map((x) => (
          <group key={x} position={[x, 0.95, 0.57]} rotation={[Math.PI / 2, 0, 0]}>
            <mesh material={mat.chrome}>
              <cylinderGeometry args={[0.03, 0.026, 0.06, 20]} />
            </mesh>
            <mesh position={[0, 0.031, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[0.022, 20]} />
              <meshStandardMaterial color="#c98a2a" emissive="#ffb347" emissiveIntensity={0.6} />
            </mesh>
          </group>
        ))}
        {/* speedo pod, needle and green neutral lamp */}
        <group position={[0, 1.1, 0.48]} rotation={[-0.55, 0, 0]}>
          <mesh material={mat.chrome}>
            <cylinderGeometry args={[0.058, 0.058, 0.04, 36]} />
          </mesh>
          <mesh position={[0, 0.021, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.049, 36]} />
            <meshStandardMaterial map={geo.dial} roughness={0.4} />
          </mesh>
          <group ref={needle} position={[0, 0.024, 0]} rotation={[-Math.PI / 2, 0, 2.2]}>
            <mesh position={[0, 0.02, 0]}>
              <planeGeometry args={[0.004, 0.042]} />
              <meshBasicMaterial color="#ff2a3d" />
            </mesh>
          </group>
        </group>
        <mesh position={[0.08, 1.08, 0.5]}>
          <sphereGeometry args={[0.009, 12, 10]} />
          <meshStandardMaterial ref={neutral} color="#1e5a1e" emissive="#3dff6a" emissiveIntensity={0.05} />
        </mesh>
        {/* ignition key in the nacelle */}
        <mesh material={mat.chrome} position={[0.06, 1.07, 0.535]}>
          <cylinderGeometry args={[0.016, 0.016, 0.012, 20]} />
        </mesh>
        <group ref={keyRef} position={[0.06, 1.082, 0.535]}>
          <mesh material={mat.satin} position={[0, 0.012, 0]}>
            <boxGeometry args={[0.006, 0.026, 0.02]} />
          </mesh>
          <mesh material={mat.black} position={[0, 0.032, 0]} rotation={[0, 0, Math.PI / 2]}>
            <torusGeometry args={[0.012, 0.005, 8, 20]} />
          </mesh>
          <mesh position={[0, 0.032, 0]}>
            <boxGeometry args={[0.004, 0.022, 0.022]} />
            <meshStandardMaterial color="#b8f03d" emissive="#b8f03d" emissiveIntensity={0.3} />
          </mesh>
        </group>
        {/* handlebar, grips, levers, mirrors */}
        <mesh material={mat.chrome} geometry={geo.bar} />
        {[-1, 1].map((sx) => (
          <group key={sx}>
            <mesh material={mat.rubber} geometry={rod(new THREE.Vector3(0.3 * sx, 1.17, 0.405), new THREE.Vector3(0.43 * sx, 1.185, 0.385), 0.019, 16)} />
            <mesh material={mat.chrome} geometry={rod(new THREE.Vector3(0.24 * sx, 1.16, 0.43), new THREE.Vector3(0.4 * sx, 1.15, 0.47), 0.006)} />
            <mesh material={mat.chrome} geometry={rod(new THREE.Vector3(0.27 * sx, 1.17, 0.42), new THREE.Vector3(0.3 * sx, 1.42, 0.4), 0.0055)} />
            <group position={[0.305 * sx, 1.46, 0.4]}>
              <mesh material={mat.chrome} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.055, 0.055, 0.018, 32]} />
              </mesh>
              <mesh position={[0, 0, -0.0095]} rotation={[0, Math.PI, 0]}>
                <circleGeometry args={[0.049, 32]} />
                <meshStandardMaterial color="#9fb0d6" metalness={1} roughness={0.02} envMap={env} />
              </mesh>
            </group>
          </group>
        ))}
        {/* tank knee pads, badges, filler */}
        {[-1, 1].map((sx) => (
          <group key={sx}>
            <mesh material={mat.rubber} position={[0.165 * sx, 0.9, 0.05]}>
              <RoundedBoxGeometry args={[0.02, 0.09, 0.15]} radius={0.008} smoothness={2} />
            </mesh>
            <mesh material={mat.chrome} position={[0.176 * sx, 0.97, 0.3]} rotation={[0, (Math.PI / 2) * sx, 0]}>
              <circleGeometry args={[0.03, 24]} />
            </mesh>
          </group>
        ))}
        <mesh material={mat.chrome} position={[0, 1.08, 0.26]}>
          <cylinderGeometry args={[0.038, 0.038, 0.022, 28]} />
        </mesh>
        {/* Indian-Bullet crash guards */}
        <mesh material={mat.chrome} geometry={geo.guardL} />
        <mesh material={mat.chrome} geometry={geo.guardR} />
        {/* down tube */}
        <mesh material={mat.frame} geometry={rod(new THREE.Vector3(0, 0.98, 0.46), new THREE.Vector3(0, 0.28, 0.27), 0.026)} />
        {/* tank tail visible over the saddle */}
        <mesh material={mat.paint} position={[0, 0.94, 0.2]} rotation={[-0.1, 0, 0]} scale={[0.175, 0.135, 0.34]}>
          <sphereGeometry args={[1, 40, 24]} />
        </mesh>
      </group>
    </group>
  );
});
