import type { ReactNode } from "react";

/** A strip of tape running across the page with an infinite marquee on it. */
export function TapeMarquee({
  items,
  tone = "hazard",
  rotate = -2,
  reverse = false,
  speed = 28,
  className = "",
}: {
  items: ReactNode[];
  tone?: "hazard" | "acid" | "orchid" | "asphalt" | "violet";
  rotate?: number;
  reverse?: boolean;
  speed?: number;
  className?: string;
}) {
  const bg = {
    hazard: "bg-hazard text-asphalt",
    acid: "bg-acid text-asphalt",
    orchid: "bg-orchid text-asphalt",
    violet: "bg-violet text-white",
    asphalt: "bg-asphalt text-paper",
  }[tone];
  const row = (
    <div className="flex shrink-0 items-center">
      {items.map((it, i) => (
        <span key={i} className="flex items-center">
          <span className="px-6">{it}</span>
          <span aria-hidden="true" className="text-[0.6em]">✦</span>
        </span>
      ))}
    </div>
  );
  return (
    <div
      className={`relative -mx-[5vw] overflow-hidden border-y-[4px] border-asphalt py-3 ${bg} ${className}`}
      style={{ transform: `rotate(${rotate}deg)`, boxShadow: "0 8px 0 rgba(0,0,0,0.45)" }}
      aria-hidden="true"
    >
      {tone === "hazard" && <div className="tex-hazard absolute inset-x-0 top-0 h-1.5 opacity-90" />}
      <div className="marquee type-display text-[clamp(1.4rem,3.4vw,2.6rem)] leading-none" data-dir={reverse ? "rev" : undefined} style={{ ["--marquee-dur" as string]: `${speed}s` }}>
        {row}
        {row}
      </div>
    </div>
  );
}
