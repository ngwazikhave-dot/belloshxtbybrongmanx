"use client";

import GhostFibers from "@/components/store/ghost-fibers/GhostFibers";
import { useReducedMotion } from "@/components/store/use-reduced-motion";

export function StorefrontBackground() {
  const reducedMotion = useReducedMotion();

  return (
    <div className="fiber-bg" aria-hidden="true">
      <GhostFibers
        glowColor="#5EB4E8"
        lineColor="#FFFFFF"
        secondaryColor="#2F7FBE"
        gradient="along"
        layers={3}
        waves={1}
        twist={1.2}
        threads={72}
        volume={0.7}
        spread={1}
        fiberStyle="dots"
        depthOfField={0.85}
        hoverEffect="focus"
        intro={true}
        mouseInteraction={true}
        lightMode={true}
        glow={0.45}
        brightness={0.85}
        vignette={0.12}
        particles={0.3}
        sparkle={0.35}
        grain={0.04}
        dpr={1}
        paused={reducedMotion}
      />
    </div>
  );
}
