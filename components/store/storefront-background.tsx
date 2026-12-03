"use client";

import GhostFibers from "@/components/store/ghost-fibers/GhostFibers";

export function StorefrontBackground() {
  return (
    <div className="fiber-bg" aria-hidden="true">
      <GhostFibers
        glowColor="#C8F31D"
        lineColor="#F4F1E8"
        secondaryColor="#6C7A22"
        gradient="along"
        speed={0}
        layers={2}
        waves={0.15}
        twist={0.8}
        threads={24}
        volume={0.4}
        spread={0.75}
        fiberStyle="lines"
        depthOfField={0.2}
        hoverEffect="none"
        intro={false}
        mouseInteraction={false}
        pulseOnClick={false}
        lightMode={false}
        glow={0}
        brightness={0.22}
        vignette={0.12}
        particles={0}
        sparkle={0}
        grain={0.01}
        dpr={1}
        paused
      />
    </div>
  );
}
