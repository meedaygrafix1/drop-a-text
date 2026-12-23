"use client";
import confetti from "canvas-confetti";
import { motion, useReducedMotion } from "motion/react";
import { useRef, useState } from "react";
import type { StickerId } from "@/lib/config";
import { Sticker } from "./Sticker";
import { Countdown } from "./Countdown";

/**
 * Stickers tossed straight onto the page, below the headline.
 * left/top are % of the sticker band; size is the sticker height in px at desktop.
 */
const TOSS: { id: StickerId; left: number; top: number; size: number; rot: number }[] = [
  { id: "star", left: 3, top: 22, size: 116, rot: -10 },
  { id: "design", left: 17, top: 44, size: 148, rot: 8 },
  { id: "code", left: 27, top: 4, size: 132, rot: -7 },
  { id: "music", left: 40, top: 30, size: 180, rot: 6 },
  { id: "ship", left: 53, top: 2, size: 99, rot: 7 },
  { id: "heart", left: 57, top: 52, size: 125, rot: -9 },
  { id: "naija", left: 68, top: 12, size: 134, rot: 6 },
  { id: "holo", left: 79, top: 46, size: 118, rot: -5 },
  { id: "headphones", left: 86, top: 4, size: 125, rot: 10 },
];

const POP_COLORS: Record<StickerId, string[]> = {
  name: ["#2E6BFF", "#FFFDF6"],
  code: ["#1E88F5", "#9CD3FF"],
  design: ["#A259FF", "#F24E1E", "#FFC93C"],
  music: ["#1ED760", "#FFFFFF"],
  headphones: ["#FF3B47", "#FFFFFF"],
  naija: ["#008751", "#FFFFFF"],
  ship: ["#2FBF71", "#FFFFFF"],
  holo: ["#7CF7FF", "#8F7CFF", "#FF7CE0", "#FFD36E"],
  heart: ["#F0384A", "#FF8A95"],
  flame: ["#FF5A1F", "#FFC93C"],
  star: ["#FFC93C", "#FF9F1C"],
  smile: ["#FFD23F", "#FF7A59"],
  bulb: ["#FFE14D", "#9AA3B5"],
};

const ease = [0.22, 1, 0.36, 1] as const;

/** Stickers tossed onto the page: drag them, tap them, tidy them up. */
export function StickerToss({
  bounds,
  foot,
  hint = "go on, peel one off ↑",
}: {
  bounds: React.RefObject<HTMLElement | null>;
  foot?: React.ReactNode;
  hint?: string;
}) {
  const reduce = useReducedMotion();
  const [layout, setLayout] = useState(0);
  const [moved, setMoved] = useState(false);

  const pop = (e: PointerEvent, id: StickerId) => {
    if (reduce) return;
    confetti({
      particleCount: 18,
      spread: 70,
      startVelocity: 18,
      gravity: 0.9,
      ticks: 90,
      scalar: 0.8,
      origin: { x: e.clientX / window.innerWidth, y: e.clientY / window.innerHeight },
      colors: POP_COLORS[id],
      shapes: ["circle"],
    });
  };

  return (
    <div className="toss">
      {TOSS.map((s, i) => (
        <motion.div
          key={`${s.id}-${layout}`}
          className="toss-sticker"
          style={{ left: `${s.left}%`, top: `${s.top}%`, "--s": s.size } as React.CSSProperties}
          drag
          dragConstraints={bounds}
          dragElastic={0.15}
          dragMomentum={false}
          onDragStart={() => setMoved(true)}
          whileHover={{ scale: 1.05, y: -4 }}
          whileTap={{ scale: 0.92 }}
          whileDrag={{ scale: 1.12, rotate: 0, zIndex: 20 }}
          onTap={(e) => pop(e as PointerEvent, s.id)}
          initial={{ opacity: 0, y: 80, rotate: s.rot - 25, scale: 0.6 }}
          animate={{ opacity: 1, y: 0, rotate: s.rot, scale: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 17, delay: layout ? i * 0.03 : 0.45 + i * 0.07 }}
        >
          <Sticker id={s.id} size={s.size} />
        </motion.div>
      ))}

      <div className="toss-foot">
        <span>{foot}</span>
        {moved ? (
          <button
            className="tidy"
            onClick={() => {
              setLayout((l) => l + 1);
              setMoved(false);
            }}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Tidy up
          </button>
        ) : (
          <span className="hand-hint">{hint}</span>
        )}
      </div>
    </div>
  );
}

export function Squiggle({ children }: { children: React.ReactNode }) {
  return (
    <span className="squiggle">
      {children}
      <svg viewBox="0 0 200 20" preserveAspectRatio="none" aria-hidden="true">
        <motion.path
          d="M2 12 Q 20 2, 40 11 T 80 11 T 120 11 T 160 11 T 198 9"
          fill="none"
          stroke="#FFC93C"
          strokeWidth="6"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.9, delay: 0.8, ease: "easeInOut" }}
        />
      </svg>
    </span>
  );
}

export const Lock = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="5" y="11" width="14" height="10" rx="3" fill="currentColor" />
    <path d="M8 11V8a4 4 0 118 0v3" stroke="currentColor" strokeWidth="2.4" />
  </svg>
);

export const Arrow = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** The top of someone's page: "Drop a note for Tobi". */
export function Hero({ name, onStart }: { name: string; onStart: () => void }) {
  const area = useRef<HTMLElement>(null);
  const year = new Date().getFullYear();

  return (
    <section className="hero" ref={area}>
      <div className="hero-copy">
        <motion.p className="kicker" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease }}>
          <span className="dot" /> Year-end notes, {year}
        </motion.p>

        <motion.h1 initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease, delay: 0.08 }}>
          Drop a note for <Squiggle>{name}</Squiggle>
        </motion.h1>

        <motion.p className="lede" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease, delay: 0.18 }}>
          A thank-you, a favorite memory, a wish for {year + 1}, or a gentle roast. Only {name} gets to read it.
        </motion.p>

        <motion.div className="hero-actions" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease, delay: 0.28 }}>
          <button className="btn btn-lg" onClick={onStart}>
            Write a note <Arrow />
          </button>
          <Countdown />
        </motion.div>
      </div>

      <StickerToss
        bounds={area}
        foot={
          <span className="privacy-note">
            <Lock /> Private. Only {name} reads these.
          </span>
        }
      />
    </section>
  );
}
