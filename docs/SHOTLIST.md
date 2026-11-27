# TECHNOVATE 8.0 — Home Film: Shot List & Direction

One continuous short film in one location, then one reveal. Every shot below is a camera move — no hard cuts. Characters are the established illustrated cast (cut-out puppets: separate body, head and spray-arm layers so they can move, turn and paint). The Bullet is one full 3D model throughout.

## Cast and continuity

| | Who | Look (locked — `src/art/palette.ts`) |
|---|---|---|
| **Boy 1** | the rider | electric-blue bomber with mustard trim, crown tee, black backward cap, aviators, dark cargos, white/blue kicks |
| **Boy 2** | the pillion | mustard bomber over purple TV8 tee, orange bandana, gold chain, olive cargos, black high-tops |
| **The Bullet** | Royal Enfield Classic 350–style, full 3D | parked at the left end of the wall, nose toward the open street (+x). It does not move until both boys reach it. |

The wall keeps every stroke they paint: Boy 1's TECHNOVATE (scene 1), then 2027 and Boy 2's 8.0, crowns and stars (scene 2). The paint is never swapped for a finished image.

## World — foreground / middle / background

- **Background:** aged brick wall running out of frame both ways, ghost layers of old graffiti, faded and torn paste-up posters, paint splashes and drips, meter box, conduit, junction box, overhead wires to a utility pole, distant buildings with lit windows.
- **Middle:** the painting zone under one strong overhead sodium streetlight that pools on the wall, neon tubes (purple / acid) washing the brick, the parked Bullet, paint cans and spray cans at the boys' feet.
- **Foreground:** concrete pavement with slab joints, wet patches that reflect the lamp and later the sirens, a storm drain, paper debris, a kerb, a pole and wires crossing frame on the wide shots.
- **Light:** dark surroundings, one hard key (the streetlight) with real shadows, coloured neon fill, low ground mist and fog.

## The film

### Pre-roll (title card while the street loads)
Black. *Midnight. Naya Raipur.* Fade into scene 1 as soon as the street is ready.

### Scene 1 — the tag (scripted, ~14 s, independent of loading)
1. **Wide establishing**, low across the wet street, pole and wires in the foreground. Fog is thick; only the lamp pool on the wall is lit.
2. **Slow push-in** toward the wall. Boy 1 is already painting.
3. He sprays T-E-C, the paint building stroke by stroke under the nozzle, with particles and drips running down the brick.
4. He **steps back to inspect**, then **shakes the can** (rattle) and steps in again.
5. He paints H-N-O-V-A-T-E, moving sideways along the wall.
6. A final step back. Camera settles medium-wide. A burst of paint mist fills the lens.

### Scene 2 — two boys painting (loops until the visitor scrolls)
Through the mist the full street appears: neon on, fog thinner, the Bullet visible parked at left, Boy 2 at right. Music in.
- Boy 1 (left) paints 2027 big, steps back, shifts weight, glances at Boy 2.
- Boy 2 (right) paints 8.0 in acid, changes cans (acid → orchid), bends to pick a can, steps sideways to add crowns and stars, looks over at Boy 1's work.
- Camera drifts slowly between composed set-ups: wide two-shot → over Boy 2's shoulder → medium two-shot.
- A small *scroll* cue appears.

### Scene 3 — police arrival (on scroll)
1. A distant siren becomes audible; the music ducks. They keep painting for a beat.
2. **Tilt down** to the wet pavement: a faint red/blue reflection grows in the puddle, then on the wall and the cans.
3. **Push in on Boy 2:** he stops spraying, his hand slowly lowers, his head turns to the street.
4. **Pan to the two-shot:** Boy 1 notices, turns; they exchange a worried look.
5. **Extreme close-ups:** a dramatic push on Boy 1's face, then a whip to Boy 2's. Calm turns to panic and the siren swells.

### Scene 4 — run for the bike
1. Boy 2's can drops, clangs and rolls toward the lens. Boy 1 looks to the Bullet.
2. **Low-angle tracking shot on their feet:** sneakers slapping the wet pavement with splashes, the rolling can in the foreground, strobes behind.
3. The camera rises as they reach the bike and climb on.

### Scene 5 — startup
- **A:** close-up — the rider's hand grabs the grip.
- **B:** close-up — the ignition key turns; the speedo needle sweeps; the green neutral lamp lights.
- **C:** close-up — the headlamp catches and blooms.
- **D:** close-up — the rear tyre and shocks as the engine fires. The audio is synced; the shocks settle, the bike judders.
- **E:** side-angle wide — both boys on the Bullet, engine idling, police lights growing behind.

### Scene 6 — the chase
The police van pulls into the street **behind** the bike. Foreground: the Bullet. Middle: wet road and reflections. Background: the van strobing. The Bullet launches; the camera tracks from side-on round to the rear-side as it accelerates, with speed streaks and tyre spray.

### Scene 7 — the silencer
The camera travels along the moving bike to its rear: rear tyre spinning, shocks working, chrome reflections, engine loud. Exhaust starts as a wisp, thickens into layers, and streams back at the lens as the bike pulls away. Then it engulfs the screen.

### Scene 8 — the reveal
The smoke clears slowly onto a new place: the end of the street, a towering wall with the massive mural *WELCOME TO / TECHNOVATE 8.0 / 2027 / IIIT NAYA RAIPUR*, floodlights sweeping. The Bullet idles in front of it, both boys on it looking up. The camera pulls back wide and the music drops in. Then the landing UI appears.

## Audio map (all synthesised, muted until the visitor turns sound on)
Boom-bap loop under scenes 1–2 → ducks under the distant siren → silence under the close-ups → footsteps and can clang → ignition click, speedo whine, starter, engine fire → rev and tyre chirp → engine roar under the silencer → riser → drop at the reveal.

## Status (as built)

Built and checked shot by shot in the browser: scenes 1–8, the scene-2 loop with the scroll trigger, Replay (lands on the scene-2 loop), Skip / Esc, and the 2D fallback.

Known limits:
- **Load:** the title card holds for about 10 s on a desktop dev build while the cast rasterises and the shaders compile. It hasn't been measured on a production build or a real phone.
- **Portrait screens:** wide shots step back, but the street is wider than a phone frame, so Boy 2 is cut off in the scene-2 wide shot. Portrait-specific framing is still to do.
- **Acting is cut-out puppetry:** arms pivot, heads crossfade between drawn angles, bodies bob, bend and step, and the run uses two drawn frames. There is no per-joint skeletal animation.
- **Grip shot:** the hand is a drawn card sliding onto the 3D grip. It reads, but it is the weakest close-up.

## Pre-scroll idle film (as built)

Scene 1 was cut: after the loader, the film opens on scene 2 with TECHNOVATE already on the wall.
Until the first scroll, one GSAP timeline (`startLoop` in `src/cinematic/Stage.tsx`) plays a 40 s loop.

**Camera path:** a half-circle in front of the wall (centre x −1.5, z 0.9, radius 10.2 m, from 155° to 25°). The camera travels it **left → right only**, from the parked Bullet to the far right, at a constant speed. At the end of the arc the picture dips to black for about 0.6 s and the arc restarts on the left, so the camera never moves right to left.

**Shots** are framings taken from the moving arc. The look target, focal length, height and depth of field change per shot; the camera's path does not. Close-ups use long lenses.

| t (s) | Framing | What the boys are doing |
|---|---|---|
| 0.0 | Royal Enfield detail | Boy 1 paints marks, Boy 2 paints 8.0 |
| 4.0 | Wide establishing | Boy 1 paints 2027; Boy 2 swaps cans |
| 9.0 | Boy 1's face (long lens) | Boy 1 steps back and looks over |
| 12.5 | Boy 1's hand and can | Boy 1 sprays the strip |
| 16.5 | Low angle at Boy 1 | Boy 1 bends for a can, shakes it |
| 20.0 | Tracking across TECHNOVATE | both paint |
| 25.0 | Both boys, two-shot | they look at each other |
| 29.0 | Boy 2's hand and can | Boy 2 sprays the stars |
| 33.0 | Boy 2's face (long lens) | Boy 2 looks over |
| 36.5 | Wide | both step back to inspect the wall |

Reduced motion: one slow, steady two-shot, no arc.
First scroll: the arc and the dip stop, brightness, lens and depth of field return to normal, and timeline B (the police story) starts as designed.
Depth of field (`src/cinematic/fx/Focus.tsx`, `@react-three/postprocessing`): focus is always on the camera's look target (the face, hand, lettering or bike being filmed).
Blur strength is set per shot through `rig.dof`: about 0.25 on wides, up to 1 on face and hand close-ups.
The police story runs with `dof` at 0, so it renders sharp as designed.
Off on low-tier devices and with reduced motion.
