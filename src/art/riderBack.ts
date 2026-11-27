/**
 * The rider seen from behind, seated on the Bullet — used for the rear-side
 * silencer shot, where the 3D bike takes over from the illustrated one.
 * Same scale and palette as the crew art (1000 × 1100, ground y = 1080).
 */
import { INK, dots, doc, fill, g, ink, mx, rim, shape } from "./kit";
import { backHead } from "./faces";
import { PAL } from "./palette";

const m = (d: string) => d.replace(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g, (_, x, y) => `${mx(Number(x), 500)},${y}`);

export function riderBackSvg(id = "rback") {
  const p = id;
  const R = PAL.rider;
  const both = (d: string, f: string, w = 4) => shape(d, f, w) + shape(m(d), f, w);

  const body =
    // legs straddling the bike: shins down to the pegs, white heels toward us
    both("M 418,600 C 392,640 378,700 372,780 L 412,786 C 420,712 434,660 452,620 Z", R.pants) +
    fill("M 392,700 C 388,740 386,770 386,782 L 412,786 C 416,750 420,720 426,690 Z", R.pantsShade) +
    both("M 362,770 C 356,800 356,830 362,852 L 418,852 C 422,826 420,798 414,772 Z", R.pants, 3.5) +
    both("M 350,846 C 344,872 350,892 366,898 L 424,898 C 434,890 436,866 428,846 Z", R.shoe) +
    both("M 362,852 L 414,852 L 414,880 L 362,880 Z", R.shoePanel, 2.4) +
    both("M 346,884 L 432,884 L 430,898 L 350,898 Z", "#f4f2ec", 2.4) +
    // hips on the saddle
    shape("M 404,560 C 430,600 570,600 596,560 L 600,640 C 560,664 440,664 400,640 Z", R.pants, 4) +
    // upper arms reaching forward to the bars
    both("M 372,300 C 340,322 318,370 310,420 L 352,436 C 362,394 380,356 404,330 Z", R.jacket) +
    fill(m("M 372,300 C 340,322 318,370 310,420 L 352,436 C 362,394 380,356 404,330 Z"), R.jacketShade) +
    ink("M 334,330 C 324,360 318,390 314,416", 5, R.trim) +
    ink(m("M 334,330 C 324,360 318,390 314,416"), 5, R.trim) +
    both("M 306,412 L 356,428 L 350,446 L 302,430 Z", R.jacketShade, 3) +
    // the bomber from behind
    shape("M 372,296 C 400,276 450,268 500,268 C 550,268 600,276 628,296 L 640,420 L 626,560 C 560,578 440,578 374,560 L 360,420 Z", R.jacket, 4.6) +
    fill("M 560,276 C 600,282 620,290 628,296 L 640,420 L 626,560 C 610,566 594,570 576,572 C 590,470 588,360 560,276 Z", R.jacketShade) +
    dots(p, "M 560,276 C 600,282 620,290 628,296 L 640,420 L 626,560 C 610,566 594,570 576,572 C 590,470 588,360 560,276 Z", 0.25) +
    ink("M 420,300 C 430,340 436,380 436,420 M 580,300 C 570,340 564,380 564,420", 2) +
    ink("M 392,300 C 420,288 452,282 480,280", 4, "#7fa6ff") +
    // back print — crown + TV8 tag
    `<g transform="translate(500 420) rotate(-4)">` +
    shape("M -66,-34 L -44,14 L -22,-18 L 0,26 L 22,-18 L 44,14 L 66,-34 L 60,40 L -60,40 Z", "#b8f03d", 4) +
    `<text x="0" y="104" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-size="62" fill="#f4f2ec" stroke="${INK}" stroke-width="6" paint-order="stroke">TV8</text>` +
    `</g>` +
    // crossbody strap over the back
    `<path d="M 600,286 L 404,520" stroke="${INK}" stroke-width="20" fill="none"/>` +
    `<path d="M 600,286 L 404,520" stroke="#23242b" stroke-width="13" fill="none"/>` +
    // rib collar + hem
    shape("M 452,270 C 470,260 530,260 548,270 L 544,288 C 520,280 480,280 456,288 Z", R.trim, 3) +
    shape("M 376,544 C 440,562 560,562 624,544 L 626,570 C 560,590 440,590 374,570 Z", R.trim, 3.4) +
    ink("M 390,560 C 450,574 550,574 610,560", 1.4) +
    g(backHead({ ...R.head, wear: "cap-back" }), "translate(500 172) scale(0.7)") +
    rim(p, "M 372,298 C 340,322 318,370 310,420", "#9d7bff", 4.5) +
    rim(p, m("M 372,298 C 340,322 318,370 310,420"), "#b8f03d", 4);
  return doc({ id: p, w: 1000, h: 1100 }, body);
}
