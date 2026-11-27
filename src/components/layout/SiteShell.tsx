"use client";

/**
 * Persistent shell around every route: graffiti nav, spray cursor, film
 * grain, smooth scrolling. Lives in the root layout so it survives
 * client-side navigation (no reloads between pages).
 */
import { useEffect, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { MotionConfig } from "framer-motion";
import { Nav } from "@/components/ui/Nav";
import { Cursor } from "@/components/ui/Cursor";
import { MusicToggle } from "@/components/ui/MusicToggle";
import { getLenis, initSmoothScroll, ScrollTrigger } from "@/lib/scroll";
import { prefersReducedMotion } from "@/lib/env";

export function SiteShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  useEffect(() => {
    initSmoothScroll(prefersReducedMotion());
  }, []);

  // every route starts at the top; back/forward is handled by the App Router
  useEffect(() => {
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
    else window.scrollTo(0, 0);
    requestAnimationFrame(() => ScrollTrigger.refresh());
  }, [pathname]);

  return (
    <MotionConfig reducedMotion="user">
      <a href="#main" className="type-label sr-only z-[200] bg-acid px-4 py-2 text-asphalt focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Skip to content
      </a>
      <Nav />
      {children}
      <MusicToggle />
      <Cursor />
      <div className="film-grain" aria-hidden="true" />
    </MotionConfig>
  );
}
