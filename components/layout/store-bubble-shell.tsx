"use client";

import { useRef } from "react";
import { SoapBubbleMaterial } from "@/components/soap-bubble";
import { lightMaterial } from "@/lib/soap-bubble-theme";

export function StoreBubbleShell({ children }: { children: React.ReactNode }) {
  const backdrop = useRef<HTMLDivElement>(null);
  return (
    <div ref={backdrop} className="min-h-screen">
      <SoapBubbleMaterial {...lightMaterial} backdrop={backdrop}>
        {children}
      </SoapBubbleMaterial>
    </div>
  );
}
