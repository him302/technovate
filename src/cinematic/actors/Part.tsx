"use client";

import { Outlines } from "@react-three/drei";
import type { ReactNode } from "react";
import type * as THREE from "three";
import { OUTLINE, toon } from "../toon";

interface PartProps {
  geo: ReactNode;
  color?: string;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number | [number, number, number];
  outline?: number | false;
  emissive?: string;
  emissiveIntensity?: number;
  shadow?: boolean;
  material?: THREE.Material;
  visible?: boolean;
}

/** A toon-shaded mesh with a black inverted-hull keyline — the unit everything is built from. */
export function Part({
  geo,
  color = "#ff00ff",
  position,
  rotation,
  scale,
  outline = OUTLINE.thickness,
  emissive,
  emissiveIntensity,
  shadow = false, // shadow casters each add depth shaders (seconds of compile on Windows) — opt in only where it reads
  material,
  visible,
}: PartProps) {
  return (
    <mesh
      position={position}
      rotation={rotation}
      scale={scale}
      castShadow={shadow}
      receiveShadow={false}
      visible={visible}
      material={material ?? toon(color, emissive, emissiveIntensity)}
    >
      {geo}
      {outline !== false && <Outlines thickness={outline} color={OUTLINE.color} />}
    </mesh>
  );
}
