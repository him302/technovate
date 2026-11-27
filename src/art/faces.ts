/**
 * Heads in comic-book style: front view and left-facing profile.
 * Local coordinates: origin at the eye line, head ~140 wide × ~210 tall.
 * Scale them into figures with a transform.
 */
import { INK, dots, fill, ink, rim, shape } from "./kit";

export type Expr = "smirk" | "grin" | "cool" | "shout";
export type Wear = "cap-back" | "bandana" | "none";

export interface HeadStyle {
  skin: string;
  skinShade: string;
  hair: string;
  wear: Wear;
  wearColor: string;
  wearTrim: string;
  shades?: boolean;
  /** neon rim colours: left edge, right edge */
  rimL?: string;
  rimR?: string;
  /** where the eyes look: -1 left … 1 right */
  look?: number;
  /** lip colour (defaults from the skin) */
  lip?: string;
  /** iris colour */
  iris?: string;
  /** eyes closed — the blink frame */
  blink?: boolean;
}

const lipOf = (s: HeadStyle) => s.lip ?? s.skinShade;
/** a hex colour at partial opacity — fine facial lines must not read as wrinkles */
const soft = (hex: string, a: number) => {
  const n = parseInt(hex.replace("#", ""), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};

/* ------------------------------------------------------------------ */
/*  FRONT                                                              */
/* ------------------------------------------------------------------ */

const JAW = "M -68,-48 C -72,-12 -70,26 -61,54 C -50,84 -24,102 0,104 C 24,102 50,84 61,54 C 70,26 72,-12 68,-48 C 50,-70 -50,-70 -68,-48 Z";

function frontMouth(e: Expr, shade: string, lip: string) {
  // philtrum ridges from the nose to the cupid's bow
  const philtrum = ink("M -5,50 C -6,54 -6,57 -6,60 M 5,50 C 6,54 6,57 6,60", 1.1, soft(shade, 0.45));
  const closed = (up: number) =>
    // upper lip: cupid's bow, darker; lower lip: fuller, catches light
    shape(`M -24,${64 - up} C -14,60 -6,59 0,62 C 6,59 14,60 ${24},${64 - up * 1.6} C 12,67 -12,67 -24,${64 - up} Z`, lip, 2) +
    shape(`M -21,${65 - up * 0.6} C -12,76 12,76 21,${65 - up * 1.2} C 10,68 -10,68 -21,${65 - up * 0.6} Z`, lip, 1.6) +
    fill("M -10,69 C -4,72 6,72 10,69 C 4,71 -4,71 -10,69 Z", "rgba(255,255,255,0.35)") +
    ink(`M -25,${64 - up} C -12,67 12,67 25,${64 - up * 1.6}`, 2.6) +
    // corner creases + the shadow under the lower lip
    ink(`M -26,${62 - up} C -28,${64 - up} -28,${67 - up} -26,${69 - up}`, 1.2, soft(shade, 0.5)) +
    fill("M -14,80 C -6,84 6,84 14,80 C 6,82 -6,82 -14,80 Z", shade, 0.7);
  switch (e) {
    case "grin":
      return (
        philtrum +
        shape("M -30,60 C -12,68 14,68 32,56 C 28,76 12,86 0,86 C -14,86 -26,78 -30,60 Z", "#3a0b12", 3) +
        // teeth: upper row with gaps, lower row in shadow
        shape("M -26,62 C -10,68 12,68 29,58 L 27,66 C 12,73 -10,73 -25,67 Z", "#fdfaf2", 1.4) +
        ink("M -14,65 L -14,71 M -3,66 L -3,72 M 8,66 L 8,72 M 18,63 L 18,69", 1, "rgba(11,11,13,0.35)") +
        fill("M -14,80 C -6,84 8,84 16,78 C 8,82 -6,84 -14,80 Z", "#d9566f", 0.7) +
        ink("M -32,60 C -12,70 14,70 34,56", 3.4, lip) +
        ink("M -28,64 C -24,78 -10,88 0,88 C 14,88 28,78 32,60", 3, lip) +
        ink("M -14,94 C -4,97 6,97 14,94", 2.2, shade) +
        // smile lines
        ink("M -38,50 C -42,58 -40,66 -36,70 M 40,48 C 44,56 42,64 38,68", 1.4, soft(shade, 0.5))
      );
    case "shout":
      return (
        philtrum +
        shape("M -24,58 C -10,52 12,52 24,58 C 26,76 14,94 0,94 C -14,94 -26,76 -24,58 Z", "#3a0b12", 3.4) +
        fill("M -14,82 C -6,76 8,76 14,82 C 8,90 -8,90 -14,82 Z", "#d9566f") +
        fill("M -20,59 C -8,55 10,55 20,59 L 18,65 C 6,62 -6,62 -18,65 Z", "#fdfaf2") +
        ink("M -26,58 C -12,50 12,50 26,58", 3.2, lip) +
        ink("M -25,62 C -26,80 -14,96 0,96 C 14,96 26,80 25,62", 3, lip) +
        // tension: nasolabial folds and a chin crease
        ink("M -36,46 C -40,56 -36,66 -30,72 M 36,46 C 40,56 36,66 30,72", 1.4, soft(shade, 0.5))
      );
    case "cool":
      return philtrum + closed(0);
    default:
      // smirk — one corner pulled up
      return philtrum + closed(4) + ink("M 24,58 C 28,55 30,52 31,49", 2.2);
  }
}

function frontBrows(e: Expr, hair: string) {
  const L =
    e === "shout"
      ? "M -58,-34 C -46,-44 -28,-44 -12,-36 L -13,-30 C -28,-36 -44,-36 -57,-28 Z"
      : e === "smirk"
        ? "M -58,-36 C -44,-44 -28,-42 -12,-32 L -13,-27 C -28,-34 -44,-35 -57,-30 Z"
        : "M -58,-34 C -44,-38 -26,-34 -11,-24 L -13,-19 C -28,-27 -44,-30 -57,-28 Z";
  const R =
    e === "shout"
      ? "M 58,-34 C 46,-44 28,-44 12,-36 L 13,-30 C 28,-36 44,-36 57,-28 Z"
      : "M 58,-34 C 44,-38 26,-34 11,-24 L 13,-19 C 28,-27 44,-30 57,-28 Z";
  return fill(L, hair) + fill(R, hair);
}

function frontEyes(e: Expr, look: number, iris: string, skin: string, shade: string, blink = false) {
  const ix = look * 6;
  const eye = (sd: 1 | -1) => {
    const x = (v: number) => v * sd;
    if (blink) {
      // lid down: skin over the eye, lash line curving down, crease above
      return (
        shape(`M ${x(-14)},0 C ${x(-22)},-7 ${x(-44)},-7 ${x(-54)},-1 C ${x(-44)},6 ${x(-22)},6 ${x(-14)},0 Z`, skin, 0) +
        ink(`M ${x(-13)},1 C ${x(-24)},7 ${x(-42)},7 ${x(-56)},0`, 3.6) +
        ink(`M ${x(-24)},5 l ${x(-1)},4 M ${x(-32)},6 l 0,4.5 M ${x(-40)},6 l ${x(1)},4 M ${x(-47)},4 l ${x(2)},3.5`, 1.4) +
        ink(`M ${x(-20)},-9 C ${x(-28)},-13 ${x(-42)},-13 ${x(-50)},-8`, 1.2, soft(shade, 0.45))
      );
    }
    const open = e === "shout" ? 1.25 : e === "cool" ? 0.78 : 1;
    const top = -8 * open;
    const bot = 6.5 * open;
    const cx = x(-34) + ix;
    return (
      // eye white (slightly warm, shaded under the upper lid)
      shape(`M ${x(-14)},0 C ${x(-22)},${top} ${x(-44)},${top} ${x(-54)},-1 C ${x(-44)},${bot} ${x(-22)},${bot} ${x(-14)},0 Z`, "#f3eee6", 1.2) +
      // iris with a dark limbal ring, pupil, catch-lights
      `<circle cx="${cx}" cy="0.5" r="${7 * Math.min(1, open)}" fill="${iris}" stroke="#120a05" stroke-width="1.6"/>` +
      `<circle cx="${cx}" cy="0.5" r="${4.2 * Math.min(1, open)}" fill="rgba(255,220,170,0.18)"/>` +
      `<circle cx="${cx}" cy="0.5" r="3" fill="${INK}"/>` +
      `<circle cx="${cx + 2.6}" cy="-2.4" r="1.7" fill="#fff"/>` +
      `<circle cx="${cx - 2.4}" cy="3" r="0.8" fill="rgba(255,255,255,0.7)"/>` +
      // shadow of the upper lid on the eyeball
      fill(`M ${x(-14)},0 C ${x(-22)},${top} ${x(-44)},${top} ${x(-54)},-1 C ${x(-44)},${top + 4} ${x(-22)},${top + 4} ${x(-14)},0 Z`, "rgba(40,20,10,0.35)") +
      // tear duct
      fill(`M ${x(-14)},0 C ${x(-16)},-2 ${x(-19)},-2 ${x(-20)},0 C ${x(-19)},2 ${x(-16)},2 ${x(-14)},0 Z`, "#d98b86") +
      // upper lid line + lashes, lid crease, lower lid
      ink(`M ${x(-12)},-1 C ${x(-22)},${top - 3.5} ${x(-44)},${top - 3.5} ${x(-57)},0`, 3.8) +
      ink(`M ${x(-44)},${top - 2} l ${x(-3)},-3 M ${x(-50)},${top} l ${x(-4)},-2 M ${x(-55)},-2 l ${x(-4)},-1`, 1.4) +
      ink(`M ${x(-20)},${top - 6} C ${x(-28)},${top - 10} ${x(-42)},${top - 10} ${x(-50)},${top - 5}`, 1.2, soft(shade, 0.45)) +
      ink(`M ${x(-20)},${bot + 2} C ${x(-30)},${bot + 4} ${x(-42)},${bot + 3} ${x(-50)},${bot}`, 1.2, soft(shade, 0.5))
    );
  };
  return eye(1) + eye(-1);
}

function aviators(p: string) {
  const lens = (s: 1 | -1) => {
    const x = (v: number) => v * s;
    return (
      `<path d="M ${x(-62)},-12 C ${x(-62)},-22 ${x(-50)},-24 ${x(-30)},-23 L ${x(-8)},-20 C ${x(-4)},-12 ${x(-6)},6 ${x(-15)},16 C ${x(-26)},25 ${x(-52)},23 ${x(-60)},10 Z" fill="url(#${p}-lens)" stroke="${INK}" stroke-width="3.6"/>` +
      ink(`M ${x(-52)},-12 L ${x(-28)},10`, 3, "rgba(255,255,255,0.55)") +
      ink(`M ${x(-40)},-16 L ${x(-20)},2`, 1.6, "rgba(255,255,255,0.4)") +
      ink(`M ${x(-58)},6 C ${x(-48)},16 ${x(-30)},18 ${x(-20)},10`, 2.2, "rgba(217,111,224,0.7)")
    );
  };
  return lens(1) + lens(-1) + ink("M -8,-19 Q 0,-24 8,-19", 3.2) + ink("M -62,-14 L -72,-12", 3) + ink("M 62,-14 L 72,-12", 3);
}

function frontWear(s: HeadStyle) {
  if (s.wear === "cap-back") {
    return (
      // brim poking up behind the head (it's on backwards)
      shape("M 40,-108 C 60,-120 84,-120 96,-112 C 82,-110 66,-106 54,-98 Z", s.wearTrim, 3) +
      shape("M -72,-46 C -76,-94 -42,-118 0,-118 C 42,-118 76,-94 72,-46 C 40,-58 -40,-58 -72,-46 Z", s.wearColor, 4) +
      ink("M -44,-100 C -22,-112 10,-114 34,-106", 5, "rgba(255,255,255,0.18)") +
      ink("M 0,-118 L 0,-60", 2, "rgba(255,255,255,0.12)") +
      // snapback opening on the forehead, hair pushing through
      shape("M -24,-54 C -22,-76 22,-76 24,-54 Z", s.hair, 3) +
      shape("M -24,-60 L 24,-60 L 24,-54 L -24,-54 Z", s.wearTrim, 2) +
      shape("M -20,-56 L -14,-38 L -7,-52 L 0,-34 L 7,-52 L 14,-40 L 21,-56 Z", s.hair, 2.6) +
      shape("M -72,-48 L -88,-40 L -72,-34 L -84,-22 L -67,-24 Z", s.hair, 2.6) +
      shape("M 72,-48 L 88,-38 L 72,-34 L 82,-22 L 67,-24 Z", s.hair, 2.6)
    );
  }
  if (s.wear === "bandana") {
    return (
      // wild hair volume around the band
      shape(
        "M -74,-40 L -96,-58 L -80,-64 L -92,-92 L -66,-84 L -64,-118 L -40,-98 L -26,-132 L -8,-106 L 10,-138 L 22,-104 L 46,-126 L 50,-94 L 80,-104 L 72,-72 L 98,-66 L 76,-46 Z",
        s.hair,
        3.5,
      ) +
      ink("M -40,-98 C -30,-110 -18,-112 -8,-106", 3, "rgba(255,255,255,0.16)") +
      shape("M -74,-42 C -60,-78 60,-78 74,-42 C 72,-30 70,-26 68,-22 C 40,-44 -40,-44 -68,-22 C -70,-28 -74,-34 -74,-42 Z", s.wearColor, 4) +
      ink("M -60,-50 C -30,-64 30,-64 60,-50", 2.2, s.wearTrim) +
      `<circle cx="-30" cy="-50" r="3" fill="${s.wearTrim}"/><circle cx="2" cy="-56" r="3" fill="${s.wearTrim}"/><circle cx="34" cy="-50" r="3" fill="${s.wearTrim}"/>` +
      ink("M -44,-44 c 4,-6 10,-6 12,0 M 14,-50 c 4,-6 10,-6 12,0", 2, s.wearTrim) +
      // knot tails flicking out one side
      shape("M 70,-40 C 92,-50 112,-44 122,-30 C 104,-34 90,-30 76,-26 Z", s.wearColor, 3.2) +
      shape("M 72,-34 C 90,-24 104,-8 106,8 C 94,-4 82,-14 70,-22 Z", s.wearColor, 3.2) +
      // fringe falling over the band
      shape("M -30,-36 L -24,-18 L -16,-34 L -6,-14 L 2,-32 L 12,-20 L 16,-36 Z", s.hair, 2.4)
    );
  }
  return shape("M -70,-46 L -78,-88 L -54,-80 L -48,-118 L -20,-96 L 0,-128 L 18,-96 L 48,-116 L 52,-80 L 78,-88 L 70,-46 C 40,-60 -40,-60 -70,-46 Z", s.hair, 3.5);
}

export function frontHead(p: string, s: HeadStyle, e: Expr) {
  const look = s.look ?? 0;
  return (
    // neck
    shape("M -34,80 L -38,150 L 38,150 L 34,80 Z", s.skin, 4) +
    fill("M -34,84 C -10,112 14,112 34,84 L 36,124 C 12,136 -12,136 -36,124 Z", s.skinShade) +
    // ears
    shape("M -66,-8 C -86,-16 -92,14 -82,32 C -76,42 -68,42 -62,36 Z", s.skin, 3.5) +
    ink("M -76,0 C -82,10 -78,24 -70,28", 2) +
    ink("M -72,6 C -76,12 -74,20 -70,22", 1.2, soft(s.skinShade, 0.6)) +
    shape("M 66,-8 C 86,-16 92,14 82,32 C 76,42 68,42 62,36 Z", s.skin, 3.5) +
    ink("M 76,0 C 82,10 78,24 70,28", 2) +
    ink("M 72,6 C 76,12 74,20 70,22", 1.2, soft(s.skinShade, 0.6)) +
    // face
    shape(JAW, s.skin, 4.4) +
    // cel shadow on the right cheek + under the jaw
    fill("M 36,-46 C 58,-16 64,36 54,64 C 42,88 22,100 4,104 C 30,88 44,58 46,28 C 48,-4 44,-26 36,-46 Z", s.skinShade) +
    dots(p, "M 36,-46 C 58,-16 64,36 54,64 C 42,88 22,100 4,104 C 30,88 44,58 46,28 C 48,-4 44,-26 36,-46 Z", 0.08) +
    // cheek planes, temple and jaw shading (soft, not cel)
    fill("M -62,10 C -58,30 -48,46 -34,52 C -44,40 -50,24 -52,8 Z", s.skinShade, 0.35) +
    fill("M -60,58 C -50,80 -30,96 -8,102 C -30,92 -46,76 -54,56 Z", s.skinShade, 0.4) +
    fill("M -40,22 C -32,20 -24,24 -22,30 C -28,32 -36,30 -40,22 Z", "rgba(255,240,225,0.18)") +

    // eyes / shades
    (s.shades
      ? aviators(p) + frontBrows(e === "shout" ? "shout" : "cool", s.hair)
      : frontEyes(e, look, s.iris ?? "#4a2c1a", s.skin, s.skinShade, s.blink) + frontBrows(e, s.hair)) +
    // nose
    fill("M 4,0 C 10,14 14,30 14,42 C 8,46 4,46 2,44 C 6,34 6,16 4,0 Z", s.skinShade) +
    ink("M -12,40 C -6,48 8,48 14,40", 2.6) +
    ink("M -14,38 C -18,40 -18,46 -12,46", 2.2) +
    ink("M 15,38 C 19,40 19,46 13,46", 2.2) +
    ink("M 6,4 C 10,18 12,28 13,36", 1.6) +
    // nostrils, alar creases, light on the tip and bridge
    `<ellipse cx="-6" cy="44" rx="3.6" ry="2" fill="#2a160c" opacity="0.75"/><ellipse cx="8" cy="44" rx="3.6" ry="2" fill="#2a160c" opacity="0.75"/>` +
    fill("M -2,30 C 2,28 6,30 6,34 C 2,36 -2,35 -2,30 Z", "rgba(255,240,225,0.35)") +
    fill("M -3,0 C -2,10 -2,20 -2,26 L 1,26 C 1,18 1,8 0,0 Z", "rgba(255,240,225,0.22)") +
    frontMouth(e, s.skinShade, lipOf(s)) +
    // chin
    ink("M -8,98 C -2,100 4,100 8,98", 1.8) +
    frontWear(s) +
    (s.rimL ? rim(p, "M -76,-34 C -80,4 -77,36 -68,60", s.rimL, 3.5) : "") +
    (s.rimR ? rim(p, "M 76,-34 C 80,4 77,36 68,60", s.rimR, 3.5) : "")
  );
}

/* ------------------------------------------------------------------ */
/*  PROFILE (facing left)                                              */
/* ------------------------------------------------------------------ */

const PROFILE =
  "M -34,-74 C -46,-54 -52,-30 -50,-14 C -48,-8 -46,-4 -48,2 C -56,18 -66,30 -70,40 C -66,46 -58,47 -54,47 C -57,52 -58,56 -56,60 C -58,64 -58,70 -55,74 C -57,80 -56,86 -51,90 C -50,96 -44,102 -30,104 C -6,106 18,98 30,82 L 40,40 L 44,-70 Z";

export function profileHead(p: string, s: HeadStyle, e: Expr) {
  const shout = e === "shout";
  return (
    shape("M -22,96 L -26,152 L 36,152 L 30,78 Z", s.skin, 4) +
    fill("M -22,100 C -4,108 16,100 30,86 L 32,124 C 12,132 -10,132 -24,124 Z", s.skinShade) +
    // hair at the back of the skull
    shape("M -10,-86 C 40,-104 96,-70 98,-16 C 100,20 86,52 66,74 C 60,56 52,40 40,30 L 30,-60 Z", s.hair, 4) +
    shape("M 66,40 L 90,78 L 62,66 L 70,96 L 46,70 Z", s.hair, 3) +
    shape(PROFILE, s.skin, 4.4) +
    // cheek + jaw shadow
    fill("M -6,24 C 6,44 10,70 4,98 C 18,94 28,86 32,78 L 40,30 Z", s.skinShade) +
    dots(p, "M -6,24 C 6,44 10,70 4,98 C 18,94 28,86 32,78 L 40,30 Z", 0.08) +
    // ear
    shape("M 18,-14 C 36,-22 44,4 36,22 C 32,30 22,32 16,26 Z", s.skin, 3.5) +
    ink("M 26,-4 C 32,4 30,16 24,20", 2) +
    `<circle cx="28" cy="24" r="3.2" fill="#e9e9ef" stroke="${INK}" stroke-width="1.5"/>` +
    // eye: wedge-shaped from the side, lids wrapping the eyeball
    (s.blink
      ? ink("M -48,-5 C -40,-1 -30,-1 -24,-5", 3.4) + ink("M -42,-1 l -1,4 M -36,0 l 0,4 M -30,-1 l 1,3.5", 1.3) + ink("M -46,-14 C -38,-18 -30,-17 -24,-12", 1.1, soft(s.skinShade, 0.45))
      : shape(`M -46,-6 C -40,${shout ? -15 : -12} -30,${shout ? -15 : -12} -26,-6 C -32,${shout ? 2 : 0} -40,${shout ? 2 : 0} -46,-6 Z`, "#f3eee6", 1.4) +
        `<ellipse cx="-41" cy="-5.5" rx="3.2" ry="${shout ? 5.4 : 4.6}" fill="${s.iris ?? "#4a2c1a"}" stroke="#120a05" stroke-width="1.2"/>` +
        `<ellipse cx="-42" cy="-5.5" rx="1.6" ry="2.6" fill="${INK}"/><circle cx="-43" cy="-8" r="1.2" fill="#fff"/>` +
        ink(`M -48,-7 C -40,${shout ? -18 : -15} -28,${shout ? -16 : -13} -22,-6`, 3.6) +
        ink(`M -47,-8 l -4,-3 M -44,-11 l -3,-4`, 1.3) +
        ink(`M -44,${shout ? -21 : -18} C -36,${shout ? -24 : -21} -28,${shout ? -22 : -19} -24,${shout ? -16 : -13}`, 1.1, soft(s.skinShade, 0.45))) +
    // brow
    fill(shout ? "M -54,-26 C -42,-34 -28,-32 -18,-26 L -20,-21 C -30,-26 -42,-27 -52,-21 Z" : "M -54,-22 C -42,-26 -28,-24 -18,-18 L -20,-14 C -30,-19 -42,-21 -52,-17 Z", s.hair) +
    // nose: alar wing and nostril
    ink("M -54,46 C -50,44 -46,42 -44,38", 2.2) +
    `<ellipse cx="-56" cy="44" rx="3" ry="1.6" fill="#2a160c" opacity="0.7" transform="rotate(-15 -56 44)"/>` +
    fill("M -66,36 C -62,34 -58,36 -60,40 Z", "rgba(255,240,225,0.35)") +
    // lips in profile: upper lip juts a touch past the lower
    (shout
      ? shape("M -57,58 L -38,61 C -36,68 -38,76 -42,79 L -55,80 C -58,72 -59,64 -57,58 Z", "#3a0b12", 3.2) +
        fill("M -56,59 L -40,61 L -41,65 L -56,63 Z", "#fdfaf2") +
        ink("M -58,57 C -52,55 -44,57 -38,60", 2.6, lipOf(s)) +
        ink("M -56,81 C -50,82 -44,80 -41,78", 2.6, lipOf(s))
      : shape("M -58,57 C -56,55 -52,55 -50,57 C -48,59 -46,61 -42,64 L -57,64 C -59,62 -59,59 -58,57 Z", lipOf(s), 1.6) +
        shape("M -57,64 L -42,64 C -44,68 -48,72 -54,72 C -57,70 -58,67 -57,64 Z", lipOf(s), 1.6) +
        ink("M -58,64 L -42,65", 2.2) +
        fill("M -55,66 C -52,66 -50,67 -49,69 C -52,70 -54,69 -55,66 Z", "rgba(255,255,255,0.3)")) +
    ink("M -44,90 C -38,92 -32,92 -28,90", 1.6) +
    profileWear(s)
  );
}

function profileWear(s: HeadStyle) {
  if (s.wear === "bandana")
    return (
      shape("M -40,-56 C -36,-96 10,-112 52,-96 C 76,-86 88,-64 86,-40 C 50,-52 -6,-56 -40,-56 Z", s.wearColor, 4) +
      ink("M -32,-64 C 0,-70 40,-66 78,-52", 2.2, s.wearTrim) +
      `<circle cx="-6" cy="-84" r="3" fill="${s.wearTrim}"/><circle cx="26" cy="-90" r="3" fill="${s.wearTrim}"/><circle cx="58" cy="-80" r="3" fill="${s.wearTrim}"/>` +
      ink("M 6,-76 c 4,-6 10,-6 12,0 M 38,-74 c 4,-6 10,-6 12,0", 2, s.wearTrim) +
      shape("M 84,-48 C 104,-60 126,-56 140,-40 C 120,-42 104,-38 90,-32 Z", s.wearColor, 3.2) +
      shape("M 84,-40 C 104,-28 118,-10 120,8 C 108,-6 96,-16 80,-26 Z", s.wearColor, 3.2) +
      shape("M -42,-56 L -50,-36 L -36,-46 L -40,-22 L -26,-42 L -20,-54 Z", s.hair, 2.6)
    );
  if (s.wear === "cap-back")
    return (
      shape("M -44,-50 C -44,-96 0,-118 46,-108 C 80,-100 96,-74 94,-46 C 50,-56 0,-58 -44,-50 Z", s.wearColor, 4) +
      // brim to the back
      shape("M 88,-56 C 118,-60 146,-52 160,-38 C 136,-40 110,-40 90,-42 Z", s.wearTrim, 3.5) +
      ink("M -24,-92 C 0,-108 30,-110 56,-100", 5, "rgba(255,255,255,0.2)") +
      shape("M -44,-52 L -54,-34 L -40,-42 L -44,-22 L -30,-40 L -24,-50 Z", s.hair, 2.6)
    );
  return "";
}

/* ------------------------------------------------------------------ */
/*  BACK VIEW (for the writer at the wall)                             */
/* ------------------------------------------------------------------ */

export function backHead(s: HeadStyle) {
  return (
    shape("M -32,70 L -36,140 L 36,140 L 32,70 Z", s.skin, 4) +
    shape("M -66,-8 C -86,-16 -92,14 -82,32 C -76,42 -68,42 -62,36 Z", s.skin, 3.5) +
    shape("M 66,-8 C 86,-16 92,14 82,32 C 76,42 68,42 62,36 Z", s.skin, 3.5) +
    // back of the head: hair down to a messy nape
    shape("M -70,-46 C -76,10 -64,60 -40,82 L -30,70 L -20,90 L -8,72 L 4,94 L 14,72 L 26,90 L 34,70 L 44,80 C 66,58 76,10 70,-46 Z", s.hair, 4) +
    ink("M -40,-10 C -36,20 -30,44 -24,60 M 10,-20 C 14,10 16,40 16,62 M 44,-6 C 42,22 38,44 34,60", 2, "rgba(255,255,255,0.18)") +
    (s.wear === "cap-back"
      ? // backwards cap seen from behind: the brim points at us
        shape("M -72,-44 C -76,-100 -42,-130 0,-130 C 42,-130 76,-100 72,-44 C 40,-56 -40,-56 -72,-44 Z", s.wearColor, 4) +
        shape("M -60,-52 C -40,-34 40,-34 60,-52 C 56,-24 40,-10 0,-8 C -40,-10 -56,-24 -60,-52 Z", s.wearTrim, 4) +
        ink("M -40,-40 C -20,-28 20,-28 40,-40", 2, "rgba(0,0,0,0.35)") +
        ink("M -44,-110 C -22,-124 10,-126 34,-116", 5, "rgba(255,255,255,0.22)")
      : s.wear === "bandana"
        ? // bandana from behind: wild hair above, knot and tails at the nape
          shape("M -74,-40 L -94,-60 L -76,-66 L -86,-96 L -60,-86 L -56,-120 L -32,-100 L -16,-132 L 2,-106 L 20,-136 L 30,-102 L 54,-122 L 56,-88 L 84,-96 L 74,-64 L 96,-56 L 74,-40 Z", s.hair, 3.5) +
          shape("M -74,-42 C -60,-30 60,-30 74,-42 L 72,-20 C 40,-8 -40,-8 -72,-20 Z", s.wearColor, 4) +
          ink("M -60,-30 C -30,-20 30,-20 60,-30", 2.2, s.wearTrim) +
          `<circle cx="-36" cy="-24" r="3" fill="${s.wearTrim}"/><circle cx="0" cy="-19" r="3" fill="${s.wearTrim}"/><circle cx="36" cy="-24" r="3" fill="${s.wearTrim}"/>` +
          shape("M -10,-30 C -2,-40 14,-38 18,-26 C 14,-14 -4,-14 -10,-30 Z", s.wearColor, 3.5) +
          shape("M 2,-22 C -6,0 -10,24 -18,48 C -4,40 4,16 12,-18 Z", s.wearColor, 3.2) +
          shape("M 10,-22 C 22,-2 30,20 40,40 C 26,36 16,14 4,-16 Z", s.wearColor, 3.2)
        : "")
  );
}
