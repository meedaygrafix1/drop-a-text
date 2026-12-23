import { NextResponse } from "next/server";
import { userClient } from "@/lib/supabase/server";

/** Where password-reset email links land: signs them in, then sends them on to set a new password. */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const next = url.searchParams.get("next") || "/inbox";
  const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/inbox";

  if (code) {
    const supabase = await userClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(safeNext, url.origin));
  }
  return NextResponse.redirect(new URL("/login?error=link", url.origin));
}
