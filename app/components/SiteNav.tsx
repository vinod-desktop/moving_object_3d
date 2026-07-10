"use client";

import { useEffect, useRef, useState } from "react";
import { scrollToProgress } from "@/lib/scroll-progress";

const SOLID_THRESHOLD = 64;

const LINKS = [
  { label: "The Watch", progress: 0 },
  { label: "Movement", progress: 0.25 },
  { label: "Reserve", progress: 0.95 },
];

export default function SiteNav() {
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
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <button
          type="button"
          onClick={() => scrollToProgress(0)}
          className="font-display shrink-0 text-base tracking-wide whitespace-nowrap text-ink sm:text-lg"
        >
          AEVUM
        </button>
        <nav className="flex items-center gap-4 sm:gap-8">
          {LINKS.map((link) => (
            <button
              key={link.label}
              type="button"
              onClick={() => scrollToProgress(link.progress)}
              className="font-ui text-[0.65rem] tracking-[0.1em] whitespace-nowrap text-ink-muted uppercase transition-colors hover:text-ink sm:text-xs sm:tracking-[0.15em]"
            >
              {link.label}
            </button>
          ))}
        </nav>
      </div>
    </header>
  );
}
