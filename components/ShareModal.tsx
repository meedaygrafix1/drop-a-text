"use client";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { Sticker } from "./Sticker";

/** Shown once, right after someone creates their page: their link front and center, ready to copy. */
export function ShareModal({ name, link, onClose }: { name: string; link: string; onClose: () => void }) {
  const [copied, setCopied] = useState(false);
  // Split the link so a long site address can shrink while the handle stays readable.
  const bare = link.replace(/^https?:\/\//, "");
  const cut = bare.lastIndexOf("/");
  const host = bare.slice(0, cut);
  const handle = bare.slice(cut + 1);
  const [canShare, setCanShare] = useState(false);

  useEffect(() => setCanShare(typeof navigator !== "undefined" && !!navigator.share), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  async function copy() {
    await navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function share() {
    try {
      await navigator.share({ title: `Drop a note for ${name}`, text: `Leave me a note before the year ends.`, url: link });
    } catch {}
  }

  return (
    <motion.div
      className="overlay share-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="share-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="share-title"
        onClick={(e) => e.stopPropagation()}
        initial={{ y: 24, scale: 0.96, opacity: 0 }}
        animate={{ y: 0, scale: 1, opacity: 1 }}
        exit={{ y: 12, scale: 0.98, opacity: 0 }}
        transition={{ type: "spring", stiffness: 320, damping: 26 }}
      >
        <button className="share-close" onClick={onClose} aria-label="Close">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
          </svg>
        </button>
        <div className="share-stickers" aria-hidden="true">
          <Sticker id="heart" size={58} />
          <Sticker id="holo" size={50} />
        </div>
        <h2 id="share-title">You&apos;re live, {name}.</h2>
        <p>Share your link in your status, your bio or the group chat. Every note lands in your inbox.</p>

        <div className="share-box">
          <span className="share-url">
            <span className="share-host">{host}/</span>
            <strong>{handle}</strong>
          </span>
          <button className="btn btn-sm" onClick={copy}>
            {copied ? "Copied ✓" : "Copy link"}
          </button>
        </div>

        <div className="share-actions">
          {canShare && (
            <button className="btn btn-ghost" onClick={share}>
              Share…
            </button>
          )}
          <button className="btn btn-ghost" onClick={onClose}>
            Go to my inbox
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
