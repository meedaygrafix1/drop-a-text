"use client";
import confetti from "canvas-confetti";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import Link from "next/link";
import type { Owner } from "@/lib/config";
import { Sticker } from "./Sticker";

const COLORS = ["#FF5A36", "#FF3D7F", "#FFC93C", "#A6E8C6", "#CDBBFF", "#A4D6FF"];

export function Sent({ owner, onAgain }: { owner: Owner; onAgain: () => void }) {
  const OWNER = owner.name;
  const [copied, setCopied] = useState(false);
  const year = new Date().getFullYear();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const fire = (x: number, angle: number) =>
      confetti({ particleCount: 70, angle, spread: 70, startVelocity: 55, origin: { x, y: 0.75 }, colors: COLORS, scalar: 1.1 });
    fire(0.15, 60);
    fire(0.85, 120);
    const t = setTimeout(() => confetti({ particleCount: 120, spread: 120, origin: { y: 0.4 }, colors: COLORS, shapes: ["circle", "square"] }), 280);
    return () => clearTimeout(t);
  }, []);

  async function share() {
    const url = `${window.location.origin}/${owner.handle}`;
    const data = { title: document.title, text: `Leave ${OWNER} a note before the year ends 💌`, url };
    if (navigator.share) {
      try {
        await navigator.share(data);
      } catch {}
      return;
    }
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  }

  const ringText = `DELIVERED WITH LOVE · ${year} · `;

  return (
    <section className="sent">
      <motion.div
        className="stamp"
        initial={{ scale: 2.4, rotate: -30, opacity: 0 }}
        animate={{ scale: 1, rotate: -8, opacity: 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 15, delay: 0.1 }}
      >
        <svg className="stamp-ring" viewBox="0 0 200 200" aria-hidden="true">
          <defs>
            <path id="ring" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" />
          </defs>
          <circle cx="100" cy="100" r="96" fill="#F5EFE6" />
          <circle cx="100" cy="100" r="58" fill="none" stroke="#0B0A09" strokeOpacity=".25" strokeWidth="2" strokeDasharray="4 6" />
          <text fill="#0B0A09" fontSize="15" fontWeight="800">
            <textPath href="#ring" textLength="486" lengthAdjust="spacing">{ringText}</textPath>
          </text>
        </svg>
        <Sticker id="heart" size={84} />
      </motion.div>

      <motion.h2 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
        Delivered!
      </motion.h2>
      <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
        Your note is tucked safely in {OWNER}&apos;s mailbox. Thank you for being part of {OWNER}&apos;s {year}.
      </motion.p>

      <motion.div
        className="sent-actions"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <button className="btn" onClick={onAgain}>
          Write another
        </button>
        <button className="btn btn-ghost" onClick={share}>
          {copied ? "Link copied ✓" : `Share ${OWNER}'s page`}
        </button>
      </motion.div>

      <motion.div
        className="own-cta"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
      >
        <Sticker id="holo" size={44} />
        <div>
          <strong>Want notes like this?</strong>
          <span>Get your own page in a minute.</span>
        </div>
        <Link href="/signup" className="btn btn-sm">
          Get your link
        </Link>
      </motion.div>
    </section>
  );
}
