"use client";

import type { CSSProperties } from "react";
import { useReveal } from "@/lib/use-reveal";
import { Button } from "@/components/ui/button";

function revealStyle(visible: boolean): CSSProperties {
  return {
    opacity: visible ? 1 : 0,
    transform: visible ? "translateY(0)" : "translateY(20px)",
    transition: "opacity 0.7s ease-out, transform 0.7s ease-out",
  };
}

const SPECS: { label: string; value: string }[] = [
  { label: "Calibre", value: "AE-01" },
  { label: "Power reserve", value: "42h" },
  { label: "Frequency", value: "28,800 vph" },
  { label: "Jewels", value: "21" },
  { label: "Case", value: "40mm steel" },
  { label: "Crystal", value: "Sapphire front & back" },
];

const MATERIALS = ["Sapphire crystal", "Rose-gold bridges", "Blued steel hands", "Polished 316L"];

function StorySection() {
  const { ref, visible } = useReveal<HTMLDivElement>();
  return (
    <section className="px-8 py-28 text-center">
      <div ref={ref} style={revealStyle(visible)} className="mx-auto max-w-md">
        <span className="mx-auto mb-6 block h-px w-10 bg-accent/70" />
        <h2 className="font-display text-ink text-3xl font-medium tracking-wide">
          Some objects tell time. This one shows you how.
        </h2>
        <p className="font-ui text-ink-muted mt-5 text-base leading-relaxed">
          AEVUM&apos;s skeleton calibre is built in the open — every gear, jewel, and bridge
          visible, so the watch never stops explaining itself.
        </p>
      </div>
    </section>
  );
}

function SpecsSection() {
  const { ref, visible } = useReveal<HTMLDivElement>();
  return (
    <section className="border-t border-white/10 px-8 py-24">
      <div ref={ref} style={revealStyle(visible)} className="mx-auto max-w-md">
        <h3 className="font-ui text-accent mb-8 text-center text-xs tracking-[0.2em] uppercase">
          The Case
        </h3>
        <dl>
          {SPECS.map((spec) => (
            <div
              key={spec.label}
              className="flex items-baseline justify-between border-b border-white/10 py-4 first:pt-0 last:border-b-0"
            >
              <dt className="font-ui text-ink-muted text-xs tracking-[0.15em] uppercase">
                {spec.label}
              </dt>
              <dd className="font-display text-ink text-lg">{spec.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

function MaterialsSection() {
  const { ref, visible } = useReveal<HTMLDivElement>();
  return (
    <section className="border-t border-white/10 px-8 py-24 text-center">
      <div ref={ref} style={revealStyle(visible)} className="mx-auto max-w-md">
        <h3 className="font-ui text-accent mb-8 text-xs tracking-[0.2em] uppercase">Materials</h3>
        <ul className="divide-y divide-white/10">
          {MATERIALS.map((material) => (
            <li key={material} className="font-display text-ink py-4 text-xl first:pt-0">
              {material}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function CtaSection() {
  const { ref, visible } = useReveal<HTMLDivElement>();
  return (
    <section id="reserve" className="border-t border-white/10 px-8 py-28 text-center">
      <div ref={ref} style={revealStyle(visible)} className="mx-auto flex max-w-md flex-col items-center gap-6">
        <h2 className="font-display text-ink text-3xl font-medium">Reserve yours.</h2>
        <p className="font-ui text-ink-muted text-sm leading-relaxed">
          Limited to 100 pieces.
        </p>
        <Button
          data-cta-button
          render={<a href="#reserve" />}
          nativeButton={false}
          className="h-auto rounded-full border border-accent/40 bg-accent px-8 py-3 text-sm font-medium tracking-wide text-[#14120b] transition-all duration-300 hover:border-accent-light hover:bg-accent-light"
        >
          Register interest
        </Button>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-white/10 px-8 py-10 text-center">
      <p className="font-ui text-ink-muted/80 text-xs tracking-wide">
        AEVUM — assembled in Switzerland · © 2026 · concept piece.
      </p>
    </footer>
  );
}

export default function MobileSections() {
  return (
    <div className="bg-bg-deep relative">
      <StorySection />
      <SpecsSection />
      <MaterialsSection />
      <CtaSection />
      <Footer />
    </div>
  );
}
