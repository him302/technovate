# TECHNOVATE 8.0 — Technical Architecture & Roadmap

Companion to [CREATIVE_DIRECTION.md](CREATIVE_DIRECTION.md). This document covers stack, file layout, component architecture, assets, animation architecture, performance budgets, and the build roadmap.

---

## 1. Environment (verified)

| | |
|---|---|
| Working directory | `H:\Project\technovate8.0` — **currently empty** |
| Git | 2.51.0 — **not yet a repository** |
| Node | v24.12.0 |
| npm | 11.6.2 |
| OS | Windows 11 |

Nothing exists yet, so there is no legacy to work around and no migration cost. First build step is a clean scaffold.

## 2. Stack

| Concern | Choice | Why |
|---|---|---|
| Framework | **Next.js 15, App Router, TypeScript strict** | Static export for the fest site, route-level code splitting, image optimisation |
| Styling | **Tailwind CSS v4** | CSS-first `@theme` config means the colour tokens live in one place and are consumable by both CSS and JS |
| 3D | **Three.js + React Three Fiber + Drei** | Declarative scene graph; Drei gives us `useGLTF`, `Environment`, `Html`, `PerformanceMonitor` for free |
| Cinematic animation | **GSAP 3 + ScrollTrigger** | Timelines are the right model for scripted, scrubabble, beat-based sequences |
| UI animation | **Framer Motion** | Right model for enter/exit, layout, gesture and micro-interaction |
| State | **Zustand** | One tiny store for cinematic phase; readable from inside `useFrame` without re-render storms |
| Audio | **Howler.js** | Sprite-based SFX, per-channel volume, muted by default |
| Asset pipeline | **gltf-transform** CLI (Draco + KTX2) | Offline model and texture compression |

**Discipline on the stack.** GSAP owns the cinematic. Framer Motion owns the UI. They never animate the same property on the same element. R3F `useFrame` owns continuous per-frame motion (dust drift, lamp flicker, idle sway) and nothing scripted.

### 2.1 Rendering approach — toon, not PBR

Revised after reviewing the references. All five are 2D: flat vector cartoon with thick black outlines and two-to-three-tone cel fills (refs 2, 4, 5), painterly comic (ref 3), and flat-character-on-photographic-wall compositing (ref 5). A PBR pipeline would move away from the chosen art. See [CREATIVE_DIRECTION §5](CREATIVE_DIRECTION.md#5-rendering-approach--the-big-correction).

The resolution keeps Three.js and keeps real camera movement, but renders flat:

- **Toon material** — banded (stepped) diffuse via a gradient ramp map, not smooth shading. `MeshToonMaterial` as the baseline, custom shader if the banding needs art direction.
- **Outlines** — inverted-hull (backface-culled shell, scaled along normals) for consistent thick keylines. Cheaper and more controllable than a post-process edge pass, and it matches ref 4's uniform stroke weight.
- **No PBR, no lightmaps, no shadow maps, no environment probes.** Flat art needs none of them, which removes most of the baking pipeline and a large share of the texture budget.
- **Photographic wall plates** on simple geometry for brick and concrete (ref 5 technique) — far cheaper than modelled masonry.
- **2.5D parallax layers** for environment depth rather than full modelled sets.
- **SFX and speed lines** as a DOM/SVG overlay above the canvas, not in-scene.

This supersedes the baked-lighting and shadow approach described in §7.1 below.

## 3. File Layout

```
technovate8.0/
├─ docs/
│  ├─ CREATIVE_DIRECTION.md
│  └─ ARCHITECTURE.md
├─ public/
│  ├─ models/            # .glb — draco + ktx2 compressed
│  ├─ textures/          # brick, concrete, noise, splat alphas
│  ├─ audio/             # sfx sprite + ambience
│  ├─ video/             # mobile fallback cinematic (mp4 + webm)
│  └─ fonts/             # self-hosted woff2, subset
├─ src/
│  ├─ app/
│  │  ├─ layout.tsx      # fonts, metadata, providers
│  │  ├─ page.tsx        # the single-page experience
│  │  └─ globals.css     # @theme tokens, texture utilities
│  ├─ cinematic/         # scenes 1-4 — the movie
│  │  ├─ CinematicRoot.tsx
│  │  ├─ SceneDirector.tsx
│  │  ├─ scenes/         # Scene01Tag … Scene04Reveal
│  │  ├─ actors/         # Artist, Dancer, Rider, Bike, SprayCan
│  │  ├─ environment/    # Alley, BrickWall, StreetLamp, Tunnel
│  │  └─ timelines/      # one GSAP timeline factory per scene
│  ├─ sections/          # scene 5 — the site
│  │  ├─ Hero.tsx  About.tsx  Events.tsx  Prizes.tsx
│  │  ├─ Schedule.tsx  Gallery.tsx  Sponsors.tsx
│  │  ├─ Register.tsx  Team.tsx  Faq.tsx  Footer.tsx
│  ├─ components/
│  │  ├─ graffiti/       # SprayText, StencilBox, PaintSplat, Drip,
│  │  │                  # TornSticker, TapeStrip, Doodle, Keyline
│  │  ├─ ui/             # TagButton, MarqueeTape, Nav, SkipTag, AudioToggle
│  │  └─ layout/         # WallSection, PosterGrid, ShutterPanel
│  ├─ hooks/             # useCinematicPhase, useReducedMotion,
│  │                     # useDeviceTier, useScrollProgress, usePreload
│  ├─ store/             # cinematic.ts (zustand)
│  ├─ data/              # events.ts prizes.ts schedule.ts sponsors.ts
│  │                     # team.ts faq.ts site.ts  ← ALL copy lives here
│  ├─ lib/               # audio.ts, gsap.ts, three helpers, easings
│  └─ types/
└─ design/
   └─ tokens.css         # single source of truth for colour + type
```

**The hard separation:** `cinematic/` never imports from `sections/`, and `sections/` never imports from `cinematic/`. They communicate only through the Zustand store. This means the whole cinematic can be lazy-loaded, skipped, or deleted without touching the site.

**All copy lives in `src/data/`.** No string literals in components. This is what makes placeholder-to-real a one-line edit and keeps us honest about not inventing content.

## 4. Component Architecture

### 4.1 The canvas strategy

**One persistent `<Canvas>`**, fixed-position, behind the DOM, mounted by `CinematicRoot`. A `SceneDirector` state machine drives it:

```
boot → s1_tag → s2_hero → s3_chase → s4_reveal → site → (ambient | unmounted)
```

Why one canvas: a continuous camera is the whole point of the film, and remounting WebGL contexts per scene costs a visible hitch. Scene components mount and unmount *inside* it, so geometry is still disposed per scene.

After `site`, the canvas either drops to a cheap ambient layer (drifting dust, parallax wall, ~15fps throttled) or unmounts entirely on low-tier devices. The DOM owns everything from Scene 5 onward.

### 4.2 Scene 5 section pattern

Every section is a `WallSection`: a textured surface with a painted heading, content composed from the graffiti primitives, and a hand-drawn transition into the next. No generic card grids.

| Section | Treatment |
|---|---|
| Hero | The painted wall from Scene 2, now scroll-parallaxed. Wordmark SVG, dates, CTA tag. |
| About | Torn poster pasted on concrete, marker annotations in the margins |
| Events | Stack of hand-painted flyers / stickers on a wall; hover peels a corner |
| Prizes | Spray-stencilled numerals on a steel shutter, tiered by size |
| Schedule | Timeline as a paint drip running down the page, days as tape labels |
| Gallery | Polaroids and photo prints taped to the wall, slight random rotation |
| Sponsors | Paste-up poster board; empty slots render as `SPONSOR SLOT` stencils |
| Register | A single oversized sprayed CTA on bare concrete. One job. |
| Team | Sticker sheet — torn-edge portraits with halftone treatment |
| FAQ | Scrawled Q and A on a notice board, accordion as flipping paper |

### 4.3 Accessibility baked in, not retrofitted

- Semantic landmarks and heading order independent of the visual chaos
- Every decorative texture, splat and doodle is `aria-hidden`
- Visible focus ring: a `lime` sprayed outline, not a browser default
- Keyboard-complete: the cinematic is skippable by <kbd>Esc</kbd> and by a focusable `SKIP INTRO` control that is the first tab stop
- `prefers-reduced-motion` → cinematic skipped, parallax off, drips static
- Body text contrast verified against the contrast law in the direction doc
- Audio never autoplays

## 5. Asset Inventory

### 5.1 3D models (GLB, Draco + KTX2)

| Asset | Notes | Budget |
|---|---|---|
| `artist.glb` | Rigged character, spray-can idle + paint animation | ≤ 2.5 MB |
| `rider.glb` | Rigged, mount + ride cycle | ≤ 2.5 MB |
| `dancer_a/b.glb` | Rigged, two loop animations, instanced for crowd | ≤ 2 MB each |
| `motorcycle.glb` | Separable wheels for spin | ≤ 1.5 MB |
| `spraycan.glb` | Hero prop, close-up detail | ≤ 400 KB |
| `alley_kit.glb` | Modular: dumpster, bins, crates, pipes, AC units, fire escape | ≤ 3 MB |
| `streetlamp.glb` | With emissive sodium head | ≤ 300 KB |
| `tunnel.glb` | Scene 4 transition geometry | ≤ 800 KB |

Characters are stylised cartoon proportions matching ref 4: exaggerated hands and feet, simplified faces, chunky silhouettes. Rendered with toon banding and inverted-hull outlines per §2.1 — flat cel fills, no PBR maps. This cuts per-character texture cost to a single albedo plus a ramp, so the budgets above are comfortable rather than tight.

`artist.glb` is staged on a ladder per ref 5, so a separate `ladder.glb` (≤ 150 KB) joins the list. The alley kit gains the ref 3 police van (≤ 1.2 MB, strobe bar emissive and separable).

**Sourcing:** commission or buy. Likely sources — Sketchfab (filter CC/royalty-free), Mixamo for rigs and animation clips, Ready Player Me or custom Blender work for the stylised cast. Every asset's licence gets recorded in `public/models/LICENSES.md` before it ships.

### 5.2 Textures

Photographic painted-brick plates (ref 5) and concrete plates, 2K KTX2 — albedo only, no normal or roughness maps, since toon shading ignores them. Toon ramp maps (tiny, 64×4). Rust and grime decals. Tiling noise/grain. Halftone dot pattern (ref 4). Eight paint-splat alphas. Spray-stipple alpha. Torn-paper alpha set. Masking-tape strip. Hazard-stripe tile (ref 4).

Plus the **scribble layer** from ref 1 — the loose spray tags, crowns, X-marks and squiggles that sit behind everything. This is the signature element, so it is commissioned as layered SVG rather than raster, letting it scale, recolour to the token palette, parallax, and animate stroke-by-stroke in Scene 1.

### 5.3 Fonts

Self-hosted woff2, subset to the glyphs actually used, `font-display: swap`, preloaded only for the two above-the-fold faces. One display, one block, one body, one marker — plus the custom SVG wordmark, which is not a font.

### 5.4 Audio

Spray-can rattle and hiss, paint-on-wall, siren loop, footsteps on wet concrete, motorcycle start and rev, tyre screech, metal shutter clang, night-city ambience loop, one bass-heavy hip-hop loop for Scene 5. Delivered as one audio sprite. Total ≤ 1.5 MB. Muted until the user opts in.

### 5.5 Mobile fallback

A pre-rendered 1080p MP4 + WebM of the full cinematic (≤ 4 MB, ~12s). Low-tier devices play the video instead of running the WebGL scene, then transition to the DOM site. Same film, a fraction of the cost.

## 6. Animation Architecture

### 6.1 Three layers, strictly separated

| Layer | Owner | Drives |
|---|---|---|
| **Scripted cinematic** | GSAP timelines, one factory per scene | Camera path, character beats, lighting changes, scene transitions |
| **Continuous ambient** | R3F `useFrame` | Lamp flicker, dust drift, idle sway, wheel spin |
| **UI reaction** | Framer Motion | Section reveals, hover peel, accordion, nav, page micro-interactions |

### 6.2 The store contract

```ts
type CinematicPhase =
  | 'boot' | 's1_tag' | 's2_hero' | 's3_chase' | 's4_reveal' | 'site';

interface CinematicStore {
  phase: CinematicPhase;
  loadProgress: number;      // 0-1, real asset loading — drives the spray strokes
  sceneProgress: number;     // 0-1 within the current scene
  skipped: boolean;
  reducedMotion: boolean;
  deviceTier: 'low' | 'mid' | 'high';
  audioEnabled: boolean;     // false by default
  // actions
  advance(): void;
  skip(): void;
  setLoadProgress(n: number): void;
}
```

Timelines subscribe to `phase`. The DOM site subscribes to `phase === 'site'`. Nothing else crosses the boundary.

### 6.3 Rules

- GSAP timelines are **built in factories, paused on creation**, played by the director. This keeps them testable and scrubbable.
- Every timeline is **reversible or killable** — `skip()` must land cleanly on `site` from any point, with no orphaned tweens or half-applied transforms.
- Register `gsap.ticker` with R3F's loop so there is one clock, not two.
- Animate `transform` and `opacity` only in the DOM. Never `top`, `left`, `width`, or `height`.
- Easing is a token set in `lib/easings.ts`. Cinematic moves use long custom curves, not `power2.out` everywhere. Camera moves ease like a camera operator — slow in, settle, never linear.
- Beat timings get written down in the timeline files as comments. "Cinematic rather than random" means the beats are authored and reviewable, not emergent.

## 7. Performance Budgets

Non-negotiable targets:

| Metric | Target |
|---|---|
| Initial JS (site route, cinematic lazy) | ≤ 180 KB gzip |
| LCP on mid-tier mobile, 4G | ≤ 2.5s |
| Cinematic total payload | ≤ 12 MB, streamed and progressive |
| Frame rate, desktop cinematic | 60fps, degrading to 30 before dropping quality tiers |
| Frame rate, mid mobile | 30fps or video fallback |
| Draw calls per cinematic scene | ≤ 150 |
| Triangles on screen | ≤ 500K desktop, ≤ 150K mobile |
| Lighthouse a11y | 100 |

### 7.1 How we hit them

- **Device tiering** at boot via `useDeviceTier` (hardware concurrency, memory, GPU renderer string, viewport). Low tier never loads the WebGL cinematic.
- **Drei `PerformanceMonitor`** adaptively scales DPR between 1.0 and 1.75. No fixed `devicePixelRatio`.
- **Baked lighting.** One real-time light (the sodium lamp, for flicker), everything else baked into lightmaps. No real-time shadow maps except a single cheap contact shadow under the hero character.
- **Instancing** for the crowd, bricks, dust and all repeated alley props.
- **Progressive loading:** Scene 1 needs only the artist, the wall and the can. Scenes 2–4 stream in behind the loading sequence — which is exactly why Scene 1 is the loader.
- **Dispose on unmount.** Geometry, materials and textures explicitly released per scene; `WebGLRenderer.info` watched in dev.
- **Postprocessing is a luxury tier.** Bloom and the edge pass on high tier only; mid tier gets bloom only; low tier gets none.
- **Static export** where possible — this is a fest site, not an app. Images via `next/image` with AVIF/WebP.
- **Nothing in the cinematic is in the critical path for reading the site.** The site renders complete without a single WebGL call.

## 8. Risks

| Risk | Mitigation |
|---|---|
| Reference art is third-party mood reference, not licensable | Nothing in `/refs` ships. All final art commissioned or licensed, provenance in `LICENSES.md` |
| Toon outline quality varies with mesh topology | Validate the inverted-hull approach on one character in Phase 4 grey-box before committing the full cast |
| 3D character assets are the long-lead item and can block everything | Build scenes against grey-box placeholder meshes from day one; swap in finals later |
| Cinematic scope creep eats the actual site | Site (Scene 5) is built and shippable **first**, in Phase 2–3. The cinematic is additive. |
| Mobile WebGL performance | Video fallback path is in the plan from the start, not bolted on |
| Graffiti aesthetic fighting readability | Contrast law and the body-type rule are written down and reviewed per section |
| Licensing on sourced models/fonts/audio | `LICENSES.md` per asset directory, checked before ship |

## 9. Roadmap

| Phase | Deliverable | Gate |
|---|---|---|
| **0 — Foundation** | `git init`, Next.js + TS + Tailwind v4 scaffold, `design/tokens.css`, fonts installed, ESLint/Prettier, a tokens-and-type specimen page | Specimen page proves the palette and type read as graffiti, not SaaS |
| **1 — Primitive library** | All of `components/graffiti/` and `components/ui/` built and shown on a kitchen-sink page: splat, spray text, stencil, drip, torn sticker, tape, doodle, keyline, halftone, grain | Primitives look like paint, not CSS |
| **2 — The site, static** | Scene 5 complete: every section, real layout, placeholder data from `src/data/`, fully responsive, fully accessible, zero 3D | **The site ships standalone here.** Everything after is enhancement. |
| **3 — Motion pass** | Framer Motion reveals, scroll parallax, hover behaviours, page transitions, reduced-motion paths | Site feels alive with no WebGL loaded |
| **4 — Cinematic grey-box** | Persistent canvas, `SceneDirector`, all four scene timelines with placeholder meshes, full camera choreography, working skip | The film reads correctly in grey-box. Timing approved before art lands. |
| **5 — Art and asset pass** | Final GLBs, textures, baked lighting, outline pass, the SVG wordmark, audio sprite | Visual quality bar met against references |
| **6 — Performance and fallback** | Device tiering, adaptive DPR, instancing, dispose audits, mobile video fallback, Lighthouse run | Every budget in §7 met on real devices |
| **7 — Content and ship** | Real data swapped into `src/data/`, SEO/OG, analytics, deploy | No invented content remains; placeholders either filled or clearly marked |

Phase 2 is the critical gate: a complete, usable, good-looking fest website exists before a single polygon is rendered. That ordering is what guarantees principle 7 of the brief — the site stays usable with animations skipped — rather than hoping for it at the end.

## 10. Open Decisions — need your call before Phase 0

1. **Character art budget.** Commissioned stylised characters versus licensed marketplace models plus Mixamo rigs. Toon rendering (§2.1) lowers the technical bar considerably, so marketplace models are now more viable than they were — but ref 4's specific proportions really want custom work. Which way?
2. **Scope of the cinematic on mobile.** Full WebGL on mid-tier phones, or video fallback for everything under high tier? The latter is cheaper and safer.
3. **Audio.** In scope at all? It is a large part of the atmosphere but also a licensing and a UX commitment.
4. **Known content.** Any real dates, event names, or registration flow available now, or do we build entirely on placeholders?
5. **Type budget.** `Druk Wide` is the closest match to ref 1's headline and is paid. `Archivo Black` is the free fallback and is close but noticeably wider-spaced. Worth licensing?
