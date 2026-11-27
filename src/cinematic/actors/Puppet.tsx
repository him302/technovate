"use client";

/**
 * PUPPET — the illustrated boys as cut-out rigs that can act.
 *
 * Layers (all drawn in the shared 560×1100 puppet space, src/art/puppets):
 *   body  — back view (facing the wall) or front view (facing the street)
 *   head  — back / turned / front + expression; two slots that crossfade
 *   arm   — the spray arm on its own pivot at the shoulder, aimed at the
 *           exact point on the wall being painted
 *
 * The rig billboards on yaw only (feet stay planted), casts a real shadow
 * from the drawing's silhouette, takes the siren wash, and has simple
 * acting controls: walk bob, bend down, shake the can, turn the head.
 * Alive when idle: breathing, a slow head tilt and sway, and blinks — any
 * head with a "<name>Blink" texture closes its eyes every few seconds
 * (sometimes twice in a row), like a person does.
 */
import { forwardRef, useImperativeHandle, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { ArtName } from "@/art";
import { PUPPET } from "@/art/puppets";
import { cardDepthMaterial, cardMaterial, contactShadow } from "./Cutout";

export interface PuppetHandle {
  root: THREE.Group;
  setBody: (name: ArtName) => void;
  setHead: (name: ArtName, fade?: number, mirror?: boolean) => void;
  setArm: (name: ArtName | null) => void;
  /** aim the spray arm at a world point (on the wall) */
  aimAt: (world: THREE.Vector3) => void;
  /** absolute arm rotation relative to the drawn pose (radians) */
  setArmAngle: (rad: number) => void;
  armAngle: () => number;
  setWalk: (v: number) => void;
  setBend: (v: number) => void;
  setShake: (v: number) => void;
  setFlash: (c: THREE.ColorRepresentation, amount: number) => void;
  setOpacity: (v: number) => void;
  showHead: (v: boolean) => void;
  nozzle: () => THREE.Vector3;
  /** world position of the head centre (for close-ups) */
  headPoint: () => THREE.Vector3;
}

interface Props {
  textures: Record<string, THREE.Texture>;
  body: ArtName;
  head: ArtName;
  arm?: ArtName | null;
  height: number;
  phase?: number;
  shadows?: boolean;
}

const REST = Math.atan2(PUPPET.shoulder.y - PUPPET.nozzle.y, PUPPET.nozzle.x - PUPPET.shoulder.x); // nozzle direction as drawn

export const Puppet = forwardRef<PuppetHandle, Props>(function Puppet({ textures, body, head, arm = null, height, phase = 0, shadows = false }, ref) {
  const s = height / PUPPET.h;
  const root = useRef<THREE.Group>(null!);
  const card = useRef<THREE.Group>(null!);
  const actor = useRef<THREE.Group>(null!);
  const bodyMesh = useRef<THREE.Mesh>(null!);
  const headA = useRef<THREE.Mesh>(null!);
  const headB = useRef<THREE.Mesh>(null!);
  const armPivot = useRef<THREE.Group>(null!);
  const armMesh = useRef<THREE.Mesh>(null!);
  const nozzleObj = useRef<THREE.Object3D>(null!);
  const st = useRef({ walk: 0, bend: 0, shake: 0, armAngle: 0, armTarget: 0, headFade: 1, headFadeRate: 4, activeHead: 0 as 0 | 1, headOn: true });
  /** blink state: the name shown in each head slot, and the timers */
  const eyes = useRef({ names: [head, head] as [string, string], next: 1.5 + Math.random() * 2.5, until: -1, again: false });
  const tmpV = useMemo(() => new THREE.Vector3(), []);

  const mats = useMemo(
    () => ({
      body: cardMaterial(textures[body]),
      headA: cardMaterial(textures[head]),
      headB: cardMaterial(textures[head]),
      arm: cardMaterial(textures[arm ?? body]),
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  const depth = useMemo(
    () => ({ body: cardDepthMaterial(textures[body]), arm: cardDepthMaterial(textures[arm ?? body]) }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  /** place a layer mesh from its texture's rect in puppet space, relative to an origin */
  const place = (mesh: THREE.Mesh, name: ArtName, ox: number, oy: number) => {
    const r = textures[name].userData.rect as { x: number; y: number; w: number; h: number };
    mesh.scale.set(r.w * s, r.h * s, 1);
    mesh.position.x = (r.x + r.w / 2 - ox) * s;
    mesh.position.y = (oy - (r.y + r.h / 2)) * s;
  };

  const api: PuppetHandle = {
    get root() {
      return root.current;
    },
    setBody: (name) => {
      mats.body.uniforms.map.value = textures[name];
      depth.body.map = textures[name];
      place(bodyMesh.current, name, PUPPET.headCenter.x, 1080);
    },
    setHead: (name, fade = 0.25, mirror = false) => {
      const S = st.current;
      const next = S.activeHead === 0 ? headB.current : headA.current;
      const mat = S.activeHead === 0 ? mats.headB : mats.headA;
      mat.uniforms.map.value = textures[name];
      eyes.current.names[S.activeHead === 0 ? 1 : 0] = name;
      if (eyes.current.until > 0) {
        // a head swap mid-blink: reopen the outgoing head's eyes
        const outMat = S.activeHead === 0 ? mats.headA : mats.headB;
        outMat.uniforms.map.value = textures[eyes.current.names[S.activeHead]];
        eyes.current.until = -1;
      }
      place(next, name, PUPPET.headCenter.x, 1080);
      next.scale.x = Math.abs(next.scale.x) * (mirror ? -1 : 1);
      if (mirror) next.position.x = -next.position.x; // mirror about the neck line
      S.activeHead = S.activeHead === 0 ? 1 : 0;
      S.headFade = fade <= 0 ? 1 : 0;
      S.headFadeRate = fade <= 0 ? 999 : 1 / fade;
    },
    setArm: (name) => {
      armPivot.current.visible = !!name;
      if (!name) return;
      mats.arm.uniforms.map.value = textures[name];
      depth.arm.map = textures[name];
      place(armMesh.current, name, PUPPET.shoulder.x, PUPPET.shoulder.y);
    },
    aimAt: (world) => {
      const local = card.current.worldToLocal(tmpV.copy(world));
      const sx = (PUPPET.shoulder.x - PUPPET.headCenter.x) * s;
      const sy = (1080 - PUPPET.shoulder.y) * s;
      const want = Math.atan2(local.y - sy, local.x - sx);
      st.current.armTarget = THREE.MathUtils.clamp(want - REST, -2.7, 1.0);
    },
    setArmAngle: (rad) => {
      st.current.armTarget = rad;
    },
    armAngle: () => st.current.armTarget,
    setWalk: (v) => {
      st.current.walk = v;
    },
    setBend: (v) => {
      st.current.bend = v;
    },
    setShake: (v) => {
      st.current.shake = v;
    },
    setFlash: (c, a) => {
      for (const m of [mats.body, mats.headA, mats.headB, mats.arm]) {
        (m.uniforms.flash.value as THREE.Color).set(c);
        m.uniforms.flashAmt.value = a;
      }
    },
    setOpacity: (v) => {
      for (const m of [mats.body, mats.headA, mats.headB, mats.arm]) m.uniforms.opacity.value = v;
    },
    showHead: (v) => {
      st.current.headOn = v;
    },
    nozzle: () => nozzleObj.current.getWorldPosition(new THREE.Vector3()),
    headPoint: () => actor.current.localToWorld(new THREE.Vector3(0, (1080 - PUPPET.headCenter.y) * s, 0.02)),
  };
  useImperativeHandle(ref, () => api);

  const inited = useRef(false);
  useFrame((state, dtRaw) => {
    const dt = Math.min(dtRaw, 0.05);
    if (!inited.current) {
      api.setBody(body);
      place(headA.current, head, PUPPET.headCenter.x, 1080);
      headB.current.visible = true;
      mats.headB.uniforms.opacity.value = 0;
      api.setArm(arm);
      inited.current = true;
    }
    // yaw-only billboard
    const cam = state.camera.position;
    const p = root.current.getWorldPosition(tmpV);
    card.current.rotation.y = Math.atan2(cam.x - p.x, cam.z - p.z) - root.current.rotation.y;

    const S = st.current;
    const t = state.clock.elapsedTime + phase;
    // head crossfade
    S.headFade = Math.min(1, S.headFade + dt * S.headFadeRate);
    const aIn = S.activeHead === 0 ? S.headFade : 1 - S.headFade;
    mats.headA.uniforms.opacity.value = aIn * mats.body.uniforms.opacity.value;
    mats.headB.uniforms.opacity.value = (1 - aIn) * mats.body.uniforms.opacity.value;
    headA.current.visible = S.headOn && aIn > 0.01;
    headB.current.visible = S.headOn && aIn < 0.99;

    // blinks: ~120 ms with the lids down, every 2–6 s, now and then a double blink
    const E = eyes.current;
    const live = S.activeHead === 0 ? mats.headA : mats.headB;
    const liveName = E.names[S.activeHead];
    if (E.until > 0 && t > E.until) {
      live.uniforms.map.value = textures[liveName];
      E.until = -1;
      E.next = E.again ? t + 0.16 : t + 2 + Math.random() * 4;
      E.again = false;
    } else if (E.until < 0 && t > E.next && S.headFade >= 1) {
      const closed = textures[`${liveName}Blink`];
      if (closed) {
        live.uniforms.map.value = closed;
        E.until = t + 0.11 + Math.random() * 0.04;
        if (Math.random() < 0.18) E.again = true;
      } else E.next = t + 0.5;
    }
    // the head lives a little: slow tilt and sway, independent of the body
    const tilt = Math.sin(t * 0.63) * 0.018 + Math.sin(t * 1.7) * 0.006;
    headA.current.rotation.z = headB.current.rotation.z = tilt;

    // acting: breathe, walk bob, bend
    const breathe = Math.sin(t * 2.1) * 0.008;
    const step = Math.abs(Math.sin(t * 9.5));
    actor.current.position.y = S.walk * step * 0.05 - S.bend * height * 0.06;
    actor.current.rotation.z = S.walk * Math.sin(t * 9.5) * 0.035 + Math.sin(t * 0.9) * 0.008;
    actor.current.scale.set(1, 1 + breathe - S.bend * 0.1, 1);

    // spray arm: eases toward its aim, shakes when rattling the can
    S.armAngle += (S.armTarget - S.armAngle) * Math.min(1, dt * 10);
    armPivot.current.rotation.z = S.armAngle + (S.shake ? Math.sin(t * 38) * 0.12 * S.shake : 0);
    armPivot.current.position.y = (1080 - PUPPET.shoulder.y) * s + (S.shake ? Math.sin(t * 38) * 0.02 * S.shake : 0);
  });

  return (
    <group ref={root}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]} scale={[height * 0.34, height * 0.14, 1]}>
        <planeGeometry />
        <meshBasicMaterial map={contactShadow()} transparent depthWrite={false} />
      </mesh>
      <group ref={card}>
        <group ref={actor}>
          <mesh ref={bodyMesh} material={mats.body} customDepthMaterial={depth.body} castShadow={shadows}>
            <planeGeometry />
          </mesh>
          <group ref={armPivot} position={[(PUPPET.shoulder.x - PUPPET.headCenter.x) * s, (1080 - PUPPET.shoulder.y) * s, 0.004]}>
            <mesh ref={armMesh} material={mats.arm} customDepthMaterial={depth.arm} castShadow={shadows}>
              <planeGeometry />
            </mesh>
            <object3D ref={nozzleObj} position={[(PUPPET.nozzle.x - PUPPET.shoulder.x) * s, (PUPPET.shoulder.y - PUPPET.nozzle.y) * s, 0]} />
          </group>
          <mesh ref={headA} material={mats.headA} position={[0, 0, 0.008]}>
            <planeGeometry />
          </mesh>
          <mesh ref={headB} material={mats.headB} position={[0, 0, 0.009]}>
            <planeGeometry />
          </mesh>
        </group>
      </group>
    </group>
  );
});
