import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { AccountNav } from "@/components/AccountNav";
import { AdminUsers } from "@/components/AdminUsers";
import { currentUser } from "@/lib/supabase/server";
import { isAdmin, loadUsers } from "@/lib/admin";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin · Drop a Note", robots: { index: false, follow: false } };

const WEEK = 7 * 24 * 60 * 60 * 1000;

/** Private: only emails in ADMIN_EMAILS. Everyone else gets a normal 404. */
export default async function AdminPage() {
  const { user } = await currentUser();
  if (!user) redirect("/login");
  if (!isAdmin(user.email)) notFound();

  const users = await loadUsers();
  const now = Date.now();
  const recent = (iso: string | null) => !!iso && now - +new Date(iso) < WEEK;

  const stats = [
    { label: "Accounts", value: users.length, sub: `${users.filter((u) => recent(u.joined)).length} this week` },
    { label: "Pages live", value: users.filter((u) => u.handle).length, sub: `${users.filter((u) => !u.handle).length} not set up` },
    { label: "Notes received", value: users.reduce((n, u) => n + u.notes, 0), sub: `${users.reduce((n, u) => n + u.unread, 0)} unread` },
    { label: "Active this week", value: users.filter((u) => recent(u.lastSeen)).length, sub: "signed in" },
    { label: "Notes this week", value: users.reduce((n, u) => n + u.notesWeek, 0), sub: "across all pages" },
  ];

  return (
    <main className="stage">
      <AccountNav />
      <section className="admin">
        <div className="admin-head">
          <p className="kicker">
            <span className="dot" /> Admin
          </p>
          <h1>Users</h1>
        </div>
        <div className="admin-stats">
          {stats.map((s) => (
            <div key={s.label} className="admin-stat">
              <span className="admin-stat-label">{s.label}</span>
              <span className="admin-stat-value">{s.value.toLocaleString()}</span>
              <span className="admin-stat-sub">{s.sub}</span>
            </div>
          ))}
        </div>
        <AdminUsers users={users} />
      </section>
    </main>
  );
}
