"use client";

import { forwardRef, useMemo } from "react";
import { WRITER_BACK, writerArmSvg, writerBackSvg } from "@/art/standing";

/**
 * The loader's graffiti artist — the same illustrated writer who appears in
 * the 3D street (src/art/standing.ts), so the first face visitors see is the
 * cast of the film. The spray arm is a separate layer rotated from JS at the
 * shoulder so it tracks the nozzle as TECHNOVATE paints on.
 */
export const ARTIST_SHOULDER = WRITER_BACK.shoulder;
export const ARTIST_NOZZLE = WRITER_BACK.nozzle;
export const ARTIST_VIEWBOX = { w: WRITER_BACK.w, h: WRITER_BACK.h };

export const Artist = forwardRef<HTMLDivElement, { className?: string }>(function Artist({ className }, armRef) {
  const body = useMemo(() => writerBackSvg("loader-writer", { arm: false }), []);
  const arm = useMemo(() => writerArmSvg("loader-arm"), []);
  const origin = `${(ARTIST_SHOULDER.x / ARTIST_VIEWBOX.w) * 100}% ${(ARTIST_SHOULDER.y / ARTIST_VIEWBOX.h) * 100}%`;
  return (
    <div className={`relative ${className ?? ""}`} aria-hidden="true">
      <div className="absolute inset-0 [&>svg]:h-full [&>svg]:w-full" dangerouslySetInnerHTML={{ __html: body }} />
      <div ref={armRef} className="absolute inset-0 [&>svg]:h-full [&>svg]:w-full" style={{ transformOrigin: origin }} dangerouslySetInnerHTML={{ __html: arm }} />
    </div>
  );
});
