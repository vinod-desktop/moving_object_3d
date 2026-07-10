// Interpolates the desktop watch's canvas box (position + pixel size)
// between full-screen "cover" waypoints and docked "contain" waypoints, plus
// the idle float shared by both desktop and the mobile pinned hero. Desktop
// only — the mobile experience uses its own, much simpler fixed contain-fit
// sizing (see app/components/mobile/MobilePinnedHero.tsx); it doesn't dock,
// travel sideways, or interpolate between waypoints at all.
import { CONFIG, type Waypoint } from "./config";

const FRAME_ASPECT = 16 / 9;

function smoothstep(t: number) {
  const c = Math.min(1, Math.max(0, t));
  return c * c * (3 - 2 * c);
}

type ResolvedPoint = { x: number; y: number; w: number; h: number };

// The pixel box a single waypoint resolves to at the current viewport size:
// "cover" fills the viewport (object-fit: cover on a 16:9 source, cropped in
// drawFrame); "contain" is a fixed-aspect box sized off CONFIG.canvasBaseWidthVw,
// never cropped.
function resolvePoint(
  wp: Waypoint,
  viewportWidth: number,
  viewportHeight: number
): ResolvedPoint {
  if (wp.fit === "cover") {
    return { x: wp.x, y: wp.y, w: viewportWidth, h: viewportHeight };
  }
  const w = (CONFIG.canvasBaseWidthVw / 100) * viewportWidth * wp.scale;
  const h = w / FRAME_ASPECT;
  return { x: wp.x, y: wp.y, w, h };
}

function lerpPoint(a: ResolvedPoint, b: ResolvedPoint, s: number): ResolvedPoint {
  return {
    x: a.x + (b.x - a.x) * s,
    y: a.y + (b.y - a.y) * s,
    w: a.w + (b.w - a.w) * s,
    h: a.h + (b.h - a.h) * s,
  };
}

// Returns x/y as vw/vh translate offsets, and w/h as the canvas's target
// CSS pixel size for the current viewport.
export function interpolateTransform(
  progress: number,
  viewportWidth: number,
  viewportHeight: number
): ResolvedPoint {
  const pts = CONFIG.waypoints;
  const resolve = (wp: Waypoint) => resolvePoint(wp, viewportWidth, viewportHeight);

  if (progress <= pts[0].progress) return resolve(pts[0]);
  if (progress >= pts[pts.length - 1].progress) return resolve(pts[pts.length - 1]);

  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    if (progress >= a.progress && progress <= b.progress) {
      const span = b.progress - a.progress;
      const t = span > 0 ? (progress - a.progress) / span : 1;
      return lerpPoint(resolve(a), resolve(b), smoothstep(t));
    }
  }
  return resolve(pts[0]);
}

export function idleFloat(time: number, reducedMotion: boolean) {
  if (reducedMotion) return { y: 0, rotate: 0 };
  const { ampY, freqY, ampRotate, freqRotate } = CONFIG.idleFloat;
  return {
    y: Math.sin(time * freqY) * ampY,
    rotate: Math.sin(time * freqRotate) * ampRotate,
  };
}
