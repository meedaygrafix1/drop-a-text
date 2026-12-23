import "server-only";
import { adminClient } from "./supabase/server";

/** Who may open /admin: a comma-separated list of emails in ADMIN_EMAILS. */
export function isAdmin(email: string | undefined | null) {
  if (!email) return false;
  const list = (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return list.includes(email.toLowerCase());
}

/** One row per account. Only these fields reach the browser. */
export type AdminUser = {
  id: string;
  email: string;
  joined: string;
  lastSeen: string | null;
  name: string | null;
  handle: string | null;
  notes: number;
  notesWeek: number;
  unread: number;
  lastNote: string | null;
};

/** Reads every account, page and note count. Uses the admin client, so call it only after isAdmin(). */
export async function loadUsers(): Promise<AdminUser[]> {
  const db = adminClient();

  const accounts = [];
  for (let page = 1; ; page++) {
    const { data, error } = await db.auth.admin.listUsers({ page, perPage: 1000 });
    if (error) throw error;
    accounts.push(...data.users);
    if (data.users.length < 1000) break;
  }

  const { data: profiles, error: pErr } = await db.from("profiles").select("id, handle, display_name");
  if (pErr) throw pErr;

  // Supabase returns at most 1000 rows a request, so read notes in pages.
  const notes: { owner_id: string; is_read: boolean; created_at: string }[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await db
      .from("notes")
      .select("owner_id, is_read, created_at")
      .order("created_at", { ascending: false })
      .range(from, from + 999);
    if (error) throw error;
    notes.push(...data);
    if (data.length < 1000) break;
  }

  const byProfile = new Map((profiles ?? []).map((p) => [p.id, p]));
  const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const tally = new Map<string, { notes: number; notesWeek: number; unread: number; lastNote: string | null }>();
  for (const n of notes) {
    const t = tally.get(n.owner_id) ?? { notes: 0, notesWeek: 0, unread: 0, lastNote: n.created_at };
    t.notes++;
    if (+new Date(n.created_at) > weekAgo) t.notesWeek++;
    if (!n.is_read) t.unread++;
    tally.set(n.owner_id, t);
  }

  return accounts
    .map((a) => {
      const p = byProfile.get(a.id);
      const t = tally.get(a.id);
      return {
        id: a.id,
        email: a.email ?? "",
        joined: a.created_at,
        lastSeen: a.last_sign_in_at ?? null,
        name: p?.display_name ?? null,
        handle: p?.handle ?? null,
        notes: t?.notes ?? 0,
        notesWeek: t?.notesWeek ?? 0,
        unread: t?.unread ?? 0,
        lastNote: t?.lastNote ?? null,
      };
    })
    .sort((a, b) => +new Date(b.joined) - +new Date(a.joined));
}
