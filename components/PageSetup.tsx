"use client";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { handleProblem, toHandle } from "@/lib/config";

type Initial = { handle: string; display_name: string } | null;
type Check = { state: "idle" | "checking" | "ok" | "bad"; msg?: string };

export function PageSetup({ initial }: { initial: Initial }) {
  const router = useRouter();
  const editing = !!initial;
  const [name, setName] = useState(initial?.display_name ?? "");
  const [handle, setHandle] = useState(initial?.handle ?? "");
  const [handleTouched, setHandleTouched] = useState(editing);
  const [check, setCheck] = useState<Check>({ state: editing ? "ok" : "idle" });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [host, setHost] = useState("dropanote.app");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => setHost(window.location.host), []);

  // Suggest a handle from the name until they type their own.
  useEffect(() => {
    if (!handleTouched) setHandle(toHandle(name));
  }, [name, handleTouched]);

  // Live "is this link free?" check.
  useEffect(() => {
    clearTimeout(timer.current);
    if (!handle) return setCheck({ state: "idle" });
    const problem = handleProblem(handle);
    if (problem) return setCheck({ state: "bad", msg: problem });
    setCheck({ state: "checking" });
    timer.current = setTimeout(async () => {
      const r = await fetch(`/api/handle?h=${encodeURIComponent(handle)}`).then((r) => r.json()).catch(() => null);
      if (!r) return setCheck({ state: "idle" });
      setCheck(r.available ? { state: "ok", msg: "It's yours." } : { state: "bad", msg: r.problem });
    }, 350);
    return () => clearTimeout(timer.current);
  }, [handle]);

  const ready = name.trim() && check.state === "ok";
  const who = name.trim() || "Tobi";

  const hint = useMemo(() => {
    if (!name.trim()) return "Add your name to start.";
    if (check.state !== "ok") return "Pick a link that's free.";
    return editing ? "Looking good." : "You're all set. 🎉";
  }, [name, check.state, editing]);

  async function save() {
    if (!ready || saving) return;
    setSaving(true);
    setError(null);
    const res = await fetch("/api/profile", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ handle, display_name: name }),
    });
    const data = await res.json().catch(() => ({}));
    setSaving(false);
    if (!res.ok) return setError(data.error || "Couldn't save. Try again.");
    if (editing) {
      setSaved(true);
      setTimeout(() => setSaved(false), 2200);
      router.refresh();
    } else router.push("/inbox?welcome=1");
  }

  return (
    <section className="setup">
      <div className="setup-head">
        <p className="kicker">
          <span className="dot" /> {editing ? "Your page" : "One quick step"}
        </p>
        <h1>{editing ? "Edit your page." : "Set up your page."}</h1>
        <p className="setup-sub">
          {editing
            ? "Change your name or your link. Notes you already have stay put."
            : "Takes about a minute. Then share your link and watch the notes roll in."}
        </p>
      </div>

      {/* ── You ── */}
      <div className="setup-block">
        <div className="block-label">
          You
        </div>
        <div className="setup-grid">
          <label className="label">
            Your name
            <input
              className="field"
              value={name}
              maxLength={40}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Tobi"
              autoFocus={!editing}
            />
            <span className="help">This is what people see: &ldquo;Drop a note for {who}&rdquo;.</span>
          </label>
          <label className="label">
            Your link
            <span className={`handle-field ${check.state}`}>
              <span className="prefix">{host}/</span>
              <input
                value={handle}
                maxLength={24}
                onChange={(e) => {
                  setHandleTouched(true);
                  setHandle(e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, ""));
                }}
                placeholder="tobi"
                spellCheck={false}
                autoCapitalize="none"
              />
              <span className="handle-status" aria-live="polite">
                {check.state === "checking" ? "…" : check.state === "ok" ? "✓" : check.state === "bad" ? "✕" : ""}
              </span>
            </span>
            <span className={`help ${check.state === "bad" ? "bad" : check.state === "ok" ? "ok" : ""}`}>
              {check.msg || "Short and easy to share."}
            </span>
          </label>
        </div>
      </div>

      <div className="setup-bar">
        <span className={`setup-hint ${ready ? "ok" : ""}`}>{error ? <span className="bad">{error}</span> : saved ? "Saved ✓" : hint}</span>
        <button className="btn btn-lg" disabled={!ready || saving} onClick={save}>
          {saving ? "Saving…" : editing ? "Save changes" : "Create my page →"}
        </button>
      </div>
    </section>
  );
}
