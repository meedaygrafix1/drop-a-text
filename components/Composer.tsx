"use client";
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";
import {
  MAX_MESSAGE,
  MAX_NAME,
  MOODS,
  PAPERS,
  PICKABLE_STICKERS,
  paperStyle,
  type MoodId,
  type PaperId,
  type StickerId,
  type Draft,
} from "@/lib/config";
import { Sticker } from "./Sticker";

const PLACEHOLDERS: Record<MoodId, string> = {
  thanks: "Thank you for…",
  memory: "Remember when we…",
  wish: "This coming year, I hope you…",
  advice: "Okay, hear me out…",
  roast: "With love: you really need to stop…",
  hello: "Hey! Just wanted to say…",
};

export function Composer({ ownerName, initial, onDone }: { ownerName: string; initial?: Draft | null; onDone: (d: Draft) => Promise<string | null> }) {
  const [message, setMessage] = useState(initial?.message ?? "");
  const [name, setName] = useState(initial?.name ?? "");
  const [mood, setMood] = useState<MoodId>(initial?.mood ?? "thanks");
  const [paper, setPaper] = useState<PaperId>(initial?.paper ?? "butter");
  const [sticker, setSticker] = useState<StickerId>(initial?.sticker ?? "heart");
  const [stickerTouched, setStickerTouched] = useState(!!initial);
  const [leaving, setLeaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const honeypot = useRef<HTMLInputElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const [ghost, setGhost] = useState(0);
  const textRef = useRef<HTMLTextAreaElement>(null);

  // A gentle 3D tilt that follows the pointer.
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rotY = useSpring(useTransform(mx, [-0.5, 0.5], [-5, 5]), { stiffness: 150, damping: 18 });
  const rotX = useSpring(useTransform(my, [-0.5, 0.5], [4, -4]), { stiffness: 150, damping: 18 });

  useEffect(() => {
    textRef.current?.focus({ preventScroll: true });
  }, []);

  const pickMood = (m: MoodId) => {
    setMood(m);
    if (!stickerTouched) setSticker(MOODS[m].sticker as StickerId);
  };

  const canSend = message.trim().length > 0 && message.length <= MAX_MESSAGE && !leaving;

  async function send() {
    if (!canSend) return;
    if (!name.trim()) {
      // No anonymous notes: nudge them to sign it.
      setGhost((g) => g + 1);
      nameRef.current?.focus();
      return;
    }
    setLeaving(true);
    setError(null);
    const problem = await onDone({ message, name, mood, paper, sticker, website: honeypot.current?.value || "" });
    if (problem) {
      setLeaving(false);
      setError(problem);
    }
  }

  const left = MAX_MESSAGE - message.length;

  return (
    <section className="composer">
      <div
        className="composer-card-wrap"
        onPointerMove={(e) => {
          if (e.pointerType !== "mouse") return;
          const r = e.currentTarget.getBoundingClientRect();
          mx.set((e.clientX - r.left) / r.width - 0.5);
          my.set((e.clientY - r.top) / r.height - 0.5);
        }}
        onPointerLeave={() => {
          mx.set(0);
          my.set(0);
        }}
      >
        <motion.div
          className="note"
          style={{ ...paperStyle(paper), rotateX: rotX, rotateY: rotY }}
          initial={{ rotate: -2, scale: 0.94, opacity: 0 }}
          animate={{ rotate: -1.2, scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 18 }}
        >
          <span className="tape" />
          <AnimatePresence mode="popLayout">
            <motion.div
              key={sticker}
              className="note-sticker"
              initial={{ scale: 2, rotate: -40, opacity: 0 }}
              animate={{ scale: 1, rotate: 12, opacity: 1 }}
              exit={{ scale: 0.4, opacity: 0, rotate: 30 }}
              transition={{ type: "spring", stiffness: 420, damping: 16 }}
            >
              <Sticker id={sticker} size={84} />
            </motion.div>
          </AnimatePresence>

          <div className="note-head">
            <span className="note-mood">✦ {MOODS[mood].label}</span>
          </div>
          <div className="note-to">Dear {ownerName},</div>
          <textarea
            ref={textRef}
            className="note-body"
            value={message}
            maxLength={MAX_MESSAGE + 50}
            placeholder={PLACEHOLDERS[mood]}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                e.preventDefault();
                send();
              }
            }}
            aria-label="Your note"
          />
          <div className="note-foot">
            <motion.label
              key={ghost}
              className="note-sign"
              animate={ghost ? { x: [0, -10, 10, -6, 6, 0] } : {}}
              transition={{ duration: 0.45 }}
            >
              <span>—</span>
              <input
                ref={nameRef}
                value={name}
                maxLength={MAX_NAME}
                onChange={(e) => setName(e.target.value)}
                placeholder="your name, with your full chest"
                aria-label="Your name"
                required
              />
              <AnimatePresence>
                {ghost > 0 && !name.trim() && (
                  <motion.span
                    className="ghost-tip"
                    role="alert"
                    initial={{ opacity: 0, y: 8, scale: 0.9 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6 }}
                  >
                    Sign it with your full chest so they know it&apos;s you.
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.label>
            <span className={`note-count ${left < 60 ? "warn" : ""}`}>{left}</span>
          </div>
        </motion.div>
      </div>

      <div className="panel">
        <div>
          <h2>Make it yours.</h2>
          <p>Pick a vibe, a paper and a sticker. Then write whatever&apos;s on your mind.</p>
        </div>

        <div>
          <div className="group-label">The vibe</div>
          <div className="chips">
            {(Object.keys(MOODS) as MoodId[]).map((m) => (
              <button key={m} className="chip" aria-pressed={mood === m} onClick={() => pickMood(m)}>
                {MOODS[m].label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="group-label">Paper</div>
          <div className="swatches">
            {(Object.keys(PAPERS) as PaperId[]).map((p) => (
              <button
                key={p}
                className="swatch"
                style={{ background: PAPERS[p].bg }}
                aria-pressed={paper === p}
                aria-label={PAPERS[p].label}
                title={PAPERS[p].label}
                onClick={() => setPaper(p)}
              />
            ))}
          </div>
        </div>

        <div>
          <div className="group-label">Sticker</div>
          <div className="sticker-tray">
            {PICKABLE_STICKERS.map((s) => (
              <button
                key={s}
                className="sticker-btn"
                aria-pressed={sticker === s}
                aria-label={`${s} sticker`}
                onClick={() => {
                  setSticker(s);
                  setStickerTouched(true);
                }}
              >
                <Sticker id={s} size={40} />
              </button>
            ))}
          </div>
        </div>

        <input ref={honeypot} className="hp" tabIndex={-1} autoComplete="off" name="website" aria-hidden="true" />

        <div className="send-row">
          <button className="btn btn-lg" disabled={!canSend} onClick={send}>
            {leaving ? "Sealing…" : <>Seal &amp; send</>}
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M3 11.5L21 3l-6.5 18-3-7.5L3 11.5z" fill="currentColor" />
            </svg>
          </button>
          <span className="kbd-hint">
            or <kbd>⌘</kbd> <kbd>Enter</kbd>
          </span>
        </div>
        {error && (
          <div className="error-text" style={{ marginTop: 16 }}>
            {error}
          </div>
        )}
      </div>

    </section>
  );
}
