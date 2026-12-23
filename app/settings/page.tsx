import type { Metadata } from "next";
import { AccountNav } from "@/components/AccountNav";
import { PageSetup } from "@/components/PageSetup";
import { requireMe } from "@/lib/me";

export const metadata: Metadata = { title: "Edit your page · Drop a Note" };
export const dynamic = "force-dynamic";

export default async function Settings() {
  const { profile } = await requireMe({ needProfile: true });
  return (
    <main className="stage">
      <AccountNav handle={profile!.handle} current="settings" />
      <PageSetup initial={{ handle: profile!.handle, display_name: profile!.display_name }} />
    </main>
  );
}
