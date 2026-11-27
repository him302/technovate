"use client";

import { create } from "zustand";

/**
 * The only bridge between the cinematic and the site.
 * cinematic/* writes phase + overlay cues; sections/* read phase.
 */

export type Phase = "loading" | "intro" | "site";
export type RenderMode = "pending" | "3d" | "2d";
export type Tier = "low" | "mid" | "high";
export type Sfx = null | "stop" | "dug";

interface ExperienceState {
  phase: Phase;
  mode: RenderMode;
  tier: Tier;
  reducedMotion: boolean;
  sceneReady: boolean;
  /** a genuine WebGL failure happened this session — stay on the 2D path */
  glFailed: boolean;
  fontsReady: boolean;
  soundOn: boolean;
  /** music on/off, separate from the sound effects */
  musicOn: boolean;

  /** overlay cues fired by the director */
  sfx: Sfx;
  strobe: boolean;
  speed: number; // 0..1 speed-line + blur intensity
  wipe: number; // increment to fire a paint-splat wipe
  smoke: number; // increment to fire the 2D exhaust-smoke transition
  replayToken: number; // increment to replay the chase
  skipToken: number; // increment to skip the intro
  /** scene 2 is looping and waiting for the visitor to scroll */
  awaitScroll: boolean;
  /** the illustrated home-page poster is up (set when the film's smoke fills the lens) */
  poster: boolean;
  advanceToken: number;

  setPhase: (p: Phase) => void;
  setMode: (m: RenderMode) => void;
  setEnv: (e: { tier: Tier; reducedMotion: boolean }) => void;
  setSceneReady: (v: boolean) => void;
  failGL: () => void;
  setFontsReady: (v: boolean) => void;
  setSoundOn: (v: boolean) => void;
  setMusicOn: (v: boolean) => void;
  cue: (c: Partial<Pick<ExperienceState, "sfx" | "strobe" | "speed">>) => void;
  fireWipe: () => void;
  fireSmoke: () => void;
  replay: () => void;
  skip: () => void;
  setAwaitScroll: (v: boolean) => void;
  setPoster: (v: boolean) => void;
  advance: () => void;
}

export const useExperience = create<ExperienceState>((set) => ({
  phase: "loading",
  mode: "pending",
  tier: "mid",
  reducedMotion: false,
  sceneReady: false,
  glFailed: false,
  fontsReady: false,
  soundOn: false,
  musicOn: true,

  sfx: null,
  strobe: false,
  speed: 0,
  wipe: 0,
  smoke: 0,
  replayToken: 0,
  skipToken: 0,
  awaitScroll: false,
  poster: false,
  advanceToken: 0,

  setPhase: (phase) => set({ phase }),
  setMode: (mode) => set({ mode }),
  setEnv: ({ tier, reducedMotion }) => set({ tier, reducedMotion }),
  setSceneReady: (sceneReady) => set({ sceneReady }),
  failGL: () => set({ glFailed: true, mode: "2d" }),
  setFontsReady: (fontsReady) => set({ fontsReady }),
  setSoundOn: (soundOn) => set({ soundOn }),
  setMusicOn: (musicOn) => set({ musicOn }),
  cue: (c) => set(c),
  fireWipe: () => set((s) => ({ wipe: s.wipe + 1 })),
  fireSmoke: () => set((s) => ({ smoke: s.smoke + 1 })),
  replay: () => set((s) => ({ replayToken: s.replayToken + 1, phase: "intro" })),
  skip: () => set((s) => ({ skipToken: s.skipToken + 1, awaitScroll: false })),
  setAwaitScroll: (awaitScroll) => set({ awaitScroll }),
  setPoster: (poster) => set({ poster }),
  advance: () => set((s) => (s.awaitScroll ? { advanceToken: s.advanceToken + 1, awaitScroll: false } : {})),
}));
