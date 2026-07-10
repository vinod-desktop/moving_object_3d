"use client";

import { useSyncExternalStore } from "react";
import { CONFIG } from "@/lib/config";
import DesktopExperience from "./DesktopExperience";
import MobileExperience from "./MobileExperience";

function subscribe(callback: () => void) {
  const mql = window.matchMedia(`(max-width: ${CONFIG.mobileBreakpointPx}px)`);
  mql.addEventListener("change", callback);
  return () => mql.removeEventListener("change", callback);
}

function getSnapshot() {
  return window.matchMedia(`(max-width: ${CONFIG.mobileBreakpointPx}px)`).matches;
}

// SSR has no viewport to test; React reconciles to the real value
// immediately after hydration, which is the standard way to handle
// viewport-dependent rendering without a mismatch.
function getServerSnapshot() {
  return false;
}

// Mounts exactly one of the two experiences — never both — so only one
// preloader/scrub-engine/rAF loop ever runs. Switches live on resize and
// orientation change via matchMedia's change event.
export default function Experience() {
  const isMobile = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return isMobile ? <MobileExperience /> : <DesktopExperience />;
}
