import { NextResponse } from "next/server";
import { currentUser } from "@/lib/supabase/server";
import { handleProblem } from "@/lib/config";

/** Creates or updates the signed-in person's page. */
export async function POST(req: Request) {
  const { supabase, user } = await currentUser();
  if (!user) return NextResponse.json({ error: "Please sign in again." }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const handle = String(body.handle || "").trim().toLowerCase();
  const display_name = String(body.display_name || "").trim().slice(0, 40);

  const problem = handleProblem(handle);
  if (problem) return NextResponse.json({ error: `Link: ${problem}` }, { status: 400 });
  if (!display_name) return NextResponse.json({ error: "Add your name." }, { status: 400 });

  const { error } = await supabase.from("profiles").upsert(
    { id: user.id, handle, display_name, updated_at: new Date().toISOString() },
    { onConflict: "id" },
  );
  if (error) {
    if (error.code === "23505") return NextResponse.json({ error: "That link is taken. Try another." }, { status: 409 });
    console.error(error);
    return NextResponse.json({ error: "Couldn't save. Please try again." }, { status: 500 });
  }
  return NextResponse.json({ ok: true, handle });
}
