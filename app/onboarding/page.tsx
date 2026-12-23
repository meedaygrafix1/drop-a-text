import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AccountNav } from "@/components/AccountNav";
import { PageSetup } from "@/components/PageSetup";
import { requireMe } from "@/lib/me";

export const metadata: Metadata = { title: "Set up your page · Drop a Note" };

export default async function Onboarding() {
  const { profile } = await requireMe({ needProfile: false });
  if (profile) redirect("/inbox");
  return (
    <main className="stage">
      <AccountNav />
      <PageSetup initial={null} />
    </main>
  );
}
