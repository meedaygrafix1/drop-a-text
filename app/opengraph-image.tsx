import { ImageResponse } from "next/og";
import { OG_SIZE, OgCard, ogFonts, ogText } from "@/lib/og";

export const alt = "Drop a Note: get sticky notes from your people";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(<OgCard />, { ...size, fonts: await ogFonts(ogText()) });
}
