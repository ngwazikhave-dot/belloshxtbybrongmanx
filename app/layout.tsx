import type { Metadata } from "next";
import { Fraunces, Outfit } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

const fraunces = Fraunces({ variable: "--font-fraunces", subsets: ["latin"] });
const outfit = Outfit({ variable: "--font-outfit", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: { default: "BELLO$HXT by Brongman", template: "%s · BELLO$HXT" },
  description: "First Grade. Best Finds. Better Prices. Carefully selected thrift fashion, shoes and pre-owned iPhones in Lilongwe.",
  openGraph: {
    title: "BELLO$HXT by Brongman",
    description: "First Grade. Best Finds. Better Prices.",
    images: ["/branding/og.jpg"],
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${fraunces.variable} ${outfit.variable}`}>
      <body>
        {children}
        <Toaster position="bottom-center" richColors closeButton />
      </body>
    </html>
  );
}
