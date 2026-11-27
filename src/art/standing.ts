/**
 * Standing figures, same scale as the crew art (~1.8 mm/unit, ground y=1080):
 *  - pillion leaning beside the bike (front view)
 *  - writer spraying the wall (back view) — spray arm is a separate group
 *  - writer sprinting (profile, facing left)
 */
import { INK, dots, doc, fill, g, ink, mx, rim, shape } from "./kit";
import { backHead, frontHead, profileHead, type Expr } from "./faces";
import { PAL } from "./palette";

const mirrorAround = (c: number) => (d: string) => d.replace(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g, (_, x, y) => `${mx(Number(x), c)},${y}`);

/* ------------------------------------------------------------------ */
/*  PILLION — standing, thumbs in pockets, front view                  */
/* ------------------------------------------------------------------ */

export function pillionStandSvg(expr: Expr, id = "pstand") {
  const p = `${id}-${expr}`;
  const P = PAL.pillion;
  const m = mirrorAround(210);
  const both = (d: string, f: string, w = 4) => shape(d, f, w) + shape(m(d), f, w);
  const look = expr === "shout" ? 0.8 : 0.2;

  const leg = (d: string) => shape(d, P.pants, 4.2);
  const body =
    // legs — baggy cargos, weight on our left leg, right knee cocked
    leg("M 126,540 L 208,540 L 204,630 C 200,740 198,860 198,1000 L 130,1004 C 126,860 122,740 118,630 Z") +
    fill("M 176,640 C 180,760 182,880 186,1000 L 198,1000 C 198,860 200,740 204,640 Z", P.pantsShade) +
    dots(p, "M 176,640 C 180,760 182,880 186,1000 L 198,1000 C 198,860 200,740 204,640 Z", 0.3) +
    shape("M 120,650 L 108,742 L 140,748 L 148,656 Z", P.pantsShade, 3) +
    ink("M 112,700 L 144,704", 2) +
    ink("M 136,800 C 150,808 166,810 182,806 M 134,880 C 150,888 168,890 184,884", 2) +
    leg("M 212,540 L 294,540 L 302,630 C 310,720 318,800 314,866 C 310,926 302,966 298,1004 L 236,1006 C 238,944 244,880 246,826 C 246,740 228,664 214,630 Z") +
    fill("M 262,660 C 280,740 290,820 284,900 C 280,940 276,972 274,1004 L 298,1004 C 302,966 310,926 314,866 C 318,800 310,720 302,640 Z", P.pantsShade) +
    shape("M 300,650 L 316,742 L 286,748 L 278,656 Z", P.pantsShade, 3) +
    ink("M 250,796 C 266,786 288,786 304,794", 2.2) +
    // ankle stacks
    shape("M 126,984 C 118,1004 122,1022 132,1026 L 202,1026 C 210,1018 210,1000 202,984 Z", P.pants, 3.5) +
    shape("M 234,986 C 226,1006 230,1024 240,1028 L 302,1028 C 310,1020 310,1002 302,986 Z", P.pants, 3.5) +
    // high-tops
    shape("M 118,1020 C 110,1052 114,1074 130,1080 L 208,1080 C 218,1072 220,1046 210,1020 Z", P.shoe, 4) +
    shape("M 114,1060 L 214,1060 L 212,1080 L 118,1080 Z", P.shoeSole, 3) +
    ink("M 134,1030 L 190,1030 M 132,1040 L 192,1040", 2.4, "#f4f2ec") +
    shape("M 230,1022 C 222,1054 226,1076 242,1080 L 312,1080 C 322,1072 324,1048 314,1022 Z", P.shoe, 4) +
    shape("M 226,1060 L 318,1060 L 316,1080 L 230,1080 Z", P.shoeSole, 3) +
    ink("M 246,1032 L 298,1032 M 244,1042 L 300,1042", 2.4, "#f4f2ec") +
    // tee + print
    shape("M 166,272 L 254,272 L 268,548 L 152,548 Z", P.tee, 4) +
    fill("M 226,272 L 254,272 L 268,548 L 236,548 Z", P.teeShade) +
    `<text x="210" y="420" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-size="52" fill="#b8f03d" stroke="${INK}" stroke-width="5" paint-order="stroke" transform="rotate(-6 210 420)">TV8</text>` +
    ink("M 176,356 L 186,336 L 196,352 L 210,330 L 224,352 L 234,336 L 244,356", 4, "#f4f2ec") +
    // gold chain
    ink("M 176,276 C 180,344 240,344 244,276", 6, INK) +
    ink("M 176,276 C 180,342 240,342 244,276", 3.6, "#f2c230") +
    shape("M 202,334 L 218,334 L 214,356 L 206,356 Z", "#f2c230", 2.4) +
    // open bomber
    both("M 82,302 C 100,280 138,270 168,270 L 156,332 L 150,552 L 94,556 C 80,486 72,384 82,302 Z", P.jacket) +
    fill(m("M 82,302 C 100,280 138,270 168,270 L 156,332 L 150,552 L 94,556 C 80,486 72,384 82,302 Z"), P.jacketShade) +
    fill("M 82,302 C 100,280 138,270 168,270 L 162,290 C 136,292 108,300 90,318 Z", "#ffd36b") +
    dots(p, m("M 82,302 C 100,280 138,270 168,270 L 156,332 L 150,552 L 94,556 C 80,486 72,384 82,302 Z"), 0.25) +
    ink("M 108,330 C 116,390 116,450 110,520", 2) +
    ink(m("M 108,330 C 116,390 116,450 110,520"), 2) +
    shape("M 160,264 C 180,254 240,254 260,264 L 256,282 C 230,274 190,274 164,282 Z", P.trim, 3) +
    both("M 94,534 L 152,532 L 152,558 L 96,560 Z", P.trim, 3) +
    // arms — thumbs hooked in pockets
    both("M 82,296 C 62,320 52,370 50,420 L 92,430 C 96,386 106,348 120,322 Z", P.jacket) +
    both("M 52,414 C 60,470 78,520 102,556 L 134,540 C 114,508 100,466 92,420 Z", P.jacket) +
    fill(m("M 52,414 C 60,470 78,520 102,556 L 134,540 C 114,508 100,466 92,420 Z"), P.jacketShade) +
    ink("M 60,420 C 70,426 82,428 92,426", 2) +
    ink(m("M 60,420 C 70,426 82,428 92,426"), 2) +
    both("M 96,534 L 132,518 L 142,540 L 106,558 Z", P.trim, 3) +
    ink("M 100,548 L 136,532", 3, "#ff7a1a") +
    both("M 120,546 C 114,560 118,574 132,572 L 146,556 Z", P.skin, 3) +
    rim(p, "M 82,300 C 62,322 52,372 50,420 C 58,470 76,520 100,556", "#9d7bff", 4.5) +
    rim(p, m("M 82,300 C 62,322 52,372 50,420 C 58,470 76,520 100,556"), "#b8f03d", 4) +
    g(frontHead(p, { ...P.head, look }, expr), "translate(210 166) scale(0.7) rotate(-4)");
  return doc({ id: p, w: 420, h: 1100 }, body);
}

/* ------------------------------------------------------------------ */
/*  WRITER — back view at the wall, spray arm separate                 */
/* ------------------------------------------------------------------ */

/** Shoulder pivot and nozzle of the spray arm, in writer-back doc units. */
export const WRITER_BACK = { w: 520, h: 1100, shoulder: { x: 330, y: 306 }, nozzle: { x: 470, y: 70 } };

export function writerSprayArm(p: string) {
  const W = PAL.writer;
  return (
    // sleeve + forearm reaching up to the wall
    shape("M 318,290 C 350,268 380,246 404,228 L 428,262 C 400,284 370,306 344,326 Z", W.jersey, 4.2) +
    shape("M 398,226 L 424,212 L 440,250 L 422,264 Z", W.trim, 3) +
    shape("M 410,236 C 424,200 438,166 450,130 L 476,140 C 464,178 450,214 436,250 Z", W.skin, 4) +
    fill("M 440,240 C 452,206 462,172 472,140 L 476,140 C 464,178 450,214 436,250 Z", W.skinShade) +
    // fist + can
    shape("M 442,140 C 434,120 446,104 462,106 L 480,114 C 490,128 484,146 470,150 Z", W.skin, 3.6) +
    g(
      shape("M -16,-46 L 16,-46 L 16,40 L -16,40 Z", W.can, 3.6) +
        fill("M 4,-46 L 16,-46 L 16,40 L 4,40 Z", "#8fbf24") +
        shape("M -16,-12 L 16,-12 L 16,6 L -16,6 Z", INK, 2) +
        shape("M -11,-64 L 11,-64 L 14,-46 L -14,-46 Z", "#e4e4ea", 3) +
        shape("M -4,-74 L 4,-74 L 4,-64 L -4,-64 Z", INK, 2),
      "translate(468 108) rotate(14)",
    ) +
    ink("M 448,118 L 474,116 M 446,130 L 474,130", 1.6)
  );
}

export function writerBackSvg(id = "wback", { arm = true }: { arm?: boolean } = {}) {
  const p = id;
  const W = PAL.writer;
  const body =
    // legs from behind
    shape("M 112,606 L 216,606 L 212,700 C 208,820 206,930 206,1030 L 120,1032 C 116,930 112,820 106,700 Z", W.pants, 4.2) +
    shape("M 226,606 L 330,606 L 336,700 C 340,820 336,930 332,1030 L 248,1032 C 246,930 242,820 232,700 Z", W.pants, 4.2) +
    fill("M 300,620 L 330,606 L 336,700 C 340,820 336,930 332,1030 L 308,1030 C 312,920 312,800 300,620 Z", W.pantsShade) +
    dots(p, "M 300,620 L 330,606 L 336,700 C 340,820 336,930 332,1030 L 308,1030 C 312,920 312,800 300,620 Z", 0.3) +
    shape("M 108,700 L 98,790 L 128,796 L 136,706 Z", W.pantsShade, 3) +
    shape("M 334,700 L 344,790 L 314,796 L 306,706 Z", W.pantsShade, 3) +
    ink("M 132,640 L 196,640 L 196,690 L 132,690 Z M 246,640 L 310,640 L 310,690 L 246,690 Z", 2) +
    ink("M 126,880 C 146,890 172,890 196,884 M 254,882 C 276,892 302,892 324,884", 2) +
    shape("M 116,1010 C 108,1030 112,1046 122,1048 L 208,1048 C 216,1040 216,1024 208,1010 Z", W.pants, 3.5) +
    shape("M 244,1010 C 236,1030 240,1046 250,1048 L 334,1048 C 342,1040 342,1024 334,1010 Z", W.pants, 3.5) +
    // purple kicks, heels toward us
    shape("M 110,1042 C 104,1062 110,1078 124,1080 L 208,1080 C 220,1074 222,1058 214,1042 Z", W.shoe, 4) +
    shape("M 132,1046 L 190,1046 L 190,1072 L 132,1072 Z", "#f4f2ec", 2.6) +
    shape("M 108,1068 L 216,1068 L 214,1080 L 112,1080 Z", "#f4f2ec", 2.6) +
    shape("M 240,1042 C 234,1062 240,1078 254,1080 L 338,1080 C 350,1074 352,1058 344,1042 Z", W.shoe, 4) +
    shape("M 262,1046 L 320,1046 L 320,1072 L 262,1072 Z", "#f4f2ec", 2.6) +
    shape("M 238,1068 L 346,1068 L 344,1080 L 242,1080 Z", "#f4f2ec", 2.6) +
    // left arm hanging, orange bracelet
    shape("M 96,306 C 76,324 64,356 60,396 L 108,406 L 116,330 Z", W.jersey, 4) +
    shape("M 58,390 L 108,402 L 104,418 L 56,408 Z", W.trim, 3) +
    shape("M 62,404 C 58,470 60,530 68,580 L 98,580 C 100,530 102,470 104,410 Z", W.skin, 4) +
    fill("M 88,410 C 92,470 94,530 96,580 L 98,580 C 100,530 102,470 104,410 Z", W.skinShade) +
    shape("M 64,556 L 100,556 L 100,568 L 64,568 Z", "#ff7a1a", 2.6) +
    shape("M 62,578 C 56,600 64,620 80,620 C 96,618 102,600 98,578 Z", W.skin, 3.6) +
    // the jersey from behind
    shape("M 98,302 C 122,276 172,268 220,268 C 268,268 318,276 342,302 L 352,420 L 346,626 C 292,642 148,642 94,626 L 88,420 Z", W.jersey, 4.4) +
    fill("M 290,280 C 320,286 336,294 342,302 L 352,420 L 346,626 C 330,630 316,632 300,634 C 312,520 310,400 290,280 Z", W.jerseyShade) +
    dots(p, "M 290,280 C 320,286 336,294 342,302 L 352,420 L 346,626 C 330,630 316,632 300,634 C 312,520 310,400 290,280 Z", 0.25) +
    ink("M 96,330 L 92,612", 6, W.trim) +
    ink("M 344,330 L 348,612", 6, W.trim) +
    ink("M 140,560 C 160,574 180,580 200,580 M 240,580 C 262,578 284,572 300,560", 2) +
    shape("M 184,268 C 200,262 240,262 256,268 L 252,282 C 236,276 204,276 188,282 Z", W.trim, 3) +
    `<text x="220" y="364" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-size="34" fill="${W.trim}" stroke="${INK}" stroke-width="5" paint-order="stroke">TECHNO</text>` +
    `<text x="220" y="520" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-size="150" fill="${W.trim}" stroke="${INK}" stroke-width="8" paint-order="stroke">08</text>` +
    g(backHead(W.head), "translate(220 166) scale(0.7)") +
    rim(p, "M 98,304 C 90,380 88,500 94,626", "#9d7bff", 4.5) +
    (arm ? writerSprayArm(p) : "");
  return doc({ id: p, w: WRITER_BACK.w, h: WRITER_BACK.h }, body);
}

/** Just the spray arm, in the same doc frame, so the loader can rotate it at the shoulder. */
export function writerArmSvg(id = "warm") {
  return doc({ id, w: WRITER_BACK.w, h: WRITER_BACK.h }, writerSprayArm(id));
}

/* ------------------------------------------------------------------ */
/*  WRITER — sprinting, profile facing left                            */
/* ------------------------------------------------------------------ */

export function writerRunSvg(id = "wrun") {
  const p = id;
  const W = PAL.writer;
  const far = (d: string, f: string, w = 4) => shape(d, f, w) + fill(d, "rgba(11,11,13,0.28)");
  const body =
    // speed streaks + dust kicked up behind
    ink("M 470,330 L 600,330 M 480,380 L 630,380 M 456,440 L 590,440 M 470,700 L 620,700", 4, "rgba(255,255,255,0.55)") +
    `<ellipse cx="560" cy="1050" rx="56" ry="18" fill="#3a3c42" opacity="0.6"/><ellipse cx="610" cy="1030" rx="34" ry="12" fill="#3a3c42" opacity="0.45"/>` +
    // far leg — driving back, toe off the ground
    far("M 316,600 L 372,604 C 400,660 430,720 452,770 L 412,792 C 386,740 352,680 320,640 Z", W.pants) +
    far("M 414,766 L 452,770 C 478,820 500,870 512,920 L 476,934 C 462,884 438,830 414,790 Z", W.pants) +
    far("M 472,922 C 470,950 482,980 508,996 L 560,1004 C 572,994 568,976 552,968 L 516,916 Z", W.shoe) +
    // far arm — swinging forward
    far("M 290,316 C 262,344 238,374 220,404 L 252,424 C 268,394 290,366 316,340 Z", W.jersey) +
    far("M 224,398 C 210,372 200,346 198,318 L 228,312 C 232,338 240,362 252,386 Z", W.skin) +
    far("M 190,304 C 186,284 200,272 216,276 C 230,280 236,296 230,310 C 222,322 200,322 190,304 Z", W.skin) +
    // torso — jersey leaning into the sprint, hem kicked back
    shape("M 246,290 C 286,270 350,276 370,300 L 392,450 L 420,620 C 370,640 300,640 262,622 L 244,450 Z", W.jersey, 4.4) +
    fill("M 340,282 C 356,288 366,294 370,300 L 392,450 L 420,620 C 404,626 386,630 370,632 C 382,520 368,400 340,282 Z", W.jerseyShade) +
    dots(p, "M 340,282 C 356,288 366,294 370,300 L 392,450 L 420,620 C 404,626 386,630 370,632 C 382,520 368,400 340,282 Z", 0.25) +
    ink("M 380,450 L 412,612", 6, W.trim) +
    ink("M 268,470 C 290,480 316,482 338,478 M 276,540 C 300,552 330,556 356,550", 2) +
    `<text x="306" y="430" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-size="60" fill="${W.trim}" stroke="${INK}" stroke-width="5" paint-order="stroke" transform="rotate(8 306 430)">08</text>` +
    // near leg — knee driving forward
    shape("M 266,600 L 340,604 C 318,640 290,676 262,708 L 220,690 C 236,660 250,630 266,600 Z", W.pants, 4.2) +
    fill("M 300,620 L 340,604 C 318,640 290,676 262,708 L 244,700 C 268,672 290,646 300,620 Z", W.pantsShade) +
    shape("M 218,684 L 262,704 C 254,770 246,830 240,884 L 200,880 C 204,820 210,750 218,684 Z", W.pants, 4.2) +
    ink("M 228,740 C 238,746 250,748 258,746", 2) +
    shape("M 194,868 L 244,872 L 244,896 L 194,892 Z", W.pants, 3.5) +
    shape("M 196,888 C 176,890 146,896 128,912 C 120,926 128,936 142,936 L 232,936 C 246,930 248,910 242,892 Z", W.shoe, 4) +
    shape("M 126,924 L 246,924 L 244,938 L 130,938 Z", "#f4f2ec", 2.8) +
    ink("M 172,898 L 200,894 M 168,906 L 196,902", 2, "#f4f2ec") +
    // near arm — pumping back, can in hand
    shape("M 330,310 C 360,340 384,370 398,402 L 368,420 C 354,390 336,362 312,338 Z", W.jersey, 4.2) +
    shape("M 360,398 L 398,394 L 402,414 L 366,420 Z", W.trim, 3) +
    shape("M 372,412 C 396,396 420,378 440,356 L 462,376 C 442,400 418,420 390,436 Z", W.skin, 4) +
    shape("M 438,360 L 460,376 L 456,384 L 434,368 Z", "#ff7a1a", 2.4) +
    shape("M 446,346 C 454,332 472,332 478,346 C 484,362 470,376 456,372 C 446,368 440,358 446,346 Z", W.skin, 3.6) +
    g(shape("M -12,-34 L 12,-34 L 12,30 L -12,30 Z", W.can, 3.4) + shape("M -12,-8 L 12,-8 L 12,6 L -12,6 Z", INK, 2) + shape("M -8,-48 L 8,-48 L 10,-34 L -10,-34 Z", "#e4e4ea", 2.6), "translate(474 330) rotate(-40)") +
    g(profileHead(p, W.head, "shout"), "translate(262 178) scale(0.7) rotate(-8)") +
    rim(p, "M 246,292 C 240,380 244,460 262,622", "#9d7bff", 4.5) +
    rim(p, "M 128,912 C 140,900 170,890 196,888", "#b8f03d", 3);
  return doc({ id: p, w: 640, h: 1100 }, g(body, "translate(40 150) rotate(-9 300 900)"));
}
