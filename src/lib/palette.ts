/**
 * JS mirror of design/tokens.css for canvas and three.js code.
 * Keep the two in sync — CSS is the source of truth.
 */
export const C = {
  asphalt: "#0b0b0d",
  tar: "#15161a",
  concrete: "#2a2b2e",
  concreteLit: "#5a5c61",
  dust: "#9a9ca3",
  paper: "#f4f2ec",
  white: "#ffffff",
  acid: "#b8f03d",
  acidDeep: "#8fbf24",
  orchid: "#d96fe0",
  orchidPale: "#e9a8ee",
  magenta: "#c44fd4",
  violet: "#5b3fe0",
  violetDeep: "#4a2585",
  brick: "#d46a2a",
  hazard: "#f2c230",
  headlight: "#ffc764",
  strobe: "#4a9be8",
  siren: "#ff2a3d",
} as const;

/** Fill recipes for graffiti pieces (creative direction §4.2, ref 2). */
export interface PiecePalette {
  stops: [number, string][];
  extrude: string;
  extrudeEdge: string;
  drip: string;
  speckle: string;
}

export const PIECE: Record<"orchid" | "acid" | "paper" | "violet" | "poison", PiecePalette> = {
  /** toxic-green wildstyle (loader title): pale lime face fading to deep green */
  poison: {
    stops: [
      [0, "#f1ffc4"],
      [0.2, "#c8ff5c"],
      [0.5, "#7cf23a"],
      [0.78, "#2fc52e"],
      [1, "#0f7d28"],
    ],
    extrude: "#13612a",
    extrudeEdge: "#06300f",
    drip: "#5fe03a",
    speckle: "#eaffc0",
  },
  orchid: {
    stops: [
      [0, "#fbe3fc"],
      [0.18, C.orchidPale],
      [0.5, C.orchid],
      [0.78, C.magenta],
      [1, "#7a2fc0"],
    ],
    extrude: C.violetDeep,
    extrudeEdge: "#2c1356",
    drip: C.magenta,
    speckle: "#ffffff",
  },
  acid: {
    stops: [
      [0, "#f3ffc9"],
      [0.22, "#d8ff7a"],
      [0.55, C.acid],
      [1, "#6e9e14"],
    ],
    extrude: "#2f4a06",
    extrudeEdge: "#1b2b03",
    drip: C.acidDeep,
    speckle: "#f6ffd9",
  },
  paper: {
    stops: [
      [0, "#ffffff"],
      [0.6, C.paper],
      [1, "#c9c4d6"],
    ],
    extrude: C.violet,
    extrudeEdge: C.violetDeep,
    drip: C.orchid,
    speckle: "#d0c8e8",
  },
  violet: {
    stops: [
      [0, "#c9bcff"],
      [0.3, "#8a74ff"],
      [0.7, C.violet],
      [1, "#2d1a8a"],
    ],
    extrude: "#1d0f4d",
    extrudeEdge: "#0d0626",
    drip: C.violet,
    speckle: "#e5dcff",
  },
};

/** Small seeded PRNG so procedural art is identical on server and client. */
export function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return ((s >>> 0) % 1_000_000) / 1_000_000;
  };
}
