"use client";

import { useState } from "react";
import { ART, type ArtName } from "@/art";

const CROPS: Record<string, string | null> = { full: null, top: "0 0 1000 560", faces: "220 20 520 330", bottom: "200 440 600 660" };

/** Stacked puppet layers, positioned by their viewBox inside the shared 560×1100 space. */
const COMPOSITES: Record<string, ArtName[]> = {
  "rider · painting": ["r_bodyBack", "r_headBack", "r_armOrchid"],
  "rider · turned": ["r_bodyBack", "r_headTurnWorried", "r_armOrchid"],
  "rider · front panic": ["r_bodyFront", "r_headFrontPanic"],
  "pillion · painting": ["p_bodyBack", "p_headBack", "p_armAcid"],
  "pillion · turned": ["p_bodyBack", "p_headTurn", "p_armAcid"],
  "pillion · front panic": ["p_bodyFront", "p_headFrontPanic"],
};

function viewBox(svg: string) {
  const m = svg.match(/viewBox="(-?[\d.]+) (-?[\d.]+) ([\d.]+) ([\d.]+)"/)!;
  return m.slice(1, 5).map(Number);
}

export function Lab() {
  const names = Object.keys(ART) as ArtName[];
  const [sel, setSel] = useState<string>(names[0]);
  const [crop, setCrop] = useState("full");
  const isComp = sel in COMPOSITES;
  let svg = isComp ? "" : ART[sel as ArtName]();
  if (!isComp && CROPS[crop]) svg = svg.replace(/viewBox="[^"]+" width="\d+" height="\d+"/, `viewBox="${CROPS[crop]}"`);
  const H = 820;
  const S = H / 1100;
  return (
    <div className="min-h-screen bg-[#1b1530] p-4 text-paper">
      <div className="mb-3 flex flex-wrap gap-1.5">
        {[...Object.keys(COMPOSITES), ...names].map((n) => (
          <button key={n} onClick={() => setSel(n)} className={`type-label border-2 px-2 py-1 text-[10px] ${n === sel ? "bg-acid text-asphalt" : n in COMPOSITES ? "border-orchid" : ""}`}>
            {n}
          </button>
        ))}
        <span className="mx-2" />
        {Object.keys(CROPS).map((c) => (
          <button key={c} onClick={() => setCrop(c)} className={`type-label border-2 px-2 py-1 text-[10px] ${c === crop ? "bg-orchid text-asphalt" : ""}`}>
            {c}
          </button>
        ))}
      </div>
      <div className="mx-auto flex h-[86vh] items-center justify-center" style={{ background: "radial-gradient(circle at 50% 40%, #3a2d6a, #0b0b0d)" }}>
        {isComp ? (
          <div className="relative" style={{ width: 560 * S, height: H }}>
            {COMPOSITES[sel].map((n) => {
              const s = ART[n]();
              const [x, y, w, h] = viewBox(s);
              return (
                <div key={n} className="absolute [&>svg]:h-full [&>svg]:w-full" style={{ left: x * S, top: y * S, width: w * S, height: h * S }} dangerouslySetInnerHTML={{ __html: s }} />
              );
            })}
          </div>
        ) : (
          <div className="h-full [&>svg]:mx-auto [&>svg]:h-full [&>svg]:w-auto" dangerouslySetInnerHTML={{ __html: svg }} />
        )}
      </div>
    </div>
  );
}
