/**
 * PUPPET LAYERS — the same two boys (rider + pillion), split into parts so
 * they can act: body, head (back / turned / front with expressions) and a
 * separate spray arm. Every layer is drawn in one shared space
 * (560 × 1100, feet on y = 1080, body centred on x = 260) and cropped with
 * `view`, so the textures line up exactly when stacked by the Puppet rig.
 *
 * Plus the shots that need their own drawings: face busts for the
 * extreme close-ups, two-frame runs, the pair seated on the Bullet from the
 * side and from behind, and the rider's hand for the handlebar insert.
 *
 * Designs are the established cast — palette.ts is the single source.
 */
import { INK, dots, doc, fill, g, ink, mx, rim, shape } from "./kit";
import { backHead, frontHead, profileHead, type Expr, type HeadStyle } from "./faces";
import { PAL } from "./palette";

export type Who = "rider" | "pillion";

const SPACE = { w: 560, h: 1100 };
export const PUPPET = {
  ...SPACE,
  /** spray-arm shoulder pivot (back view) */
  shoulder: { x: 372, y: 306 },
  /** nozzle tip with the arm at rest (raised toward the wall) */
  nozzle: { x: 488, y: 66 },
  headCenter: { x: 260, y: 166 },
};

const m260 = (d: string) => d.replace(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g, (_, x, y) => `${mx(Number(x), 260)},${y}`);

interface Kit {
  head: HeadStyle;
  skin: string;
  skinShade: string;
  jacket: string;
  jacketShade: string;
  trim: string;
  tee: string;
  pants: string;
  pantsShade: string;
  shoe: string;
  shoePanel: string;
  sole: string;
  bracelet?: string;
  chain: string;
  print: "crown" | "tv8";
}

function kit(who: Who): Kit {
  if (who === "rider") {
    const R = PAL.rider;
    return {
      head: R.head,
      skin: R.skin,
      skinShade: R.skinShade,
      jacket: R.jacket,
      jacketShade: R.jacketShade,
      trim: R.trim,
      tee: R.tee,
      pants: R.pants,
      pantsShade: R.pantsShade,
      shoe: R.shoe,
      shoePanel: R.shoePanel,
      sole: "#f4f2ec",
      chain: "#d9dde6",
      print: "crown",
    };
  }
  const P = PAL.pillion;
  return {
    head: P.head,
    skin: P.skin,
    skinShade: P.skinShade,
    jacket: P.jacket,
    jacketShade: P.jacketShade,
    trim: P.trim,
    tee: P.tee,
    pants: P.pants,
    pantsShade: P.pantsShade,
    shoe: P.shoe,
    shoePanel: "#f4f2ec",
    sole: P.shoeSole,
    bracelet: "#ff7a1a",
    chain: "#f2c230",
    print: "tv8",
  };
}


/* ------------------------------------------------------------------ */
/*  ANATOMY — legs, sneakers and hands drawn from life, in the cast's  */
/*  ink style: knees and calves under the denim, stacked hems, real    */
/*  sneaker construction, fingers with knuckles, creases and nails.    */
/* ------------------------------------------------------------------ */

/** Sneaker seen from behind: heel counter, pull tab, padded collar, midsole with tread. cx = heel centre, y = ground. */
function sneakerBack(k: Kit, cx: number, y: number, w = 104) {
  const h = w / 2;
  return (
    // upper with the heel counter bulging out at the bottom
    shape(`M ${cx - h + 10},${y - 40} C ${cx - h},${y - 30} ${cx - h - 4},${y - 16} ${cx - h + 2},${y - 10} L ${cx + h - 2},${y - 10} C ${cx + h + 4},${y - 16} ${cx + h},${y - 30} ${cx + h - 10},${y - 40} C ${cx + h - 26},${y - 48} ${cx - h + 26},${y - 48} ${cx - h + 10},${y - 40} Z`, k.shoe, 4) +
    // padded collar
    ink(`M ${cx - h + 14},${y - 38} C ${cx - h + 30},${y - 44} ${cx + h - 30},${y - 44} ${cx + h - 14},${y - 38}`, 2.2) +
    // heel counter panel + pull tab with a loop
    shape(`M ${cx - h + 6},${y - 24} C ${cx - 20},${y - 30} ${cx + 20},${y - 30} ${cx + h - 6},${y - 24} L ${cx + h - 2},${y - 12} L ${cx - h + 2},${y - 12} Z`, k.shoePanel, 2.4) +
    shape(`M ${cx - 9},${y - 50} L ${cx + 9},${y - 50} L ${cx + 8},${y - 20} L ${cx - 8},${y - 20} Z`, k.shoePanel, 2.4) +
    ink(`M ${cx - 5},${y - 50} C ${cx - 6},${y - 60} ${cx + 6},${y - 60} ${cx + 5},${y - 50}`, 2.2) +
    // midsole: rounded, with a groove and the tread edge
    shape(`M ${cx - h - 2},${y - 14} L ${cx + h + 2},${y - 14} C ${cx + h + 4},${y - 6} ${cx + h},${y} ${cx + h - 8},${y} L ${cx - h + 8},${y} C ${cx - h},${y} ${cx - h - 4},${y - 6} ${cx - h - 2},${y - 14} Z`, k.sole, 2.6) +
    ink(`M ${cx - h + 4},${y - 7} L ${cx + h - 4},${y - 7}`, 1.4) +
    fill(`M ${cx - h + 6},${y - 3} L ${cx + h - 6},${y - 3} L ${cx + h - 10},${y} L ${cx - h + 10},${y} Z`, "rgba(11,11,13,0.45)") +
    // crease where the heel bends
    ink(`M ${cx - h + 8},${y - 30} C ${cx - h + 14},${y - 34} ${cx - h + 22},${y - 34} ${cx - h + 28},${y - 31}`, 1.4)
  );
}

/** Sneaker seen from the front: toe box, toe cap, tongue, criss-cross laces, midsole. cx = toe centre, y = ground. */
function sneakerFront(k: Kit, cx: number, y: number, w = 96) {
  const h = w / 2;
  return (
    shape(`M ${cx - h + 6},${y - 54} C ${cx - h - 4},${y - 34} ${cx - h - 2},${y - 18} ${cx - h + 4},${y - 12} L ${cx + h - 4},${y - 12} C ${cx + h + 2},${y - 18} ${cx + h + 4},${y - 34} ${cx + h - 6},${y - 54} C ${cx + 16},${y - 62} ${cx - 16},${y - 62} ${cx - h + 6},${y - 54} Z`, k.shoe, 4) +
    // tongue
    shape(`M ${cx - 16},${y - 66} L ${cx + 16},${y - 66} L ${cx + 14},${y - 34} L ${cx - 14},${y - 34} Z`, k.shoe, 2.6) +
    // laces
    ink(`M ${cx - 14},${y - 58} L ${cx + 14},${y - 50} M ${cx + 14},${y - 58} L ${cx - 14},${y - 50} M ${cx - 14},${y - 48} L ${cx + 14},${y - 40} M ${cx + 14},${y - 48} L ${cx - 14},${y - 40}`, 3, k.sole) +
    // toe cap + side panels
    shape(`M ${cx - h + 4},${y - 26} C ${cx - 20},${y - 34} ${cx + 20},${y - 34} ${cx + h - 4},${y - 26} L ${cx + h - 4},${y - 14} L ${cx - h + 4},${y - 14} Z`, k.shoePanel, 2.4) +
    ink(`M ${cx - h + 2},${y - 40} C ${cx - h + 12},${y - 36} ${cx - h + 18},${y - 30} ${cx - h + 20},${y - 24} M ${cx + h - 2},${y - 40} C ${cx + h - 12},${y - 36} ${cx + h - 18},${y - 30} ${cx + h - 20},${y - 24}`, 1.6) +
    shape(`M ${cx - h - 2},${y - 16} L ${cx + h + 2},${y - 16} C ${cx + h + 4},${y - 6} ${cx + h},${y} ${cx + h - 8},${y} L ${cx - h + 8},${y} C ${cx - h},${y} ${cx - h - 4},${y - 6} ${cx - h - 2},${y - 16} Z`, k.sole, 2.6) +
    ink(`M ${cx - h + 4},${y - 8} L ${cx + h - 4},${y - 8}`, 1.4) +
    fill(`M ${cx - h + 6},${y - 3} L ${cx + h - 6},${y - 3} L ${cx + h - 10},${y} L ${cx - h + 10},${y} Z`, "rgba(11,11,13,0.45)")
  );
}

/** Sneaker in profile, toe pointing left (-x). heel = (hx, y) on the ground, length L. */
function sneakerSide(k: Kit, hx: number, y: number, L = 120, S: (d: string, f: string, w?: number) => string = shape) {
  const t = hx - L;
  return (
    S(`M ${hx - 6},${y - 46} C ${hx + 4},${y - 34} ${hx + 6},${y - 20} ${hx + 2},${y - 12} L ${t + 4},${y - 12} C ${t - 6},${y - 16} ${t - 6},${y - 28} ${t + 6},${y - 34} C ${t + 26},${y - 40} ${hx - 70},${y - 50} ${hx - 52},${y - 58} C ${hx - 40},${y - 62} ${hx - 20},${y - 58} ${hx - 6},${y - 46} Z`, k.shoe, 4) +
    // eyestay + laces + toe cap + heel panel
    ink(`M ${hx - 54},${y - 56} L ${hx - 88},${y - 40} M ${hx - 60},${y - 52} L ${hx - 58},${y - 44} M ${hx - 70},${y - 48} L ${hx - 68},${y - 40} M ${hx - 80},${y - 44} L ${hx - 78},${y - 36}`, 2.6, k.sole) +
    S(`M ${t + 2},${y - 14} C ${t - 4},${y - 22} ${t + 2},${y - 30} ${t + 16},${y - 32} C ${t + 24},${y - 26} ${t + 26},${y - 18} ${t + 24},${y - 14} Z`, k.shoePanel, 2.2) +
    S(`M ${hx - 30},${y - 54} C ${hx - 14},${y - 50} ${hx},${y - 36} ${hx + 2},${y - 14} L ${hx - 26},${y - 14} C ${hx - 24},${y - 30} ${hx - 26},${y - 44} ${hx - 30},${y - 54} Z`, k.shoePanel, 2.2) +
    S(`M ${t - 2},${y - 16} L ${hx + 4},${y - 16} C ${hx + 6},${y - 6} ${hx + 2},${y} ${hx - 6},${y} L ${t + 8},${y} C ${t - 2},${y} ${t - 6},${y - 8} ${t - 2},${y - 16} Z`, k.sole, 2.4) +
    ink(`M ${t + 4},${y - 8} L ${hx - 2},${y - 8}`, 1.4)
  );
}

/** A relaxed hand hanging at the side, seen from behind: back of the hand, curled fingers, thumb toward the body. wx = wrist centre. */
function hangingHandBack(k: Kit, wx: number, wy: number, thumbRight = true) {
  const s = thumbRight ? 1 : -1;
  const X = (dx: number) => wx + dx * s;
  return (
    // back of the hand
    shape(`M ${X(-19)},${wy} C ${X(-22)},${wy + 12} ${X(-22)},${wy + 24} ${X(-18)},${wy + 32} L ${X(16)},${wy + 32} C ${X(20)},${wy + 22} ${X(20)},${wy + 10} ${X(18)},${wy} Z`, k.skin, 3.2) +
    // four fingers curling under: index nearest the thumb
    shape(`M ${X(-19)},${wy + 28} C ${X(-22)},${wy + 40} ${X(-20)},${wy + 50} ${X(-13)},${wy + 52} C ${X(-8)},${wy + 52} ${X(-7)},${wy + 44} ${X(-9)},${wy + 30} Z`, k.skin, 2.6) +
    shape(`M ${X(-10)},${wy + 30} C ${X(-12)},${wy + 44} ${X(-10)},${wy + 56} ${X(-3)},${wy + 57} C ${X(3)},${wy + 57} ${X(3)},${wy + 46} ${X(1)},${wy + 31} Z`, k.skin, 2.6) +
    shape(`M ${X(0)},${wy + 31} C ${X(-1)},${wy + 45} ${X(1)},${wy + 55} ${X(7)},${wy + 55} C ${X(13)},${wy + 54} ${X(12)},${wy + 44} ${X(10)},${wy + 31} Z`, k.skin, 2.6) +
    shape(`M ${X(9)},${wy + 30} C ${X(9)},${wy + 40} ${X(11)},${wy + 48} ${X(15)},${wy + 48} C ${X(20)},${wy + 47} ${X(19)},${wy + 38} ${X(17)},${wy + 28} Z`, k.skin, 2.6) +
    // knuckles, finger joints, tendons
    ink(`M ${X(-16)},${wy + 38} L ${X(-10)},${wy + 38} M ${X(-7)},${wy + 42} L ${X(0)},${wy + 42} M ${X(2)},${wy + 41} L ${X(9)},${wy + 41} M ${X(11)},${wy + 37} L ${X(16)},${wy + 37}`, 1.2) +
    ink(`M ${X(-12)},${wy + 6} C ${X(-12)},${wy + 16} ${X(-13)},${wy + 22} ${X(-14)},${wy + 27} M ${X(-3)},${wy + 6} L ${X(-4)},${wy + 28} M ${X(6)},${wy + 6} L ${X(5)},${wy + 28}`, 1, k.skinShade) +
    // thumb resting forward along the body side
    shape(`M ${X(16)},${wy + 6} C ${X(24)},${wy + 12} ${X(26)},${wy + 24} ${X(24)},${wy + 34} C ${X(22)},${wy + 40} ${X(16)},${wy + 40} ${X(15)},${wy + 32} C ${X(15)},${wy + 24} ${X(15)},${wy + 16} ${X(14)},${wy + 10} Z`, k.skin, 2.6) +
    fill(`M ${X(-18)},${wy + 22} L ${X(16)},${wy + 22} L ${X(16)},${wy + 32} L ${X(-18)},${wy + 32} Z`, k.skinShade, 0.35)
  );
}

/** Fist round a spray can, drawn in the can's local space (can body x ±16, y -46…40, actuator at y -74). Index finger on the nozzle. */
function canGrip(k: Kit) {
  const fingers = [0, 1, 2]
    .map((i) => {
      const y0 = 4 + i * 10;
      return shape(`M -22,${y0} C -10,${y0 - 2} 8,${y0 - 2} 19,${y0 + 1} C 23,${y0 + 3} 23,${y0 + 9} 19,${y0 + 10} C 8,${y0 + 11} -10,${y0 + 11} -22,${y0 + 10} Z`, k.skin, 2.4) +
        ink(`M -6,${y0 + 1} L -6,${y0 + 9} M 8,${y0 + 1} L 8,${y0 + 9}`, 1.1, k.skinShade);
    })
    .join("");
  return (
    // back of the hand behind the can, wrist running down to the cuff
    shape("M -24,-10 C -30,6 -30,28 -24,44 L 6,52 C 14,40 18,24 18,8 Z", k.skin, 3) +
    fill("M -24,-10 C -30,6 -30,28 -24,44 L -14,46 C -18,28 -18,8 -14,-6 Z", k.skinShade, 0.6) +
    fingers +
    // nails peeking on the far side of the can
    shape("M 15,6 C 19,6 21,10 19,13 L 15,13 Z", "#f3c9b0", 1.4) +
    shape("M 15,16 C 19,16 21,20 19,23 L 15,23 Z", "#f3c9b0", 1.4) +
    // index finger up the shoulder of the can onto the actuator
    // index finger: up the side of the can, over the shoulder, tip pressing the actuator down
    shape("M -22,6 C -24,-16 -22,-40 -18,-58 C -14,-72 -6,-82 2,-82 C 8,-82 10,-77 6,-75 C 0,-73 -6,-66 -9,-56 C -12,-40 -13,-16 -12,6 Z", k.skin, 2.6) +
    ink("M -22,-22 C -18,-21 -15,-21 -13,-23 M -18,-52 C -15,-51 -12,-50 -10,-52", 1.1) +
    shape("M -2,-82 C 3,-84 8,-81 7,-77 C 5,-75 1,-76 -2,-78 Z", "#f3c9b0", 1.3) +
    // thumb wrapping the near side
    shape("M -26,8 C -34,14 -36,28 -30,36 C -26,40 -20,38 -20,32 C -22,26 -22,18 -18,12 Z", k.skin, 2.6) +
    shape("M -31,30 C -33,34 -31,38 -27,37 L -26,32 Z", "#f3c9b0", 1.2)
  );
}

/** A closed running fist (side view). cx, cy = centre of the fist. */
function runFist(k: Kit, cx: number, cy: number, S: (d: string, f: string, w?: number) => string = shape) {
  return (
    S(`M ${cx - 18},${cy - 14} C ${cx - 8},${cy - 22} ${cx + 12},${cy - 22} ${cx + 20},${cy - 10} C ${cx + 26},${cy} ${cx + 22},${cy + 16} ${cx + 10},${cy + 20} C ${cx - 4},${cy + 24} ${cx - 18},${cy + 18} ${cx - 22},${cy + 6} C ${cx - 24},${cy - 2} ${cx - 22},${cy - 10} ${cx - 18},${cy - 14} Z`, k.skin, 3.2) +
    ink(`M ${cx + 6},${cy - 18} C ${cx + 12},${cy - 10} ${cx + 12},${cy} ${cx + 8},${cy + 8} M ${cx + 16},${cy - 13} C ${cx + 20},${cy - 6} ${cx + 20},${cy + 4} ${cx + 16},${cy + 12}`, 1.4) +
    // thumb across the front of the fingers
    S(`M ${cx - 16},${cy + 4} C ${cx - 4},${cy + 2} ${cx + 8},${cy + 4} ${cx + 14},${cy + 10} C ${cx + 14},${cy + 16} ${cx + 6},${cy + 18} ${cx - 2},${cy + 16} C ${cx - 10},${cy + 14} ${cx - 16},${cy + 10} ${cx - 16},${cy + 4} Z`, k.skin, 2.4) +
    fill(`M ${cx - 20},${cy + 8} C ${cx - 12},${cy + 20} ${cx + 4},${cy + 22} ${cx + 14},${cy + 16} L ${cx + 10},${cy + 20} C ${cx - 4},${cy + 24} ${cx - 18},${cy + 18} ${cx - 22},${cy + 6} Z`, k.skinShade, 0.7)
  );
}

/* ------------------------------------------------------------------ */
/*  BACK VIEW — facing the wall                                        */
/* ------------------------------------------------------------------ */

export function bodyBackSvg(who: Who) {
  const k = kit(who);
  const p = `bb-${who}`;
  const backPrint =
    k.print === "crown"
      ? g(
          shape("M -60,-30 L -40,12 L -20,-16 L 0,22 L 20,-16 L 40,12 L 60,-30 L 54,34 L -54,34 Z", "#b8f03d", 4) +
            `<text x="0" y="96" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-size="56" fill="#f4f2ec" stroke="${INK}" stroke-width="6" paint-order="stroke">TV8</text>`,
          "translate(260 400) rotate(-4)",
        )
      : g(
          `<text x="0" y="40" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-size="74" fill="#6b3fe0" stroke="${INK}" stroke-width="7" paint-order="stroke">TV8</text>` +
            shape("M -50,-60 L -30,-24 L -12,-52 L 6,-18 L 24,-52 L 42,-24 L 60,-60 L 54,-8 L -44,-8 Z", "#f4f2ec", 3.4),
          "translate(260 440) rotate(3)",
        );
  const body =
    // legs from behind: denim over real legs — full at the seat, tapering past the knee, the calf
    // swelling the cloth, then the hem stacking on the sneaker
    shape("M 150,606 L 257,606 C 259,660 256,730 250,800 C 247,836 250,880 251,920 C 252,960 249,996 246,1032 L 162,1034 C 158,994 158,958 160,920 C 160,884 158,846 156,806 C 150,736 146,666 150,606 Z", k.pants, 4.2) +
    shape("M 265,606 L 372,606 C 376,666 372,736 366,806 C 364,846 362,884 362,920 C 364,958 364,994 360,1034 L 276,1032 C 273,996 270,960 271,920 C 272,880 275,836 272,800 C 266,730 263,660 265,606 Z", k.pants, 4.2) +
    // light falls from the left: shade down the outer right of each leg
    fill("M 226,640 C 236,720 236,800 232,860 C 230,920 236,980 234,1032 L 246,1032 C 249,996 252,960 251,920 C 250,880 247,836 250,800 C 256,730 259,660 257,606 Z", k.pantsShade, 0.75) +
    fill("M 338,620 L 372,606 C 376,666 372,736 366,806 C 364,846 362,884 362,920 C 364,958 364,994 360,1034 L 344,1034 C 348,980 346,920 348,860 C 350,780 348,700 338,620 Z", k.pantsShade) +
    dots(p, "M 338,620 L 372,606 C 376,666 372,736 366,806 C 364,846 362,884 362,920 C 364,958 364,994 360,1034 L 344,1034 C 348,980 346,920 348,860 C 350,780 348,700 338,620 Z", 0.3) +
    // seat seam, yoke and patch pockets with stitching
    ink("M 150,628 C 190,640 230,640 257,626 M 265,626 C 292,640 332,640 372,628", 2) +
    shape("M 170,646 L 236,642 L 232,694 L 204,706 L 174,694 Z", k.pants, 2.2) +
    shape("M 286,642 L 352,646 L 348,694 L 318,706 L 290,694 Z", k.pants, 2.2) +
    ink("M 176,652 L 230,649 M 292,649 L 346,652", 1, "rgba(244,242,236,0.45)") +
    // under-seat folds where the thigh meets the seat
    ink("M 164,716 C 184,728 214,730 240,720 M 284,720 C 310,730 340,728 360,716", 2) +
    // creases behind the knees (whiskers) and the calf pulling the cloth
    ink("M 170,812 C 186,822 212,824 236,814 M 176,830 C 192,836 212,836 230,830 M 168,846 C 180,850 196,850 208,848", 1.8) +
    ink("M 288,814 C 310,824 336,822 352,812 M 292,830 C 310,836 330,836 346,830 M 314,848 C 326,850 342,850 354,846", 1.8) +
    ink("M 176,880 C 172,920 172,960 176,1000 M 346,880 C 350,920 350,960 346,1000", 1.2, "rgba(11,11,13,0.5)") +
    // cargo pockets on the outer thighs (pillion) / outseam topstitching (rider)
    (who === "pillion"
      ? shape("M 150,720 L 178,716 L 180,792 C 168,798 156,796 150,790 Z", k.pantsShade, 2.4) +
        shape("M 148,712 L 180,708 L 182,728 L 150,732 Z", k.pants, 2.2) +
        shape("M 344,716 L 372,720 L 372,790 C 364,796 352,798 342,792 Z", k.pantsShade, 2.4) +
        shape("M 342,708 L 374,712 L 374,732 L 340,728 Z", k.pants, 2.2) +
        `<circle cx="164" cy="720" r="2.2" fill="#c9c4b4"/><circle cx="358" cy="720" r="2.2" fill="#c9c4b4"/>`
      : ink("M 154,640 C 150,760 156,880 160,1010 M 368,640 C 372,760 366,880 362,1010", 1, "rgba(244,242,236,0.28)")) +
    // stacked hems bunching over the shoes
    ink("M 164,992 C 180,1000 196,996 210,1004 C 222,998 236,1002 246,996 M 162,1012 C 178,1018 200,1014 214,1020 C 228,1016 240,1020 248,1014", 1.8) +
    ink("M 276,996 C 290,1002 304,998 316,1004 C 330,996 344,1000 360,992 M 274,1014 C 288,1020 304,1016 318,1020 C 332,1014 348,1018 362,1012", 1.8) +
    shape("M 158,1018 C 152,1034 156,1046 166,1048 L 246,1048 C 254,1042 254,1030 248,1018 C 220,1026 186,1026 158,1018 Z", k.pants, 3.2) +
    shape("M 274,1018 C 268,1030 268,1042 276,1048 L 358,1048 C 368,1046 372,1034 366,1018 C 338,1026 304,1026 274,1018 Z", k.pants, 3.2) +
    // kicks, heels to camera
    sneakerBack(k, 204, 1080, 104) +
    sneakerBack(k, 318, 1080, 104) +
    // left arm hanging (long jacket sleeve)
    shape("M 136,306 C 112,328 100,372 98,420 C 98,470 102,520 110,566 L 146,566 C 142,520 140,470 142,420 C 144,382 150,350 160,330 Z", k.jacket, 4.2) +
    fill("M 120,330 C 108,370 104,420 106,470 L 118,470 C 118,420 122,372 132,336 Z", k.jacketShade) +
    ink("M 112,380 C 120,388 130,390 140,388 M 110,470 C 118,478 130,480 140,478", 2) +
    shape("M 106,556 L 150,556 L 150,580 L 106,580 Z", k.trim, 3) +
    (k.bracelet ? shape("M 108,580 L 148,580 L 148,590 L 108,590 Z", k.bracelet, 2.4) : "") +
    hangingHandBack(k, 126, 586, true) +
    // jacket back
    shape("M 138,302 C 162,276 212,268 260,268 C 308,268 358,276 382,302 L 394,420 L 386,612 C 332,630 188,630 134,612 L 128,420 Z", k.jacket, 4.6) +
    fill("M 330,280 C 362,286 376,294 382,302 L 394,420 L 386,612 C 370,618 354,620 338,622 C 352,520 350,400 330,280 Z", k.jacketShade) +
    dots(p, "M 330,280 C 362,286 376,294 382,302 L 394,420 L 386,612 C 370,618 354,620 338,622 C 352,520 350,400 330,280 Z", 0.25) +
    ink("M 190,300 C 198,340 202,380 202,420 M 330,300 C 322,340 318,380 318,420", 2) +
    ink("M 160,300 C 190,288 222,282 250,280", 4, who === "rider" ? "#7fa6ff" : "#ffe08a") +
    backPrint +
    (who === "rider" ? `<path d="M 366,288 L 150,540" stroke="${INK}" stroke-width="20" fill="none"/><path d="M 366,288 L 150,540" stroke="#23242b" stroke-width="13" fill="none"/>` : "") +
    shape("M 212,270 C 230,260 290,260 308,270 L 304,288 C 280,280 240,280 216,288 Z", k.trim, 3) +
    shape("M 136,594 C 200,612 320,612 384,594 L 386,620 C 320,640 200,640 134,620 Z", k.trim, 3.4) +
    // rib-knit on the waistband, centre-back seam, shoulder yoke stitching
    ink("M 150,600 L 150,624 M 170,604 L 170,628 M 190,606 L 190,630 M 210,608 L 210,632 M 230,609 L 230,633 M 250,609 L 250,634 M 270,609 L 270,634 M 290,609 L 290,633 M 310,608 L 310,632 M 330,606 L 330,630 M 350,604 L 350,628 M 370,600 L 370,624", 1.2, "rgba(11,11,13,0.35)") +
    ink("M 260,290 C 261,380 261,480 260,592", 1.2, "rgba(11,11,13,0.3)") +
    ink("M 150,330 C 200,318 320,318 370,330", 1, "rgba(244,242,236,0.3)") +
    // neck stub under the head layer
    shape("M 236,236 L 234,284 L 286,284 L 284,236 Z", k.skin, 3.5) +
    rim(p, "M 138,304 C 112,330 100,372 98,420 C 98,470 102,520 110,566", "#9d7bff", 4.5);
  return doc({ id: p, ...SPACE }, body, { view: [88, 226, 320, 860] });
}

/** The spray arm — rotates at PUPPET.shoulder. Can colour is swappable. */
export function armSvg(who: Who, can: string) {
  const k = kit(who);
  const p = `arm-${who}-${can.slice(1)}`;
  const body =
    shape("M 352,286 C 384,262 414,240 440,220 L 466,254 C 438,278 406,300 378,322 Z", k.jacket, 4.2) +
    fill("M 378,322 L 466,254 L 458,244 C 432,264 404,286 372,306 Z", k.jacketShade) +
    ink("M 392,262 C 410,250 426,238 440,228", 4, k.trim) +
    shape("M 444,214 C 452,186 460,160 468,136 L 498,146 C 490,172 482,198 472,226 Z", k.jacket, 4.2) +
    shape("M 462,132 L 496,142 L 490,160 L 456,150 Z", k.trim, 3) +
    (k.bracelet ? shape("M 458,150 L 490,160 L 486,170 L 454,160 Z", k.bracelet, 2.4) : "") +
    g(
      shape("M -16,-46 L 16,-46 L 16,40 L -16,40 Z", can, 3.6) +
        fill("M 4,-46 L 16,-46 L 16,40 L 4,40 Z", "rgba(0,0,0,0.25)") +
        shape("M -16,-12 L 16,-12 L 16,6 L -16,6 Z", INK, 2) +
        shape("M -11,-64 L 11,-64 L 14,-46 L -14,-46 Z", "#e4e4ea", 3) +
        shape("M -4,-74 L 4,-74 L 4,-64 L -4,-64 Z", INK, 2) +
        canGrip(k),
      "translate(484 96) rotate(14)",
    ) +
    rim(p, "M 352,286 C 384,262 414,240 440,220", "#b8f03d", 4);
  return doc({ id: p, ...SPACE }, body, { view: [336, 14, 200, 330] });
}

/** Back of the head (looking at the wall). */
export function headBackSvg(who: Who) {
  const k = kit(who);
  return doc({ id: `hb-${who}`, ...SPACE }, g(backHead(k.head), "translate(260 166) scale(0.7)"), { view: [180, 64, 160, 210] });
}

/** Head turned in profile (to his left; mirror the card for the other way). */
export function headTurnSvg(who: Who, expr: Expr, blink = false) {
  const k = kit(who);
  const id = `ht-${who}-${expr}${blink ? "-b" : ""}`;
  return doc({ id, ...SPACE }, g(profileHead(id, { ...k.head, blink }, expr), "translate(262 166) scale(0.7)"), { view: [196, 66, 196, 210] });
}

/** Front of the head with an expression. */
export function headFrontSvg(who: Who, expr: Expr, look = 0, blink = false) {
  const k = kit(who);
  const id = `hf-${who}-${expr}${blink ? "-b" : ""}`;
  return doc({ id, ...SPACE }, g(frontHead(id, { ...k.head, look, blink }, expr), "translate(260 166) scale(0.7)"), {
    view: [170, 60, 200, 216],
  });
}

/* ------------------------------------------------------------------ */
/*  FRONT VIEW — turned to the street, hands in pockets                 */
/* ------------------------------------------------------------------ */

export function bodyFrontSvg(who: Who) {
  const k = kit(who);
  const p = `bf-${who}`;
  const both = (d: string, f: string, w = 4) => shape(d, f, w) + shape(m260(d), f, w);
  const tee =
    k.print === "crown"
      ? shape("M 226,384 L 236,414 L 250,394 L 260,422 L 270,394 L 284,414 L 294,384 L 290,434 L 230,434 Z", INK, 2.5)
      : `<text x="260" y="420" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-size="52" fill="#b8f03d" stroke="${INK}" stroke-width="5" paint-order="stroke" transform="rotate(-6 260 420)">TV8</text>`;
  const body =
    // legs, front: weight on our left leg, the other knee relaxed and turned in a touch
    shape("M 174,540 L 258,540 C 258,600 256,660 252,720 C 250,760 252,790 252,820 C 252,880 250,940 250,1000 L 180,1004 C 176,944 174,884 176,824 C 178,792 176,762 172,724 C 166,662 168,600 174,540 Z", k.pants, 4.2) +
    fill("M 226,640 C 232,700 230,760 232,820 C 232,880 234,940 236,1000 L 250,1000 C 250,940 252,880 252,820 C 252,790 250,760 252,720 C 256,660 258,600 258,540 Z", k.pantsShade) +
    shape("M 262,540 L 346,540 C 352,600 360,660 362,720 C 366,770 366,810 360,850 C 356,900 352,950 348,1004 L 286,1006 C 288,950 292,900 294,856 C 296,812 290,770 280,730 C 272,680 266,620 262,540 Z", k.pants, 4.2) +
    fill("M 316,660 C 330,730 338,800 332,860 C 328,910 326,960 324,1004 L 348,1004 C 352,950 356,900 360,850 C 366,810 366,770 362,720 C 360,660 352,600 346,546 Z", k.pantsShade) +
    dots(p, "M 316,660 C 330,730 338,800 332,860 C 328,910 326,960 324,1004 L 348,1004 C 352,950 356,900 360,850 C 366,810 366,770 362,720 C 360,660 352,600 346,546 Z", 0.25) +
    // fly, front pockets
    ink("M 258,548 C 256,580 252,610 244,628 M 170,560 C 190,566 208,580 218,600 M 350,560 C 330,566 312,580 302,600", 2) +
    // knees: the cap pushing the denim, whiskers fanning from the crotch
    ink("M 190,790 C 204,778 226,778 240,790 M 194,806 C 206,800 222,800 234,806", 1.8) +
    ink("M 292,780 C 306,768 330,768 346,782 M 298,798 C 312,792 330,792 342,800", 1.8) +
    ink("M 220,640 C 230,660 236,676 238,692 M 284,640 C 280,660 278,676 280,694", 1.4) +
    // shin line and stacked hems
    ink("M 214,860 C 212,910 212,950 214,990 M 316,880 C 312,920 310,960 310,996", 1.2, "rgba(11,11,13,0.45)") +
    ink("M 180,972 C 196,980 214,974 228,982 C 238,976 246,980 252,974 M 286,976 C 300,984 316,978 330,986 C 340,980 346,984 352,978", 1.8) +
    shape("M 176,986 C 170,1002 172,1014 182,1018 L 250,1018 C 258,1012 258,1000 252,986 C 226,994 200,994 176,986 Z", k.pants, 3.2) +
    shape("M 284,988 C 278,1004 280,1016 290,1020 L 350,1020 C 358,1014 358,1002 352,988 C 330,996 306,996 284,988 Z", k.pants, 3.2) +
    sneakerFront(k, 214, 1080, 98) +
    sneakerFront(k, 320, 1080, 94) +
    // trousers: cargo pockets with flaps and bellows on the pillion, side seams + rivets on the rider's denim
    (who === "pillion"
      ? shape("M 172,706 L 204,702 L 206,770 C 194,776 182,776 174,772 Z", k.pants, 2.4) +
        shape("M 170,700 L 206,696 L 208,716 L 172,720 Z", k.pantsShade, 2.2) +
        `<circle cx="189" cy="710" r="2.4" fill="#c9c4b4"/>` +
        ink("M 176,724 L 204,721", 1, "rgba(244,242,236,0.35)") +
        shape("M 340,704 L 366,708 L 364,774 C 354,778 344,778 336,772 Z", k.pantsShade, 2.4) +
        shape("M 338,698 L 368,702 L 366,722 L 336,718 Z", k.pants, 2.2) +
        `<circle cx="352" cy="710" r="2.4" fill="#c9c4b4"/>` +
        ink("M 186,560 L 186,700 M 352,560 L 356,700", 1, "rgba(244,242,236,0.25)")
      : ink("M 178,560 C 176,700 178,860 182,1000 M 344,560 C 356,700 352,860 346,1000", 1, "rgba(244,242,236,0.28)") +
        `<circle cx="196" cy="584" r="2.2" fill="#d9b25a"/><circle cx="324" cy="584" r="2.2" fill="#d9b25a"/>` +
        ink("M 244,628 C 248,640 250,652 250,664", 1, "rgba(244,242,236,0.3)")) +
    shape("M 216,272 L 304,272 L 318,548 L 202,548 Z", k.tee, 4) +
    fill("M 276,272 L 304,272 L 318,548 L 286,548 Z", "rgba(0,0,0,0.18)") +
    tee +
    ink("M 226,276 C 230,344 290,344 294,276", 6, INK) +
    ink("M 226,276 C 230,342 290,342 294,276", 3.6, k.chain) +
    shape("M 252,334 L 268,334 L 264,356 L 256,356 Z", k.chain, 2.4) +
    both("M 132,302 C 150,280 188,270 218,270 L 206,332 L 200,552 L 144,556 C 130,486 122,384 132,302 Z", k.jacket) +
    fill(m260("M 132,302 C 150,280 188,270 218,270 L 206,332 L 200,552 L 144,556 C 130,486 122,384 132,302 Z"), k.jacketShade) +
    dots(p, m260("M 132,302 C 150,280 188,270 218,270 L 206,332 L 200,552 L 144,556 C 130,486 122,384 132,302 Z"), 0.25) +
    ink("M 158,330 C 166,390 166,450 160,520", 2) +
    ink(m260("M 158,330 C 166,390 166,450 160,520"), 2) +
    shape("M 210,264 C 230,254 290,254 310,264 L 306,282 C 280,274 240,274 214,282 Z", k.trim, 3) +
    both("M 144,534 L 202,532 L 202,558 L 146,560 Z", k.trim, 3) +
    // jacket: zip tape and teeth down both open edges, ribbed hem and cuffs, sleeve seams
    ink("M 207,334 L 201,550", 3, "#1b1c22") +
    ink(m260("M 207,334 L 201,550"), 3, "#1b1c22") +
    ink("M 204,340 l 4,0 M 204,356 l 4,0 M 203,372 l 4,0 M 203,388 l 4,0 M 202,404 l 4,0 M 202,420 l 4,0 M 202,436 l 4,0 M 201,452 l 4,0 M 201,468 l 4,0 M 201,484 l 4,0 M 200,500 l 4,0 M 200,516 l 4,0 M 200,532 l 4,0", 1.4, "#c9ccd6") +
    ink(m260("M 204,340 l 4,0 M 204,356 l 4,0 M 203,372 l 4,0 M 203,388 l 4,0 M 202,404 l 4,0 M 202,420 l 4,0 M 202,436 l 4,0 M 201,452 l 4,0 M 201,468 l 4,0 M 201,484 l 4,0 M 200,500 l 4,0 M 200,516 l 4,0 M 200,532 l 4,0"), 1.4, "#c9ccd6") +
    shape("M 198,328 L 210,328 L 210,346 L 198,346 Z", "#c9ccd6", 1.6) +
    ink("M 156,538 L 156,556 M 166,537 L 166,556 M 176,536 L 176,556 M 186,535 L 186,556", 1.2, "rgba(11,11,13,0.4)") +
    ink(m260("M 156,538 L 156,556 M 166,537 L 166,556 M 176,536 L 176,556 M 186,535 L 186,556"), 1.2, "rgba(11,11,13,0.4)") +
    ink("M 134,330 C 128,380 126,420 128,470", 1, "rgba(244,242,236,0.3)") +
    ink(m260("M 134,330 C 128,380 126,420 128,470"), 1, "rgba(244,242,236,0.3)") +

    (k.print === "crown" ? `<path d="M 214,282 L 330,520" stroke="${INK}" stroke-width="18" fill="none"/><path d="M 214,282 L 330,520" stroke="#23242b" stroke-width="11" fill="none"/>` : "") +
    both("M 132,296 C 112,320 102,370 100,420 L 142,430 C 146,386 156,348 170,322 Z", k.jacket) +
    both("M 102,414 C 110,470 128,520 152,556 L 184,540 C 164,508 150,466 142,420 Z", k.jacket) +
    fill(m260("M 102,414 C 110,470 128,520 152,556 L 184,540 C 164,508 150,466 142,420 Z"), k.jacketShade) +
    both("M 146,534 L 182,518 L 192,540 L 156,558 Z", k.trim, 3) +
    both("M 168,544 C 162,556 164,568 174,572 L 198,560 L 190,540 Z", k.skin, 3) +
    both("M 168,560 C 164,570 168,580 176,580 C 182,578 184,572 182,566 Z", k.skin, 2.4) +
    both("M 168,574 C 168,578 172,580 175,579 L 174,574 Z", "#f3c9b0", 1.2) +
    ink("M 176,548 L 190,544 M 178,556 L 192,552", 1.1, k.skinShade) +
    ink(m260("M 176,548 L 190,544 M 178,556 L 192,552"), 1.1, k.skinShade) +
    shape("M 236,236 L 234,282 L 286,282 L 284,236 Z", k.skin, 3.5) +
    rim(p, "M 132,300 C 112,322 102,372 100,420 C 108,470 126,520 150,556", "#9d7bff", 4.5) +
    rim(p, m260("M 132,300 C 112,322 102,372 100,420 C 108,470 126,520 150,556"), "#b8f03d", 4);
  return doc({ id: p, ...SPACE }, body, { view: [84, 226, 352, 860] });
}

/* ------------------------------------------------------------------ */
/*  CLOSE-UP BUSTS                                                     */
/* ------------------------------------------------------------------ */

export function bustSvg(who: Who, expr: Expr, look = 0) {
  const k = kit(who);
  const p = `bust-${who}-${expr}`;
  const body =
    // shoulders + collar + tee
    shape("M 40,640 C 60,520 150,470 230,460 L 370,460 C 450,470 540,520 560,640 Z", k.jacket, 6) +
    fill("M 400,470 C 470,486 540,530 560,640 L 430,640 C 440,580 430,520 400,470 Z", k.jacketShade) +
    dots(p, "M 400,470 C 470,486 540,530 560,640 L 430,640 C 440,580 430,520 400,470 Z", 0.25) +
    shape("M 236,456 L 364,456 L 380,640 L 220,640 Z", k.tee, 5) +
    shape("M 214,444 C 250,430 350,430 386,444 L 380,470 C 340,460 260,460 220,470 Z", k.trim, 4) +
    ink("M 250,460 C 258,540 342,540 350,460", 9, INK) +
    ink("M 250,460 C 258,538 342,538 350,460", 5, k.chain) +
    g(frontHead(p, { ...k.head, look }, expr), "translate(300 236) scale(1.55)") +
    rim(p, "M 40,640 C 60,520 150,470 230,460", "#9d7bff", 6) +
    rim(p, "M 560,640 C 540,520 450,470 370,460", "#b8f03d", 6);
  return doc({ id: p, w: 600, h: 640 }, body);
}

/* ------------------------------------------------------------------ */
/*  RUN — profile facing left, two frames                               */
/* ------------------------------------------------------------------ */

export function runSvg(who: Who, frame: 0 | 1 | 2) {
  const k = kit(who);
  const p = `run-${who}-${frame}`;
  const far = (d: string, f: string, w = 4) => shape(d, f, w) + fill(d, "rgba(11,11,13,0.3)");
  // frame 0: near leg forward, far leg back. frame 1: swapped (mirrored about the hip).
  const legsA = (near: boolean) => {
    const S = near ? shape : far;
    return (
      // thigh driving forward, knee bent, shin angled down, foot landing
      S("M 262,598 L 344,604 C 330,636 304,670 274,700 C 266,708 256,714 246,716 L 214,692 C 230,664 246,630 262,598 Z", k.pants, 4.2) +
      S("M 214,686 C 228,690 246,700 262,712 C 260,760 254,800 250,834 C 248,852 246,868 244,884 L 202,880 C 202,852 204,820 206,790 C 206,754 208,718 214,686 Z", k.pants, 4.2) +
      ink("M 226,700 C 236,694 248,694 256,702 M 224,716 C 232,712 242,712 250,716", 1.6) +
      ink("M 290,640 C 300,648 310,650 322,648", 1.6) +
      S("M 198,866 C 214,872 232,874 248,870 L 248,896 C 232,900 212,898 198,892 Z", k.pants, 3.2) +
      sneakerSide(k, 248, 938, 122, S)
    );
  };
  const legsB = (near: boolean) => {
    const S = near ? shape : far;
    return (
      // trailing leg: thigh back, knee open, calf flexed, pushing off the toe
      S("M 312,598 L 374,604 C 396,650 422,706 446,760 C 448,768 446,778 440,786 L 408,796 C 384,744 352,686 318,642 Z", k.pants, 4.2) +
      S("M 410,770 C 424,764 438,762 450,766 C 466,800 486,846 500,888 C 506,904 510,916 512,926 L 476,938 C 466,900 450,860 432,826 C 422,808 414,790 410,770 Z", k.pants, 4.2) +
      ink("M 420,786 C 430,778 442,776 450,780 M 476,860 C 484,856 492,858 498,864", 1.6) +
      S("M 470,914 L 512,922 L 516,944 L 476,946 Z", k.pants, 3) +
      g(sneakerSide(k, 0, 0, 118, S), "translate(458 975) rotate(10) scale(-0.92 0.92)")
    );
  };
  const armFwd = (near: boolean) => {
    const S = near ? shape : far;
    return S("M 290,316 C 262,344 238,374 220,404 L 252,424 C 268,394 290,366 316,340 Z", k.jacket) + S("M 224,398 C 210,372 200,346 198,318 L 228,312 C 232,338 240,362 252,386 Z", k.jacket) + runFist(k, 212, 298, S);
  };
  const armBack = (near: boolean) => {
    const S = near ? shape : far;
    return S("M 330,310 C 360,340 384,370 398,402 L 368,420 C 354,390 336,362 312,338 Z", k.jacket, 4.2) + S("M 372,412 C 396,396 420,378 440,356 L 462,376 C 442,400 418,420 390,436 Z", k.jacket, 4) + runFist(k, 462, 354, S);
  };
  // frame 2 — the passing position: the stance leg straight under the hip carrying the weight,
  // the swing knee driving up and through, foot tucked; arms passing the hips, elbows bent
  const legsPass = (near: boolean) => {
    const S = near ? shape : far;
    return near
      ? S("M 296,598 L 372,604 C 372,660 368,716 362,768 L 318,770 C 314,716 304,660 296,598 Z", k.pants, 4.2) +
          S("M 318,760 L 362,760 C 360,812 356,862 352,900 L 312,900 C 312,862 314,812 318,760 Z", k.pants, 4.2) +
          ink("M 322,772 C 332,766 346,766 356,772 M 300,640 C 314,648 330,650 346,648", 1.6) +
          S("M 308,884 C 322,890 340,890 354,884 L 356,906 C 340,912 322,912 308,906 Z", k.pants, 3.2) +
          sneakerSide(k, 386, 938, 122, S)
      : S("M 270,600 L 342,606 C 326,640 298,668 262,690 L 230,662 C 244,642 258,622 270,600 Z", k.pants, 4.2) +
          S("M 228,656 C 242,652 258,662 266,684 C 268,722 266,760 260,790 L 224,790 C 226,760 230,714 228,656 Z", k.pants, 4.2) +
          g(sneakerSide(k, 0, 0, 108, S), "translate(294 832) rotate(-28)");
  };
  const armsPass = (near: boolean) => {
    const S = near ? shape : far;
    return near
      ? S("M 318,312 C 330,350 338,392 342,430 L 312,438 C 306,400 298,362 290,328 Z", k.jacket, 4.2) +
          S("M 342,422 C 328,444 312,458 294,468 L 282,442 C 298,432 310,420 316,410 Z", k.jacket, 4) +
          runFist(k, 282, 460, S)
      : S("M 300,316 C 316,352 330,390 340,424 L 368,414 C 356,378 340,342 322,310 Z", k.jacket, 4) +
          S("M 342,410 C 358,428 372,440 388,448 L 400,424 C 386,416 372,404 362,392 Z", k.jacket, 4) +
          runFist(k, 402, 438, S);
  };
  const body =
    ink("M 470,330 L 600,330 M 480,380 L 630,380 M 456,440 L 590,440 M 470,700 L 620,700", 4, "rgba(255,255,255,0.5)") +
    (frame === 2 ? legsPass(false) + armsPass(false) : frame === 0 ? legsB(false) + armFwd(false) : legsA(false) + armBack(false)) +
    shape("M 246,290 C 286,270 350,276 370,300 L 392,450 L 420,620 C 370,640 300,640 262,622 L 244,450 Z", k.jacket, 4.4) +
    fill("M 340,282 C 356,288 366,294 370,300 L 392,450 L 420,620 C 404,626 386,630 370,632 C 382,520 368,400 340,282 Z", k.jacketShade) +
    dots(p, "M 340,282 C 356,288 366,294 370,300 L 392,450 L 420,620 C 404,626 386,630 370,632 C 382,520 368,400 340,282 Z", 0.25) +
    shape("M 250,604 C 300,620 370,620 420,604 L 422,630 C 370,646 300,646 252,630 Z", k.trim, 3) +
    ink("M 268,470 C 290,480 316,482 338,478 M 276,540 C 300,552 330,556 356,550", 2) +
    (frame === 2 ? legsPass(true) + armsPass(true) : frame === 0 ? legsA(true) + armBack(true) : legsB(true) + armFwd(true)) +
    g(profileHead(p, k.head, "shout"), "translate(262 178) scale(0.7) rotate(-8)") +
    rim(p, "M 246,292 C 240,380 244,460 262,622", "#9d7bff", 4.5);
  return doc({ id: p, w: 640, h: 1100 }, g(body, "translate(40 150) rotate(-9 300 900)"));
}

/* ------------------------------------------------------------------ */
/*  ON THE BULLET — riders only (the bike is the 3D model)              */
/*  1000 × 1100, same scale as the cast; bike centre at x = 500,       */
/*  facing right; saddle ≈ (389, 587), pillion pad ≈ (166, 598),       */
/*  grips ≈ (734, 423), front peg ≈ (500, 902), rear peg ≈ (244, 835). */
/* ------------------------------------------------------------------ */

/** Same drawing, facing left (the Bullet parks nose-down the street toward −x). */
export function ridersSideLeftSvg() {
  return ridersSideSvg().replace(/<g filter="url\(#rside-rough\)"/, '<g transform="translate(1000 0) scale(-1 1)" filter="url(#rside-rough)"');
}

export function ridersSideSvg() {
  const R = kit("rider");
  const P = kit("pillion");
  const p = "rside";
  const far = (d: string, f: string, w = 4) => shape(d, f, w) + fill(d, "rgba(11,11,13,0.32)");
  const body =
    // pillion (behind), far arm + legs first
    far("M 190,600 C 250,610 296,628 318,656 L 292,684 C 268,660 230,646 186,640 Z", P.pants) +
    shape("M 300,650 C 290,720 274,780 258,832 L 226,824 C 240,772 254,716 262,658 Z", P.pants, 4) +
    g(sneakerSide(P, 0, 0, 88), "translate(210 862) scale(-1 1)") +
    shape("M 150,600 C 190,560 260,560 300,600 L 304,648 C 250,668 190,664 150,640 Z", P.pants, 4) +
    shape("M 296,650 L 238,656", P.pantsShade, 3) +
    // pillion torso, slightly forward
    shape("M 150,330 C 180,300 236,298 262,320 L 286,470 L 288,600 C 240,616 180,614 150,598 L 140,460 Z", P.jacket, 4.4) +
    fill("M 150,330 C 160,320 172,312 186,306 C 168,400 164,500 172,604 C 162,602 156,600 150,598 L 140,460 Z", P.jacketShade) +
    shape("M 150,584 C 196,600 248,600 288,586 L 290,610 C 246,624 192,624 150,608 Z", P.trim, 3) +
    // pillion arm round the rider's waist
    shape("M 236,350 C 270,380 304,420 330,460 L 300,478 C 280,440 252,404 222,378 Z", P.jacket, 4.2) +
    shape("M 318,452 C 336,460 356,470 372,484 L 356,504 C 338,492 318,482 300,476 Z", P.jacket, 4) +
    runFist(P, 376, 494) +
    g(profileHead(p, P.head, "shout"), "translate(214 222) scale(-0.66 0.66)") +
    // rider, leaning into the bars
    far("M 400,592 C 460,602 520,620 556,652 L 530,684 C 494,656 446,640 396,632 Z", R.pants) +
    shape("M 380,590 C 450,594 512,606 560,640 L 548,672 C 500,646 442,634 384,632 Z", R.pants, 4.2) +
    shape("M 548,640 C 548,720 532,800 516,880 L 480,872 C 494,796 506,720 510,652 Z", R.pants, 4.2) +
    fill("M 530,660 C 528,730 516,800 504,876 L 516,880 C 532,800 548,720 548,650 Z", R.pantsShade) +
    g(sneakerSide(R, 0, 0, 96), "translate(462 918) scale(-1 1)") +
    shape("M 360,346 C 392,300 452,286 492,304 L 520,330 L 470,600 C 430,612 388,610 360,596 L 352,470 Z", R.jacket, 4.6) +
    fill("M 360,346 C 370,330 382,318 396,310 C 380,400 376,500 386,606 C 376,604 368,600 360,596 L 352,470 Z", R.jacketShade) +
    dots(p, "M 360,346 C 370,330 382,318 396,310 C 380,400 376,500 386,606 C 376,604 368,600 360,596 L 352,470 Z", 0.25) +
    ink("M 470,330 C 456,420 446,500 444,590", 4, R.trim) +
    shape("M 356,580 C 400,598 440,600 472,590 L 470,616 C 436,626 396,624 356,606 Z", R.trim, 3) +
    // arms reaching to the grips
    shape("M 470,326 C 520,348 570,374 610,400 L 590,430 C 552,408 508,384 462,362 Z", R.jacket, 4.4) +
    ink("M 496,340 C 540,360 574,380 600,398", 4, R.trim) +
    shape("M 600,396 C 640,404 680,412 716,420 L 712,448 C 676,442 636,436 594,430 Z", R.jacket, 4.2) +
    shape("M 704,410 L 722,412 L 718,452 L 700,450 Z", R.trim, 3) +
    runFist(R, 736, 430) +
    g(profileHead(p, R.head, "shout"), "translate(500 232) scale(-0.68 0.68) rotate(-6)") +
    rim(p, "M 360,346 C 352,420 352,520 360,596", "#9d7bff", 4.5);
  return doc({ id: p, w: 1000, h: 1100 }, body);
}

export function ridersBackSvg() {
  const R = kit("rider");
  const P = kit("pillion");
  const p = "rback2";
  const m500 = (d: string) => d.replace(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g, (_, x, y) => `${mx(Number(x), 500)},${y}`);
  const both = (d: string, f: string, w = 4) => shape(d, f, w) + shape(m500(d), f, w);
  const body =
    // rider (further away): blue shoulders and backwards cap peeking past the pillion
    shape("M 348,330 C 380,300 440,290 500,290 C 560,290 620,300 652,330 L 660,440 L 340,440 Z", R.jacket, 4.4) +
    ink("M 360,340 C 400,322 440,316 470,314", 4, "#7fa6ff") +
    g(backHead(R.head), "translate(520 196) scale(0.66)") +
    // rider's legs out to the front pegs
    both("M 360,600 C 340,680 330,780 330,880 L 368,884 C 372,790 382,700 398,620 Z", R.pants) +
    both("M 316,872 C 310,894 316,910 332,912 L 380,912 C 388,904 386,886 376,876 Z", R.shoe) +
    // pillion (nearest the lens)
    both("M 404,600 C 370,640 352,700 344,780 L 384,786 C 392,712 410,660 436,624 Z", P.pants) +
    both("M 334,770 C 328,800 330,830 336,846 L 392,846 C 396,822 394,796 388,772 Z", P.pants, 3.5) +
    both("M 324,840 C 318,866 324,882 340,886 L 398,886 C 408,878 410,858 402,840 Z", P.shoe) +
    both("M 320,876 L 404,876 L 402,890 L 324,890 Z", P.sole, 2.4) +
    shape("M 404,560 C 430,600 570,600 596,560 L 600,640 C 560,664 440,664 400,640 Z", P.pants, 4) +
    shape("M 372,356 C 400,330 450,322 500,322 C 550,322 600,330 628,356 L 640,470 L 626,604 C 560,622 440,622 374,604 L 360,470 Z", P.jacket, 4.6) +
    fill("M 570,330 C 604,338 622,346 628,356 L 640,470 L 626,604 C 610,610 594,612 576,614 C 590,520 588,410 570,330 Z", P.jacketShade) +
    dots(p, "M 570,330 C 604,338 622,346 628,356 L 640,470 L 626,604 C 610,610 594,612 576,614 C 590,520 588,410 570,330 Z", 0.25) +
    `<text x="500" y="500" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-size="70" fill="#6b3fe0" stroke="${INK}" stroke-width="7" paint-order="stroke" transform="rotate(3 500 500)">TV8</text>` +
    shape("M 376,588 C 440,606 560,606 624,588 L 626,614 C 560,634 440,634 374,614 Z", P.trim, 3.4) +
    // pillion arms around the rider
    both("M 372,360 C 350,390 340,430 346,470 L 384,476 C 384,440 392,404 410,378 Z", P.jacket) +
    g(backHead(P.head), "translate(500 236) scale(0.7)") +
    rim(p, "M 372,358 C 360,430 360,520 374,604", "#9d7bff", 4.5) +
    rim(p, m500("M 372,358 C 360,430 360,520 374,604"), "#b8f03d", 4);
  return doc({ id: p, w: 1000, h: 1100 }, body);
}

/** The rider's hand for the handlebar insert: open (reaching) or closed on the grip. */
export function handSvg(state: "open" | "grip") {
  const k = kit("rider");
  const p = `hand-${state}`;
  const sleeve = shape("M 0,120 C 60,104 130,96 190,96 L 196,180 C 130,182 60,188 0,200 Z", k.jacket, 5) + ink("M 0,140 C 60,126 120,118 180,116", 5, k.trim) + shape("M 176,90 L 214,92 L 216,184 L 180,186 Z", k.trim, 4);
  const nail = (d: string) => shape(d, "#f3c9b0", 2) + fill(d.replace(/^M ([\d.]+),([\d.]+)/, "M $1,$2"), "rgba(255,255,255,0.35)");
  let hand: string;
  if (state === "open") {
    // reaching for the grip: back of the hand, fingers long and slightly spread, joints and nails visible
    const finger = (y0: number, y1: number, tip: number, droop: number) =>
      shape(`M 300,${y0} C 324,${y0 - 3 + droop * 0.2} ${tip - 26},${y0 - 2 + droop} ${tip - 6},${y0 + droop} C ${tip + 4},${y0 + 2 + droop} ${tip + 4},${y1 - 2 + droop} ${tip - 6},${y1 + droop} C ${tip - 26},${y1 + 2 + droop} 324,${y1 + 2 + droop * 0.2} 300,${y1} Z`, k.skin, 3.4) +
      ink(`M ${300 + (tip - 300) * 0.38},${y0 + 2 + droop * 0.4} C ${302 + (tip - 300) * 0.38},${(y0 + y1) / 2 + droop * 0.4} ${302 + (tip - 300) * 0.38},${(y0 + y1) / 2 + droop * 0.4} ${300 + (tip - 300) * 0.38},${y1 - 2 + droop * 0.4} M ${300 + (tip - 300) * 0.7},${y0 + 3 + droop * 0.7} L ${300 + (tip - 300) * 0.7},${y1 - 3 + droop * 0.7}`, 1.6, k.skinShade) +
      nail(`M ${tip - 20},${y0 + 3 + droop} C ${tip - 8},${y0 + 2 + droop} ${tip - 2},${y0 + 6 + droop} ${tip - 2},${(y0 + y1) / 2 + droop} C ${tip - 2},${y1 - 6 + droop} ${tip - 8},${y1 - 3 + droop} ${tip - 20},${y1 - 3 + droop} Z`);
    hand =
      // thumb underneath, angled forward
      shape("M 236,168 C 262,176 290,186 314,194 C 326,198 330,210 320,214 C 300,214 276,206 254,196 C 240,190 230,182 228,174 Z", k.skin, 3.6) +
      nail("M 304,198 C 314,198 322,202 322,208 C 316,212 308,210 302,206 Z") +
      ink("M 274,192 C 278,196 280,200 280,204", 1.6, k.skinShade) +
      finger(160, 178, 350, 6) +
      finger(142, 160, 372, 2) +
      finger(122, 142, 384, 0) +
      finger(102, 122, 374, -2) +
      // back of the hand over the finger roots
      shape("M 210,100 C 240,92 276,94 306,100 C 314,122 316,150 310,176 C 280,184 244,184 210,178 Z", k.skin, 4) +
      // knuckles, tendons, a vein, shading on the lower edge
      fill("M 296,104 C 304,106 306,114 300,116 C 294,114 292,108 296,104 Z M 300,126 C 308,128 310,136 304,138 C 298,136 296,130 300,126 Z M 300,146 C 308,148 308,156 302,158 C 296,156 296,150 300,146 Z", "rgba(255,240,225,0.45)") +
      ink("M 222,118 C 250,114 276,110 296,110 M 222,132 C 250,130 278,130 300,132 M 224,146 C 252,146 278,150 300,152 M 226,160 C 252,162 276,166 298,168", 1.4, k.skinShade) +
      ink("M 232,108 C 248,122 252,140 262,150", 1.4, "rgba(90,110,160,0.45)") +
      fill("M 214,164 C 250,172 282,174 310,170 L 310,176 C 280,184 244,184 210,178 Z", k.skinShade);
  } else {
    // closed on the grip: knuckle ridge, fingers wrapped round and under, thumb locked over the top
    const seg = (y0: number, y1: number) =>
      shape(`M 302,${y0} C 322,${y0 - 3} 340,${y0} 348,${y0 + 6} C 354,${(y0 + y1) / 2} 352,${y1 - 4} 344,${y1} C 328,${y1 + 2} 312,${y1 + 1} 300,${y1} Z`, k.skin, 3.2) +
      ink(`M 324,${y0 + 2} C 328,${(y0 + y1) / 2} 328,${(y0 + y1) / 2} 324,${y1 - 2}`, 1.6, k.skinShade);
    hand =
      // grip rubber showing either side of the fist
      // back of the hand
      shape("M 210,98 C 248,84 288,86 314,98 C 330,106 340,120 344,136 L 346,176 C 336,194 312,200 290,198 L 248,192 C 232,190 220,186 210,180 Z", k.skin, 4.5) +
      // fingers wrapped round the bar, four segments stacked down the front
      seg(96, 122) +
      seg(120, 146) +
      seg(144, 168) +
      seg(166, 188) +
      // knuckle ridge highlights + tendons fanning from the wrist
      fill("M 300,94 C 310,96 312,106 304,108 C 296,106 294,98 300,94 Z M 304,118 C 314,120 314,130 306,132 C 298,130 298,122 304,118 Z M 304,142 C 314,144 314,154 306,156 C 298,154 298,146 304,142 Z", "rgba(255,240,225,0.5)") +
      ink("M 224,110 C 252,104 276,100 298,100 M 224,124 C 254,120 280,120 302,122 M 226,140 C 254,138 280,142 302,146 M 228,154 C 254,156 280,162 300,168", 1.4, k.skinShade) +
      ink("M 236,104 C 250,120 256,136 266,148", 1.4, "rgba(90,110,160,0.45)") +
      // thumb locked over the fingers, nail toward camera
      shape("M 222,168 C 250,174 280,178 306,178 C 320,178 328,186 324,196 C 318,204 298,206 278,202 C 254,196 234,190 220,182 Z", k.skin, 3.6) +
      nail("M 304,182 C 316,182 324,188 322,196 C 314,200 304,198 300,192 Z") +
      ink("M 268,182 C 272,188 272,194 270,198", 1.6, k.skinShade) +
      fill("M 220,170 C 250,182 286,186 316,178 L 322,196 C 300,206 252,200 214,184 Z", k.skinShade, 0.55) +
      `<circle cx="292" cy="150" r="9" fill="#d9dde6" stroke="${INK}" stroke-width="3"/>`;
  }
  return doc({ id: p, w: 400, h: 280 }, sleeve + hand + rim(p, "M 0,120 C 60,104 130,96 190,96", "#9d7bff", 5));
}

/* ------------------------------------------------------------------ */
/*  GRAND REVEAL — WELCOME TO strip                                     */
/* ------------------------------------------------------------------ */

export function welcomeStripSvg() {
  const body =
    shape("M 20,30 L 980,10 L 990,140 L 10,160 Z", "#f4f2ec", 8) +
    fill("M 20,30 L 980,10 L 984,40 L 18,58 Z", "rgba(0,0,0,0.06)") +
    `<text x="500" y="118" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-size="96" fill="${INK}" transform="rotate(-1.2 500 90)" letter-spacing="6">WELCOME TO</text>` +
    shape("M -20,0 L 90,20 L 70,60 L -30,40 Z", "#e9e1c4", 0) +
    shape("M 930,130 L 1030,150 L 1010,188 L 910,168 Z", "#e9e1c4", 0);
  return doc({ id: "welcome", w: 1000, h: 180 }, body);
}
