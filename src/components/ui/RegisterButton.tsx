"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { site } from "@/data/site";
import { sound } from "@/lib/audio";

/**
 * The one registration CTA used everywhere. Reads site.registrationUrl:
 * when set it links out; while empty it says the link drops soon instead
 * of pointing at a made-up URL.
 */
export function RegisterButton({ size = "md", label = "Register now" }: { size?: "md" | "xl"; label?: string }) {
  const [note, setNote] = useState(false);
  const url = site.registrationUrl;
  const xl = size === "xl";

  const cls = `group relative inline-flex items-center gap-3 border-[5px] border-asphalt bg-acid text-asphalt type-display transition-transform duration-200 ease-[var(--ease-snap)] hover:-translate-y-1 hover:-rotate-1 active:translate-y-0.5 ${
    xl ? "px-8 py-5 text-[clamp(1.6rem,4.5vw,3.2rem)]" : "px-6 py-3.5 text-lg"
  }`;
  const style = {
    boxShadow: `0 0 0 ${xl ? 8 : 5}px #fff, ${xl ? 14 : 9}px ${xl ? 14 : 9}px 0 ${xl ? 8 : 5}px #0b0b0d, var(--glow-acid)`,
    letterSpacing: "-0.01em",
  };

  const content = (
    <>
      {label}
      <svg viewBox="0 0 40 40" className={xl ? "h-10 w-10" : "h-6 w-6"} aria-hidden="true">
        <path d="M6 22 C 14 10, 24 10, 34 18 M24 8 L35 18 L24 28" fill="none" stroke="currentColor" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" className="transition-transform duration-200 group-hover:translate-x-1" />
      </svg>
    </>
  );

  return (
    <span className="relative inline-block">
      {url ? (
        <a href={url} target="_blank" rel="noopener noreferrer" className={cls} style={style} onMouseEnter={() => sound.blip(0.8)} data-cursor="go">
          {content}
        </a>
      ) : (
        <button
          className={cls}
          style={style}
          onMouseEnter={() => sound.blip(0.8)}
          onClick={() => {
            sound.slap(0.4);
            setNote(true);
            window.setTimeout(() => setNote(false), 2800);
          }}
          aria-describedby="reg-note"
          data-cursor="go"
        >
          {content}
        </button>
      )}
      <AnimatePresence>
        {note && (
          <motion.span
            id="reg-note"
            role="status"
            initial={{ opacity: 0, y: 10, rotate: 0, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, rotate: -4, scale: 1 }}
            exit={{ opacity: 0, y: 6 }}
            className="type-marker absolute left-1/2 top-full z-20 mt-5 w-max max-w-[80vw] -translate-x-1/2 border-[3px] border-asphalt bg-orchid px-4 py-2 text-lg text-asphalt shadow-[5px_5px_0_#0b0b0d]"
          >
            Registration link drops soon — stay tuned!
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}
