import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/AuthForm";
import { Nav } from "@/components/Nav";
import { currentUser } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "New password · Drop a Note" };

export default async function Page({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { user } = await currentUser();
  const { error } = await searchParams;
  if (!user) redirect("/forgot");
  return (
    <main className="stage">
      <Nav />
      <section className="auth">
        <AuthForm mode="reset" notice={error === "link" ? "That link expired or was already used. Try again." : undefined} />
      </section>
    </main>
  );
}
