"use client";

import { useRef } from "react";
import { sponsorTiers } from "@/data/content";
import { site } from "@/data/site";
import { useReveal } from "@/hooks/useReveal";
import { SectionHeading } from "@/components/layout/SectionHeading";
import { ScribbleField, Tape, TornEdge } from "@/components/graffiti/Doodles";
import { TagButton, toneHex } from "@/components/ui/TagButton";

const sizes = {
  xl: "col-span-full h-56 sm:h-64",
  lg: "h-44 sm:h-48",
  md: "h-36",
  sm: "h-28",
};
const cols = { xl: "", lg: "sm:grid-cols-2", md: "grid-cols-2 lg:grid-cols-4", sm: "grid-cols-2 sm:grid-cols-3 lg:grid-cols-6" };

/**
 * Paste-up sponsor wall. Every slot is an explicit placeholder — no sponsor
 * names or logos are invented. Replace the slots in data/content.ts.
 */
export function Sponsors() {
  const root = useRef<HTMLElement>(null);
  useReveal(root);

  return (
    <section ref={root} id="sponsors" aria-labelledby="sponsors-title" className="tex-concrete tex-grain relative overflow-hidden pb-32 pt-32">
      <TornEdge className="absolute inset-x-0 top-0 z-[2] h-10 w-full" color="#0b0b0d" />
      <div data-speed="0.3" className="absolute inset-0">
        <ScribbleField seed={55} count={18} opacity={0.3} />
      </div>

      <div className="relative z-[3] mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading id="sponsors-title" index="05" eyebrow="The backers" title="Wall of fame." tag="PASTE UP" tagColor="#d96fe0" />
        <p data-reveal className="mt-8 max-w-xl text-lg text-dust">
          The brands that back the movement get pasted up here. Sponsor announcements are on the way — every slot below is open.
        </p>

        <div className="mt-16 space-y-14">
          {sponsorTiers.map((tier, ti) => (
            <div key={tier.tier}>
              <h3 data-reveal className="type-label mb-5 flex items-center gap-3 text-paper">
                <span className="h-3 w-3 border-2 border-asphalt" style={{ background: toneHex[tier.tone] }} />
                {tier.tier}
              </h3>
              <ul className={`grid gap-6 ${cols[tier.size]}`}>
                {Array.from({ length: tier.slots }, (_, i) => {
                  const rot = ((i * 37 + ti * 11) % 7) - 3;
                  return (
                    <li key={i} data-reveal data-rot={rot} className={`relative ${sizes[tier.size]}`}>
                      <Tape className={`-top-3 z-10 ${i % 2 ? "right-6" : "left-6"}`} rotate={i % 2 ? 10 : -12} />
                      <div
                        className="group relative grid h-full place-items-center overflow-hidden border-[4px] border-asphalt bg-paper text-asphalt shadow-[6px_6px_0_#0b0b0d] transition-transform duration-300 ease-[var(--ease-snap)] hover:-translate-y-1 hover:rotate-1"
                        style={{
                          clipPath:
                            i % 3 === 0
                              ? "polygon(0 2%, 8% 0, 22% 3%, 40% 0, 60% 2%, 78% 0, 100% 3%, 98% 40%, 100% 70%, 97% 100%, 60% 97%, 30% 100%, 2% 97%, 0 60%)"
                              : undefined,
                        }}
                      >
                        <div className="tex-halftone absolute inset-0 opacity-[0.12]" />
                        <div className="absolute inset-y-0 left-0 w-2" style={{ background: toneHex[tier.tone] }} />
                        <div className="relative text-center">
                          <p
                            className="type-display leading-none tracking-[0.06em] text-transparent"
                            style={{
                              WebkitTextStroke: "2px #0b0b0d",
                              fontSize: tier.size === "xl" ? "clamp(2rem,6vw,4.4rem)" : tier.size === "lg" ? "2rem" : tier.size === "md" ? "1.35rem" : "1rem",
                            }}
                          >
                            {tier.size === "xl" ? "Title slot open" : "Sponsor slot"}
                          </p>
                          <p className="type-label mt-2 text-concrete-lit">Your logo here</p>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>

        <div data-reveal data-rot="-1" className="mt-20 flex flex-col items-start justify-between gap-6 border-[5px] border-asphalt bg-violet p-8 shadow-[10px_10px_0_#0b0b0d] sm:flex-row sm:items-center">
          <div>
            <p className="type-display text-[clamp(1.8rem,4vw,2.8rem)] text-white">Want your name on this wall?</p>
            <p className="mt-2 text-paper/80">Get in touch to partner with {site.name} {site.edition}.</p>
          </div>
          <TagButton href={`mailto:${site.contact.sponsorEmail}`} tone="acid" rotate={2} size="lg">
            Become a sponsor
          </TagButton>
        </div>
      </div>
    </section>
  );
}
