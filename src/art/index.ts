/**
 * Catalogue of every illustration. Each entry returns an SVG string.
 * Final commissioned art can replace any entry (e.g. with an <image> of a
 * PNG) without touching the scene code.
 */
import { crewSvg } from "./crew";
import { pillionStandSvg, writerBackSvg, writerRunSvg } from "./standing";
import { riderBackSvg } from "./riderBack";
import { armSvg, bodyBackSvg, bodyFrontSvg, bustSvg, handSvg, headBackSvg, headFrontSvg, headTurnSvg, ridersBackSvg, ridersSideLeftSvg, ridersSideSvg, runSvg, welcomeStripSvg } from "./puppets";

export const ART = {
  crewParked: () => crewSvg("parked"),
  crewAlert: () => crewSvg("alert"),
  crewRiding: () => crewSvg("riding"),
  pillionLean: () => pillionStandSvg("grin"),
  pillionAlert: () => pillionStandSvg("shout"),
  writerSpray: () => writerBackSvg(),
  writerRun: () => writerRunSvg(),
  riderBack: () => riderBackSvg(),

  // puppet layers — rider (Boy 1)
  r_bodyBack: () => bodyBackSvg("rider"),
  r_bodyFront: () => bodyFrontSvg("rider"),
  r_armOrchid: () => armSvg("rider", "#d96fe0"),
  r_armPaper: () => armSvg("rider", "#f4f2ec"),
  r_headBack: () => headBackSvg("rider"),
  r_headTurn: () => headTurnSvg("rider", "cool"),
  r_headTurnWorried: () => headTurnSvg("rider", "shout"),
  r_headFront: () => headFrontSvg("rider", "cool"),
  r_headFrontPanic: () => headFrontSvg("rider", "shout"),
  // blink frames (the puppet swaps these in for ~0.12 s); the rider's front heads wear shades
  r_headTurnBlink: () => headTurnSvg("rider", "cool", true),
  r_headTurnWorriedBlink: () => headTurnSvg("rider", "shout", true),
  // puppet layers — pillion (Boy 2)
  p_bodyBack: () => bodyBackSvg("pillion"),
  p_bodyFront: () => bodyFrontSvg("pillion"),
  p_armAcid: () => armSvg("pillion", "#b8f03d"),
  p_armOrchid: () => armSvg("pillion", "#d96fe0"),
  p_headBack: () => headBackSvg("pillion"),
  p_headTurn: () => headTurnSvg("pillion", "grin"),
  p_headTurnWorried: () => headTurnSvg("pillion", "shout"),
  p_headFront: () => headFrontSvg("pillion", "grin"),
  p_headFrontPanic: () => headFrontSvg("pillion", "shout"),
  p_headTurnBlink: () => headTurnSvg("pillion", "grin", true),
  p_headTurnWorriedBlink: () => headTurnSvg("pillion", "shout", true),
  p_headFrontBlink: () => headFrontSvg("pillion", "grin", 0, true),
  p_headFrontPanicBlink: () => headFrontSvg("pillion", "shout", 0, true),
  // close-ups, runs, riding, inserts
  r_bustCalm: () => bustSvg("rider", "cool"),
  r_bustPanic: () => bustSvg("rider", "shout"),
  p_bustCalm: () => bustSvg("pillion", "grin"),
  p_bustPanic: () => bustSvg("pillion", "shout", 0.6),
  r_run0: () => runSvg("rider", 0),
  r_run1: () => runSvg("rider", 1),
  p_run0: () => runSvg("pillion", 0),
  p_run1: () => runSvg("pillion", 1),
  r_run2: () => runSvg("rider", 2),
  p_run2: () => runSvg("pillion", 2),
  ridersSide: () => ridersSideSvg(),
  ridersSideL: () => ridersSideLeftSvg(),
  ridersBack: () => ridersBackSvg(),
  handOpen: () => handSvg("open"),
  handGrip: () => handSvg("grip"),
  welcome: () => welcomeStripSvg(),
} as const;

export type ArtName = keyof typeof ART;
