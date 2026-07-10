import SiteNav from "./SiteNav";
import ScrollScrubCanvas from "./ScrollScrubCanvas";
import ContentLayer from "./ContentLayer";
import { CONFIG } from "@/lib/config";

// The "travelling companion" — unchanged. Everything here is exactly what
// app/page.tsx used to render directly; only mounted for viewportWidth >
// CONFIG.mobileBreakpointPx (see Experience.tsx).
export default function DesktopExperience() {
  return (
    <main id="top">
      <SiteNav />
      <ScrollScrubCanvas />
      {/* No vignette, no mask: the video's own background is #000000, same
          as CONFIG.bg, so it already IS the page — nothing else needed. */}
      <ContentLayer />
      <div style={{ height: `${CONFIG.spacerVh}vh` }} aria-hidden />
    </main>
  );
}
