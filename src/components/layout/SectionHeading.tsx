"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, ScrollTrigger } from "@/lib/scroll";
import { SprayUnderline } from "@/components/graffiti/Doodles";

gsap.registerPlugin(useGSAP, ScrollTrigger);

interface Props {
  index: string;
  eyebrow: string;
  title: string;
  /** a word painted as a graffiti piece beside the title */
  tag?: string;
  tagColor?: string;
  align?: "left" | "center";
  underline?: string;
  id?: string;
}

/**
 * Ref 1 heading rule: clean heavy white type over the chaos, a micro-caps
 * eyebrow, and one graffiti tag as the artwork — never a graffiti font for
 * the readable words. Letters punch up on scroll, underline sprays on.
 */
export function SectionHeading({ index, eyebrow, title, tag, tagColor = "#d96fe0", align = "left", underline = "#b8f03d", id }: Props) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const chars = root.current!.querySelectorAll(".h-char");
      const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: "top 82%", once: true } });
      tl.from(root.current!.querySelector(".h-eyebrow"), { x: -30, opacity: 0, duration: 0.5, ease: "power3.out" })
        .from(chars, { yPercent: 110, rotate: () => gsap.utils.random(-14, 14), opacity: 0, duration: 0.7, stagger: 0.025, ease: "back.out(2)" }, 0.05)
        .fromTo(root.current!.querySelector(".spray-line"), { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.8, ease: "power2.inOut" }, 0.35)
        .from(root.current!.querySelector(".h-tag"), { scale: 0, rotate: -40, opacity: 0, duration: 0.6, ease: "back.out(2.4)" }, 0.45);
    },
    { scope: root },
  );

  const words = title.split(" ");
  return (
    <div ref={root} className={`relative ${align === "center" ? "text-center" : ""}`}>
      <p className={`h-eyebrow type-label mb-4 flex items-center gap-3 text-acid ${align === "center" ? "justify-center" : ""}`}>
        <span className="border-2 border-acid px-1.5 py-0.5">{index}</span>
        <span className="text-dust">{eyebrow}</span>
      </p>
      <h2 id={id} className="type-display relative inline-block" style={{ fontSize: "var(--text-4xl)" }}>
        <span className="sr-only">{title}</span>
        <span aria-hidden="true">
          {words.map((w, wi) => (
            <span key={wi} className="inline-block overflow-hidden whitespace-nowrap pb-[0.06em] align-bottom">
              {[...w].map((ch, ci) => (
                <span key={ci} className="h-char inline-block">
                  {ch}
                </span>
              ))}
              {wi < words.length - 1 && <span className="inline-block">&nbsp;</span>}
            </span>
          ))}
        </span>
        <SprayUnderline className="absolute -bottom-3 left-0 h-5 w-full" color={underline} />
        {tag && (
          <span
            aria-hidden="true"
            className="h-tag type-piece absolute -right-4 -top-8 select-none text-[0.42em] sm:-right-16"
            style={{ color: tagColor, transform: "rotate(-10deg)" }}
          >
            {tag}
          </span>
        )}
      </h2>
    </div>
  );
}
