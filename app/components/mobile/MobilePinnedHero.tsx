"use client";

import { useCallback, useEffect, useRef, type CSSProperties } from "react";
import { CONFIG } from "@/lib/config";
import { createScrubEngine } from "@/lib/scrub-engine";
import { idleFloat } from "@/lib/transform-track";
import { drawFrame } from "@/lib/draw-frame";
import { useFramePreloader } from "@/lib/use-frame-preloader";

const FRAME_ASPECT = 16 / 9;

const edgeMaskImage = CONFIG.edgeMask.enabled
  ? `radial-gradient(ellipse ${CONFIG.edgeMask.ellipse} at ${CONFIG.edgeMask.at}, #000 ${CONFIG.edgeMask.innerStop}%, transparent ${CONFIG.edgeMask.outerStop}%)`
  : undefined;

type Beat = { id: string; start: number; end: number; title: string; sub: string };

// Just three beats timed to the assembly — no side travel, no scale
// gymnastics. Scroll moves the frame index; that's the whole choreography.
const BEATS: Beat[] = [
  { id: "early", start: 0.0, end: 0.18, title: "AEVUM", sub: "Time, assembled." },
  { id: "mid", start: 0.42, end: 0.6, title: "The Movement", sub: "Built as you scroll." },
  { id: "end", start: 0.84, end: 1.0, title: "AEVUM · Série 01", sub: "Assembled." },
];

const FADE = CONFIG.mobileHeroFade;

function windowStyle(progress: number, beat: Beat, reducedMotion: boolean) {
  const fadeInEnd = beat.start + FADE;
  const fadeOutStart = beat.end - FADE;

  let opacity = 0;
  let enter = 0;

  if (progress <= beat.start) {
    opacity = 0;
    enter = 0;
  } else if (progress < fadeInEnd) {
    enter = (progress - beat.start) / FADE;
    opacity = enter;
  } else if (progress <= fadeOutStart) {
    opacity = 1;
    enter = 1;
  } else if (progress < beat.end) {
    enter = 1;
    opacity = 1 - (progress - fadeOutStart) / FADE;
  } else {
    opacity = 0;
    enter = 1;
  }

  const translateY = reducedMotion ? 0 : (1 - enter) * 16;
  return { opacity, translateY };
}

const headlineShadow =
  "[text-shadow:0_2px_20px_rgba(0,0,0,0.6),0_1px_4px_rgba(0,0,0,0.5)]";
const bodyShadow = "[text-shadow:0_1px_8px_rgba(0,0,0,0.6)]";

const initialStyle: CSSProperties = {
  opacity: 0,
  transform: "translateY(16px)",
  visibility: "hidden",
};

export default function MobilePinnedHero() {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const beatRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const lastDrawnRef = useRef(-1);
  const lastBoxRef = useRef({ w: 0, h: 0 });
  const reducedMotionRef = useRef(false);

  const { imagesRef, totalFramesRef, loading, percent } = useFramePreloader(
    CONFIG.mobileFrameStride
  );

  useEffect(() => {
    const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedMotionRef.current = mql.matches;
    const onChange = () => {
      reducedMotionRef.current = mql.matches;
    };
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    // Progress local to this zone only: 0 when its top edge reaches the
    // viewport top, 1 once we've scrolled through its full height minus one
    // viewport (the point at which the sticky child is about to release).
    // Built inside the effect (not render) so it's never invoked before refs
    // are attached.
    const engine = createScrubEngine(() => {
      const el = wrapperRef.current;
      if (!el) return 0;
      const zoneHeight = el.offsetHeight - window.innerHeight;
      if (zoneHeight <= 0) return 0;
      const rectTop = el.getBoundingClientRect().top;
      return Math.min(1, Math.max(0, -rectTop / zoneHeight));
    });
    engine.start();

    function onTick(eased: number) {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext("2d");
      const total = totalFramesRef.current;

      if (canvas && ctx && total > 0) {
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        // True contain-fit for the viewport (bound by whichever axis is
        // tighter — always width on a portrait phone), scaled down slightly
        // so nothing ever touches the edge. Fixed for the whole hero; only
        // the frame index changes with scroll.
        const maxContainW = Math.min(vw, vh * FRAME_ASPECT);
        const w = Math.round(maxContainW * CONFIG.mobileHero.scale);
        const h = Math.round(w / FRAME_ASPECT);

        if (w !== lastBoxRef.current.w || h !== lastBoxRef.current.h) {
          canvas.style.width = `${w}px`;
          canvas.style.height = `${h}px`;
          const dpr = window.devicePixelRatio || 1;
          canvas.width = w * dpr;
          canvas.height = h * dpr;
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          ctx.imageSmoothingQuality = "high";
          lastBoxRef.current = { w, h };
          lastDrawnRef.current = -1;
        }

        const frameIndex = total > 1 ? Math.round(eased * (total - 1)) : 0;
        if (frameIndex !== lastDrawnRef.current) {
          const img = imagesRef.current[frameIndex];
          if (img) {
            drawFrame(ctx, img, w, h);
            lastDrawnRef.current = frameIndex;
          }
        }

        const float = idleFloat(performance.now(), reducedMotionRef.current);
        canvas.style.transform = `translate(-50%, -50%) translateY(${float.y}px) rotate(${float.rotate}deg)`;
      }

      for (const beat of BEATS) {
        const el = beatRefs.current[beat.id];
        if (!el) continue;
        const { opacity, translateY } = windowStyle(eased, beat, reducedMotionRef.current);
        el.style.opacity = String(opacity);
        el.style.transform = `translateY(${translateY}px)`;
        el.style.visibility = opacity <= 0.001 ? "hidden" : "visible";
      }
    }

    return engine.subscribe(onTick);
  }, [imagesRef, totalFramesRef]);

  useEffect(() => {
    document.body.style.overflow = loading ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [loading]);

  const beatRef = useCallback((el: HTMLDivElement | null) => {
    if (!el) return;
    const id = el.dataset.beatId;
    if (id) beatRefs.current[id] = el;
  }, []);

  return (
    <div
      ref={wrapperRef}
      className="relative"
      style={{ height: `${CONFIG.mobileHero.spacerVh}vh` }}
    >
      <div className="bg-bg-deep sticky top-0 h-screen w-full">
        <canvas
          ref={canvasRef}
          className="absolute top-1/2 left-1/2 z-0 max-w-none"
          style={{
            filter: `brightness(${CONFIG.filter.brightness}) contrast(${CONFIG.filter.contrast})`,
            maskImage: edgeMaskImage,
            WebkitMaskImage: edgeMaskImage,
          }}
        />

        {BEATS.map((beat) => (
          <div
            key={beat.id}
            ref={beatRef}
            data-beat-id={beat.id}
            style={initialStyle}
            className="pointer-events-none absolute inset-x-0 bottom-[10%] z-10 flex flex-col items-center gap-3 px-8 text-center will-change-[opacity,transform]"
          >
            <span
              aria-hidden
              className="pointer-events-none absolute -inset-x-10 -inset-y-8 -z-10 rounded-[100%] bg-black/45 blur-3xl"
            />
            <span className="h-px w-10 bg-accent/70" />
            <h2
              className={`font-display text-ink text-2xl font-medium tracking-wide ${headlineShadow}`}
            >
              {beat.title}
            </h2>
            <p className={`font-ui text-ink-muted text-base ${bodyShadow}`}>{beat.sub}</p>
          </div>
        ))}

        {loading && (
          <div className="bg-bg-deep fixed inset-0 z-50 flex flex-col items-center justify-center gap-4">
            <span className="font-display text-ink text-2xl tracking-wide">AEVUM</span>
            <span className="font-mono text-ink-muted text-sm">{percent}%</span>
          </div>
        )}
      </div>
    </div>
  );
}
