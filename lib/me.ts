import "server-only";
import { redirect } from "next/navigation";
import { currentUser } from "./supabase/server";

export type MyProfile = { id: string; handle: string; display_name: string };

/** The signed-in person and their profile. Sends them to sign in (or setup) when needed. */
export async function requireMe(opts: { needProfile: boolean }) {
  const { supabase, user } = await currentUser();
  if (!user) redirect("/login");
  const { data } = await supabase.from("profiles").select("id, handle, display_name").eq("id", user.id).maybeSingle();
  const profile = (data as MyProfile | null) ?? null;
  if (opts.needProfile && !profile) redirect("/onboarding");
  return { supabase, user, profile };
}
