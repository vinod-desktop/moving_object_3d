"use client";

import { useEffect, useRef, useState } from "react";

const SOLID_THRESHOLD = 64;

// Minimal — wordmark only. Mobile's content is a single linear stack, so
// there's nothing meaningful for quick-nav links to jump between.
export default function MobileTopBar() {
  const [solid, setSolid] = useState(false);
  const rafPendingRef = useRef(false);

  useEffect(() => {
    function apply() {
      rafPendingRef.current = false;
      setSolid(window.scrollY > SOLID_THRESHOLD);
    }

    function onScroll() {
      if (rafPendingRef.current) return;
      rafPendingRef.current = true;
      requestAnimationFrame(apply);
    }

    apply();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-20 border-b transition-[background-color,backdrop-filter,border-color] duration-300 ${
        solid
          ? "border-accent/15 bg-bg-deep/80 backdrop-blur-md"
          : "border-transparent bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-14 max-w-6xl items-center px-4">
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="font-display text-base tracking-wide text-ink"
        >
          AEVUM
        </button>
      </div>
    </header>
  );
}
