// The whole page is one continuous scroll journey — a tall empty spacer sets
// its length (CONFIG.spacerVh), and this is the single source of truth for
// scrollY -> 0..1 progress. Consumed by the scrub engine and nav quick-links.
import { CONFIG } from "./config";

export function getJourneyTravel(): number {
  if (typeof window === "undefined") return 0;
  return (CONFIG.spacerVh / 100) * window.innerHeight - window.innerHeight;
}

export function getScrollProgress(): number {
  const travel = getJourneyTravel();
  const ratio = travel > 0 ? window.scrollY / travel : 0;
  return Math.min(1, Math.max(0, ratio));
}

export function scrollToProgress(fraction: number) {
  if (typeof window === "undefined") return;
  const travel = getJourneyTravel();
  window.scrollTo({ top: fraction * travel, behavior: "smooth" });
}
