"use client";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { MOODS, paperStyle, type MoodId, type Note, type Owner } from "@/lib/config";
import { Sticker } from "./Sticker";
import { ShareModal } from "./ShareModal";

function tilt(id: string) {
  let h = 0;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) | 0;
  return ((Math.abs(h) % 7) - 3) * 0.9;
}

function when(iso: string) {
  return new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

type Filter = "all" | "unread" | MoodId;

export function InboxWall({ initial, owner, welcome }: { initial: Note[]; owner: Owner; welcome?: boolean }) {
  const OWNER = owner.name;
  const [link, setLink] = useState(`/${owner.handle}`);
  useEffect(() => setLink(`${window.location.origin}/${owner.handle}`), [owner.handle]);
  const [notes, setNotes] = useState(initial);
  const [filter, setFilter] = useState<Filter>("all");
  const [openId, setOpenId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [sharing, setSharing] = useState(!!welcome);

  // Close the welcome modal for good: drop ?welcome=1 so a refresh doesn't bring it back.
  const closeShare = useCallback(() => {
    setSharing(false);
    window.history.replaceState(null, "", "/inbox");
  }, []);

  const shareModal = (
    <AnimatePresence>{sharing && <ShareModal name={OWNER} link={link} onClose={closeShare} />}</AnimatePresence>
  );

  const shown = useMemo(
    () =>
      notes.filter((n) =>
        filter === "all"
          ? true
          : filter === "unread"
            ? !n.is_read
            : n.mood === filter,
      ),
    [notes, filter],
  );
  const unread = notes.filter((n) => !n.is_read).length;
  const idx = shown.findIndex((n) => n.id === openId);
  const open = idx >= 0 ? shown[idx] : null;

  const setRead = useCallback((id: string, is_read: boolean) => {
    setNotes((ns) => ns.map((n) => (n.id === id ? { ...n, is_read } : n)));
    fetch(`/api/notes/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_read }),
    });
  }, []);

  const openNote = useCallback(
    (n: Note) => {
      setOpenId(n.id);
      if (!n.is_read) setRead(n.id, true);
    },
    [setRead],
  );

  const go = useCallback(
    (dir: 1 | -1) => {
      if (idx < 0 || shown.length === 0) return;
      openNote(shown[(idx + dir + shown.length) % shown.length]);
    },
    [idx, shown, openNote],
  );

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenId(null);
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, go]);

  async function remove(id: string) {
    if (!confirm("Delete this note for good?")) return;
    const res = await fetch(`/api/notes/${id}`, { method: "DELETE" });
    if (res.ok) {
      setNotes((ns) => ns.filter((n) => n.id !== id));
      setOpenId(null);
    }
  }

  async function copyLink() {
    await navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const moodCounts = notes.reduce<Record<string, number>>((acc, n) => ((acc[n.mood] = (acc[n.mood] || 0) + 1), acc), {});

  if (notes.length === 0) {
    return (
      <section className="inbox">
        <div className="empty">
          <div style={{ display: "flex", justifyContent: "center" }}>
            <Sticker id="holo" size={90} />
          </div>
          <h2>No notes yet, but they&apos;re coming.</h2>
          <p>Share your link in your status, your bio, the group chat. Then watch this wall fill up.</p>
          <div className="share-link">
            <span className="share-url">{link.replace(/^https?:\/\//, "")}</span>
            <button className="btn btn-sm" onClick={copyLink}>
              {copied ? "Copied ✓" : "Copy link"}
            </button>
          </div>
        </div>
        {shareModal}
      </section>
    );
  }

  return (
    <section className="inbox">
      <div className="inbox-head">
        <div>
          <h1>
            {OWNER}, you got <em>{notes.length}</em> {notes.length === 1 ? "note" : "notes"}.
          </h1>
          <div className="inbox-stats">
            {unread > 0 ? `${unread} still unopened. Grab a tea.` : "All read. Your people love you."}
          </div>
        </div>
        <button className="btn btn-ghost" onClick={copyLink}>
          {copied ? "Link copied ✓" : "Copy my link"}
        </button>
      </div>

      <div className="inbox-filters">
        <button className="chip" aria-pressed={filter === "all"} onClick={() => setFilter("all")}>
          Everything <span className="count">{notes.length}</span>
        </button>
        <button className="chip" aria-pressed={filter === "unread"} onClick={() => setFilter("unread")}>
          Unopened <span className="count">{unread}</span>
        </button>
        {(Object.keys(MOODS) as MoodId[])
          .filter((m) => moodCounts[m])
          .map((m) => (
            <button key={m} className="chip" aria-pressed={filter === m} onClick={() => setFilter(m)}>
              {MOODS[m].label} <span className="count">{moodCounts[m]}</span>
            </button>
          ))}
      </div>

      <div className="wall">
        <AnimatePresence initial>
          {shown.map((n, i) => (
            <motion.button
              layout
              key={n.id}
              className="note mini"
              style={{ ...paperStyle(n.paper), rotate: tilt(n.id) }}
              initial={{ opacity: 0, y: 30, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ type: "spring", stiffness: 220, damping: 22, delay: Math.min(i * 0.04, 0.6) }}
              onClick={() => openNote(n)}
            >
              <span className="tape" style={{ width: 80, height: 26, top: -12 }} />
              <span className="note-sticker">
                <Sticker id={n.sticker} size={56} />
              </span>
              <span className="note-head">
                <span className="note-mood">{MOODS[n.mood]?.label ?? "Note"}</span>
                {!n.is_read && <span className="new-badge">NEW</span>}
              </span>
              <span className="mini-text" style={{ display: "-webkit-box" }}>
                {n.message}
              </span>
              <span className="mini-foot">
                <span className="from">— {n.name || "Someone special"}</span>
                <span className="mini-meta">
                  <time dateTime={n.created_at} suppressHydrationWarning>{when(n.created_at)}</time>
                </span>
              </span>
            </motion.button>
          ))}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            className="overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpenId(null)}
          >
            <motion.div
              className="modal"
              onClick={(e) => e.stopPropagation()}
              initial={{ y: 60, scale: 0.9, rotate: -4 }}
              animate={{ y: 0, scale: 1, rotate: 0 }}
              exit={{ y: 40, scale: 0.92, opacity: 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 22 }}
              role="dialog"
              aria-modal="true"
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={open.id}
                  className="note"
                  style={{ ...paperStyle(open.paper), width: "100%" }}
                  initial={{ opacity: 0, x: 40, rotate: 2 }}
                  animate={{ opacity: 1, x: 0, rotate: -1 }}
                  exit={{ opacity: 0, x: -40, rotate: -3 }}
                  transition={{ type: "spring", stiffness: 300, damping: 26 }}
                >
                  <span className="tape" />
                  <motion.span
                    className="note-sticker"
                    initial={{ scale: 2, rotate: -40 }}
                    animate={{ scale: 1, rotate: 12 }}
                    transition={{ type: "spring", stiffness: 400, damping: 14, delay: 0.1 }}
                  >
                    <Sticker id={open.sticker} size={88} />
                  </motion.span>
                  <div className="note-head">
                    <span className="note-mood">✦ {MOODS[open.mood]?.label ?? "Note"}</span>
                  </div>
                  <div className="note-to">Dear {OWNER},</div>
                  <div className="modal-text">{open.message}</div>
                  <div className="mini-foot">
                    <span className="from" style={{ fontSize: 22 }}>
                      — {open.name || "Someone special"}
                    </span>
                    <time dateTime={open.created_at} suppressHydrationWarning>
                      {new Date(open.created_at).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}
                    </time>
                  </div>
                </motion.div>
              </AnimatePresence>

              <div className="modal-actions">
                <button className="btn btn-ghost" onClick={() => go(-1)} aria-label="Previous note">
                  ←
                </button>
                <button className="btn btn-ghost" onClick={() => setRead(open.id, !open.is_read)}>
                  {open.is_read ? "Mark unopened" : "Mark read"}
                </button>
                <button className="btn btn-ghost" onClick={() => remove(open.id)}>
                  Delete
                </button>
                <button className="btn" onClick={() => go(1)} aria-label="Next note">
                  Next →
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      {shareModal}
    </section>
  );
}
