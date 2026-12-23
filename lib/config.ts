import type React from "react";

export const PRODUCT = "Drop a Note";

/** Who a page belongs to. Passed down from the server. */
export type Owner = { handle: string; name: string };

/* Handles: the public link, e.g. /tobi */
export const HANDLE_RE = /^[a-z0-9][a-z0-9_-]{2,23}$/;
const RESERVED = new Set([
  "api", "auth", "login", "signin", "signup", "logout", "inbox", "onboarding", "settings", "account",
  "admin", "opengraph-image", "twitter-image", "about", "help", "terms", "privacy", "home", "app", "new", "edit", "notes", "u", "me",
  "drop", "dropanote", "support", "static", "public", "_next", "favicon",
]);
export function handleProblem(h: string): string | null {
  if (h.length < 3) return "At least 3 characters.";
  if (h.length > 24) return "24 characters max.";
  if (!HANDLE_RE.test(h)) return "Lowercase letters, numbers, - and _ only.";
  if (RESERVED.has(h)) return "That one's reserved. Try another.";
  return null;
}
export const toHandle = (name: string) =>
  name
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "")
    .slice(0, 24);

export const PAPERS = {
  butter: { label: "Butter", bg: "#FFE07A", edge: "#F4C744", ink: "#3B2A12" },
  peach: { label: "Peach", bg: "#FFB896", edge: "#F7966A", ink: "#3D1E10" },
  bubblegum: { label: "Bubblegum", bg: "#FFA6CC", edge: "#F67FB1", ink: "#3D1029" },
  mint: { label: "Mint", bg: "#A6E8C6", edge: "#74D3A2", ink: "#0F3322" },
  lilac: { label: "Lilac", bg: "#CDBBFF", edge: "#AC95F7", ink: "#24154D" },
  sky: { label: "Sky", bg: "#A4D6FF", edge: "#73BBF5", ink: "#0E2A45" },
} as const;
export type PaperId = keyof typeof PAPERS;

export const MOODS = {
  thanks: { label: "Thank you", sticker: "heart" },
  memory: { label: "A memory", sticker: "music" },
  wish: { label: "Wish for 2027", sticker: "holo" },
  advice: { label: "Some advice", sticker: "bulb" },
  roast: { label: "A gentle roast", sticker: "flame" },
  hello: { label: "Just saying hi", sticker: "smile" },
} as const;
export type MoodId = keyof typeof MOODS;

export const STICKER_IDS = [
  "name", "code", "design", "music", "headphones", "naija", "ship",
  "holo", "heart", "flame", "star", "smile", "bulb",
] as const;
export type StickerId = (typeof STICKER_IDS)[number];

/** What visitors can pick. "name" stays drawable only so older notes that used it still show. */
export const PICKABLE_STICKERS = STICKER_IDS.filter((s) => s !== "name");

export const MAX_MESSAGE = 1200;
export const MAX_NAME = 60;

export type Note = {
  id: string;
  created_at: string;
  name: string | null;
  message: string;
  mood: MoodId;
  paper: PaperId;
  sticker: StickerId;
  is_read: boolean;
};

export function paperStyle(paper: PaperId): React.CSSProperties {
  const p = PAPERS[paper] ?? PAPERS.butter;
  return { "--paper": p.bg, "--edge": p.edge, "--note-ink": p.ink } as React.CSSProperties;
}

export type Draft = {
  message: string;
  name: string;
  mood: MoodId;
  paper: PaperId;
  sticker: StickerId;
  /** honeypot: stays empty for real people */
  website: string;
};
