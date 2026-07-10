"use client";

// A reusable "one persistent requestAnimationFrame loop" engine: a passive
// scroll listener only ever updates a target progress value; the loop eases
// toward it and fans the single shared eased value out to every subscriber,
// so whatever derives from it (frame, transform, content opacity) always
// moves together from one source. `createScrubEngine` takes a progress
// source so it can be reused for a scope other than the whole page (e.g. a
// single pinned zone) without duplicating this logic.
import { CONFIG } from "./config";
import { getScrollProgress } from "./scroll-progress";

type Listener = (eased: number) => void;

export function createScrubEngine(getProgress: () => number) {
  const listeners = new Set<Listener>();
  let target = 0;
  let eased = 0;
  let started = false;
  let rafPending = false;

  function onScroll() {
    if (rafPending) return;
    rafPending = true;
    requestAnimationFrame(() => {
      rafPending = false;
      target = getProgress();
    });
  }

  function tick() {
    const diff = target - eased;
    eased = Math.abs(diff) < CONFIG.snapEpsilon ? target : eased + diff * CONFIG.ease;
    listeners.forEach((fn) => fn(eased));
    requestAnimationFrame(tick);
  }

  return {
    start() {
      if (started) return;
      started = true;
      target = getProgress();
      eased = target;
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll);
      requestAnimationFrame(tick);
    },
    subscribe(fn: Listener) {
      listeners.add(fn);
      fn(eased);
      return () => {
        listeners.delete(fn);
      };
    },
    getEased() {
      return eased;
    },
  };
}

// The page-wide singleton, driven by the whole document's scroll progress —
// used by the desktop experience (ScrollScrubCanvas, ContentLayer).
const pageEngine = createScrubEngine(getScrollProgress);

export function startScrubEngine() {
  pageEngine.start();
}

export function subscribeScrub(fn: Listener) {
  return pageEngine.subscribe(fn);
}

export function getEasedProgress() {
  return pageEngine.getEased();
}
