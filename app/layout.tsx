import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Shantell_Sans } from "next/font/google";
import "./globals.css";
import { PRODUCT } from "@/lib/config";
import { StickerDefs } from "@/components/Sticker";

const display = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-display", display: "swap" });
const hand = Shantell_Sans({ subsets: ["latin"], variable: "--font-hand", display: "swap" });


export const metadata: Metadata = {
  title: `${PRODUCT} ✦ Notes from your people`,
  description: "Get your own link. Friends drop you a sticky note, then find out how well they really know you.",
  openGraph: {
    title: `${PRODUCT} ✦`,
    description: "Get your own link. Friends drop you a sticky note, then find out how well they really know you.",
  },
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
