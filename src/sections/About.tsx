"use client";

import { useRef } from "react";
import { site } from "@/data/site";
import { useReveal } from "@/hooks/useReveal";
import { SectionHeading } from "@/components/layout/SectionHeading";
import { TapeMarquee } from "@/components/layout/Marquee";
import { CurlyArrow, Crown, ScribbleField, Splat, Star, Tape, TornEdge } from "@/components/graffiti/Doodles";
import { Glyph } from "@/components/graffiti/Glyph";

const stats = [
  { v: `0${site.editionNumber}`, l: "Edition" },
  { v: String(site.year), l: "The year" },
  { v: "TBA", l: "Days" },
  { v: "TBA", l: "Events" },
];

export function About() {
  const root = useRef<HTMLElement>(null);
  useReveal(root);

  return (
    <section ref={root} id="about" aria-labelledby="about-title" className="tex-concrete tex-grain relative overflow-hidden pb-28 pt-32">
      <TornEdge className="absolute inset-x-0 top-0 z-[2] h-10 w-full" color="#0b0b0d" />
      <div data-speed="0.25" className="absolute inset-0">
        <ScribbleField seed={4} count={16} opacity={0.35} />
      </div>

      <div className="relative z-[3] mx-auto grid max-w-7xl gap-16 px-5 sm:px-8 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-7">
          <SectionHeading id="about-title" index="01" eyebrow="The movement" title="Not just a fest." tag="8.0" tagColor="#b8f03d" />

          <div className="mt-12 max-w-2xl space-y-6 text-lg text-paper/90">
            <p data-reveal>
              <strong className="type-display text-xl text-white">{site.name}</strong> is the annual technical fest of{" "}
              <span className="text-acid">{site.institute.short}</span> — the place where code, circuits and raw ideas hit the same wall and
              leave a mark.
            </p>
            <p data-reveal className="text-dust">
              For the eighth edition we&apos;re taking it underground. Hackathons, robots built to fight, esports under the lights,
              competitions that reward nerve as much as skill, and workshops where you walk out with something you actually built.
            </p>
            <p data-reveal className="type-marker text-2xl text-orchid" data-rot="-2">
              Bring your crew. Bring your ideas. Leave your mark.
            </p>
          </div>

          {/* institute sticker */}
          <div data-reveal data-rot="-1.5" className="relative mt-12 max-w-xl bg-paper p-6 text-asphalt sticker-edge">
            <Tape className="-left-5 -top-3" rotate={-24} />
            <Tape className="-right-6 -bottom-2" rotate={-16} />
            <p className="type-label text-violet">Hosted by</p>
            <p className="type-display mt-2 text-[clamp(1.1rem,2.2vw,1.5rem)] leading-tight text-asphalt">{site.institute.full}</p>
            <p className="mt-2 text-sm text-concrete-lit">{site.institute.city}</p>
          </div>

          {/* stats */}
          <dl className="mt-14 grid grid-cols-2 gap-6 sm:grid-cols-4">
            {stats.map((s, i) => (
              <div key={s.l} data-reveal data-rot={i % 2 ? 2 : -2} className="border-l-4 border-acid pl-4">
                <dt className="type-label text-dust">{s.l}</dt>
                <dd className="type-display type-extrude-acid mt-1 text-[clamp(2.2rem,4vw,3.4rem)]">{s.v}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* the poster */}
        <div className="relative lg:col-span-5">
          <div data-speed="-0.12" className="relative mx-auto max-w-md lg:mt-10">
            <Splat className="absolute -left-16 -top-16 h-56 w-56 opacity-90" color="#5b3fe0" seed={7} />
            <Splat className="absolute -bottom-12 -right-10 h-44 w-44 opacity-90" color="#d96fe0" seed={3} />
            <figure data-reveal data-rot="3" className="relative overflow-hidden border-[5px] border-asphalt bg-violet shadow-[12px_12px_0_#0b0b0d]">
              <Tape className="left-1/2 -top-3 z-10 -translate-x-1/2" rotate={-3} />
              <div className="tex-halftone absolute inset-0 opacity-40" />
              <div className="relative flex aspect-[3/4] flex-col justify-between p-7">
                <p className="type-label text-acid">Technovate · Vol. 08</p>
                <div className="relative mx-auto h-[52%] w-[80%]">
                  <Glyph name="robot" className="absolute left-0 top-0 h-[78%] w-[62%] -rotate-6 drop-shadow-[6px_6px_0_#0b0b0d]" />
                  <Glyph name="code" className="absolute bottom-0 right-0 h-[64%] w-[56%] rotate-6 drop-shadow-[6px_6px_0_#0b0b0d]" />
                </div>
                <div>
                  <p className="type-display text-[clamp(2rem,4.5vw,3.2rem)] leading-[0.85] text-white">
                    Code is the
                    <br />
                    new <span className="text-acid">spray</span>
                    <br />
                    paint.
                  </p>
                </div>
              </div>
              <div className="absolute -bottom-px left-0 right-0 h-3 bg-asphalt" style={{ clipPath: "polygon(0 60%, 5% 0, 12% 70%, 20% 10%, 28% 80%, 36% 20%, 46% 70%, 55% 0, 64% 60%, 72% 10%, 82% 80%, 90% 20%, 100% 60%, 100% 100%, 0 100%)" }} />
            </figure>
            <Crown className="absolute -right-8 -top-14 h-20 w-28 rotate-12" />
            <Star className="absolute -left-10 bottom-24 h-14 w-14 -rotate-12" />
            <div className="absolute -left-4 -bottom-20 flex items-end gap-1 sm:-left-28">
              <CurlyArrow className="h-14 w-24 -scale-x-100 rotate-[150deg] text-acid" />
              <span className="type-marker -rotate-6 text-2xl text-acid">that&apos;s you</span>
            </div>
          </div>
        </div>
      </div>

      <div className="relative z-[3] mt-32 space-y-[-1.2rem]">
        <TapeMarquee items={["Code", "Build", "Break", "Repeat", "Technovate 8.0", "Leave your mark"]} tone="hazard" rotate={-2.5} speed={30} />
        <TapeMarquee items={["Hack", "Race", "Fight", "Play", "Learn", "Show off", "IIIT Naya Raipur"]} tone="acid" rotate={1.8} reverse speed={34} />
      </div>
    </section>
  );
}
