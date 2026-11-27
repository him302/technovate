/**
 * Hand-drawn doodles and spray marks as inline SVG (creative direction §4.3).
 * Deterministic (seeded) so server and client render the same markup.
 */
import { rng } from "@/lib/palette";

type P = { className?: string; color?: string };

export function HandArrow({ className, color = "currentColor" }: P) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true" fill="none" stroke={color} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 40 C 18 18, 34 14, 54 22" />
      <path d="M40 10 L 55 22 L 42 34" />
    </svg>
  );
}

export function CurlyArrow({ className, color = "currentColor" }: P) {
  return (
    <svg viewBox="0 0 120 80" className={className} aria-hidden="true" fill="none" stroke={color} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 62 C 30 70, 40 30, 22 30 C 6 30, 14 58, 44 54 C 70 50, 88 30, 108 14" />
      <path d="M92 10 L 109 13 L 104 30" />
    </svg>
  );
}

export function Crown({ className, color = "#d96fe0" }: P) {
  return (
    <svg viewBox="0 0 100 70" className={className} aria-hidden="true" fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 6px ${color}88)` }}>
      <path d="M10 60 L10 24 L30 44 L50 12 L70 44 L90 24 L90 60 Z" />
      <circle cx="10" cy="14" r="4" fill={color} />
      <circle cx="50" cy="3" r="4" fill={color} />
      <circle cx="90" cy="14" r="4" fill={color} />
    </svg>
  );
}

export function Star({ className, color = "#b8f03d" }: P) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true" fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 6px ${color}88)` }}>
      <path d="M50 8 L62 40 L96 40 L68 60 L80 94 L50 72 L20 94 L32 60 L4 40 L38 40 Z" />
    </svg>
  );
}

/** Spray underline that draws on when its parent gets [data-inview]. */
export function SprayUnderline({ className, color = "#b8f03d" }: P) {
  return (
    <svg viewBox="0 0 400 40" preserveAspectRatio="none" className={className} aria-hidden="true">
      <path
        className="spray-line"
        d="M6 26 C 80 8, 160 34, 240 18 S 360 10, 394 22"
        fill="none"
        stroke={color}
        strokeWidth={10}
        strokeLinecap="round"
        pathLength={1}
        style={{ filter: `drop-shadow(0 0 5px ${color})` }}
      />
    </svg>
  );
}

/** Ref 1 scribble field: loose spray marks scattered across a region. */
export function ScribbleField({ seed = 1, count = 14, className, opacity = 0.75 }: { seed?: number; count?: number; className?: string; opacity?: number }) {
  const r = rng(seed);
  const colors = ["#b8f03d", "#d96fe0", "#5b3fe0", "#d96fe0"];
  const shapes = [
    "M0 30 C 20 -10, 40 50, 60 10 S 100 40, 120 0",
    "M0 40 L0 10 L20 28 L40 0 L60 28 L80 10 L80 40 Z",
    "M10 10 L70 70 M70 10 L10 70",
    "M40 4 L50 30 L78 30 L56 46 L64 74 L40 58 L16 74 L24 46 L2 30 L30 30 Z",
    "M0 40 C 10 0, 30 0, 30 30 C 30 60, 60 60, 60 30 C 60 0, 90 0, 90 40",
    "M40 70 C 0 40, 10 0, 40 22 C 70 0, 80 40, 40 70 Z",
    "M0 0 L60 60 M20 0 L80 60 M40 0 L100 60",
    "M10 40 A 34 28 0 1 1 74 44",
  ];
  const marks = Array.from({ length: count }, () => ({
    d: shapes[Math.floor(r() * shapes.length)],
    x: r() * 100,
    y: r() * 100,
    s: 0.6 + r() * 1.4,
    rot: (r() - 0.5) * 70,
    c: colors[Math.floor(r() * colors.length)],
    w: 5 + r() * 6,
  }));
  return (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden ${className ?? ""}`} aria-hidden="true" style={{ opacity }}>
      {marks.map((m, i) => (
        <svg
          key={i}
          viewBox="-10 -10 140 100"
          className="absolute"
          style={{
            left: `${m.x}%`,
            top: `${m.y}%`,
            width: `${m.s * 9}rem`,
            transform: `translate(-50%, -50%) rotate(${m.rot}deg)`,
            filter: `drop-shadow(0 0 ${m.w}px ${m.c}aa)`,
          }}
        >
          <path d={m.d} fill="none" stroke={m.c} strokeWidth={m.w} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ))}
    </div>
  );
}

/** Masking-tape strip for pinned paper. */
export function Tape({ className, rotate = -8 }: { className?: string; rotate?: number }) {
  return (
    <span
      aria-hidden="true"
      className={`absolute block h-7 w-24 bg-[#e9e1c4]/85 shadow-[1px_2px_0_rgba(0,0,0,0.25)] ${className ?? ""}`}
      style={{
        transform: `rotate(${rotate}deg)`,
        clipPath: "polygon(3% 0, 97% 4%, 100% 30%, 96% 60%, 100% 100%, 2% 96%, 0 70%, 4% 40%)",
      }}
    />
  );
}

/** Ragged torn-paper edge, used as a section divider. */
export function TornEdge({ className, color = "#0b0b0d", flip = false }: { className?: string; color?: string; flip?: boolean }) {
  const r = rng(flip ? 31 : 13);
  let d = "M0 0 L0 30";
  for (let x = 0; x <= 100; x += 2.5) d += ` L${x} ${(18 + r() * 14).toFixed(2)}`;
  d += " L100 0 Z";
  return (
    <svg viewBox="0 0 100 40" preserveAspectRatio="none" className={className} aria-hidden="true" style={{ transform: flip ? "scaleY(-1)" : undefined }}>
      <path d={d} fill={color} />
    </svg>
  );
}

/** Paint splat blob. */
export function Splat({ className, color = "#d96fe0", seed = 2 }: P & { seed?: number }) {
  const r = rng(seed);
  const n = 16;
  let d = "";
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    const rad = i % 2 ? 26 + r() * 10 : 38 + r() * 12;
    const f = (v: number) => v.toFixed(2);
    const x = f(50 + Math.cos(a) * rad);
    const y = f(50 + Math.sin(a) * rad);
    d += i === 0 ? `M${x} ${y}` : ` Q${f(50 + Math.cos(a - 0.2) * (rad + 8))} ${f(50 + Math.sin(a - 0.2) * (rad + 8))} ${x} ${y}`;
  }
  const drops = Array.from({ length: 5 }, () => ({ x: +(50 + (r() - 0.5) * 100).toFixed(2), y: +(50 + (r() - 0.5) * 100).toFixed(2), rr: +(2 + r() * 4).toFixed(2) }));
  return (
    <svg viewBox="-10 -10 120 120" className={className} aria-hidden="true">
      <path d={d + " Z"} fill={color} />
      {drops.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={p.rr} fill={color} />
      ))}
    </svg>
  );
}
