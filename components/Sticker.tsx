"use client";
import { createContext, useContext } from "react";
import type { StickerId } from "@/lib/config";

/**
 * Die-cut vinyl stickers.
 * The shared #stk-vinyl filter (StickerDefs) gives every sticker:
 *   - a thick cream die-cut border that follows its shape,
 *   - a dark ink outline,
 *   - a paper grain and a soft glossy sheen.
 * Classes like .blink, .beat and .spin drive small idle animations (globals.css).
 */
const INK = "#1E1712";

const Eyes = ({ l, r, y, rx = 3.6, ry = 3.6 }: { l: number; r: number; y: number; rx?: number; ry?: number }) => (
  <g className="blink">
    <ellipse cx={l} cy={y} rx={rx} ry={ry} fill={INK} />
    <ellipse cx={r} cy={y} rx={rx} ry={ry} fill={INK} />
    <circle cx={l + rx * 0.35} cy={y - ry * 0.4} r={rx * 0.35} fill="#fff" />
    <circle cx={r + rx * 0.35} cy={y - ry * 0.4} r={rx * 0.35} fill="#fff" />
  </g>
);

// Pixel heart grid: 7 x 6 cells.
const HEART = [".XX.XX.", "XXXXXXX", "XXXXXXX", ".XXXXX.", "..XXX..", "...X..."];

type Art = { w?: number; node: React.ReactNode };

const makeArt = (label: string): Record<StickerId, Art> => ({
  star: {
    node: (
      <g className="bob">
        <path d="M50 6l12.6 27.4 29.9 3.5-22.2 20.3 6 29.5L50 71.8 23.7 86.7l6-29.5L7.5 36.9l29.9-3.5z" fill="#FFC93C" />
        <path d="M50 14l9 20 22 3-16 15 4 21-19-11" fill="#FFB020" opacity=".45" />
        <Eyes l={40} r={60} y={47} />
        <path d="M43 57q7 6 14 0" stroke={INK} strokeWidth="3.4" fill="none" strokeLinecap="round" />
      </g>
    ),
  },
  heart: {
    node: (
      <g className="beat">
        {HEART.flatMap((row, y) =>
          row.split("").map((c, x) =>
            c === "X" ? <rect key={`${x}-${y}`} x={4.5 + x * 13} y={14 + y * 13} width="13.4" height="13.4" fill="#F0384A" /> : null,
          ),
        )}
        <rect x="17.5" y="27" width="13" height="13" fill="#FF8A95" />
        <rect x="30.5" y="14" width="13" height="13" fill="#FF8A95" />
        <rect x="56.5" y="66" width="26" height="13" fill="#C42536" />
        <rect x="69.5" y="53" width="13" height="13" fill="#C42536" />
      </g>
    ),
  },
  smile: {
    node: (
      <g className="wobble">
        <circle cx="50" cy="50" r="42" fill="#FFD23F" />
        <path d="M50 92a42 42 0 0 1-42-42c8 22 24 34 42 34s34-12 42-34a42 42 0 0 1-42 42z" fill="#F5B921" opacity=".7" />
        <Eyes l={37} r={63} y={41} rx={5} ry={7} />
        <path d="M30 58q20 22 40 0" stroke={INK} strokeWidth="5" fill="none" strokeLinecap="round" />
      </g>
    ),
  },
  flame: {
    node: (
      <g className="flicker">
        <path d="M50 6c6 18 30 28 30 54 0 18-14 32-30 32S20 78 20 60c0-14 8-20 12-28 2 8 6 12 10 12-2-16 2-28 8-38z" fill="#FF5A1F" />
        <path d="M50 46c4 10 16 14 16 26 0 9-7 15-16 15s-16-6-16-15c0-8 6-12 8-16 2 4 4 6 6 6 0-6 0-12 2-16z" fill="#FFC93C" />
        <path d="M50 64c2 5 7 7 7 13 0 4-3 7-7 7s-7-3-7-7c0-4 3-6 4-8 1 2 2 3 3 3z" fill="#FFF1B8" />
      </g>
    ),
  },
  bulb: {
    node: (
      <>
        <g className="glow">
          <circle cx="50" cy="38" r="36" fill="#FFE14D" opacity=".35" />
        </g>
        <path d="M50 8c-18 0-30 13-30 29 0 12 7 19 12 25 3 4 4 8 4 12h28c0-4 1-8 4-12 5-6 12-13 12-25C80 21 68 8 50 8z" fill="#FFE14D" />
        <path d="M30 26q6-12 18-12" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" opacity=".8" />
        <rect x="36" y="76" width="28" height="8" rx="3" fill="#9AA3B5" />
        <rect x="39" y="86" width="22" height="7" rx="3.5" fill="#7F889B" />
        <path d="M42 46l8 10 8-10" stroke="#FF9F1C" strokeWidth="3.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </>
    ),
  },
  holo: {
    node: (
      <g className="twinkle">
        <path d="M50 2c5 28 20 43 48 48-28 5-43 20-48 48-5-28-20-43-48-48 28-5 43-20 48-48z" fill="url(#stk-holo)" />
        <path d="M50 2c5 28 20 43 48 48-28 5-43 20-48 48-5-28-20-43-48-48 28-5 43-20 48-48z" fill="url(#stk-holo-sheen)" className="holo-sheen" />
      </g>
    ),
  },
  code: {
    node: (
      <g className="bob">
        <rect x="8" y="8" width="84" height="84" rx="22" fill="#1E88F5" />
        <path d="M8 62h84v8a22 22 0 0 1-22 22H30A22 22 0 0 1 8 70z" fill="#156BD0" />
        <path d="M37 33L21 50l16 17M63 33l16 17-16 17" stroke="#fff" strokeWidth="8.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M56 26L44 74" stroke="#9CD3FF" strokeWidth="7" strokeLinecap="round" />
        <g className="cursor-blink">
          <rect x="70" y="74" width="12" height="4" rx="2" fill="#fff" />
        </g>
      </g>
    ),
  },
  design: {
    node: (
      <>
        {/* a bezier handle across the top: the designer's favorite line */}
        <path d="M8 26Q50 -4 92 26" stroke={INK} strokeWidth="3" fill="none" strokeDasharray="5 5" />
        <rect x="2" y="20" width="12" height="12" rx="2" fill="#fff" stroke={INK} strokeWidth="3" />
        <rect x="86" y="20" width="12" height="12" rx="2" fill="#fff" stroke={INK} strokeWidth="3" />
        <g className="wobble">
          <path d="M50 18L76 56L60 92H40L24 56Z" fill="#A259FF" />
          <path d="M50 18L76 56L60 92H50Z" fill="#7B3FE4" />
          <path d="M50 18V52" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="50" cy="58" r="7" fill="#FFC93C" stroke={INK} strokeWidth="3.5" />
          <rect x="38" y="80" width="24" height="10" rx="3" fill="#F24E1E" />
        </g>
      </>
    ),
  },
  music: {
    node: (
      <>
        <g className="spin-slow">
          <circle cx="50" cy="50" r="44" fill="#141414" />
          <circle cx="50" cy="50" r="36" fill="none" stroke="#2C2C2C" strokeWidth="2" />
          <circle cx="50" cy="50" r="29" fill="none" stroke="#2C2C2C" strokeWidth="2" />
          <path d="M22 30a36 36 0 0 1 22-16" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".35" fill="none" />
          <circle cx="50" cy="50" r="17" fill="#1ED760" />
          <path d="M42 46q8-3 16 0M43 52q7-2 14 0" stroke="#0E7A35" strokeWidth="2.6" fill="none" strokeLinecap="round" />
          <circle cx="50" cy="50" r="3" fill={INK} />
        </g>
        <g className="bob">
          <path d="M76 6v22" stroke={INK} strokeWidth="4" strokeLinecap="round" />
          <path d="M76 6q8 2 12 9" stroke={INK} strokeWidth="4" fill="none" strokeLinecap="round" />
          <ellipse cx="71" cy="29" rx="7" ry="5.5" fill="#FF3B5C" transform="rotate(-20 71 29)" />
        </g>
      </>
    ),
  },
  headphones: {
    node: (
      <g className="beat">
        <path d="M20 60V52a30 30 0 0 1 60 0v8" stroke={INK} strokeWidth="9" fill="none" strokeLinecap="round" />
        <path d="M20 60V52a30 30 0 0 1 60 0v8" stroke="#FF4757" strokeWidth="4" fill="none" strokeLinecap="round" />
        <rect x="8" y="54" width="24" height="36" rx="10" fill="#FF3B47" />
        <rect x="68" y="54" width="24" height="36" rx="10" fill="#FF3B47" />
        <rect x="22" y="60" width="8" height="24" rx="4" fill="#B51F2B" />
        <rect x="70" y="60" width="8" height="24" rx="4" fill="#B51F2B" />
        <path d="M13 60v20" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".5" />
      </g>
    ),
  },
  naija: {
    node: (
      <g className="wave">
        <path d="M14 18V94" stroke={INK} strokeWidth="5" strokeLinecap="round" />
        <circle cx="14" cy="16" r="5" fill="#FFC93C" />
        <g clipPath="url(#stk-flag)">
          <rect x="16" y="10" width="28" height="70" fill="#008751" />
          <rect x="44" y="10" width="26" height="70" fill="#FFFFFF" />
          <rect x="70" y="10" width="28" height="70" fill="#008751" />
          <rect x="16" y="10" width="82" height="70" fill="url(#stk-flag-shade)" />
        </g>
      </g>
    ),
  },
  name: {
    w: 200,
    node: (
      <g className="bob-soft">
        <text
          x="100"
          y="66"
          textAnchor="middle"
          fontFamily="var(--font-display), system-ui"
          fontWeight="800"
          fontSize="54"
          letterSpacing="-2"
          textLength="176"
          lengthAdjust="spacingAndGlyphs"
          fill="#fff"
          stroke="#2E6BFF"
          strokeWidth="16"
          strokeLinejoin="round"
          paintOrder="stroke"
        >
          {label}
        </text>
        <text
          x="100"
          y="66"
          textAnchor="middle"
          fontFamily="var(--font-display), system-ui"
          fontWeight="800"
          fontSize="54"
          letterSpacing="-2"
          textLength="176"
          lengthAdjust="spacingAndGlyphs"
          fill="#FFFDF6"
          stroke={INK}
          strokeWidth="5"
          strokeLinejoin="round"
          paintOrder="stroke"
        >
          {label}
        </text>
      </g>
    ),
  },
  ship: {
    w: 190,
    node: (
      <g transform="rotate(-4 95 50)">
        <rect x="6" y="18" width="178" height="64" rx="10" fill="#2FBF71" />
        <rect x="6" y="62" width="178" height="20" rx="8" fill="#239A5A" />
        <rect x="16" y="27" width="158" height="46" rx="6" fill="none" stroke={INK} strokeWidth="3.5" />
        <path d="M28 40h12M28 50h12M28 60h12" stroke={INK} strokeWidth="4" strokeLinecap="round" />
        <text
          x="107"
          y="60"
          textAnchor="middle"
          fontFamily="var(--font-display), system-ui"
          fontWeight="800"
          fontStyle="italic"
          fontSize="25"
          textLength="122"
          lengthAdjust="spacingAndGlyphs"
          fill={INK}
        >
          SHIPPED ’26
        </text>
      </g>
    ),
  },
});

/** Sets the text on every word sticker below it, e.g. "Tobi!" on Tobi's page. */
const LabelContext = createContext("Hey!");
export function StickerLabel({ name, children }: { name: string; children: React.ReactNode }) {
  return <LabelContext.Provider value={`${name}!`}>{children}</LabelContext.Provider>;
}

/** Pseudo-random but stable delay, so a wall of stickers doesn't blink in unison. */
function delayFor(id: string, size: number) {
  let h = size * 7;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) | 0;
  return `${-(Math.abs(h) % 4000) / 1000}s`;
}

const PAD = 16;

export function Sticker({
  id,
  size = 64,
  className = "",
  label,
}: {
  id: StickerId;
  size?: number;
  className?: string;
  /** Text on the word sticker, e.g. the page owner's name. */
  label?: string;
}) {
  const ctx = useContext(LabelContext);
  const text = label ?? ctx;
  const all = makeArt(text.length > 11 ? text.slice(0, 11) : text);
  const a = all[id] ?? all.star;
  const w = a.w ?? 100;
  return (
    <svg
      className={`sticker ${className}`}
      width={(size * (w + PAD * 2)) / (100 + PAD * 2)}
      height={size}
      viewBox={`${-PAD} ${-PAD} ${w + PAD * 2} ${100 + PAD * 2}`}
      aria-hidden="true"
      style={{ "--d": delayFor(id, size) } as React.CSSProperties}
    >
      <g filter="url(#stk-vinyl)">{a.node}</g>
    </svg>
  );
}

/** Render once per page: the shared filter, gradients and clips the stickers use. */
export function StickerDefs() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
      <defs>
        <linearGradient id="stk-holo" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7CF7FF" />
          <stop offset=".3" stopColor="#8F7CFF" />
          <stop offset=".55" stopColor="#FF7CE0" />
          <stop offset=".8" stopColor="#FFD36E" />
          <stop offset="1" stopColor="#7CFFB2" />
        </linearGradient>
        <linearGradient id="stk-holo-sheen" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset=".45" stopColor="#fff" stopOpacity="0" />
          <stop offset=".5" stopColor="#fff" stopOpacity=".75" />
          <stop offset=".55" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="stk-flag-shade" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity="0" />
          <stop offset=".25" stopColor="#000" stopOpacity=".12" />
          <stop offset=".45" stopColor="#fff" stopOpacity=".18" />
          <stop offset=".7" stopColor="#000" stopOpacity=".12" />
          <stop offset="1" stopColor="#fff" stopOpacity=".12" />
        </linearGradient>
        <clipPath id="stk-flag">
          <path d="M16 20Q36 10 57 20T98 20V72Q78 62 57 72T16 72Z" />
        </clipPath>

        <filter id="stk-vinyl" x="-30%" y="-30%" width="160%" height="160%" colorInterpolationFilters="sRGB">
          {/* cream die-cut border: blur the shape, then snap it back to a hard, rounded edge */}
          <feGaussianBlur in="SourceAlpha" stdDeviation="4.2" result="blur" />
          <feComponentTransfer in="blur" result="outer">
            <feFuncA type="linear" slope="12" intercept="-0.2" />
          </feComponentTransfer>
          <feFlood floodColor="#FBF4E6" />
          <feComposite in2="outer" operator="in" result="cream" />
          {/* dark ink outline hugging the artwork */}
          <feMorphology in="SourceAlpha" operator="dilate" radius="2" result="fat" />
          <feFlood floodColor={INK} />
          <feComposite in2="fat" operator="in" result="outline" />
          {/* paper grain over the whole sticker */}
          <feTurbulence type="fractalNoise" baseFrequency="1.8" numOctaves="1" seed="7" result="noise" />
          <feColorMatrix in="noise" type="matrix" values="0 0 0 0 0.12  0 0 0 0 0.08  0 0 0 0 0.04  0.32 0 0 0 -0.12" result="grain" />
          <feComposite in="grain" in2="outer" operator="in" result="grainIn" />
          {/* soft gloss: light from the top-left across the raised vinyl */}
          <feGaussianBlur in="outer" stdDeviation="3" result="bump" />
          <feSpecularLighting in="bump" surfaceScale="4" specularConstant="0.55" specularExponent="20" lightingColor="#ffffff" result="spec">
            <fePointLight x="-20" y="-40" z="110" />
          </feSpecularLighting>
          <feComposite in="spec" in2="outer" operator="in" result="specIn" />
          <feMerge>
            <feMergeNode in="cream" />
            <feMergeNode in="outline" />
            <feMergeNode in="SourceGraphic" />
            <feMergeNode in="grainIn" />
            <feMergeNode in="specIn" />
          </feMerge>
        </filter>
      </defs>
    </svg>
  );
}
