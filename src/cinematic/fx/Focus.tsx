"use client";

/**
 * FOCUS — cinematic depth of field for the idle camera film.
 *
 * Focus always sits on what the camera is looking at (the rig's look
 * target), so a face, a hand or the lettering stays sharp while the
 * wall behind and the street in front fall soft. How shallow the focus
 * is comes from `rig.dof` (0 = everything sharp, 1 = a tight close-up
 * lens), tweened per shot by the director. The police story leaves
 * `dof` at 0, so it renders exactly as before.
 *
 * The composer also applies the ACES tone mapping the renderer used to do.
 */
import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { DepthOfField, EffectComposer, ToneMapping } from "@react-three/postprocessing";
import { ToneMappingMode, type DepthOfFieldEffect } from "postprocessing";
import * as THREE from "three";

export interface FocusRig {
  tx: number;
  ty: number;
  tz: number;
  dof: number;
}

export function Focus({ rig }: { rig: FocusRig }) {
  const camera = useThree((s) => s.camera);
  const dof = useRef<DepthOfFieldEffect>(null);
  const target = useRef(new THREE.Vector3()).current;

  useFrame(() => {
    const e = dof.current;
    if (!e) return;
    target.set(rig.tx, rig.ty, rig.tz);
    // the sharp zone scales with distance: tight on a face a metre away, generous on a wide
    const dist = camera.position.distanceTo(target);
    const amount = THREE.MathUtils.clamp(rig.dof, 0, 1);
    // a generous sharp zone and a light blur: the subject and its surroundings stay crisp,
    // only the far background softens on close-ups
    e.cocMaterial.worldFocusRange = Math.max(0.8, dist * THREE.MathUtils.lerp(2.0, 0.7, amount));
    e.bokehScale = amount * 1.6;
    e.blendMode.opacity.value = amount > 0.01 ? 1 : 0;
  });

  return (
    <EffectComposer multisampling={2}>
      <DepthOfField ref={dof} target={target} worldFocusRange={4} bokehScale={0} resolutionScale={1} />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
    </EffectComposer>
  );
}
