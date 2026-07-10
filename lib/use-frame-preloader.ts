"use client";

// Preloads frames, decoding every one before signalling done — used by the
// mobile pinned hero. Loads every `stride`-th frame (see CONFIG.mobileFrameStride)
// so frame numbers stay evenly spaced across the same 0..1 progress range,
// just coarser. Frame count is detected dynamically, never hardcoded.
import { useEffect, useRef, useState } from "react";
import { frameUrl } from "./frame-url";

export function useFramePreloader(stride: number) {
  const imagesRef = useRef<HTMLImageElement[]>([]);
  const totalFramesRef = useRef(0);
  const [loading, setLoading] = useState(true);
  const [percent, setPercent] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function preload() {
      const res = await fetch("/api/frame-count");
      const { count } = (await res.json()) as { count: number };
      if (cancelled || !count) return;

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
  }, [stride]);

  return { imagesRef, totalFramesRef, loading, percent };
}
