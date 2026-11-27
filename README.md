# TECHNOVATE 8.0 — The Graffiti Experience

Cinematic homepage for TECHNOVATE 8.0, the annual technical fest of IIIT Naya Raipur (2027).
Creative direction and architecture: [`docs/`](docs). Visual references: [`refs/`](refs) (mood only — never ship them).

## Run

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build (static)
```

Tip: the intro is skippable and the choice is remembered. To see it again, click **↻ Replay the film** on the landing, or clear `tv8-skip-intro` from localStorage.

## Editing content — never in components

| What | File |
|---|---|
| Fest name, institute, **registration URL**, **prize pool**, dates, contact, socials | `src/data/site.ts` |
| Events (title, category, blurb, art, details) | `src/data/events.ts` |
| Schedule, sponsor slots, gallery items | `src/data/content.ts` |

Everything that isn't official is a **placeholder** and is labelled TBA / placeholder in the UI:

- `registrationUrl: ""` → Register buttons show "link drops soon". Set a URL and they link out.
- `prizePool.amount: null` → sealed "₹ ??,??,???" with a REVEAL SOON stamp. Set a number and it counts up.
- Sponsors render as open slots. Gallery items accept `src: "/photos/x.jpg"` to replace the illustration.
- Contact email uses `example.com` (non-functional by design).

Do not replace placeholders with guessed sponsors, prize money, dates or links.

## Site structure

Multi-page App Router site — the homepage is the cinematic only; every section is its own route.

| Route | Page | Status |
|---|---|---|
| `/` | The film → landing (`src/app/page.tsx`) | Built |
| `/about` `/events` `/schedule` `/prizes` `/sponsors` `/gallery` `/contact` | `src/app/<route>/page.tsx` | Placeholder (`PagePlaceholder`) — awaiting creative direction |

- The nav (`src/components/ui/Nav.tsx`) uses `next/link` — client-side navigation, active page marked, browser back/forward via the App Router.
- `src/components/layout/SiteShell.tsx` (in the root layout) keeps the nav, spray cursor, grain and smooth scrolling alive across pages; `src/app/template.tsx` gives inner pages their entrance.
- Earlier full section designs (About, Events, Prizes …) are kept in `src/sections/` but are **not rendered** — reuse or delete them when each page's direction arrives.

## The home film

```
title card ─► SCENE 1 midnight: one boy paints TECHNOVATE stroke by stroke ─► paint mist
           ─► SCENE 2 both boys painting, Bullet parked, music  (loops until you scroll)
  scroll   ─► SCENE 3 distant siren · red/blue on the wet road · he stops, turns · worried looks · ECUs
           ─► SCENE 4 can drops and rolls · low tracking run to the Bullet · they climb on
           ─► SCENE 5 grip · ignition · headlamp · rear tyre as the engine fires · side shot
           ─► SCENE 6 launch with the van behind · rear-side chase    ─► SCENE 7 silencer · smoke engulfs the lens
           ─► SCENE 8 smoke clears on the WELCOME TO / TECHNOVATE 8.0 mural · landing
```

- **Shot list and continuity:** [`docs/SHOTLIST.md`](docs/SHOTLIST.md).
- **Director:** `src/cinematic/Stage.tsx` → `Film` — timeline A (scenes 1–2), the scene-2 loop, timeline B (scenes 3–8, started by the first scroll / swipe / ↓). Dev handles: `__tl` (current timeline), `__cast`, `__rig`, `__tv8`.
- **Cast:** illustrated puppets (`actors/Puppet.tsx`) built from layered comic SVG (`src/art/puppets.ts`): body, crossfading head, a spray arm that pivots at the shoulder and aims at the wall; busts, run frames, rider cards and the hand for close-ups. Preview at **`/lab`** in development (404 in production).
- **Live paint:** `scene/LivePiece.tsx` — the piece is revealed through a mask the nozzles actually spray, with drips. Paint persists for the rest of the film.
- **Street:** `scene/Street.tsx`, `StreetExtras.tsx`, `StreetDetail.tsx` (posters, infrastructure, pole, fence, drain, litter, mist, wall wash, neon flanks). **Reveal set:** `scene/RevealSet.tsx`.
- **The Bullet:** one 3D model for every shot (`actors/BulletRear.tsx`) with ignition, headlamp, wheel spin from real speed and named points the camera cuts to.
- **Smoke:** `fx/Smoke.tsx` — instanced puffs from the silencer + a full-screen veil. 2D path: `components/cinematic/Smoke2D.tsx`.
- **Fallbacks:** low-tier devices, reduced motion and WebGL failures get the painted 2D hero with a short intro; reduced motion skips straight to the landing. Returning to `/` within a session lands directly.
- **Sound** is synthesised (`src/lib/audio.ts`: street ambience, spray, can rattle, boom-bap loop, siren, starter, engine, riser, drop), muted by default, and stops when you leave `/`.
- **Build beside dev:** `NEXT_DIST_DIR=.next-build npx next build`.

## Design system

Tokens: `design/tokens.css` (consumed by Tailwind v4 `@theme`), mirrored for canvas/three in
`src/lib/palette.ts`. Typography rule from ref 1: graffiti lettering is artwork only — readable text
is clean heavy sans (Archivo Black) and Inter.
