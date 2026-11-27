"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { isActive, nav, site } from "@/data/site";
import { useExperience } from "@/store/experience";
import { sound } from "@/lib/audio";
import { HandArrow } from "@/components/graffiti/Doodles";

const tilts = [-3, 2, -2, 3, -1, 2, -3, 1];
const hoverColors = ["#b8f03d", "#d96fe0", "#f2c230", "#b8f03d", "#d96fe0", "#5b3fe0", "#f2c230", "#b8f03d"];

/**
 * Sticker nav — every item is a real route (next/link, client-side, no reload).
 * Hover tilts the sticker and drops a hand-drawn arrow; the active page is a
 * paper sticker with an orchid paint dot. On the home page it stays hidden
 * until the cinematic hands over.
 */
export function Nav() {
  const pathname = usePathname();
  const phase = useExperience((s) => s.phase);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const onHome = pathname === "/";
  const show = !onHome || phase === "site";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  // close the mobile menu whenever the route changes
  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    document.body.classList.toggle("menu-open", open);
  }, [open]);

  return (
    <>
      <motion.header
        className="fixed inset-x-0 top-0 z-50"
        initial={false}
        animate={{ y: show ? 0 : -120, opacity: show ? 1 : 0 }}
        transition={{ type: "spring", stiffness: 160, damping: 22 }}
      >
        <div
          className={`mx-auto flex items-center justify-between gap-4 px-4 py-3 transition-colors duration-300 sm:px-6 ${
            scrolled && !onHome ? "bg-asphalt/90" : "bg-transparent"
          }`}
          style={{ borderBottom: scrolled && !onHome ? "3px solid #0b0b0d" : "3px solid transparent" }}
        >
          <Link href="/" className="group flex items-baseline gap-1.5" aria-label="Technovate 8.0 — home" data-cursor="go" onClick={() => sound.blip(1.3)}>
            <span className="type-piece text-[1.7rem] leading-none transition-transform group-hover:-rotate-3" style={{ WebkitTextStroke: "0.07em #0b0b0d" }}>
              TECHNOVATE
            </span>
            <span className="type-display text-lg text-acid" style={{ textShadow: "2px 2px 0 #0b0b0d" }}>
              8.0
            </span>
          </Link>

          <nav aria-label="Primary" className="hidden xl:block">
            <ul className="flex items-center gap-1.5">
              {nav.map((n, i) => {
                const active = isActive(pathname, n.href);
                return (
                  <li key={n.href} className="relative">
                    <Link
                      href={n.href}
                      onMouseEnter={() => sound.blip(1 + i * 0.05)}
                      onClick={() => sound.blip(1.3)}
                      aria-current={active ? "page" : undefined}
                      data-cursor="go"
                      className={`nav-sticker type-label group relative block border-[3px] border-asphalt px-3 py-2 transition-[transform,background-color,color] duration-200 ease-[var(--ease-snap)] ${
                        active ? "bg-paper text-asphalt" : "bg-tar text-paper hover:text-asphalt"
                      }`}
                      style={{
                        ["--tilt" as string]: `${tilts[i]}deg`,
                        ["--hc" as string]: hoverColors[i],
                        boxShadow: active ? "4px 4px 0 #b8f03d" : "3px 3px 0 #0b0b0d",
                        rotate: active ? `${tilts[i] / 2}deg` : undefined,
                      }}
                    >
                      {n.label}
                      {active && <motion.span layoutId="nav-dot" className="absolute -right-1.5 -top-1.5 h-3 w-3 rounded-full border-2 border-asphalt bg-orchid" />}
                      <HandArrow className="nav-arrow pointer-events-none absolute -bottom-7 left-1/2 h-7 w-7 -translate-x-1/2 rotate-[200deg] text-acid" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setOpen((v) => !v)}
              className="type-label sticker-edge bg-orchid px-4 py-2.5 text-asphalt xl:hidden"
              aria-expanded={open}
              aria-controls="mobile-menu"
              data-cursor="go"
            >
              {open ? "Close ✕" : "Menu ☰"}
            </button>
          </div>
        </div>
        <style>{`
          .nav-sticker:hover { transform: rotate(var(--tilt)) translateY(-3px) scale(1.06); background-color: var(--hc); color: #0b0b0d; }
          .nav-arrow { opacity: 0; transform: translate(-50%, -6px) rotate(200deg); transition: opacity .2s, transform .25s var(--ease-snap); }
          .nav-sticker:hover .nav-arrow { opacity: 1; transform: translate(-50%, 0) rotate(200deg); }
          body.menu-open { overflow: hidden; }
        `}</style>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            className="tex-concrete tex-grain fixed inset-0 z-[45] overflow-y-auto px-6 pb-10 pt-24"
            initial={{ clipPath: "circle(0% at 92% 4%)" }}
            animate={{ clipPath: "circle(150% at 92% 4%)" }}
            exit={{ clipPath: "circle(0% at 92% 4%)" }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          >
            <nav aria-label="Mobile">
              <ul className="flex flex-col items-start gap-4">
                {nav.map((n, i) => {
                  const active = isActive(pathname, n.href);
                  return (
                    <motion.li
                      key={n.href}
                      initial={{ x: -60, opacity: 0, rotate: 0 }}
                      animate={{ x: 0, opacity: 1, rotate: tilts[i], transition: { delay: 0.12 + i * 0.05, type: "spring", stiffness: 260, damping: 18 } }}
                    >
                      <Link
                        href={n.href}
                        aria-current={active ? "page" : undefined}
                        onClick={() => sound.blip(1.3)}
                        className="type-display flex items-baseline gap-3 border-[4px] border-asphalt px-4 py-2 text-[clamp(2rem,9vw,3.4rem)] shadow-[6px_6px_0_#0b0b0d]"
                        style={{ background: active ? hoverColors[i] : "#f4f2ec", color: "#0b0b0d" }}
                      >
                        <span className="type-label opacity-60">{n.index}</span>
                        {n.label}
                      </Link>
                    </motion.li>
                  );
                })}
              </ul>
            </nav>
            <div className="mt-10 flex items-center gap-4">
              <span className="type-label text-dust">
                {site.institute.short} · {site.year}
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
