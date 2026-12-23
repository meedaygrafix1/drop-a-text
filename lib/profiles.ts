import "server-only";
import { adminClient } from "./supabase/server";
import { HANDLE_RE } from "./config";

export type ProfileRow = { id: string; handle: string; display_name: string };

/** Looks up a public page. Uses the admin client, so callers must only pass on safe fields. */
export async function profileByHandle(handle: string): Promise<ProfileRow | null> {
  const h = handle.toLowerCase();
  if (!HANDLE_RE.test(h)) return null;
  const { data } = await adminClient()
    .from("profiles")
    .select("id, handle, display_name")
    .eq("handle", h)
    .maybeSingle();
  return (data as ProfileRow) ?? null;
}
