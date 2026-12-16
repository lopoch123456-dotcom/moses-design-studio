import type { ReactNode } from "react";

// Landing hero backdrop: the ascii-sharks component (pixel sharks chasing fish schools),
// mounted as a background-only page. Move the pointer over the water to scatter the fish.
export function HeroOcean({ children }: { children: ReactNode }) {
  return <div className="absolute inset-0 overflow-hidden bg-black">
    <iframe
      src="/motion/ascii-sharks-hero.html"
      title="Pixel sharks and fish schools"
      aria-hidden="true"
      tabIndex={-1}
      loading="lazy"
      className="absolute inset-0 size-full border-0"
    />
    {children}
  </div>;
}
