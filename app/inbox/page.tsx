import type { Metadata } from "next";
import { AccountNav } from "@/components/AccountNav";
import { InboxWall } from "@/components/InboxWall";
import { requireMe } from "@/lib/me";
import type { Note } from "@/lib/config";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Your notes · Drop a Note", robots: { index: false, follow: false } };

export default async function InboxPage({ searchParams }: { searchParams: Promise<{ welcome?: string }> }) {
  const { supabase, profile } = await requireMe({ needProfile: true });
  const { welcome } = await searchParams;
  // Database rules only ever return this person's own notes.
  const { data, error } = await supabase.from("notes").select("*").order("created_at", { ascending: false });

  return (
    <main className="stage">
      <AccountNav handle={profile!.handle} current="inbox" />
      {error ? (
        <div className="empty">
          <h2>Couldn&apos;t reach your mailbox.</h2>
          <p>{error.message}</p>
        </div>
      ) : (
        <InboxWall
          initial={(data || []) as Note[]}
          owner={{ handle: profile!.handle, name: profile!.display_name }}
          welcome={welcome === "1"}
        />
      )}
    </main>
  );
}
