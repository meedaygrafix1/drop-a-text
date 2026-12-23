import { NextResponse } from "next/server";
import { adminClient, currentUser } from "@/lib/supabase/server";
import { handleProblem } from "@/lib/config";

/** Is this handle free? (Your own current handle counts as free.) */
export async function GET(req: Request) {
  const h = (new URL(req.url).searchParams.get("h") || "").toLowerCase();
  const problem = handleProblem(h);
  if (problem) return NextResponse.json({ available: false, problem });
  const { user } = await currentUser();
  const { data } = await adminClient().from("profiles").select("id").eq("handle", h).maybeSingle();
  const available = !data || data.id === user?.id;
  return NextResponse.json({ available, problem: available ? null : "Taken. Try another." });
}
