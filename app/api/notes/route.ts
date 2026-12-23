import { NextResponse } from "next/server";
import { adminClient } from "@/lib/supabase/server";
import { profileByHandle } from "@/lib/profiles";
import { MAX_MESSAGE, MAX_NAME, MOODS, PAPERS, PICKABLE_STICKERS } from "@/lib/config";

// Light rate limit per IP. It resets when the server restarts, which is fine at this scale.
const hits = new Map<string, number[]>();
const WINDOW = 10 * 60 * 1000;
const LIMIT = 8;

function limited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < WINDOW);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > LIMIT;
}

/** A visitor delivers a note to someone's page. No account needed. */
export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }

  // Honeypot: real people never fill the hidden "website" field.
  if (typeof body.website === "string" && body.website.length > 0) return NextResponse.json({ ok: true });

  const ip = (req.headers.get("x-forwarded-for") || "local").split(",")[0].trim();
  if (limited(ip)) return NextResponse.json({ error: "Easy there! Try again in a few minutes." }, { status: 429 });

  const profile = typeof body.handle === "string" ? await profileByHandle(body.handle) : null;
  if (!profile) return NextResponse.json({ error: "This page doesn't exist anymore." }, { status: 404 });

  const message = typeof body.message === "string" ? body.message.trim() : "";
  const name = typeof body.name === "string" ? body.name.trim().slice(0, MAX_NAME) : "";
  const mood = typeof body.mood === "string" && body.mood in MOODS ? body.mood : "hello";
  const paper = typeof body.paper === "string" && body.paper in PAPERS ? body.paper : "butter";
  const sticker =
    typeof body.sticker === "string" && (PICKABLE_STICKERS as readonly string[]).includes(body.sticker) ? body.sticker : "star";

  if (!message) return NextResponse.json({ error: "Your note is empty." }, { status: 400 });
  if (message.length > MAX_MESSAGE) return NextResponse.json({ error: "That note is a bit too long." }, { status: 400 });
  if (!name) return NextResponse.json({ error: "Sign your note so they know who it's from." }, { status: 400 });

  const { error } = await adminClient()
    .from("notes")
    .insert({ owner_id: profile.id, message, name, mood, paper, sticker });
  if (error) {
    console.error(error);
    return NextResponse.json({ error: "Couldn't deliver it. Please try again." }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
