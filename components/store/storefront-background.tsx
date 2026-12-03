"use client";

import dynamic from "next/dynamic";

const MicroSlats = dynamic(() => import("@/components/store/micro-slats/MicroSlats"), { ssr: false });

export function StorefrontBackground() {
  return (
    <div className="slats-bg" aria-hidden="true">
      <MicroSlats
        preset="swell"
        color="#C8F31D"
        glintColor="#F4F1E8"
        backgroundColor="transparent"
        slatWidth={5}
        slatHeight={11}
        gap={9}
        roundness={0.72}
        speed={0.12}
        direction={250}
        chop={0.55}
        stretch={0}
        glint={0.18}
        contrast={1.1}
        perspective={0.42}
        fog={0.72}
        interactive
        cursorStrength={0.18}
        cursorSize={40}
        swirl={0.14}
        trail={0.8}
        lean={0.08}
        intro={false}
      />
    </div>
  );
}
