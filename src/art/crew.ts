/**
 * THE CREW ON THE BULLET — front view, ref 3 composition.
 * 1000 × 1100 doc, ground at y = 1080, ~1.8 mm per unit (real proportions:
 * 1.75 m rider, ~1.0 m headlamp, ~1.1 m bars, 7" headlamp).
 *
 * Variants: parked (lamp off, smirk), alert (lamp on, cool), riding
 * (lamp on, grin, pillion on the back pointing at the cops).
 */
import { INK, dots, doc, fill, g, ink, mx, rim, shape } from "./kit";
import { frontHead, profileHead, type Expr } from "./faces";
import { PAL } from "./palette";

const C = 500;
/** mirror a whole path around the centre line */
function mirror(d: string) {
  return d.replace(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g, (_, x, y) => `${mx(Number(x), C)},${y}`);
}

/* ------------------------------------------------------------------ */
/*  Bike                                                               */
/* ------------------------------------------------------------------ */

function bikeRear(p: string) {
  const fins = (side: number) => {
    const f = (d: string) => (side ? mirror(d) : d);
    return (
      shape(f("M 404,642 L 470,636 L 470,792 L 410,792 Z"), `url(#${p}-chromeV)`, 3.8) +
      Array.from({ length: 10 }, (_, i) => ink(f(`M 406,${652 + i * 14} L 470,${650 + i * 14}`), 2.6)).join("") +
      fill(f("M 404,642 L 420,642 L 424,792 L 410,792 Z"), "rgba(11,11,13,0.45)")
    );
  };
  // Indian-Bullet crash guard loops
  const guard = "M 438,610 C 392,618 360,650 356,700 C 352,752 372,790 420,800";
  return (
    fins(0) +
    fins(1) +
    shape("M 440,786 C 436,830 456,860 500,864 C 544,860 564,830 560,786 Z", "#8f96a3", 3.5) +
    fill("M 520,792 C 540,806 552,826 548,846 C 540,856 524,860 508,862 C 530,840 532,810 520,792 Z", "#5a606c") +
    [guard, mirror(guard)]
      .map((d) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="20"/><path d="${d}" fill="none" stroke="url(#${p}-chromeV)" stroke-width="13"/>`)
      .join("") +
    ink("M 432,614 C 392,624 366,654 362,700", 3, "rgba(255,255,255,0.85)") +
    // short header pipe tucking back on the bike's right (our left)
    `<path d="M 446,740 C 422,758 410,786 412,830" fill="none" stroke="${INK}" stroke-width="27"/>` +
    `<path d="M 446,740 C 422,758 410,786 412,830" fill="none" stroke="url(#${p}-chromeV)" stroke-width="19"/>` +
    ink("M 440,748 C 422,764 414,788 414,820", 2.6, "rgba(255,255,255,0.85)") +
    `<ellipse cx="412" cy="832" rx="12" ry="7" fill="${INK}"/>`
  );
}

function tank(p: string) {
  return (
    shape("M 444,508 C 446,484 554,484 556,508 L 566,566 C 544,586 456,586 434,566 Z", PAL.bike.paint, 4) +
    ink("M 456,504 C 470,494 492,492 506,494", 4, "rgba(255,255,255,0.85)") +
    ink("M 446,540 C 448,556 452,566 458,572", 3, "rgba(160,130,255,0.7)") +
    ink("M 554,540 C 552,556 548,566 542,572", 3, "rgba(160,130,255,0.7)") +
    ink("M 440,548 C 460,556 474,552 486,560", 2.4, PAL.bike.pinstripe) +
    ink("M 560,548 C 540,556 526,552 514,560", 2.4, PAL.bike.pinstripe) +
    shape("M 436,520 L 446,522 L 444,548 L 434,546 Z", `url(#${p}-chromeV)`, 2) +
    shape("M 564,520 L 554,522 L 556,548 L 566,546 Z", `url(#${p}-chromeV)`, 2)
  );
}

function bikeFront(p: string, lamp: boolean) {
  return (
    // fork sliders
    shape("M 436,596 L 456,596 L 460,902 L 440,902 Z", `url(#${p}-chromeV)`, 3.5) +
    shape(mirror("M 436,596 L 456,596 L 460,902 L 440,902 Z"), `url(#${p}-chromeV)`, 3.5) +
    // tyre — wide classic rubber
    shape("M 464,790 L 536,790 L 540,1070 C 526,1086 474,1086 460,1070 Z", PAL.bike.rubber, 4) +
    Array.from({ length: 11 }, (_, i) => ink(`M ${472 + (i % 2) * 6},${826 + i * 23} L ${514 + (i % 2) * 6},${826 + i * 23}`, 3, "#2f313a")).join("") +
    ink("M 474,820 L 476,1058", 3, "rgba(255,255,255,0.22)") +
    // deep valanced mudguard
    shape("M 454,712 C 454,676 546,676 546,712 L 548,804 C 532,812 468,812 452,804 Z", PAL.bike.paint, 4) +
    ink("M 468,700 C 476,688 494,684 508,686", 4, "rgba(255,255,255,0.75)") +
    ink("M 462,724 L 462,796", 3, "rgba(160,130,255,0.55)") +
    shape("M 474,760 L 526,760 L 526,782 L 474,782 Z", PAL.paper, 2.2) +
    `<text x="500" y="777" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-size="14" fill="${INK}">TV 08</text>` +
    // nacelle
    shape("M 432,500 L 568,500 L 574,560 C 566,614 434,614 426,560 Z", PAL.bike.paint, 4) +
    ink("M 444,512 C 470,504 520,504 548,510", 3, "rgba(255,255,255,0.6)") +
    // tiger-eye pilot lamps
    `<circle cx="414" cy="552" r="15" fill="url(#${p}-chromeV)" stroke="${INK}" stroke-width="3.5"/><circle cx="414" cy="552" r="8" fill="${lamp ? "#ffcf6a" : "#b98a3a"}"/>` +
    `<circle cx="586" cy="552" r="15" fill="url(#${p}-chromeV)" stroke="${INK}" stroke-width="3.5"/><circle cx="586" cy="552" r="8" fill="${lamp ? "#ffcf6a" : "#b98a3a"}"/>` +
    // headlamp
    (lamp ? `<circle cx="500" cy="560" r="150" fill="#ffd88a" opacity="0.55" filter="url(#${p}-bloom)"/>` : "") +
    `<circle cx="500" cy="560" r="57" fill="url(#${p}-chrome)" stroke="${INK}" stroke-width="4.4"/>` +
    `<circle cx="500" cy="560" r="45" fill="url(#${p}-${lamp ? "lamp" : "lampoff"})" stroke="${INK}" stroke-width="3"/>` +
    `<circle cx="500" cy="560" r="30" fill="none" stroke="${lamp ? "rgba(255,255,255,0.7)" : "rgba(0,0,0,0.25)"}" stroke-width="2"/>` +
    `<circle cx="500" cy="560" r="15" fill="none" stroke="${lamp ? "rgba(255,255,255,0.8)" : "rgba(0,0,0,0.25)"}" stroke-width="2"/>` +
    ink("M 470,532 C 478,524 490,520 500,520", 5, "rgba(255,255,255,0.9)") +
    ink("M 446,532 C 450,520 458,512 466,508", 3, "rgba(255,255,255,0.9)") +
    // speedo pod + bar clamp
    shape("M 474,476 L 526,476 L 526,496 L 474,496 Z", "#15161a", 3) +
    `<circle cx="500" cy="482" r="22" fill="url(#${p}-chromeV)" stroke="${INK}" stroke-width="3.5"/><circle cx="500" cy="482" r="15" fill="#f4f2ec" stroke="${INK}" stroke-width="2"/>` +
    ink("M 500,482 L 509,474", 2.2, "#ff2a3d") +
    ink("M 489,486 L 491,485 M 500,469 L 500,471 M 511,486 L 509,485", 1.6)
  );
}

function handlebar(p: string) {
  const bar = "M 474,486 C 440,484 396,480 352,476 C 320,474 292,470 262,468";
  const lever = "M 302,474 C 322,486 338,492 356,494";
  return (
    [bar, mirror(bar)].map((d) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="19"/><path d="${d}" fill="none" stroke="url(#${p}-chrome)" stroke-width="12"/>`).join("") +
    ink(lever, 4.5) +
    ink(mirror(lever), 4.5) +
    // mirrors on tall stalks
    ink("M 316,472 L 268,352", 6) +
    ink("M 316,472 L 268,352", 3, "#c9cede") +
    ink(mirror("M 316,472 L 268,352"), 6) +
    ink(mirror("M 316,472 L 268,352"), 3, "#c9cede") +
    `<ellipse cx="262" cy="334" rx="28" ry="23" fill="url(#${p}-chromeV)" stroke="${INK}" stroke-width="4"/>` +
    `<ellipse cx="738" cy="334" rx="28" ry="23" fill="url(#${p}-chromeV)" stroke="${INK}" stroke-width="4"/>` +
    ink("M 246,326 C 250,318 258,314 266,314", 3, "rgba(255,255,255,0.9)") +
    ink("M 722,326 C 726,318 734,314 742,314", 3, "rgba(255,255,255,0.9)") +
    // grips
    shape("M 240,460 L 292,462 L 292,480 L 240,478 Z", "#141417", 3) +
    shape(mirror("M 240,460 L 292,462 L 292,480 L 240,478 Z"), "#141417", 3)
  );
}

/* ------------------------------------------------------------------ */
/*  Rider (seated, front)                                              */
/* ------------------------------------------------------------------ */

function riderBody(p: string) {
  const R = PAL.rider;
  const both = (d: string, f: string, w = 4) => shape(d, f, w) + shape(mirror(d), f, w);
  const tee = "M 456,272 L 544,272 L 568,522 L 432,522 Z";
  const panel = "M 368,302 C 388,280 428,268 458,270 L 444,330 L 436,524 L 380,528 C 364,470 356,380 368,302 Z";
  return (
    // tee + print
    shape(tee, R.tee, 4) +
    fill("M 520,272 L 544,272 L 568,522 L 534,522 Z", R.teeShade) +
    shape("M 466,384 L 476,416 L 490,394 L 500,424 L 510,394 L 524,416 L 534,384 L 530,436 L 470,436 Z", INK, 2.5) +
    shape("M 472,444 L 528,444 L 528,454 L 472,454 Z", INK, 2) +
    // chain
    ink("M 470,276 C 474,334 526,334 530,276", 5, INK) +
    ink("M 470,276 C 474,332 526,332 530,276", 3, "#d9dde6") +
    shape("M 494,326 L 506,326 L 506,346 L 494,346 Z", "#d9dde6", 2.2) +
    // open bomber
    both(panel, R.jacket) +
    fill("M 560,330 C 590,350 616,420 620,520 L 566,522 C 566,450 562,380 560,330 Z", R.jacketShade) +
    dots(p, "M 560,330 C 590,350 616,420 620,520 L 566,522 C 566,450 562,380 560,330 Z", 0.25) +
    ink("M 446,330 L 438,520", 4, R.trim) +
    ink(mirror("M 446,330 L 438,520"), 4, R.trim) +
    ink("M 392,330 C 400,380 402,430 398,480", 2) +
    ink(mirror("M 392,330 C 400,380 402,430 398,480"), 2) +
    ink("M 382,306 C 400,294 420,286 440,282", 4, "#7fa6ff") +
    ink("M 406,440 C 414,452 420,470 420,490 M 594,440 C 586,452 580,470 580,490", 1.8) +
    ink("M 410,300 C 420,320 428,340 432,360", 1.8) +
    // rib collar + hem
    shape("M 450,264 C 470,254 530,254 550,264 L 546,280 C 520,272 480,272 454,280 Z", R.trim, 3) +
    both("M 456,268 C 442,278 432,296 430,312 L 444,316 C 448,300 456,288 466,280 Z", R.trim, 3) +
    both("M 380,508 L 438,506 L 438,532 L 382,534 Z", R.trim, 3) +
    ink("M 392,516 L 432,515 M 392,524 L 432,523", 1.4) +
    // crossbody strap
    `<path d="M 418,282 L 590,510" stroke="${INK}" stroke-width="20" fill="none"/>` +
    `<path d="M 418,282 L 590,510" stroke="#23242b" stroke-width="13" fill="none"/>` +
    shape("M 510,390 L 532,388 L 536,410 L 514,412 Z", "#c9cede", 2.4)
  );
}

function riderLegs(p: string) {
  const R = PAL.rider;
  const leg =
    shape("M 444,512 C 410,518 384,548 382,586 C 382,614 404,630 428,622 C 448,602 460,560 458,520 Z", R.pants, 4) +
    shape("M 384,600 C 374,680 370,760 368,850 L 414,852 C 418,760 424,680 434,612 Z", R.pants, 4) +
    fill("M 412,640 C 410,720 410,790 412,850 L 396,850 C 396,780 398,710 404,640 Z", R.pantsShade) +
    dots(p, "M 412,640 C 410,720 410,790 412,850 L 396,850 C 396,780 398,710 404,640 Z", 0.35) +
    shape("M 384,586 C 380,604 392,622 412,624 C 428,622 434,606 430,592 C 418,600 398,600 384,586 Z", R.pants, 3) +
    ink("M 392,560 C 400,568 412,570 424,566", 1.8) +
    shape("M 382,556 L 372,600 L 392,606 L 400,564 Z", R.pantsShade, 3) +
    ink("M 392,650 C 400,660 408,662 418,658", 1.8) +
    ink("M 384,740 C 394,748 404,748 412,744", 1.8) +
    shape("M 362,828 C 356,850 360,866 368,872 L 416,872 C 422,860 422,846 416,830 Z", R.pants, 3.5) +
    // sneaker on the peg
    shape("M 348,866 C 342,900 348,924 366,930 L 420,930 C 434,924 438,900 432,866 Z", R.shoe, 4) +
    shape("M 352,904 C 372,898 404,898 432,904 L 432,926 C 410,934 372,934 350,926 Z", R.shoe, 3) +
    ink("M 356,884 C 374,878 404,878 428,884", 3, R.shoePanel) +
    ink("M 378,872 L 402,872 M 376,880 L 404,880", 1.8) +
    fill("M 404,868 C 420,872 430,884 432,900 C 424,896 414,892 404,890 Z", "#c9c4d6");
  return g(leg) + g(leg, `translate(1000,0) scale(-1,1)`);
}

function riderArms(p: string, lean = 0) {
  const R = PAL.rider;
  const upper = "M 366,292 C 340,306 320,350 308,398 L 304,424 L 360,442 C 370,404 386,364 410,330 Z";
  const fore = "M 306,402 C 294,428 286,448 278,470 L 326,484 C 336,462 350,440 362,420 Z";
  const arm =
    shape(upper, R.jacket, 4.6) +
    fill("M 360,442 L 304,424 L 306,404 C 324,416 344,424 366,420 Z", R.jacketShade) +
    fill("M 410,330 C 396,350 384,374 376,398 C 372,380 380,356 392,338 Z", R.jacketShade) +
    dots(p, "M 360,442 L 304,424 L 306,404 C 324,416 344,424 366,420 Z", 0.3) +
    ink("M 336,320 C 326,350 318,380 312,410", 5, R.trim) +
    ink("M 352,312 C 364,306 378,300 392,298", 4, "#7fa6ff") +
    ink("M 330,382 C 340,390 352,392 364,388 M 326,396 C 336,404 346,408 358,406", 2) +
    shape(fore, R.jacket, 4.6) +
    fill("M 326,484 L 300,476 C 312,456 326,436 342,420 L 362,420 C 350,440 336,462 326,484 Z", R.jacketShade) +
    ink("M 300,432 C 292,450 286,462 282,472", 4, R.trim) +
    ink("M 318,436 C 326,442 336,444 344,442", 2) +
    shape("M 272,462 L 330,478 L 322,500 L 266,484 Z", R.trim, 3.4) +
    ink("M 276,474 L 324,488", 1.4) +
    // fist on the grip
    shape("M 250,456 C 238,466 238,492 254,500 L 296,502 C 310,494 310,470 296,462 Z", R.skin, 4.2) +
    ink("M 258,470 L 292,472 M 256,482 L 292,484 M 258,492 L 290,494", 1.8) +
    fill("M 284,466 C 298,470 302,486 294,500 L 300,500 C 310,492 310,470 296,462 Z", R.skinShade) +
    `<circle cx="280" cy="492" r="6" fill="#d9dde6" stroke="${INK}" stroke-width="2"/>` +
    rim(p, "M 366,292 C 340,306 320,350 308,398 L 300,430 C 294,446 286,460 278,470", "#9d7bff", 4.5);
  const armR = arm.replace("#9d7bff", "#b8f03d");
  return g(arm, lean ? `translate(0,${lean})` : "") + g(armR, `translate(1000,${lean}) scale(-1,1)`);
}

/* ------------------------------------------------------------------ */
/*  Pillion — riding, twisted back, pointing at the van (ref 3)        */
/* ------------------------------------------------------------------ */

function pillionRiding(p: string) {
  const P = PAL.pillion;
  return (
    // torso behind the rider's shoulder
    shape("M 296,226 C 330,198 404,196 446,222 L 452,300 L 300,304 Z", P.jacket, 4) +
    fill("M 400,206 C 424,210 440,216 446,222 L 452,300 L 420,300 C 420,260 414,228 400,206 Z", P.jacketShade) +
    shape("M 360,214 L 400,214 L 386,244 Z", P.tee, 3) +
    ink("M 362,220 C 372,250 392,250 402,220", 4, "#f2c230") +
    // raised arm pointing back over his shoulder
    shape("M 322,236 C 300,222 280,206 262,184 L 292,166 C 306,186 324,202 344,212 Z", P.jacket, 4) +
    ink("M 286,196 C 296,206 306,214 318,220", 3, INK) +
    shape("M 266,190 C 252,172 238,152 228,132 L 254,118 C 264,138 276,156 290,172 Z", P.jacket, 4) +
    shape("M 224,130 L 254,116 L 260,128 L 230,142 Z", INK, 2) +
    ink("M 228,140 L 256,126", 3, "#ff7a1a") +
    ink("M 232,148 L 258,134", 3, "#f4f2ec") +
    shape("M 216,118 C 208,104 214,88 230,86 L 250,92 C 262,102 260,118 250,126 L 230,130 Z", P.skin, 3.6) +
    ink("M 226,108 C 234,112 244,112 252,108 M 226,118 C 234,122 244,122 250,118", 1.6) +
    // index finger jabbing back at the cops
    shape("M 222,94 C 214,82 206,70 198,60 C 194,54 200,48 206,52 C 214,62 224,76 234,88 Z", P.skin, 3.2) +
    ink("M 206,66 L 210,64", 1.4) +
    // thumb
    shape("M 248,96 C 256,88 264,88 266,94 C 262,100 256,104 250,106 Z", P.skin, 2.8) +
    g(profileHead(p, P.head, "shout"), "translate(352 104) scale(0.68)") +
    `<text x="182" y="62" font-family="Arial Black, Arial, sans-serif" font-size="46" fill="#f2c230" stroke="${INK}" stroke-width="4" paint-order="stroke" transform="rotate(-14 182 62)">!!</text>`
  );
}

function pillionHandOnShoulder(p: string) {
  const P = PAL.pillion;
  return (
    shape("M 398,276 C 410,268 432,268 444,276 L 446,296 C 436,304 412,304 402,298 Z", P.skin, 3.4) +
    ink("M 412,286 L 412,300 M 424,284 L 424,302 M 436,284 L 436,300", 1.6) +
    shape("M 392,262 L 446,262 L 444,280 L 398,282 Z", P.jacket, 3)
  );
}

/* ------------------------------------------------------------------ */

export type CrewVariant = "parked" | "alert" | "riding";

export function crewSvg(variant: CrewVariant, id = "crew") {
  const p = `${id}-${variant}`;
  const lamp = variant !== "parked";
  const expr: Expr = variant === "parked" ? "smirk" : variant === "alert" ? "cool" : "grin";
  const lean = variant === "riding" ? 10 : 0;
  const body =
    (variant === "riding" ? g(pillionRiding(p), "translate(44 40)") : "") +
    g(riderBody(p), lean ? `translate(0,${lean})` : "") +
    g(frontHead(p, { ...PAL.rider.head, look: 0 }, expr), `translate(500 ${172 + lean}) scale(0.7)`) +
    riderLegs(p) +
    bikeRear(p) +
    tank(p) +
    bikeFront(p, lamp) +
    handlebar(p) +
    riderArms(p, lean ? 4 : 0) +
    // neon rim light on the silhouette — purple left, acid right
    rim(p, "M 466,700 L 466,850", "#d96fe0", 3);
  return doc({ id: p, w: 1000, h: 1100 }, body);
}
