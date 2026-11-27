"use client";

import { nav, site } from "@/data/site";
import Link from "next/link";
import { scrollToId } from "@/lib/scroll";
import { TapeMarquee } from "@/components/layout/Marquee";
import { ScribbleField } from "@/components/graffiti/Doodles";

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="relative overflow-hidden bg-asphalt pt-10">
      <TapeMarquee items={[`${site.name} ${site.edition}`, site.institute.short, String(site.year), "Leave your mark"]} tone="hazard" rotate={-1.5} speed={36} />

      <div className="relative">
        <ScribbleField seed={99} count={10} opacity={0.18} />
        <div className="relative mx-auto max-w-7xl px-5 pb-10 pt-20 sm:px-8">
          <div className="flex flex-wrap items-end gap-x-6 gap-y-2">
            <p className="type-piece text-[clamp(3.4rem,12vw,10rem)] leading-[0.85]" style={{ WebkitTextStroke: "0.05em #0b0b0d" }}>
              TECHNOVATE
            </p>
            <p className="type-display type-extrude-acid text-[clamp(2.6rem,8vw,6.5rem)] leading-none">{site.edition}</p>
          </div>
          <p className="type-label mt-6 text-dust">
            {site.tagline} · {site.institute.short} · {site.year}
          </p>

          <div className="mt-16 grid gap-12 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <h3 className="type-label text-acid">The institute</h3>
              <p className="mt-4 text-paper/90">{site.institute.full}</p>
              <p className="mt-2 text-sm text-dust">{site.contact.address}</p>
            </div>
            <div>
              <h3 className="type-label text-acid">Contact</h3>
              <ul className="mt-4 space-y-2 text-paper/90">
                <li>
                  <a href={`mailto:${site.contact.email}`} className="underline decoration-orchid decoration-2 underline-offset-4 hover:text-orchid">
                    {site.contact.email}
                  </a>
                </li>
                <li className="text-dust">{site.contact.phone}</li>
                <li className="type-label pt-1 text-concrete-lit">Placeholder contact details</li>
              </ul>
            </div>
            <div>
              <h3 className="type-label text-acid">Follow the crew</h3>
              <ul className="mt-4 flex flex-wrap gap-3">
                {site.socials.map((s, i) => (
                  <li key={s.label}>
                    {s.url ? (
                      <a
                        href={s.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={s.label}
                        className="type-display grid h-12 w-12 place-items-center border-[3px] border-asphalt bg-paper text-asphalt shadow-[4px_4px_0_#000] transition-transform hover:-rotate-6 hover:scale-110"
                        style={{ rotate: `${(i % 2 ? 1 : -1) * 4}deg` }}
                      >
                        {s.short}
                      </a>
                    ) : (
                      <span
                        aria-label={`${s.label} — coming soon`}
                        title={`${s.label} — coming soon`}
                        className="type-display grid h-12 w-12 cursor-help place-items-center border-[3px] border-dashed border-dust/50 bg-tar text-dust"
                        style={{ rotate: `${(i % 2 ? 1 : -1) * 4}deg` }}
                      >
                        {s.short}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
              <p className="type-label mt-3 text-concrete-lit">Official handles coming soon</p>
            </div>
            <div>
              <h3 className="type-label text-acid">Jump to</h3>
              <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2">
                {nav.map((n) => (
                  <li key={n.href}>
                    <Link href={n.href} className="text-paper/80 transition-colors hover:text-acid">
                      {n.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-20 flex flex-col items-start justify-between gap-4 border-t-[3px] border-concrete pt-6 sm:flex-row sm:items-center">
            <p className="text-sm text-dust">
              © {year} {site.name} · {site.institute.short}. All rights reserved.
            </p>
            <button
              onClick={() => scrollToId("home")}
              className="type-label sticker-edge bg-acid px-4 py-2.5 text-asphalt transition-transform hover:-rotate-3"
              data-cursor="go"
            >
              Back to the wall ↑
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
