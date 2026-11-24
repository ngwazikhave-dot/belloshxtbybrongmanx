"use client";

import { useEffect, useRef } from "react";
import { SoapBubbleButton } from "@/components/soap-bubble";

export function WhatsAppAutoOpen({ url, enabled }: { url: string; enabled: boolean }) {
  const opened = useRef(false);
  useEffect(() => {
    if (!enabled || opened.current) return;
    opened.current = true;
    const handle = window.setTimeout(() => {
      const win = window.open(url, "_blank", "noopener,noreferrer");
      if (!win) {
        // Popup blocked: the visible button still works.
      }
    }, 400);
    return () => window.clearTimeout(handle);
  }, [enabled, url]);
  return null;
}

export function ContinueToWhatsApp({ url }: { url: string }) {
  return (
    <SoapBubbleButton
      type="button"
      onClick={() => window.open(url, "_blank", "noopener,noreferrer")}
      className="min-h-12 px-5 text-sm font-semibold"
    >
      Continue to WhatsApp
    </SoapBubbleButton>
  );
}

export function CopyReference({ reference }: { reference: string }) {
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(reference);
        } catch {
          // Clipboard may be unavailable; the reference is visible on the page.
        }
      }}
      className="min-h-11 rounded-full border border-sand px-4 text-sm"
    >
      Copy reference
    </button>
  );
}
