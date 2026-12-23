"use client";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import type { Draft, Owner } from "@/lib/config";
import { StickerLabel } from "./Sticker";
import { Brand } from "./Brand";
import { Hero } from "./Hero";
import { Composer } from "./Composer";
import { Sent } from "./Sent";

type Stage = "hero" | "write" | "sent";

const page = {
  initial: { opacity: 0, y: 24, filter: "blur(8px)" },
  animate: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const } },
  exit: { opacity: 0, y: -16, filter: "blur(8px)", transition: { duration: 0.3 } },
};

const fill = { flex: 1, display: "flex", flexDirection: "column" as const };

/** Delivers a note. Returns an error message, or null when it went through. */
async function deliver(draft: Draft, handle: string): Promise<string | null> {
  try {
    const res = await fetch("/api/notes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...draft, handle }),
    });
    if (res.ok) return null;
    const data = await res.json().catch(() => ({}));
    return data.error || "Something went wrong. Please try again.";
  } catch {
    return "Couldn't reach the mailbox. Check your connection and try again.";
  }
}

/** Someone's page: hero → write → delivered. */
export default function Experience({ owner }: { owner: Owner }) {
  const [stage, setStage] = useState<Stage>("hero");
  const [round, setRound] = useState(0);

  return (
    <StickerLabel name={owner.name}>
    <main className="stage">
      <header className="topbar">
        <nav className="nav-pill">
          <button className="nav-brand" onClick={() => setStage("hero")} aria-label={`${owner.name}'s page`}>
            <Brand label={`${owner.name}'s mailbox`} />
          </button>
          {stage === "hero" && (
            <button className="btn btn-sm" onClick={() => setStage("write")}>
              Write a note
            </button>
          )}
          {stage === "write" && (
            <button className="btn btn-sm btn-ghost" onClick={() => setStage("hero")}>
              ← Back
            </button>
          )}
          {stage === "sent" && (
            <button className="btn btn-sm btn-ghost" onClick={() => setStage("hero")}>
              Home
            </button>
          )}
        </nav>
      </header>

      <AnimatePresence mode="wait">
        {stage === "hero" && (
          <motion.div key="hero" {...page} style={fill}>
            <Hero name={owner.name} onStart={() => setStage("write")} />
          </motion.div>
        )}
        {stage === "write" && (
          <motion.div key={`write-${round}`} {...page} style={fill}>
            <Composer
              ownerName={owner.name}
              onDone={async (d) => {
                const problem = await deliver(d, owner.handle);
                if (!problem) setStage("sent");
                return problem;
              }}
            />
          </motion.div>
        )}
        {stage === "sent" && (
          <motion.div key="sent" {...page} style={fill}>
            <Sent
              owner={owner}
              onAgain={() => {
                setRound((r) => r + 1);
                setStage("write");
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </main>
    </StickerLabel>
  );
}
