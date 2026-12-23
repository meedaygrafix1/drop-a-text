"use client";
import { useMemo, useState } from "react";
import type { AdminUser } from "@/lib/admin";

type Filter = "all" | "live" | "nopage" | "unconfirmed";
type Sort = "joined" | "notes" | "lastSeen";

const FILTERS: { id: Filter; label: string; test: (u: AdminUser) => boolean }[] = [
  { id: "all", label: "Everyone", test: () => true },
  { id: "live", label: "Page live", test: (u) => !!u.handle },
  { id: "nopage", label: "No page yet", test: (u) => u.confirmed && !u.handle },
  { id: "unconfirmed", label: "Unconfirmed", test: (u) => !u.confirmed },
];

function ago(iso: string | null) {
  if (!iso) return "Never";
  const s = (Date.now() - +new Date(iso)) / 1000;
  if (s < 60) return "Just now";
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  if (s < 86400 * 30) return `${Math.floor(s / 86400)}d ago`;
  return new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}

const fullDate = (iso: string | null) =>
  iso ? new Date(iso).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" }) : "";

function Status({ u }: { u: AdminUser }) {
  if (!u.confirmed) return <span className="admin-pill warn">Unconfirmed</span>;
  if (!u.handle) return <span className="admin-pill">No page</span>;
  return <span className="admin-pill ok">Live</span>;
}

export function AdminUsers({ users }: { users: AdminUser[] }) {
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [sort, setSort] = useState<Sort>("joined");
  const [copied, setCopied] = useState(false);

  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const test = FILTERS.find((f) => f.id === filter)!.test;
    const time = (iso: string | null) => (iso ? +new Date(iso) : 0);
    return users
      .filter(test)
      .filter((u) => !needle || [u.email, u.name, u.handle].some((v) => v?.toLowerCase().includes(needle)))
      .sort((a, b) =>
        sort === "notes" ? b.notes - a.notes : sort === "lastSeen" ? time(b.lastSeen) - time(a.lastSeen) : time(b.joined) - time(a.joined),
      );
  }, [users, q, filter, sort]);

  async function copyEmails() {
    await navigator.clipboard.writeText(shown.map((u) => u.email).join(", "));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="admin-panel">
      <div className="admin-tools">
        <input
          className="field admin-search"
          type="search"
          placeholder="Search name, email or link…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          aria-label="Search users"
        />
        <div className="chips">
          {FILTERS.map((f) => (
            <button key={f.id} className="chip" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>
              {f.label} <span className="count">{users.filter(f.test).length}</span>
            </button>
          ))}
        </div>
        <div className="admin-tools-end">
          <label className="admin-sort">
            Sort
            <select className="field" value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
              <option value="joined">Newest</option>
              <option value="lastSeen">Last seen</option>
              <option value="notes">Most notes</option>
            </select>
          </label>
          <button className="btn btn-sm btn-ghost" onClick={copyEmails} disabled={shown.length === 0}>
            {copied ? "Copied ✓" : `Copy ${shown.length} email${shown.length === 1 ? "" : "s"}`}
          </button>
        </div>
      </div>

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Person</th>
              <th>Page</th>
              <th className="num">Notes</th>
              <th>Joined</th>
              <th>Last seen</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((u) => (
              <tr key={u.id}>
                <td>
                  <div className="admin-person">
                    <span className="admin-avatar" aria-hidden="true">
                      {(u.name || u.email || "?").trim().charAt(0).toUpperCase()}
                    </span>
                    <span className="admin-who">
                      <strong>{u.name || "No name yet"}</strong>
                      <span>{u.email}</span>
                    </span>
                  </div>
                </td>
                <td>
                  {u.handle ? (
                    <a href={`/${u.handle}`} target="_blank" rel="noreferrer" className="admin-link">
                      /{u.handle} ↗
                    </a>
                  ) : (
                    <span className="admin-muted">None</span>
                  )}
                </td>
                <td className="num">
                  <strong>{u.notes}</strong>
                  {u.unread > 0 && <span className="admin-muted"> · {u.unread} new</span>}
                </td>
                <td title={fullDate(u.joined)} suppressHydrationWarning>
                  {ago(u.joined)}
                </td>
                <td title={fullDate(u.lastSeen)} suppressHydrationWarning>
                  {ago(u.lastSeen)}
                </td>
                <td>
                  <Status u={u} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {shown.length === 0 && <div className="admin-empty">Nobody matches that.</div>}
      </div>
    </div>
  );
}
