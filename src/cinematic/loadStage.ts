"use client";

/** One shared, memoised dynamic import so the loader can track it and the hero can render it. */
let p: Promise<typeof import("./Stage")> | null = null;

export function loadStage() {
  if (!p) p = import("./Stage");
  return p;
}
