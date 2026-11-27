# TECHNOVATE 8.0 — Creative Direction

**Fest:** Technovate 8.0, annual technical fest of IIIT Naya Raipur
**Year:** 2027
**Concept:** *The Graffiti Experience*
**Status:** v2 — validated against reference images 1–5, archived in [`/refs`](../refs)

---

## 1. The One-Line Brief

You do not visit a website. You get dropped into an underground graffiti world at night, watch someone tag TECHNOVATE on a wall, get chased out by sirens — and land inside the fest.

Everything else in this document serves that sentence.

## 2. What This Is Not

Hard bans. If a section drifts toward any of these, it is wrong and gets redone:

- Soft corporate gradients (blue-to-purple mesh blobs)
- Glassmorphism, frosted panels, blurred translucent cards
- Rounded-rect card grids with a 16px radius and a soft drop shadow
- Thin or light font weights used as a display choice
- Neutral SaaS whitespace: centered hero, subhead, two buttons
- Stock 3D — floating spheres, abstract ribbons, generic particle fields
- Photoreal or PBR-glossy rendering (see §5 — the references are **flat cel art**)
- Emoji as decoration
- Default shadcn / Material / Bootstrap surfaces left unstyled

Every surface in this site is a **physical object**: a wall, a sticker, a torn poster, a spray-painted panel, a strip of caution tape, a steel shutter, a sheet of paper taped up with masking tape.

## 3. Reference Reading

All five images received and archived in `/refs`. What each one actually governs:

### Ref 1 — "GRAFFITI GRAPHICS" poster → **the layout system**
The single most useful reference, and it overturned my first typography assumption. The graffiti here is the **background layer**: loose spray scribbles, tags, crowns, X-marks, squiggles scattered edge to edge over black torn-poster texture. The headline sitting on top is **clean, pure-white, heavy geometric sans, all-caps, very tight tracking and leading.** Tiny letterspaced micro-caps labels sit in the corners (`GRAPHICS`, `FEATURE`, `@handle`).

The lesson: **don't set readable text in a graffiti font.** Let the graffiti be the texture and the chaos; let the typography be confident, clean and white on top. That contrast is what makes it look designed rather than amateur. This is the layout DNA for every section.

### Ref 2 — bubble piece with drips → **the lettering spec**
A finished "piece" as a sticker. The construction, outside in: **white sticker outline → thick black keyline → letter fill with a vertical gradient** (pale pink highlight at top into deep purple at the base) **→ hard white specular gloss blobs → paint drips running off the bottom of the letters.** Lime-green cloud shapes sit behind the letters as a backing layer. Background is near-black distressed wall with ghosted darker graffiti.

This is the exact recipe for the TECHNOVATE wordmark.

### Ref 3 — motorcycle chase → **Scene 3, nearly shot-for-shot**
Two riders on one bike, front rider in helmet and sunglasses, pillion passenger twisted back and pointing. A **police van with a blue strobe bar** closes in behind. `STOP!` is rendered as **comic sound-effect lettering** in yellow-green with a black keyline. Speed lines streak the whole frame, `!!` marks punctuate, a warm headlight glow blooms at the bottom, and the alley is tight and vertical. Art style is painterly comic cel-shading, darker and more cinematic than refs 2/4/5.

New devices to adopt from this: **comic SFX lettering** and **speed lines** as first-class elements, not just in the cinematic but as UI accents.

### Ref 4 — HIP HOP breakdance wall → **the character and environment style**
Three characters — one spraying the wall, one in a breakdance freeze, one shouldering a boombox — against a broken wall with exposed orange brick and barbed wire. The `HIP HOP` piece behind them is purple-to-magenta gradient bubble lettering with a hard black keyline, white gloss streak, and a **solid 3D block extrude in darker purple**. Spray cans litter the asphalt; a yellow-and-black hazard curb stripe cuts across.

Critically: **thick black outlines on everything, flat two-to-three-tone cel fills, visible halftone dot shading.** This is vector cartoon illustration. There is nothing rendered about it.

### Ref 5 — artist on a ladder → **Scene 1, and a production technique**
A flat vector cartoon character on a wooden ladder, spraying a green bubble throw-up onto a **photographic white-painted brick wall.** Cobblestone ground, ghosted black outline graffiti behind, small magenta flowers at the base.

Two takeaways. First, the artist works **from a ladder** — a far better silhouette than my ground-level staging, and it gives the Scene 2 camera pull-back somewhere to travel. Second, the technique: **photographic wall texture + flat vector character composited on top.** That hybrid is cheap, it looks great, and it is the backbone of the rendering approach in §5.

## 4. Design System

### 4.1 Colour

Sampled from the references, not invented. The two corrections from v1: the green is **more acid-yellow** than a pure neon lime, and the purple family is **bluer and more orchid** than the magenta-purple I first guessed.

| Token | Hex | Sourced from | Role |
|-------|-----|--------------|------|
| `asphalt` | `#0B0B0D` | Ref 1 ground | Page void. Never pure black. |
| `tar` | `#15161A` | Ref 2 wall | Raised surfaces, panel fills |
| `concrete` | `#2A2B2E` | Ref 2 ghosting | Walls, dividers, inactive |
| `concrete-lit` | `#5A5C61` | Ref 4 asphalt | Mid-tone, secondary UI |
| `dust` | `#9A9CA3` | — | Muted body text, captions |
| `paper` | `#F4F2EC` | Ref 5 brick | Off-white — stickers, posters |
| `white` | `#FFFFFF` | Ref 1 headline | **Display type, keylines, gloss.** Load-bearing. |
| `acid` | `#B8F03D` | Ref 1 / Ref 5 throw-up | **Primary accent.** CTAs, active state |
| `acid-deep` | `#8FBF24` | Ref 5 shading | Acid in shadow |
| `orchid` | `#D96FE0` | Ref 1 / Ref 2 | **Secondary.** The signature pink-purple |
| `orchid-pale` | `#E9A8EE` | Ref 2 highlight | Gradient top-stop, gloss |
| `violet` | `#5B3FE0` | Ref 1 scribbles | **Tertiary.** True blue-violet |
| `violet-deep` | `#4A2585` | Ref 4 extrude | Letter extrudes, night ambient |
| `magenta` | `#C44FD4` | Ref 2 fill | Gradient mid-stop |
| `brick` | `#D46A2A` | Ref 4 | Exposed brick, warm accent |
| `hazard` | `#F2C230` | Ref 4 curb | Caution stripes, SFX lettering |
| `headlight` | `#FFC764` | Ref 3 | Warm light. Scene only. |
| `strobe` | `#4A9BE8` | Ref 3 police | Scene 3 only. Reserved. |

**Contrast law.** `violet` on `asphalt` is ~3.2:1 — it fails AA for body text. Violet is a *paint and light* colour, never a text colour. Readable text is `white`, `paper`, `dust`, or `acid`. On `asphalt`: `white` 19.6:1, `acid` ~14:1, `orchid` ~7.4:1, `dust` ~7:1.

**Distribution, learned from Ref 1.** The frame is ~75% black texture, and the accents arrive as *marks* — scribbles, strokes, splats — not as fills. Acid, orchid and violet appear together but never as equal blocks; they read as layers of different people's paint on the same wall. One accent dominates per section; the other two are visitors.

### 4.2 Typography

**Revised from v1.** I originally proposed chromatic 3D display fonts (Nabla, Bungee Shade) for section headings. Ref 1 shows that's wrong — against real graffiti art, a novelty 3D font looks cheap and competes with the artwork. The references use exactly two tiers:

**Tier 1 — GRAFFITI AS ARTWORK (not type).**
The TECHNOVATE wordmark and a small number of section "pieces." Hand-built SVG, never a font, built to the Ref 2 recipe:

```
white sticker outline  (outermost, 6–10px)
└ black keyline        (4–7px, hard)
  └ gradient fill      (orchid-pale → magenta → violet-deep, vertical)
    └ gloss highlights (white, hard-edged blobs, upper-left of each letter)
      └ drips          (from the baseline of chosen letters)
        └ block extrude (violet-deep, offset down-right, Ref 4)
```
Layers stay separate in the SVG so Scene 1 can paint them on in sequence.

**Tier 2 — CLEAN TYPE (everything readable).**
Pure white, heavy, geometric, all-caps, tight. Ref 1's headline is the target: tracking near `-0.02em`, leading near `0.85`. Candidates — `Archivo Black`, `Anton`, `Poppins ExtraBold` (all free); `Druk Wide` if there's a type budget, which is the closest match.

Plus two supporting roles:
- **Micro-caps label** — same family, 11–13px, `+0.18em` tracking, used for section eyebrows and corner marks, straight from Ref 1's `GRAPHICS` / `FEATURE`.
- **Body** — `Inter` or `Space Grotesk`, 16–18px, 1.6 line-height, `paper` or `dust`. Readability wins here with zero negotiation.

And two accent hands, used sparingly:
- **Marker** (`Permanent Marker`) — doodles, arrows, margin scrawl. Never a block of text.
- **Comic SFX** — Ref 3's `STOP!`: hazard-yellow fill, black keyline, rotated, bursting. For transitions and emphasis moments only.

Scale, fluid via `clamp()`: 12 / 14 / 16 / 18 / 24 / 32 / 48 / 72 / 112 / 180. A heading under 72px on desktop isn't a heading.

### 4.3 Texture and Effect Library

Build once as reusable primitives, then compose:

- `ConcreteGrain` — tiling noise, multiply blend, ~6%
- `PhotoWall` — photographic brick/concrete plate, the Ref 5 technique
- `ScribbleLayer` — the Ref 1 background: loose spray tags, crowns, X-marks, squiggles, scattered and rotated. **This is the signature element.** Parallaxes behind content.
- `SprayStroke` — single stippled spray mark with soft overspray edge
- `PaintSplat` — SVG splat set (8 variants), as shapes and as masks
- `Drip` — paint runs off any element's bottom edge
- `StickerOutline` — the Ref 2 white-outline-around-black-keyline treatment
- `Keyline` — the thick black outline, one shared stroke token
- `Halftone` — dot-screen shading, confirmed by Ref 4
- `BlockExtrude` — hard offset 3D extrude in `violet-deep`, Ref 4
- `TornSticker` / `TapeStrip` — ragged-edge mask, rotation, hard shadow
- `HazardStripe` — yellow/black diagonal caution banding, Ref 4
- `SpeedLines` — Ref 3 motion streaks, for transitions and hover
- `ComicSFX` — burst lettering, Ref 3
- `Doodle` — hand-drawn arrows, stars, circles, scrawled annotations

**Rule:** no element gets both a border-radius and a soft box-shadow. It gets a keyline and a hard offset shadow, like a sticker stuck on a wall.

## 5. Rendering Approach — the big correction

**Every reference is 2D.** Refs 2, 4 and 5 are flat vector cartoon with thick black outlines and two-to-three-tone cel fills. Ref 3 is painterly comic. Ref 5 composites a flat character onto a photographic wall. Not one of them is a 3D render, and a photoreal or PBR-glossy pipeline would actively move *away* from the art you picked.

The brief asks for Three.js and GLB models. These are reconcilable, and the resolution is **toon rendering**:

| Element | Approach | Why |
|---|---|---|
| Characters | **Hand-illustrated 2D comic art as 2.5D cut-outs** in the 3D street (see §6a) | Matches the references' drawn style; toon-shaded primitive humans read as toys and were dropped |
| Walls, ground | Photographic plates on simple planes, Ref 5 technique | Near-zero cost, high fidelity, exactly the reference method |
| Environment depth | **2.5D parallax layers** rather than modelled geometry | Cheap, and it's how the refs build depth anyway |
| Graffiti pieces | SVG and texture decals projected onto walls | Keeps lettering crisp and animatable |
| SFX, speed lines | DOM/SVG overlay above the canvas | Ref 3's comic language, and free to render |

This keeps real camera movement and real character animation — the cinematic depth you want — while landing on the flat cel look the references actually specify. It is also dramatically cheaper than a full PBR character pipeline: no lightmaps, no shadow maps, no environment probes, far smaller textures.

## 6. The Cinematic

Five scenes, one continuous camera wherever possible. Scenes 1 and 3 are now staged directly from refs 5 and 3.

| # | Scene | Beat | Exit |
|---|-------|------|------|
| 1 | **LOADING — THE TAG** | Night alley, sodium lamp. Artist **up a wooden ladder** (Ref 5), back to camera, spraying a painted brick wall. The can rattles and hisses; TECHNOVATE paints on layer by layer — keyline, fill, gloss, drips — tied to real asset-load progress. | Last drip runs |
| 2 | **HERO — THE WALL** | Camera pulls back **and down** past the ladder, revealing the full wall: `TECHNOVATE 8.0` / `2027` / `IIIT NAYA RAIPUR`, surrounded by the Ref 1 scribble layer. Ambient: lamp flicker, drifting dust, distant city. | Blue strobe washes the wall |
| 3 | **THE CHASE** | Ref 3, staged: police van with a blue strobe bar at the alley mouth. `STOP!` bursts across the frame in hazard-yellow comic SFX. The crew scatters; two riders take one bike, the pillion twisting back to point. Camera whip-pans and follows low. Speed lines, headlight bloom, sirens, tyre screech. | Motion blur into a tunnel |
| 4 | **THE REVEAL** | The bike exits the tunnel mouth and the frame becomes the site. A paint-splat wipe hands off from canvas to DOM. | Scroll unlocks |
| 5 | **THE FEST** | Scrollable site: About, Events, Prizes, Schedule, Gallery, Sponsors, Register, Team, FAQ. Still the same world — every section is a wall, a sticker, a poster. | — |

**Non-negotiable:** scenes 1–4 are *skippable*. A persistent `SKIP INTRO` tag sits in the corner from the first second, the choice persists in `localStorage`, and `prefers-reduced-motion` auto-skips to Scene 5 with a static painted hero. The site must be complete and fully usable with zero animation. Audio is **off by default**, with a visible unmute tag.

## 6a. The Cast and the Bike — illustrated, locked looks

**Art style (revised after review):** the characters and the motorcycle are **hand-illustrated 2D comic art**, not 3D models. Natural proportions, detailed faces with expressive eyes and brows, loose hand-drawn ink (a roughening filter gives every line ref 3's wobble), hard cel shadows with halftone, and neon rim light (purple one side, acid the other). They stand in the 3D street as camera-facing 2.5D cut-outs, so the world has real depth while the people look drawn. Primitive 3D humans were tried and rejected as toy-like.

All art lives in [`src/art`](../src/art) as code-drawn SVG, coloured from one sheet ([`src/art/palette.ts`](../src/art/palette.ts)) so outfits never drift between the loader, the hero, the chase and the 2D fallback. Preview every piece at `/lab` in development.

| | Look | Poses / expressions |
|---|---|---|
| **Rider** | Electric-blue bomber with mustard trim, white crown tee, crossbody strap, silver chain, black backward cap with mustard brim, aviators, dark cargos, white/blue sneakers | Seated on the Bullet: smirk → cool (siren) → grin (riding) |
| **Pillion** | Mustard bomber over a purple "TV8" tee, gold chain, orange bandana over wild hair, ear stud, olive cargos, black high-tops | Leaning, grinning → shouting → riding pillion, twisted back and jabbing a finger at the cops (ref 3) |
| **Writer** | Mustard "TECHNO 08" jersey with acid trim, orchid backward cap, black cargos, purple kicks, orange bracelet, acid can | Spraying the wall (back view) → sprinting (profile). Same kid as the loader. |

**The bike** is drawn front-on as a Royal Enfield Classic 350 / Bullet: round chrome headlamp in a black nacelle, "tiger eye" pilot lamps, speedo pod, wide raised bars with tall round mirrors, chrome fork sliders, deep front mudguard with a TV 08 plate, finned single-cylinder engine, Indian-Bullet crash-guard loops, chrome header pipe, wide classic tyre, black gloss tank with acid pinstripes.

**Siren beat:** STOP! → crew snaps to alert, the drawn headlamp lights up and a real 3D beam and bloom fire from it → *DUG DUG DUG!* kick-start with the bike shaking → the pillion vaults on (the art swaps to the two-up pose) → the writer sprints off → the Bullet charges straight at the lens while the camera reels backwards ahead of it, the van swings in behind, and red/blue light rakes across the illustrated cast.

**Final art path:** every illustration is one entry in [`src/art/index.ts`](../src/art/index.ts). Commissioned PNG/SVG art from an illustrator can replace any entry without touching the scene code.

## 7. Section Treatments

Every section is a wall. Ref 1's layout DNA applies throughout: scribble layer behind, clean white type in front, micro-caps eyebrow in the corner.

| Section | Treatment |
|---|---|
| Hero | The Scene 2 wall, scroll-parallaxed. SVG wordmark, dates, acid CTA tag. |
| About | Torn poster pasted on concrete, marker annotations in the margins |
| Events | Hand-painted flyers stacked on a wall; hover peels a corner and fires speed lines |
| Prizes | Stencilled numerals on a steel shutter, tiered by size, hazard striping |
| Schedule | A paint drip running down the page; days as tape labels |
| Gallery | Photo prints taped to the wall, halftone treatment, slight random rotation |
| Sponsors | Paste-up poster board; empty slots render as `SPONSOR SLOT` stencils |
| Register | One oversized sprayed CTA on bare concrete. One job. |
| Team | Sticker sheet — torn-edge portraits with Ref 2 white sticker outlines |
| FAQ | Scrawled Q and A on a notice board, accordion as flipping paper |

## 8. Accessibility

Not retrofitted. Semantic landmarks and heading order independent of the visual chaos; every decorative splat, scribble and doodle `aria-hidden`; focus ring as a sprayed acid outline; keyboard-complete with `SKIP INTRO` as the first tab stop and <kbd>Esc</kbd> bound to skip; `prefers-reduced-motion` honoured throughout; contrast per §4.1; audio never autoplays.

## 9. Content Integrity

Placeholders are explicit, never invented. Anything unknown renders as a clearly marked placeholder — `[DATES TBA]`, `[PRIZE POOL TBA]`, `SPONSOR SLOT` — driven from `src/data/*` so real values drop in with a single edit. We do not fabricate sponsor names, prize amounts, dates, speakers, or registration URLs.

## 10. Licensing Note

The images in `/refs` are mood and style reference, sourced from third parties (ref 1 credits YouWorkForThem, ref 2 credits @mxnstersick). They are **not** production assets and must not ship in the site. All final artwork is commissioned, licensed, or built in-house, with provenance recorded in `LICENSES.md` per asset directory.

## 11. Done Looks Like

A visitor screenshots it. A rival fest copies it next year. Nobody asks what template it was built on.
