"use client";

import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useExperience } from "@/store/experience";
import { loadStage } from "@/cinematic/loadStage";
import { site } from "@/data/site";
import { HeroPoster } from "./HeroPoster";
import { PosterScene } from "./PosterScene";
import { RegisterButton } from "@/components/ui/RegisterButton";
import { TagButton } from "@/components/ui/TagButton";

const Stage = lazy(loadStage);

/**
 * SCENE 2 / HERO — the wall. The WebGL stage renders the piece in 3D;
 * the DOM layer adds corner labels (ref 1), CTAs, scroll cue and replay.
 */
export function Hero() {
  const mode = useExperience((s) => s.mode);
  const tier = useExperience((s) => s.tier);
  const fontsReady = useExperience((s) => s.fontsReady);
  const sceneReady = useExperience((s) => s.sceneReady);
  const phase = useExperience((s) => s.phase);
  const replay = useExperience((s) => s.replay);
  const section = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(true);

  // stop rendering the 3D scene when the hero is off screen
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.01 });
    io.observe(section.current!);
    return () => io.disconnect();
  }, []);

  const live = phase === "site";
  const poster = useExperience((s) => s.poster);
  const showPoster = poster || live;
  // once the poster has faded in over the 3D landing, stop rendering the 3D scene behind it
  const [covered, setCovered] = useState(false);
  useEffect(() => {
    if (!showPoster) {
      setCovered(false);
      return;
    }
    const id = window.setTimeout(() => setCovered(true), 1200);
    return () => window.clearTimeout(id);
  }, [showPoster]);

  return (
    <section ref={section} id="home" className="relative h-[100svh] min-h-[520px] overflow-hidden bg-asphalt" aria-label="Technovate 8.0">
      <h1 className="sr-only">
        {site.name} {site.edition} — {site.year} — {site.institute.short}
      </h1>

      <HeroPoster />

      {mode === "3d" && fontsReady && (
        <div className="absolute inset-0 transition-opacity duration-700" style={{ opacity: sceneReady ? 1 : 0 }}>
          <Suspense fallback={null}>
            <Stage tier={tier} active={visible && !covered} />
          </Suspense>
        </div>
      )}

      {/* after the film: the illustrated poster — a boy on an old car spraying TECHNOVATE 8.0 */}
      {/* film end: fades in over the smoke; skip / returning: straight up */}
      <PosterScene show={showPoster} instant={live} />

      {/* vignette + fade into the next section */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_45%,transparent_55%,rgba(0,0,0,0.55))]" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-b from-transparent to-asphalt" />

      <AnimatePresence>
        {live && (
          <motion.div
            key="hero-ui"
            className="pointer-events-none absolute inset-0 z-10"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 0.6, delay: 0.2 } }}
            exit={{ opacity: 0 }}
          >
            {/* corner micro-caps — ref 1 */}
            <div className="type-label absolute right-4 top-[84px] hidden text-right text-dust sm:right-8 sm:block">
              <span className="text-paper">{site.institute.city}</span>
              <br />
              {site.dates ?? "Dates TBA"}
            </div>

            {/* CTAs — bottom centre, between the characters */}
            <motion.div
              className="pointer-events-auto absolute inset-x-0 bottom-[max(2.2rem,5svh)] flex flex-col items-center gap-4"
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1, transition: { delay: 0.45, type: "spring", stiffness: 200, damping: 18 } }}
            >
              <div className="flex flex-wrap items-center justify-center gap-4">
                <RegisterButton size="md" />
                <TagButton href="/events" tone="paper" rotate={-2}>
                  Explore events
                </TagButton>
              </div>
              <button
                onClick={() => replay()}
                className="type-label border-b-2 border-dashed border-dust/50 pb-0.5 text-dust transition-colors hover:border-orchid hover:text-orchid"
              >
                ↻ Replay the film
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
