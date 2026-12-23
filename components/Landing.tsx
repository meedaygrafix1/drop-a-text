"use client";
import Link from "next/link";
import { motion } from "motion/react";
import { useRef } from "react";
import { paperStyle } from "@/lib/config";
import { Arrow, Lock, Squiggle, StickerToss } from "./Hero";
import { Sticker } from "./Sticker";

const ease = [0.22, 1, 0.36, 1] as const;
const rise = (delay: number) => ({
  initial: { opacity: 0, y: 18 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
  transition: { duration: 0.7, ease, delay },
});

export function Landing({ signedIn }: { signedIn: boolean }) {
  const area = useRef<HTMLElement>(null);
  const year = new Date().getFullYear();
  const cta = signedIn ? { href: "/inbox", label: "Open my inbox" } : { href: "/signup", label: "Get your link" };

  return (
    <>
      <section className="hero" ref={area}>
        <div className="hero-copy">
          <motion.p className="kicker" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease }}>
            <span className="dot" /> Year-end notes, {year}
          </motion.p>
          <motion.h1
            className="landing-h1"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease, delay: 0.08 }}
          >
            Get notes from <Squiggle>your people</Squiggle>
          </motion.h1>
          <motion.p className="lede" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease, delay: 0.18 }}>
            Make your own page in a minute. Friends leave you a sticky note, and only you get to read them.
          </motion.p>
          <motion.div className="hero-actions hero-actions-row" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease, delay: 0.28 }}>
            <Link href={cta.href} className="btn btn-lg">
              {cta.label} <Arrow />
            </Link>
            {!signedIn && (
              <Link href="/login" className="btn btn-lg btn-ghost">
                Sign in
              </Link>
            )}
          </motion.div>
        </div>

        <StickerToss
          bounds={area}
          foot={
            <span className="privacy-note">
              <Lock /> Free. Private. Your notes are yours.
            </span>
          }
        />
      </section>

      <section className="how">
        <motion.p className="section-kicker" {...rise(0)}>
          How it works
        </motion.p>
        <motion.h2 {...rise(0.05)}>Three steps. One minute.</motion.h2>

        <div className="how-grid">
          <motion.article className="how-card" {...rise(0.1)}>
            <span className="how-step">01</span>
            <div className="how-visual">
              <div className="mock-link">
                <span className="muted">dropanote/</span>tobi
                <span className="mock-ok">✓</span>
              </div>
              <div className="mock-chips">
                <span className="chip" aria-pressed="true">Copy link</span>
                <span className="chip">Share to status</span>
              </div>
            </div>
            <h3>Claim your link</h3>
            <p>Pick your name and a short link. That&apos;s your page.</p>
          </motion.article>

          <motion.article className="how-card" {...rise(0.18)}>
            <span className="how-step">02</span>
            <div className="how-visual">
              <div className="note mock-note" style={paperStyle("sky")}>
                <span className="tape" />
                <span className="note-sticker">
                  <Sticker id="code" size={46} />
                </span>
                <span className="mock-note-to">Dear Tobi,</span>
                <span className="mock-note-text">The way you shipped this year? Inspiring. Proud of you fr.</span>
                <span className="mock-note-from">— Bayo</span>
              </div>
            </div>
            <h3>Friends drop a note</h3>
            <p>They write on a sticky note, pick a sticker and send it. No account needed.</p>
          </motion.article>

          <motion.article className="how-card" {...rise(0.26)}>
            <span className="how-step">03</span>
            <div className="how-visual">
              <div className="mock-podium">
                {[
                  ["Ada", "NEW"],
                  ["Bayo", "NEW"],
                  ["Kemi", "Read"],
                ].map(([n, sc]) => (
                  <div key={n} className="podium-item">
                    <span className={`mock-dot ${sc === "NEW" ? "on" : ""}`} aria-hidden="true" />
                    <span className="podium-name">{n}</span>
                    <span className="podium-score">{sc}</span>
                  </div>
                ))}
              </div>
            </div>
            <h3>Read them in your inbox</h3>
            <p>Every note lands in your private inbox. Nobody else can see them.</p>
          </motion.article>
        </div>
      </section>

      <section className="final-cta">
        <motion.div className="final-stickers" {...rise(0)}>
          <Sticker id="heart" size={70} />
          <Sticker id="holo" size={64} />
          <Sticker id="music" size={74} />
        </motion.div>
        <motion.h2 {...rise(0.05)}>Your people have things to say.</motion.h2>
        <motion.div {...rise(0.1)}>
          <Link href={cta.href} className="btn btn-lg">
            {cta.label} <Arrow />
          </Link>
        </motion.div>
      </section>

      <footer className="footer">
        <span>
          © {year} Drop a Note · Made with ✦ by{" "}
          <a href="https://meedaydesign.xyz" target="_blank" rel="noreferrer">
            Meeday
          </a>
        </span>
      </footer>
    </>
  );
}
