"use client";

import dynamic from "next/dynamic";

const PatternWaves = dynamic(() => import("@/components/store/pattern-waves/PatternWaves"), { ssr: false });

export function StorefrontBackground() {
  return (
    <div className="storefront-wave-bg" aria-hidden="true">
      <PatternWaves
        preset="silk"
        color="#ffffff"
        backgroundColor="#000000"
        fade="edges"
        interactive
        cursorSize={50}
        cursorStrength={0.6}
      />
    </div>
  );
}
