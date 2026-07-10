import MobileTopBar from "./mobile/MobileTopBar";
import MobilePinnedHero from "./mobile/MobilePinnedHero";
import MobileSections from "./mobile/MobileSections";

// Pinned-hero-then-sections — a deliberately different pattern from the
// desktop "travelling companion". The watch assembles once, pinned; once
// assembled it releases and normal content sections flow beneath it.
export default function MobileExperience() {
  return (
    <main id="top">
      <MobileTopBar />
      <MobilePinnedHero />
      <MobileSections />
    </main>
  );
}
