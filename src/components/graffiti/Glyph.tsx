/**
 * Flat toon illustrations (thick black keyline, flat fills, one shade) for
 * events and gallery placeholders — the same drawing language as refs 4/5.
 * Temporary art: swap for commissioned illustrations or real photos.
 */
export type GlyphName =
  | "code"
  | "bolt"
  | "robot"
  | "wheel"
  | "gamepad"
  | "flag"
  | "wrench"
  | "rocket"
  | "crowd"
  | "mic"
  | "trophy";

const K = "#0b0b0d";
const S = { stroke: K, strokeWidth: 5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

export function Glyph({ name, className }: { name: GlyphName; className?: string }) {
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
      <g {...S}>{art[name]}</g>
    </svg>
  );
}

const art: Record<GlyphName, React.ReactNode> = {
  code: (
    <>
      <rect x="18" y="22" width="84" height="56" rx="6" fill="#15161a" />
      <rect x="24" y="28" width="72" height="44" rx="2" fill="#5b3fe0" stroke="none" />
      <path d="M44 40 L34 50 L44 60 M76 40 L86 50 L76 60 M66 36 L56 64" fill="none" stroke="#b8f03d" strokeWidth={6} />
      <path d="M8 86 L112 86 L104 96 L16 96 Z" fill="#9a9ca3" />
      <path d="M50 86 L70 86" stroke="#5a5c61" />
    </>
  ),
  bolt: (
    <>
      <path d="M66 8 L28 66 L54 66 L44 112 L92 46 L64 46 L78 8 Z" fill="#f2c230" />
      <path d="M62 16 L36 60" fill="none" stroke="#fff" strokeWidth={4} />
      <path d="M100 20 L108 12 M104 34 L114 32 M14 84 L6 90 M18 98 L10 106" fill="none" stroke="#d96fe0" strokeWidth={5} />
    </>
  ),
  robot: (
    <>
      <path d="M60 10 L60 22" fill="none" />
      <circle cx="60" cy="9" r="6" fill="#d96fe0" />
      <rect x="22" y="22" width="76" height="58" rx="10" fill="#5b3fe0" />
      <rect x="10" y="38" width="12" height="24" rx="4" fill="#4a2585" />
      <rect x="98" y="38" width="12" height="24" rx="4" fill="#4a2585" />
      <circle cx="44" cy="46" r="11" fill="#b8f03d" />
      <circle cx="76" cy="46" r="11" fill="#b8f03d" />
      <circle cx="46" cy="44" r="3.5" fill={K} stroke="none" />
      <circle cx="78" cy="44" r="3.5" fill={K} stroke="none" />
      <rect x="40" y="62" width="40" height="10" rx="2" fill="#f4f2ec" />
      <path d="M50 62 V72 M60 62 V72 M70 62 V72" fill="none" strokeWidth={3} />
      <rect x="34" y="84" width="52" height="28" rx="6" fill="#9a9ca3" />
      <circle cx="60" cy="98" r="6" fill="#f2c230" />
    </>
  ),
  wheel: (
    <>
      <path
        d="M60 12 L68 12 L70 24 L80 28 L90 20 L96 26 L90 36 L94 46 L106 48 L106 56 L94 58 L90 68 L98 78 L92 84 L82 78 L72 82 L70 94 L62 94 L60 82 L50 78 L40 86 L34 80 L40 70 L36 60 L24 58 L24 50 L36 48 L40 38 L32 28 L38 22 L48 30 L58 26 Z"
        fill="#5b3fe0"
        transform="translate(-6 8)"
      />
      <circle cx="59" cy="61" r="16" fill="#b8f03d" />
      <circle cx="59" cy="61" r="6" fill={K} stroke="none" />
      <path d="M44 34 Q52 28 62 30" fill="none" stroke="#c9bcff" strokeWidth={4} />
    </>
  ),
  gamepad: (
    <>
      <path d="M30 38 Q16 38 12 56 L8 82 Q8 96 22 94 Q30 92 38 80 L82 80 Q90 92 98 94 Q112 96 112 82 L108 56 Q104 38 90 38 Z" fill="#d96fe0" />
      <path d="M22 50 Q28 44 36 44" fill="none" stroke="#fbe3fc" strokeWidth={4} />
      <path d="M36 52 V70 M27 61 H45" fill="none" strokeWidth={7} />
      <circle cx="82" cy="54" r="5.5" fill="#b8f03d" />
      <circle cx="94" cy="64" r="5.5" fill="#f2c230" />
      <circle cx="70" cy="64" r="5.5" fill="#5b3fe0" />
      <circle cx="82" cy="74" r="5.5" fill="#fff" />
    </>
  ),
  flag: (
    <>
      <path d="M26 112 L26 10" fill="none" strokeWidth={7} />
      <path d="M26 14 Q50 4 66 14 Q84 24 104 14 L104 62 Q84 72 66 62 Q50 52 26 62 Z" fill="#b8f03d" />
      <path d="M52 26 L76 48 M76 26 L52 48" fill="none" strokeWidth={7} />
      <circle cx="26" cy="10" r="5" fill="#d96fe0" />
      <path d="M14 112 L40 112" fill="none" strokeWidth={7} />
    </>
  ),
  wrench: (
    <>
      <path d="M30 100 L74 56" fill="none" strokeWidth={20} />
      <path d="M30 100 L74 56" fill="none" stroke="#9a9ca3" strokeWidth={11} />
      <path d="M70 34 Q68 16 86 12 L80 26 L90 36 L104 30 Q100 48 82 46 Z" fill="#9a9ca3" />
      <path d="M92 100 L44 52" fill="none" strokeWidth={14} />
      <path d="M92 100 L44 52" fill="none" stroke="#f2c230" strokeWidth={6} />
      <path d="M44 52 L28 24 L36 20 L52 46 Z" fill="#d96fe0" />
      <circle cx="30" cy="100" r="9" fill="#5b3fe0" />
    </>
  ),
  rocket: (
    <>
      <path d="M60 8 Q86 30 82 74 L38 74 Q34 30 60 8 Z" fill="#d96fe0" />
      <path d="M52 22 Q56 16 62 14" fill="none" stroke="#fbe3fc" strokeWidth={4} />
      <circle cx="60" cy="42" r="11" fill="#5b3fe0" />
      <circle cx="57" cy="39" r="3.5" fill="#fff" stroke="none" />
      <path d="M38 60 L22 82 L40 78 Z M82 60 L98 82 L80 78 Z" fill="#b8f03d" />
      <path d="M44 76 Q48 98 60 112 Q72 98 76 76 Z" fill="#f2c230" />
      <path d="M52 78 Q55 92 60 100 Q65 92 68 78 Z" fill="#d46a2a" stroke="none" />
    </>
  ),
  crowd: (
    <>
      {[
        [26, "#b8f03d", -12],
        [60, "#d96fe0", 0],
        [94, "#5b3fe0", 12],
      ].map(([x, c, r], i) => (
        <g key={i} transform={`rotate(${r} ${x} 100)`}>
          <path d={`M${(x as number) - 10} 112 L${(x as number) - 10} 52 Q${(x as number) - 10} 44 ${(x as number) - 4} 44 L${(x as number) + 6} 44 Q${(x as number) + 12} 44 ${(x as number) + 12} 52 L${(x as number) + 12} 112 Z`} fill="#8d5a3b" />
          <path d={`M${(x as number) - 10} 44 L${(x as number) - 10} 26 M${(x as number) - 3} 44 L${(x as number) - 3} 18 M${(x as number) + 4} 44 L${(x as number) + 4} 20 M${(x as number) + 11} 46 L${(x as number) + 11} 28`} fill="none" strokeWidth={6} />
          <rect x={(x as number) - 13} y={84} width={28} height={10} fill={c as string} />
        </g>
      ))}
    </>
  ),
  mic: (
    <>
      <rect x="40" y="10" width="40" height="56" rx="20" fill="#9a9ca3" />
      <path d="M44 26 H76 M44 38 H76 M44 50 H76" fill="none" strokeWidth={3} />
      <path d="M28 52 Q28 84 60 84 Q92 84 92 52" fill="none" strokeWidth={7} />
      <path d="M60 84 V104 M40 108 H80" fill="none" strokeWidth={7} />
      <path d="M48 18 Q54 12 62 12" fill="none" stroke="#fff" strokeWidth={4} />
      <circle cx="98" cy="22" r="5" fill="#b8f03d" />
      <circle cx="18" cy="34" r="4" fill="#d96fe0" />
    </>
  ),
  trophy: (
    <>
      <path d="M34 14 L86 14 L84 50 Q80 72 60 74 Q40 72 36 50 Z" fill="#f2c230" />
      <path d="M34 22 Q14 22 18 40 Q22 54 38 56 M86 22 Q106 22 102 40 Q98 54 82 56" fill="none" strokeWidth={6} />
      <path d="M46 24 Q46 50 56 62" fill="none" stroke="#fff" strokeWidth={4} />
      <path d="M52 74 L68 74 L70 90 L50 90 Z" fill="#d46a2a" />
      <rect x="36" y="90" width="48" height="18" rx="3" fill="#5b3fe0" />
      <path d="M60 30 L64 40 L74 40 L66 46 L69 56 L60 50 L51 56 L54 46 L46 40 L56 40 Z" fill="#fff" strokeWidth={3} />
    </>
  ),
};
