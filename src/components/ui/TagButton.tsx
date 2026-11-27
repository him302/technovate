"use client";

import { forwardRef, type ReactNode } from "react";
import Link from "next/link";
import { sound } from "@/lib/audio";
import type { Tone } from "@/data/events";

export const toneBg: Record<Tone, string> = {
  acid: "bg-acid text-asphalt",
  orchid: "bg-orchid text-asphalt",
  violet: "bg-violet text-white",
  hazard: "bg-hazard text-asphalt",
  paper: "bg-paper text-asphalt",
};

export const toneHex: Record<Tone, string> = {
  acid: "#b8f03d",
  orchid: "#d96fe0",
  violet: "#5b3fe0",
  hazard: "#f2c230",
  paper: "#f4f2ec",
};

interface Props {
  children: ReactNode;
  onClick?: () => void;
  href?: string;
  external?: boolean;
  tone?: Tone;
  rotate?: number;
  size?: "sm" | "md" | "lg";
  className?: string;
  ariaLabel?: string;
}

/** Sticker button: keyline, white sticker ring, hard shadow, tilt on hover. */
export const TagButton = forwardRef<HTMLButtonElement & HTMLAnchorElement, Props>(function TagButton(
  { children, onClick, href, external, tone = "acid", rotate = 0, size = "md", className = "", ariaLabel },
  ref,
) {
  const pad = size === "sm" ? "px-3 py-2 text-[0.7rem]" : size === "lg" ? "px-7 py-4 text-base" : "px-5 py-3 text-xs";
  const cls = `type-label group relative inline-flex items-center gap-2 sticker-edge ${toneBg[tone]} ${pad} transition-[transform] duration-200 ease-[var(--ease-snap)] hover:-translate-y-1 hover:scale-[1.04] active:translate-y-0 active:scale-95 ${className}`;
  const style = { transform: `rotate(${rotate}deg)` };
  const inner = (
    <>
      <span className="relative z-10">{children}</span>
      <span aria-hidden="true" className="relative z-10 inline-block transition-transform duration-200 group-hover:translate-x-1">
        →
      </span>
    </>
  );
  const enter = () => sound.blip(1);
  // internal routes go through next/link: client-side navigation, no reload
  if (href && href.startsWith("/") && !external)
    return (
      <Link href={href} className={cls} style={style} onMouseEnter={enter} onClick={onClick} aria-label={ariaLabel} data-cursor="go">
        {inner}
      </Link>
    );
  if (href)
    return (
      <a
        ref={ref}
        href={href}
        target={external ? "_blank" : undefined}
        rel={external ? "noopener noreferrer" : undefined}
        className={cls}
        style={style}
        onMouseEnter={enter}
        onClick={onClick}
        aria-label={ariaLabel}
        data-cursor="go"
      >
        {inner}
      </a>
    );
  return (
    <button ref={ref} onClick={onClick} className={cls} style={style} onMouseEnter={enter} aria-label={ariaLabel} data-cursor="go">
      {inner}
    </button>
  );
});
