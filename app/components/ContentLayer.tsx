"use client";

import { useCallback, useEffect, useRef, type CSSProperties } from "react";
import { CONFIG } from "@/lib/config";
import { startScrubEngine, subscribeScrub } from "@/lib/scrub-engine";
import { Button } from "@/components/ui/button";

const FADE = CONFIG.contentFade;

type Window = { id: string; start: number; end: number };

const WINDOWS: Window[] = [
  { id: "intro", start: 0.0, end: 0.13 },
  { id: "movement", start: 0.17, end: 0.33 },
  { id: "case", start: 0.37, end: 0.53 },
  { id: "dial", start: 0.57, end: 0.73 },
  { id: "final", start: 0.78, end: 0.9 },
  { id: "cta", start: 0.9, end: 1.0 },
];

function windowStyle(progress: number, w: Window, reducedMotion: boolean) {
  const fadeInEnd = w.start + FADE;
  const fadeOutStart = w.end - FADE;

  let opacity = 0;
  let enter = 0;

  if (progress <= w.start) {
    opacity = 0;
    enter = 0;
  } else if (progress < fadeInEnd) {
    enter = (progress - w.start) / FADE;
    opacity = enter;
  } else if (progress <= fadeOutStart) {
    opacity = 1;
    enter = 1;
  } else if (progress < w.end) {
    enter = 1;
    opacity = 1 - (progress - fadeOutStart) / FADE;
  } else {
    opacity = 0;
    enter = 1;
  }

  const translateY = reducedMotion ? 0 : (1 - enter) * 20;
  return { opacity, translateY };
}

const headlineShadow =
  "[text-shadow:0_2px_20px_rgba(0,0,0,0.6),0_1px_4px_rgba(0,0,0,0.5)]";
const bodyShadow = "[text-shadow:0_1px_8px_rgba(0,0,0,0.6)]";

function Scrim() {
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute -inset-x-12 -inset-y-10 -z-10 rounded-[100%] bg-black/45 blur-3xl"
    />
  );
}

const initialStyle: CSSProperties = {
  opacity: 0,
  transform: "translateY(20px)",
  visibility: "hidden",
};

const baseBlock = "fixed flex flex-col px-6 will-change-[opacity,transform]";

// Below the 700px breakpoint, blocks stack full-width in the lower third
// instead of sitting beside the watch — the watch never docks sideways on
// mobile (see lib/transform-track.ts interpolateMobile), so there's no side
// to sit beside.
const sideBlock =
  "top-1/2 w-[36%] max-w-sm -translate-y-1/2 items-start text-left " +
  "max-[700px]:inset-x-0 max-[700px]:left-auto max-[700px]:right-auto " +
  "max-[700px]:top-auto max-[700px]:bottom-[6%] max-[700px]:w-full " +
  "max-[700px]:translate-y-0 max-[700px]:items-center max-[700px]:text-center " +
  "max-[700px]:px-8";

export default function ContentLayer() {
  const elementsRef = useRef<Record<string, HTMLDivElement | null>>({});
  const reducedMotionRef = useRef(false);

  useEffect(() => {
    const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedMotionRef.current = mql.matches;
    const onMotionChange = () => {
      reducedMotionRef.current = mql.matches;
    };
    mql.addEventListener("change", onMotionChange);

    // Content opacity derives from the same shared eased-progress value that
    // drives the watch's frame + transform, so they never desync.
    function apply(eased: number) {
      for (const w of WINDOWS) {
        const el = elementsRef.current[w.id];
        if (!el) continue;
        const { opacity, translateY } = windowStyle(
          eased,
          w,
          reducedMotionRef.current
        );
        el.style.opacity = String(opacity);
        el.style.transform = `translateY(${translateY}px)`;
        el.style.visibility = opacity <= 0.001 ? "hidden" : "visible";

        const button = el.querySelector<HTMLElement>("[data-cta-button]");
        if (button) {
          button.style.pointerEvents = opacity > 0.5 ? "auto" : "none";
        }
      }
    }

    startScrubEngine();
    const unsubscribe = subscribeScrub(apply);
    return () => {
      unsubscribe();
      mql.removeEventListener("change", onMotionChange);
    };
  }, []);

  const blockRef = useCallback((el: HTMLDivElement | null) => {
    if (!el) return;
    const id = el.dataset.blockId;
    if (id) elementsRef.current[id] = el;
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-10">
      {/* 0–13% — AEVUM, center, over the watch */}
      <div
        ref={blockRef}
        data-block-id="intro"
        style={initialStyle}
        className={`${baseBlock} inset-0 items-center justify-center gap-4 text-center`}
      >
        <div className="relative flex flex-col items-center gap-4">
          <Scrim />
          <span className="h-px w-10 bg-accent/70" />
          <h1
            className={`font-display text-ink max-[700px]:text-5xl text-6xl font-medium tracking-wide sm:text-7xl md:text-8xl ${headlineShadow}`}
          >
            AEVUM
          </h1>
          <p
            className={`font-ui text-ink-muted max-w-md max-[700px]:text-base text-lg sm:text-xl ${bodyShadow}`}
          >
            Time, assembled.
          </p>
        </div>
      </div>

      {/* 17–33% — The Movement, right (watch docks left) */}
      <div
        ref={blockRef}
        data-block-id="movement"
        style={initialStyle}
        className={`${baseBlock} ${sideBlock} right-[4%]`}
      >
        <div className="relative flex flex-col items-start gap-3 max-[700px]:items-center">
          <Scrim />
          <span className="h-px w-10 bg-accent/70" />
          <h2
            className={`font-display text-ink max-[700px]:text-2xl text-3xl font-medium tracking-wide sm:text-4xl ${headlineShadow}`}
          >
            The Movement
          </h2>
          <p
            className={`font-ui text-ink-muted text-sm leading-relaxed sm:text-base ${bodyShadow}`}
          >
            Hand-finished skeleton calibre — built as you scroll.
          </p>
        </div>
      </div>

      {/* 37–53% — The Case + specs, left (watch docks right) */}
      <div
        ref={blockRef}
        data-block-id="case"
        style={initialStyle}
        className={`${baseBlock} ${sideBlock} left-[4%]`}
      >
        <div className="relative flex flex-col items-start gap-3 max-[700px]:items-center">
          <Scrim />
          <span className="h-px w-10 bg-accent/70" />
          <h2
            className={`font-display text-ink max-[700px]:text-2xl text-3xl font-medium tracking-wide sm:text-4xl ${headlineShadow}`}
          >
            The Case
          </h2>
          <p
            className={`font-ui text-ink-muted text-sm leading-relaxed sm:text-base ${bodyShadow}`}
          >
            Calibre AE-01 · hand-wound · 42h reserve · 28,800 vph
          </p>
          <p
            className={`font-ui text-ink-muted text-sm leading-relaxed sm:text-base ${bodyShadow}`}
          >
            21 jewels · 40mm polished steel · sapphire front &amp; back
          </p>
        </div>
      </div>

      {/* 57–73% — The Dial, right (watch docks left) */}
      <div
        ref={blockRef}
        data-block-id="dial"
        style={initialStyle}
        className={`${baseBlock} ${sideBlock} right-[4%]`}
      >
        <div className="relative flex flex-col items-start gap-3 max-[700px]:items-center">
          <Scrim />
          <span className="h-px w-10 bg-accent/70" />
          <h2
            className={`font-display text-ink max-[700px]:text-2xl text-3xl font-medium tracking-wide sm:text-4xl ${headlineShadow}`}
          >
            The Dial
          </h2>
          <p
            className={`font-ui text-ink-muted text-sm leading-relaxed sm:text-base ${bodyShadow}`}
          >
            Blued steel hands. Rose-gold bridges. Nothing hidden.
          </p>
        </div>
      </div>

      {/* 78–90% — AEVUM Série 01, center below the watch */}
      <div
        ref={blockRef}
        data-block-id="final"
        style={initialStyle}
        className={`${baseBlock} inset-x-0 bottom-[16%] items-center gap-3 text-center`}
      >
        <div className="relative flex flex-col items-center gap-3">
          <Scrim />
          <span className="h-px w-10 bg-accent/70" />
          <h2
            className={`font-display text-ink max-[700px]:text-2xl text-3xl font-medium tracking-wide sm:text-4xl ${headlineShadow}`}
          >
            AEVUM · Série 01
          </h2>
          <p
            className={`font-ui text-ink-muted max-w-md text-sm leading-relaxed sm:text-base ${bodyShadow}`}
          >
            Assembled. Limited to 100 pieces.
          </p>
        </div>
      </div>

      {/* 90–100% — CTA + slim footer line, center-lower */}
      <div
        ref={blockRef}
        data-block-id="cta"
        style={initialStyle}
        className={`${baseBlock} inset-x-0 bottom-[6%] items-center gap-5 text-center`}
      >
        <div className="relative flex flex-col items-center gap-5">
          <Scrim />
          <h2
            className={`font-display text-ink max-[700px]:text-2xl text-3xl font-medium sm:text-4xl ${headlineShadow}`}
          >
            Reserve yours.
          </h2>
          <Button
            data-cta-button
            render={<a href="#reserve" />}
            nativeButton={false}
            className="h-auto rounded-full border border-accent/40 bg-accent px-8 py-3 text-sm font-medium tracking-wide text-[#14120b] transition-all duration-300 hover:border-accent-light hover:bg-accent-light hover:shadow-[0_0_30px_-6px_rgba(198,161,91,0.65)]"
            style={{ pointerEvents: "none" }}
          >
            Register interest
          </Button>
          <p
            className={`font-ui text-ink-muted/80 text-xs tracking-wide ${bodyShadow}`}
          >
            AEVUM — assembled in Switzerland · © 2026 · concept piece.
          </p>
        </div>
      </div>
    </div>
  );
}
