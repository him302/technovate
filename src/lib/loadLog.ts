/** Load-time breadcrumbs: `[load] step @ ms since navigation`. Always on — cheap, and the only way to see slow loads on real devices. */
export function loadLog(step: string) {
  if (typeof performance === "undefined") return;
  console.info(`[load] ${step} @ ${Math.round(performance.now())}ms`);
}
