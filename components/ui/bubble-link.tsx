"use client";

import { useRouter } from "next/navigation";
import { SoapBubbleButton } from "@/components/soap-bubble";
import type { SoapBubbleSettings } from "@/components/soap-bubble";

type Props = {
  href: string;
  children: React.ReactNode;
  className?: string;
  material?: Partial<SoapBubbleSettings>;
};

export function BubbleLink({ href, children, className, material }: Props) {
  const router = useRouter();
  return (
    <SoapBubbleButton type="button" onClick={() => router.push(href)} className={className} {...material}>
      {children}
    </SoapBubbleButton>
  );
}
