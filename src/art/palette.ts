/**
 * Colour sheet for the illustrated cast — the single source of truth for
 * how each character looks in every scene (loader, hero, chase).
 * Blue and yellow jackets, graphic tees, baggy cargos, per the character brief.
 */
import type { HeadStyle } from "./faces";

export const PAL = {
  paper: "#f4f2ec",
  bike: {
    paint: "#0d0d12",
    rubber: "#141417",
    pinstripe: "#b8f03d",
  },
  /** Rider — electric-blue bomber, mustard trim, backward cap, aviators. */
  rider: {
    skin: "#a8704a",
    skinShade: "#6f4327",
    jacket: "#2f6bf0",
    jacketShade: "#1b3f9e",
    trim: "#f0b429",
    tee: "#f4f2ec",
    teeShade: "#c9c4d6",
    pants: "#2a2d36",
    pantsShade: "#16171c",
    shoe: "#f4f2ec",
    shoePanel: "#2f6bf0",
    head: {
      skin: "#a8704a",
      skinShade: "#6f4327",
      lip: "#7a4234",
      iris: "#3b2416",
      hair: "#16100c",
      wear: "cap-back",
      wearColor: "#16171c",
      wearTrim: "#f0b429",
      shades: true,
      rimL: "#9d7bff",
      rimR: "#b8f03d",
    } satisfies HeadStyle,
  },
  /** Pillion — fair-skinned; mustard bomber over a purple TV8 tee, orange bandana, gold chain. */
  pillion: {
    skin: "#eac5a7",
    skinShade: "#c08b6c",
    jacket: "#f0b429",
    jacketShade: "#b7801a",
    trim: "#16171c",
    tee: "#6b3fe0",
    teeShade: "#4a2585",
    pants: "#2f3326",
    pantsShade: "#1a1d15",
    shoe: "#16171c",
    shoeSole: "#f4f2ec",
    head: {
      skin: "#eac5a7",
      skinShade: "#c08b6c",
      lip: "#c47b72",
      iris: "#5e4127",
      hair: "#2b1c12",
      wear: "bandana",
      wearColor: "#ff6a1a",
      wearTrim: "#f4f2ec",
      rimL: "#9d7bff",
      rimR: "#b8f03d",
    } satisfies HeadStyle,
  },
  /** Writer — mustard 08 jersey, orchid backward cap, black cargos, purple kicks. */
  writer: {
    skin: "#9a6440",
    skinShade: "#64391f",
    jersey: "#f2c230",
    jerseyShade: "#c08f16",
    trim: "#b8f03d",
    pants: "#24262c",
    pantsShade: "#121317",
    shoe: "#5b3fe0",
    shoeShade: "#3d2a9a",
    can: "#b8f03d",
    head: {
      skin: "#9a6440",
      skinShade: "#64391f",
      hair: "#1a120d",
      wear: "cap-back",
      wearColor: "#d96fe0",
      wearTrim: "#f4f2ec",
      rimL: "#9d7bff",
      rimR: "#b8f03d",
    } satisfies HeadStyle,
  },
} as const;
