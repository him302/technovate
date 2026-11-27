"use client";

/**
 * ORCHESTRATOR
 * loading → intro → site. Detects the device, drives the loader's progress
 * from real work (fonts, the 3D chunk, the first rendered frame), locks
 * scrolling during the film, and runs the lightweight 2D intro when WebGL
 * is unavailable or too expensive.
 */
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { gsap } from "gsap";
import { useExperience } from "@/store/experience";
import { detectTier, prefersReducedMotion, writeSkip } from "@/lib/env";
import { ensureFonts } from "@/lib/graffiti/painter";
import { fonts } from "@/lib/graffiti/compositions";
import { loadStage } from "@/cinematic/loadStage";
import { lockScroll } from "@/lib/scroll";
import { sound } from "@/lib/audio";
import { Overlay } from "./Overlay";
import { SprayLoader } from "./SprayLoader";
import { loadLog } from "@/lib/loadLog";

/** Set once the loader has run in this session; returning to / skips straight to the landing. */
let booted = false;

export function ExperienceProvider({ children }: { children: ReactNode }) {
  const phase = useExperience((s) => s.phase);
  const mode = useExperience((s) => s.mode);
  const fontsReady = useExperience((s) => s.fontsReady);
  const replayToken = useExperience((s) => s.replayToken);
  const skipToken = useExperience((s) => s.skipToken);
  const [showLoader, setShowLoader] = useState(() => !booted);
  const [exiting, setExiting] = useState(false);

  const target = useRef(0);
  const shown = useRef(0);
  const start = useRef(0);
  const minDur = useRef(2600);
  const quickExit = useRef(false);

  const getProgress = useCallback(() => shown.current, []);

  // 1 — environment + loading work
  useEffect(() => {
    start.current = performance.now();
    if (process.env.NODE_ENV !== "production") (window as unknown as { __tv8: typeof useExperience }).__tv8 = useExperience;
    const reduced = prefersReducedMotion();
    const tier = detectTier();
    // the film plays first on every visit: a skip is never remembered, and any skip saved by an
    // older version of the site is cleared so returning visitors see the film again
    writeSkip(false);
    const st = useExperience.getState();
    st.setEnv({ tier, reducedMotion: reduced });
    const use3d = tier !== "low" && !reduced;
    // re-decide on every visit; only a genuine WebGL failure keeps the session on 2D
    st.setMode(use3d && !st.glFailed ? "3d" : "2d");
    st.setSceneReady(false); // a fresh canvas mounts on every visit to /
    quickExit.current = reduced;
    if (quickExit.current) minDur.current = 900;
    // back on / within the session: no loader, straight to the landing
    if (booted) st.setPhase("site");
    else st.setPhase("loading");

    // the home page is one cinematic screen — it never scrolls
    lockScroll(true);

    let cancelled = false;
    (async () => {
      const f = fonts();
      await ensureFonts([f.piece, f.display, f.sfx, f.wild, f.marker]);
      if (cancelled) return;
      loadLog("fonts");
      target.current = Math.max(target.current, 0.35);
      useExperience.getState().setFontsReady(true);
      if (use3d) {
        try {
          const stage = await loadStage();
          loadLog("stage chunk");
          if (!cancelled) target.current = Math.max(target.current, 0.6);
          await stage.preloadArt(tier);
          loadLog("art preloaded");
          if (!cancelled) target.current = Math.max(target.current, 0.85);
        } catch {
          useExperience.getState().setMode("2d");
          target.current = 1;
        }
      } else {
        target.current = 1;
      }
    })();

    // never hold anyone hostage: fall back to 2D if the scene stalls.
    // Only visible time counts — a page opened in a background tab shouldn't be judged.
    let visibleMs = 0;
    const bail = window.setInterval(() => {
      if (document.visibilityState !== "visible") return;
      visibleMs += 250;
      if (visibleMs < 20000) return;
      window.clearInterval(bail);
      if (!useExperience.getState().sceneReady && useExperience.getState().mode === "3d") {
        useExperience.getState().setMode("2d"); // too slow this visit, not a failure
      }
      target.current = 1;
    }, 250);

    return () => {
      cancelled = true;
      window.clearInterval(bail);
      // leaving /: silence the street, release scrolling for the inner pages
      sound.stopAll();
      lockScroll(false);
      useExperience.getState().cue({ strobe: false, speed: 0, sfx: null });
    };
  }, []);

  // scene ready / mode change → finish
  useEffect(
    () =>
      useExperience.subscribe((s) => {
        if (s.sceneReady || s.mode === "2d") target.current = 1;
      }),
    [],
  );

  // 2 — smooth displayed progress, capped by a short minimum duration
  useEffect(() => {
    if (!showLoader) return;
    let raf = 0;
    let last = performance.now();
    const tick = () => {
      const now = performance.now();
      const dt = Math.min(0.25, (now - last) / 1000);
      last = now;
      const elapsed = now - start.current;
      const cap = Math.min(1, elapsed / minDur.current);
      const goal = Math.min(target.current, cap);
      // time-based easing so slow frames don't stall the bar
      // while shaders compile (no measurable progress) keep the spray creeping toward 97%
      if (target.current >= 0.85 && target.current < 0.97) target.current = Math.min(0.97, target.current + dt * 0.014);
      shown.current += (goal - shown.current) * (1 - Math.exp(-dt * 7));
      if (goal >= 1 && shown.current > 0.995) shown.current = 1;
      if (shown.current >= 1 && !exiting) {
        setExiting(true);
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [showLoader, exiting]);

  const onLoaderExited = useCallback(() => {
    booted = true;
    setShowLoader(false);
    useExperience.getState().setPhase(quickExit.current ? "site" : "intro");
  }, []);

  const onLoaderSkip = useCallback(() => {
    quickExit.current = true;
    target.current = 1;
    shown.current = 1;
    setExiting(true);
  }, []);

  // 3 — ambience once the landing is live
  useEffect(() => {
    if (phase === "site") sound.want("ambience", true);
    // music from the moment the home page begins (after the loader), every mode
    if (phase === "intro" || phase === "site") sound.want("music", true);
  }, [phase]);

  // 4 — music starts by itself once loading is done. Browsers only allow audio
  // after the visitor has interacted with the page, so if this first attempt is
  // held back, the visitor's first click / tap / key press starts it.
  const autoStarted = useRef(false);
  useEffect(() => {
    if (autoStarted.current || (phase !== "intro" && phase !== "site")) return;
    autoStarted.current = true;
    const st = useExperience.getState();
    if (!st.soundOn) {
      st.setSoundOn(true);
      void sound.setEnabled(true);
    }
    const unlock = () => {
      if (useExperience.getState().soundOn) sound.unlock();
      off();
    };
    const evs = ["pointerdown", "keydown", "touchend"] as const;
    const off = () => evs.forEach((e) => window.removeEventListener(e, unlock, true));
    evs.forEach((e) => window.addEventListener(e, unlock, true));
    return off;
  }, [phase]);

  // never strand anyone in a locked intro: if the 3D scene still isn't up after
  // 4 s of visible time, play the 2D intro instead
  useEffect(() => {
    if (phase !== "intro" || mode !== "3d") return;
    let visibleMs = 0;
    const id = window.setInterval(() => {
      if (document.visibilityState !== "visible") return;
      visibleMs += 250;
      if (visibleMs < 4000) return;
      window.clearInterval(id);
      const s = useExperience.getState();
      if (s.phase === "intro" && !s.sceneReady) s.setMode("2d");
    }, 250);
    return () => window.clearInterval(id);
  }, [phase, mode]);

  // 4 — the 2D intro (no WebGL / low tier): siren, STOP!, speed, wipe
  const tl2d = useRef<gsap.core.Timeline | null>(null);
  useEffect(() => {
    if (phase !== "intro" || mode !== "2d") return;
    const cue = useExperience.getState().cue;
    const t = gsap.timeline();
    t.call(() => sound.want("ambience", true), [], 0)
      .call(() => {
        cue({ strobe: true });
        sound.want("siren", true);
      }, [], 0.6)
      .call(() => cue({ sfx: "stop" }), [], 1.1)
      .call(() => {
        cue({ sfx: null, speed: 0.6 });
        sound.whoosh(0.45);
      }, [], 2.4)
      .call(() => cue({ speed: 1 }), [], 2.9)
      .call(() => {
        // the Bullet fires up off-screen and the street vanishes in exhaust smoke
        sound.clunk();
        sound.want("engine", true);
        sound.rev(90, 1.2);
        useExperience.getState().fireSmoke();
      }, [], 3.0)
      .call(() => {
        cue({ strobe: false, speed: 0 });
        sound.want("siren", false);
        sound.want("engine", false);
      }, [], 4.4)
      .call(() => useExperience.getState().setPhase("site"), [], 4.6);
    tl2d.current = t;
    return () => {
      t.kill();
    };
  }, [phase, mode, replayToken]);

  useEffect(() => {
    if (skipToken === 0 || mode !== "2d") return;
    tl2d.current?.kill();
    useExperience.getState().cue({ strobe: false, speed: 0, sfx: null });
    sound.want("siren", false);
    useExperience.getState().setPhase("site");
  }, [skipToken, mode]);

  return (
    <>
      {children}
      <Overlay />
      {showLoader && (
        <SprayLoader getProgress={getProgress} fontsReady={fontsReady} exiting={exiting} onExited={onLoaderExited} onSkip={onLoaderSkip} />
      )}
    </>
  );
}
