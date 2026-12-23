import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Shantell_Sans } from "next/font/google";
import "./globals.css";
import { PRODUCT } from "@/lib/config";
import { StickerDefs } from "@/components/Sticker";

const display = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-display", display: "swap" });
const hand = Shantell_Sans({ subsets: ["latin"], variable: "--font-hand", display: "swap" });


const DESCRIPTION = "Get your own link. Friends drop you a sticky note, and only you get to read them.";

// Share images need a full address. Netlify sets URL to the live site's address.
const SITE = process.env.NEXT_PUBLIC_SITE_URL || process.env.URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: `${PRODUCT} ✦ Notes from your people`,
  description: DESCRIPTION,
  openGraph: { title: `${PRODUCT} ✦`, description: DESCRIPTION, siteName: PRODUCT, type: "website" },
  twitter: { card: "summary_large_image", title: `${PRODUCT} ✦`, description: DESCRIPTION },
};

export const viewport: Viewport = { themeColor: "#0B0A09", viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${hand.variable}`}>
      <body>
        <StickerDefs />
        <div className="bg" aria-hidden="true">
          <span className="blob b1" />
          <span className="blob b2" />
          <span className="blob b3" />
          <span className="grain" />
        </div>
        {children}
      </body>
    </html>
  );
}
