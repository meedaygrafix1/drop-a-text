import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/AuthForm";
import { Nav } from "@/components/Nav";
import { currentUser } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Get your link · Drop a Note" };

export default async function Page({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { user } = await currentUser();
  const { error } = await searchParams;
  if (user) redirect("/inbox");
  return (
    <main className="stage">
      <Nav />
      <section className="auth">
        <AuthForm mode="signup" notice={error === "link" ? "That link expired or was already used. Try again." : undefined} />
      </section>
    </main>
  );
}
