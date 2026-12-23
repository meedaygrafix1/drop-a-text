import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Experience from "@/components/Experience";
import { profileByHandle } from "@/lib/profiles";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ handle: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await profileByHandle((await params).handle);
  if (!p) return { title: "Page not found · Drop a Note" };
  const title = `Drop a note for ${p.display_name} ✦`;
  const description = `Leave ${p.display_name} a note before the year ends. Only they get to read it.`;
  return { title, description, openGraph: { title, description }, twitter: { card: "summary_large_image", title, description } };
}

/** Someone's public page. Only safe fields reach the browser. */
export default async function OwnerPage({ params }: Props) {
  const p = await profileByHandle((await params).handle);
  if (!p) notFound();
  return <Experience owner={{ handle: p.handle, name: p.display_name }} />;
}
