import type { Metadata } from "next";
import { Barlow_Condensed, Outfit } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

const barlow = Barlow_Condensed({
  variable: "--font-barlow",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "swap",
});
const outfit = Outfit({ variable: "--font-outfit", subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://belloshxtbybrongman.us.ci"),
  title: { default: "BELLO$HXT by Brongman", template: "%s · BELLO$HXT" },
  description: "First Grade. Best Finds. Better Prices. Carefully selected thrift fashion, shoes and pre-owned iPhones in Lilongwe, Malawi.",
  openGraph: {
    title: "BELLO$HXT by Brongman",
    description: "First Grade. Best Finds. Better Prices.",
    images: ["/branding/og.jpg"],
    type: "website",
    locale: "en_MW",
    siteName: "BELLO$HXT by Brongman",
  },
  twitter: {
    card: "summary_large_image",
    title: "BELLO$HXT by Brongman",
    description: "First Grade. Best Finds. Better Prices.",
    images: ["/branding/og.jpg"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${barlow.variable} ${outfit.variable}`}>
      <body>
        {children}
        <Toaster position="bottom-center" richColors closeButton />
      </body>
    </html>
  );
}
