"use client";

import { useGSAP } from "@gsap/react";
import type { RefObject } from "react";
import { gsap, ScrollTrigger } from "@/lib/scroll";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/**
 * Section motion in one place:
 *  [data-reveal]        → slaps onto the wall (rise + slight random rotation) when scrolled into view
 *  [data-speed="0.2"]   → scroll parallax (positive = slower than scroll)
 *  [data-spin]          → slow scroll-linked rotation
 * Everything is skipped under prefers-reduced-motion.
 */
export function useReveal(scope: RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      if (!scope.current) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const q = gsap.utils.selector(scope);

      const items = q("[data-reveal]");
      gsap.set(items, { autoAlpha: 0, y: 50, rotate: () => gsap.utils.random(-5, 5) });
      ScrollTrigger.batch(items, {
        start: "top 88%",
        once: true,
        onEnter: (batch) =>
          gsap.to(batch, {
            autoAlpha: 1,
            y: 0,
            rotate: (_i: number, el: Element) => Number((el as HTMLElement).dataset.rot ?? 0),
            duration: 0.8,
            ease: "back.out(1.6)",
            stagger: 0.07,
            overwrite: true,
          }),
      });

      q("[data-speed]").forEach((el) => {
        const speed = Number((el as HTMLElement).dataset.speed);
        gsap.to(el, {
          yPercent: -speed * 100,
          ease: "none",
          scrollTrigger: { trigger: scope.current, start: "top bottom", end: "bottom top", scrub: true },
        });
      });

      q("[data-spin]").forEach((el) => {
        gsap.to(el, {
          rotate: Number((el as HTMLElement).dataset.spin),
          ease: "none",
          scrollTrigger: { trigger: scope.current, start: "top bottom", end: "bottom top", scrub: true },
        });
      });
    },
    { scope },
  );
}
