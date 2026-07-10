// Single tunable source of truth for the whole scroll-scrubbed journey.
// Desktop (>700px) is the "travelling companion": full-screen cover at the
// ends, docked contain-fit side-to-side in the middle. Mobile (<=700px) is a
// completely different pattern — a pinned hero that assembles the watch,
// then normal flowing content sections (see app/components/mobile/*) — the
// two share only the frames, the black void/filter/mask, and the scrub
// engine's easing discipline, not the waypoint system below.
export type Waypoint =
  | { progress: number; x: number; y: number; fit: "cover" }
  | { progress: number; x: number; y: number; fit: "contain"; scale: number };

export const CONFIG = {
  // Tall spacer that sets total scroll distance for the desktop 0..1 journey.
  spacerVh: 680,

  // Progress easing, applied once per rAF tick to the single shared
  // eased-progress value that every visual derives from. Shared by both the
  // desktop page-wide engine and the mobile pinned-hero's zone-local engine.
  ease: 0.08,
  snapEpsilon: 0.0001,

  // Docked ("contain") canvas base footprint (vw), scaled per waypoint below.
  // Full-screen ("cover") waypoints ignore this and size to the viewport.
  canvasBaseWidthVw: 62,

  // Page background — pure black. The video's own background isn't a flat
  // color though (it varies from #000000 up to a blue-grey studio floor
  // around rgb(19,19,27)), so matching a single page color can't fully hide
  // it — the filter + mask below do the actual blending work.
  bg: "#000000",

  // Applied to the canvas as a CSS filter, alongside the mask below. Darkens
  // the video's background variation (the blue-grey studio floor) toward
  // black; the watch is bright enough to survive it. Push contrast further
  // if the floor still reads as a surface; back off if watch shadow detail
  // goes muddy. Shared identically by desktop and the mobile hero.
  filter: {
    brightness: 1.04,
    contrast: 1.3,
  },

  // Wide edge feather, paired with the filter above. Intentionally wide
  // (opaque out to `innerStop`) so it only ever touches the outer background
  // margin — never the watch or its floating parts, which stay within it.
  // Lower innerStop/outerStop (toward 85/72) if a rectangle is still
  // traceable; raise them (toward 92/82) if any part of the watch fades.
  // Shared identically by desktop and the mobile hero.
  edgeMask: {
    enabled: true,
    ellipse: "85% 85%",
    at: "50% 50%",
    innerStop: 72,
    outerStop: 100,
  },

  // When a "cover" waypoint has to crop the 16:9 frame to fill a viewport of
  // a different aspect (short/wide windows), bias the visible crop window
  // upward so the exploded parts near the top survive; 0 keeps the top edge,
  // 1 keeps the bottom edge, 0.5 is centered. Raise toward 0.5 if the top
  // still clips badly; the resting surface at the bottom is fine to lose.
  // Desktop only — the mobile hero never crops (always contain-fit).
  coverCropAnchorY: 0.02,

  // Desktop only (viewportWidth >= mobileBreakpointPx). Full-screen at
  // open/finale, docks small side-to-side in the middle to make room for
  // content. "cover" waypoints fill the viewport (cropping only if the
  // viewport aspect isn't 16:9); "contain" waypoints show the whole frame,
  // never cropped. Interpolated with smoothstep, never linear.
  waypoints: [
    { progress: 0.0, x: 0, y: 0, fit: "cover" }, // full-screen hero
    { progress: 0.1, x: 0, y: 0, fit: "cover" }, // still full-screen
    { progress: 0.3, x: -18, y: 0, fit: "contain", scale: 0.68 }, // docks left
    { progress: 0.5, x: 18, y: 0, fit: "contain", scale: 0.68 }, // docks right
    { progress: 0.68, x: -18, y: 0, fit: "contain", scale: 0.68 }, // docks left
    { progress: 0.85, x: 0, y: 0, fit: "cover" }, // full-screen finale
    { progress: 1.0, x: 0, y: 0, fit: "cover" }, // holds full-screen for the close
  ] as Waypoint[],

  // Weightless drift layered on top of the scroll transform, independent of
  // scroll. Disabled entirely under prefers-reduced-motion. Shared by
  // desktop and the mobile hero.
  idleFloat: {
    ampY: 6,
    freqY: 0.0006,
    ampRotate: 0.4,
    freqRotate: 0.0004,
  },

  // At/below this viewport width the mobile experience (pinned hero + flowing
  // sections) replaces the desktop one entirely — see app/components/Experience.tsx,
  // which watches this via matchMedia and recomputes on resize/orientation change.
  mobileBreakpointPx: 700,

  // Mobile-only pinned hero: a sticky full-screen zone with this much scroll
  // distance behind it. `scale` is the fraction of the true contain-fit box
  // (bound by whichever viewport axis is tighter — on a portrait phone
  // that's always width, since 16:9 is landscape) the watch fills; big
  // enough to feel present without any part ever touching the edge. If the
  // top floating parts do touch the edge, drop toward 0.90 rather than
  // reintroducing any side travel or cropping.
  mobileHero: {
    spacerVh: 320,
    scale: 0.94,
  },

  // On mobile, load only every Nth frame to keep preload memory/decode cost
  // down (240 -> 120 frames at stride 2) — smooth scrubbing over pixel-perfect
  // granularity. Desktop always loads every frame.
  mobileFrameStride: 2,

  // Content blocks fade/rise over this fraction of their window at each end.
  contentFade: 0.03,

  // Mobile pinned-hero beat headlines fade/rise over this fraction of their
  // window — wider than desktop's since there are only 3, spaced further apart.
  mobileHeroFade: 0.06,
};
