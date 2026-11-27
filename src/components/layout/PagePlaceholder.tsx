import Link from "next/link";
import { nav } from "@/data/site";
import { SectionHeading } from "./SectionHeading";
import { ScribbleField, Tape, TornEdge } from "@/components/graffiti/Doodles";

/**
 * Temporary page body for a route whose creative direction hasn't been
 * written yet. Deliberately neutral: the shared graffiti system (concrete,
 * scribble layer, clean white heading, taped note) and nothing invented.
 */
export function PagePlaceholder({ href, title }: { href: (typeof nav)[number]["href"]; title?: string }) {
  const i = nav.findIndex((n) => n.href === href);
  const item = nav[i];
  const next = nav[i + 1] ?? nav[1];

  return (
    <main id="main" className="tex-concrete tex-grain relative min-h-[100svh] overflow-hidden pb-24 pt-36">
      <ScribbleField seed={i * 11 + 5} count={14} opacity={0.28} />
      <div className="relative z-[3] mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading index={item.index} eyebrow="Technovate 8.0" title={`${title ?? item.label}.`} />

        <div className="relative mt-16 max-w-xl -rotate-1 border-[4px] border-asphalt bg-paper p-6 text-asphalt shadow-[8px_8px_0_#0b0b0d]">
          <Tape className="-left-5 -top-3" rotate={-20} />
          <p className="type-label text-violet">Under construction</p>
          <p className="type-display mt-2 text-2xl leading-tight">This page is getting painted.</p>
          <p className="mt-3 text-concrete-lit">The {(title ?? item.label).toLowerCase()} page and its content drop soon.</p>
        </div>

        <div className="mt-14 flex flex-wrap items-center gap-4">
          <Link href="/" className="type-label sticker-edge bg-acid px-5 py-3 text-asphalt transition-transform hover:-rotate-2 hover:scale-105" data-cursor="go">
            ← Back to the wall
          </Link>
          <Link href={next.href} className="type-label border-[3px] border-asphalt bg-tar px-4 py-2.5 text-paper shadow-[4px_4px_0_#000] transition-transform hover:rotate-1 hover:scale-105" data-cursor="go">
            Next: {next.label} →
          </Link>
        </div>
      </div>
      <TornEdge className="absolute inset-x-0 bottom-0 h-10 w-full" color="#0b0b0d" flip />
    </main>
  );
}
