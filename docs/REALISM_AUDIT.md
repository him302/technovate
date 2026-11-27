# Realism audit: current film vs. the photoreal brief

Source: the screen recording `Screen Recording 2026-11-27 131309.mp4` (104 s), checked frame by frame, plus the code in `src/cinematic` and `src/art`.
Reference 2 (the realistic 3D video) was **not attached**, so these gaps are measured against the written brief only.

## What the recording shows

| Time | What happens |
|---|---|
| 0–~20 s | **Black title card for about 20 seconds** while the scene loads. This is the first thing a visitor sees, and the worst moment of the experience. |
| ~20–33 s | Scene 1: wide night shot, push-in, one boy painting TECHNOVATE. |
| 33–60 s | Paint-mist transition, then the scene 2 painting loop (waiting for a scroll). |
| 60–94 s | Scenes 3–7: siren, close-ups, run, grip, key, lamp, rear tyre, side shot, chase, silencer. |
| 94–98 s | Smoke over the lens, then the reveal and landing. |

## Element-by-element gap (1 = far from photoreal, 5 = close)

| # | Element | Now | Score | Main gap |
|---|---|---|---|---|
| 1–5 | Characters: face, anatomy, clothing, hair, accessories | Flat 2D comic illustration on cut-out cards (code-drawn SVG) | 1 | Not 3D at all. No skin, no geometry, no rig, no blend shapes, no fabric. The "hand" close-up is a flat sleeve and fist card. |
| 6 | Spray cans | Plain 3D cylinders with a cap | 1 | No shoulder, valve, nozzle, label, scuffs or metal response. |
| 7 | Graffiti paint | Live-painted canvas mask with drips, emissive-lit | 3 | Reads as clean vector lettering. No overspray halo, no layering into brick texture, no opacity variation. |
| 8 | Brick wall | Tiled brick colour texture on a plane | 2 | No normal or roughness maps, no mortar depth, no damage, dirt or water staining. |
| 9 | Street environment | Many props (posters, pipes, bins, pole, fence, litter, neon, skyline boxes) | 2 | Props are simple primitives. Background buildings are boxes with no windows or alleys. |
| 10 | Road and pavement | Dark flat plane with puddle decals | 2 | No real reflections (no reflector or SSR), no cracks or concrete detail. |
| 11–12 | Royal Enfield | Detailed procedural 3D model: tank, lamp, speedo, spoked wheels, shocks, silencer, chain area | 3 | Strongest asset in the film. Still primitive-built: no engine fins/casing detail, no textures, no heat tint, and the proportions read slightly toy-like up close. |
| 13 | Police vehicle | Boxy van with a light bar | 1 | Not a believable vehicle: no glass, grille, mirrors or handles. |
| 14 | Lighting and shadows | One hero lamp spot, neon points, siren light, shadows on high tier | 2 | Flat fill dominates. No reflections, no bloom, no light from the headlamp on the street. |
| 15 | Smoke and particles | Shader puffs plus a full-screen veil | 3 | Exhaust reads as soft blobs. Spray mist is additive dots. |
| 16 | Camera | Multi-shot, push-ins, tracking, bike-relative | 3 | No depth of field, no motion blur, no lens or focus pulls. |
| 17 | Animation | Puppet: arm pivot, head swaps, bob, bend, 2-frame run | 1–2 | No skeleton: sliding feet, no weight, no finger action on the nozzle. |
| 18 | Sound sync | Synthesised SFX cued to the timeline | 3 | Works. The synthetic timbre is not film-grade. |
| 19 | Transitions | Paint mist, smoke veil | 3 | Fine conceptually. |
| 20 | Overall | Stylised comic-in-3D | 1–2 | The core gap is the characters, then materials and lighting. |

## The biggest difference, stated plainly

The brief asks for photoreal humans: real anatomy, skin, strand hair, fingers, cloth, facial rigs and blend shapes. The current characters are 2D drawings.
There is no way to "add detail" to a drawing until it becomes a rigged 3D human. That needs a **rigged 3D character asset (GLB/glTF with a skeleton and facial blend shapes)** for each boy. These are normally made in Character Creator, MetaHuman (UE-licensed), Blender or by a commissioned artist, or licensed from a marketplace. Writing one in code would be exactly the "primitive geometry human" this project has already rejected.

The same applies, less severely, to:
- the police vehicle (a licensed GLB is the realistic path);
- a production-grade Bullet (a licensed Classic 350-style GLB beats procedural primitives);
- photographic wall, asphalt and concrete materials (CC0 PBR texture sets, e.g. ambientCG or Poly Haven, are fine to ship).

## What can be upgraded in code without new assets

- PBR materials with normal, roughness and AO maps for the brick wall, mortar, concrete, asphalt and metal (CC0 textures or generated maps).
- Wet-road reflections (planar reflector on high tier), puddles, cracks and potholes.
- Post-processing: bloom, depth of field with focus pulls, motion blur on the chase, film grain and vignette.
- A detailed spray can: shaped body, valve, separate nozzle that depresses, label, scuffs. The spray cone and density vary with distance to the wall, and paint mist differs from exhaust.
- Graffiti: overspray halo, layered fills and opacity variation, blended into the brick normal map.
- Bike detail pass: engine fins and casing, bolts, heat-tinted header, headlamp that lights the road.
- Background buildings with lit windows, alleys and atmospheric depth.
- Load time: show scene 1 much sooner by compiling progressively instead of all up front.
