import { ImageResponse } from "next/og";
import { profileByHandle } from "@/lib/profiles";
import { OG_SIZE, OgCard, ogFonts, ogText } from "@/lib/og";

export const alt = "Drop a note for them before the year ends";
export const size = OG_SIZE;
export const contentType = "image/png";

/** Someone's own card: "Drop a note for Tobi", with their name on the notes. */
export default async function Image({ params }: { params: Promise<{ handle: string }> }) {
  const p = await profileByHandle((await params).handle);
  const name = p?.display_name;
  return new ImageResponse(<OgCard name={name} />, { ...size, fonts: await ogFonts(ogText(name)) });
}
