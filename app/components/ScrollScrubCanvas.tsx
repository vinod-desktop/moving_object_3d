"use client";

import { useEffect, useRef, useState } from "react";
import { CONFIG } from "@/lib/config";
import { startScrubEngine, subscribeScrub } from "@/lib/scrub-engine";
import { interpolateTransform, idleFloat } from "@/lib/transform-track";
import { drawFrame } from "@/lib/draw-frame";

const edgeMaskImage = CONFIG.edgeMask.enabled
  ? `radial-gradient(ellipse ${CONFIG.edgeMask.ellipse} at ${CONFIG.edgeMask.at}, #000 ${CONFIG.edgeMask.innerStop}%, transparent ${CONFIG.edgeMask.outerStop}%)`
  : undefined;

function frameUrl(oneIndexed: number) {
  return `/frames/frame_${String(oneIndexed).padStart(4, "0")}.webp`;
}

export default function ScrollScrubCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imagesRef = useRef<HTMLImageElement[]>([]);
  const totalFramesRef = useRef(0);
  const lastDrawnRef = useRef(-1);
  const lastBoxRef = useRef({ w: 0, h: 0 });
  const reducedMotionRef = useRef(false);

  const [loading, setLoading] = useState(true);
  const [percent, setPercent] = useState(0);

  // Preload frames, decoding before scroll is enabled. Count is detected
  // dynamically from the manifest route, never hardcoded. On mobile, load
  // only every Nth frame (CONFIG.mobileFrameStride) to keep preload
  // memory/decode cost down — smooth scrubbing over pixel-perfect
  // granularity; the frame numbers stay evenly spaced across the same 0..1
  // progress range, just coarser.
  useEffect(() => {
    let cancelled = false;

    async function preload() {
      const res = await fetch("/api/frame-count");
      const { count } = (await res.json()) as { count: number };
      if (cancelled || !count) return;

      const isMobile = window.matchMedia(
        `(max-width: ${CONFIG.mobileBreakpointPx}px)`
      ).matches;
      const stride = isMobile ? CONFIG.mobileFrameStride : 1;

      const frameNumbers: number[] = [];
      for (let n = 1; n <= count; n += stride) frameNumbers.push(n);

      totalFramesRef.current = frameNumbers.length;
      const images: HTMLImageElement[] = new Array(frameNumbers.length);
      let loaded = 0;

      await Promise.all(
        frameNumbers.map((frameNumber, i) => {
          const img = new Image();
          img.src = frameUrl(frameNumber);
          images[i] = img;
          return img
            .decode()
            .catch(() => {})
            .then(() => {
              loaded += 1;
              if (!cancelled)
                setPercent(Math.round((loaded / frameNumbers.length) * 100));
            });
        })
      );

      if (cancelled) return;
      imagesRef.current = images;
      setLoading(false);
    }

    preload();
    return () => {
      cancelled = true;
    };
  }, []);

  // Track prefers-reduced-motion for the idle float layer.
  useEffect(() => {
    const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedMotionRef.current = mql.matches;
    const onChange = () => {
      reducedMotionRef.current = mql.matches;
    };
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, []);

  // Subscribes to the one shared, persistent scrub loop (never starts its own
  // rAF chain). Frame index and the canvas's cover/contain box both derive
  // from the same eased progress value, so they always move together. Box
  // size is resolved every tick (not just on resize) since it morphs
  // continuously between full-screen and docked during transitions.
  useEffect(() => {
    startScrubEngine();

    function onTick(eased: number) {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext("2d");
      const total = totalFramesRef.current;
      if (!canvas || !ctx || total < 1) return;

      const { x, y, w, h } = interpolateTransform(
        eased,
        window.innerWidth,
        window.innerHeight
      );
      const cssW = Math.round(w);
      const cssH = Math.round(h);

      if (cssW !== lastBoxRef.current.w || cssH !== lastBoxRef.current.h) {
        canvas.style.width = `${cssW}px`;
        canvas.style.height = `${cssH}px`;
        const dpr = window.devicePixelRatio || 1;
        canvas.width = cssW * dpr;
        canvas.height = cssH * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.imageSmoothingQuality = "high";
        lastBoxRef.current = { w: cssW, h: cssH };
        lastDrawnRef.current = -1; // box changed — force a redraw at the new size
      }

      const frameIndex = total > 1 ? Math.round(eased * (total - 1)) : 0;
      if (frameIndex !== lastDrawnRef.current) {
        const img = imagesRef.current[frameIndex];
        if (img) {
          drawFrame(ctx, img, cssW, cssH);
          lastDrawnRef.current = frameIndex;
        }
      }

      const float = idleFloat(performance.now(), reducedMotionRef.current);
      canvas.style.transform = `translate(-50%, -50%) translate(${x}vw, ${y}vh) translateY(${float.y}px) rotate(${float.rotate}deg)`;
    }

    return subscribeScrub(onTick);
  }, []);

  // Lock scroll until every frame has decoded.
  useEffect(() => {
    document.body.style.overflow = loading ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [loading]);

  return (
    <>
      <canvas
        ref={canvasRef}
        className="fixed top-1/2 left-1/2 z-0 max-w-none"
        style={{
          filter: `brightness(${CONFIG.filter.brightness}) contrast(${CONFIG.filter.contrast})`,
          maskImage: edgeMaskImage,
          WebkitMaskImage: edgeMaskImage,
        }}
      />
      {loading && (
        <div className="bg-bg-deep fixed inset-0 z-50 flex flex-col items-center justify-center gap-4">
          <span className="font-display text-ink text-2xl tracking-wide">
            AEVUM
          </span>
          <span className="font-mono text-ink-muted text-sm">{percent}%</span>
        </div>
      )}
    </>
  );
}
