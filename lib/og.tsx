/**
 * The link-preview card (1200×630) shown when a page is shared on WhatsApp, X, iMessage and so on.
 * Built with next/og, which supports flexbox and inline styles only.
 */

export const OG_SIZE = { width: 1200, height: 630 };

const INK = "#F5EFE6";
const BG = "#0B0A09";

/** Loads one weight of a Google font as TTF. Falls back to the built-in font if offline. */
async function googleFont(family: string, weight: number, text: string) {
  try {
    const url = `https://fonts.googleapis.com/css2?family=${family.replace(/ /g, "+")}:wght@${weight}&text=${encodeURIComponent(text)}`;
    const css = await (await fetch(url)).text();
    const src = css.match(/src: url\((.+?)\) format\('(opentype|truetype)'\)/)?.[1];
    if (!src) return null;
    return await (await fetch(src)).arrayBuffer();
  } catch {
    return null;
  }
}

export async function ogFonts(text: string) {
  const [display, bold, hand] = await Promise.all([
    googleFont("Plus Jakarta Sans", 800, text),
    googleFont("Plus Jakarta Sans", 600, text),
    googleFont("Shantell Sans", 500, text),
  ]);
  const fonts: { name: string; data: ArrayBuffer; weight: 500 | 600 | 800; style: "normal" }[] = [];
  if (display) fonts.push({ name: "Jakarta", data: display, weight: 800, style: "normal" });
  if (bold) fonts.push({ name: "Jakarta", data: bold, weight: 600, style: "normal" });
  if (hand) fonts.push({ name: "Hand", data: hand, weight: 500, style: "normal" });
  return fonts;
}

const svg = (body: string, w: number, h: number, box = `0 0 ${w} ${h}`) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${box}">${body}</svg>`)}`;

// The pixel heart sticker from the app, with its white die-cut border.
const HEART = [".XX.XX.", "XXXXXXX", "XXXXXXX", ".XXXXX.", "..XXX..", "...X..."];
const heartSvg = (() => {
  const c = 14;
  let cut = "";
  let fill = "";
  HEART.forEach((row, y) =>
    [...row].forEach((ch, x) => {
      if (ch !== "X") return;
      cut += `<rect x="${x * c + 4}" y="${y * c + 4}" width="${c + 16}" height="${c + 16}" rx="5" fill="#FFFDF6"/>`;
      fill += `<rect x="${x * c + 12}" y="${y * c + 12}" width="${c + 0.5}" height="${c + 0.5}" fill="${(x + y) % 3 === 0 ? "#FF6B6B" : "#E63946"}"/>`;
    }),
  );
  const shine = `<rect x="${1 * c + 12}" y="${1 * c + 12}" width="${c}" height="${c}" fill="#FFB3B3"/>`;
  return svg(cut + fill + shine, 7 * c + 24, 6 * c + 24);
})();

const squiggle = (w: number) =>
  svg(
    `<path d="M4 14 C ${w * 0.12} 2, ${w * 0.22} 22, ${w * 0.34} 12 S ${w * 0.56} 2, ${w * 0.68} 12 S ${w * 0.88} 22, ${w - 4} 8" fill="none" stroke="#FFC93C" stroke-width="7" stroke-linecap="round"/>`,
    w,
    26,
  );

const mailIcon = svg(
  `<rect x="3" y="5" width="18" height="14" rx="3" fill="#0B0A09"/><path d="M4 7l8 6 8-6" stroke="#FF5A36" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  24,
  24,
);

const sparkle = (color: string, s: number) =>
  svg(`<path d="M12 0 C13 8 16 11 24 12 C16 13 13 16 12 24 C11 16 8 13 0 12 C8 11 11 8 12 0Z" fill="${color}"/>`, s, s, "0 0 24 24");

function Note({
  bg,
  edge,
  ink,
  to,
  from,
  body,
  mood,
  rotate,
  style,
}: {
  bg: string;
  edge: string;
  ink: string;
  to: string;
  from: string;
  body: string;
  mood: string;
  rotate: number;
  style?: React.CSSProperties;
}) {
  return (
    <div
      style={{
        position: "absolute",
        display: "flex",
        flexDirection: "column",
        width: 380,
        height: 400,
        padding: "48px 38px 30px",
        background: bg,
        borderRadius: 10,
        borderBottom: `8px solid ${edge}`,
        transform: `rotate(${rotate}deg)`,
        boxShadow: "0 40px 80px -20px rgba(0,0,0,0.85), 0 2px 6px rgba(0,0,0,0.4)",
        color: ink,
        ...style,
      }}
    >
      <div
        style={{
          position: "absolute",
          top: -16,
          left: 120,
          width: 140,
          height: 40,
          background: "rgba(255,255,255,0.55)",
          transform: "rotate(-3deg)",
        }}
      />
      <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 15, fontWeight: 800, letterSpacing: 2, opacity: 0.7 }}>
        <img src={sparkle(ink, 13)} width={13} height={13} alt="" />
        {mood}
      </div>
      <div style={{ display: "flex", fontFamily: "Hand", fontSize: 32, marginTop: 20 }}>{to}</div>
      <div style={{ display: "flex", fontFamily: "Hand", fontSize: 27, lineHeight: 1.4, marginTop: 10, opacity: 0.9 }}>{body}</div>
      <div style={{ display: "flex", fontFamily: "Hand", fontSize: 26, marginTop: "auto", opacity: 0.75 }}>— {from}</div>
    </div>
  );
}

/** The card. `name` set means someone's own page; unset means the homepage. */
export function OgCard({ name }: { name?: string }) {
  const year = new Date().getFullYear();
  const line1 = name ? "Drop a note for" : "Get notes from";
  const line2 = name ?? "your people";
  const sub = name
    ? `A thank-you, a memory or a wish for ${year + 1}. Only ${name} gets to read it.`
    : "Your own link. Sticky notes from friends. Only you get to read them.";
  // Long names step the headline down so they stay on one line.
  const big = line2.length > 14 ? 64 : line2.length > 10 ? 76 : 88;
  const squiggleW = Math.min(520, Math.round(line2.length * big * 0.56));

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        position: "relative",
        background: BG,
        backgroundImage: "radial-gradient(ellipse 70% 60% at 30% -10%, rgba(255,106,61,0.30), rgba(11,10,9,0) 70%)",
        fontFamily: "Jakarta",
        color: INK,
        overflow: "hidden",
      }}
    >
      {/* Left: words */}
      <div style={{ display: "flex", flexDirection: "column", width: 660, padding: "64px 0 64px 80px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 44,
              height: 44,
              borderRadius: 12,
              background: INK,
              transform: "rotate(-6deg)",
            }}
          >
            <img src={mailIcon} width={26} height={26} alt="" />
          </div>
          <div style={{ display: "flex", fontSize: 26, fontWeight: 600 }}>Drop a Note</div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 70, fontSize: 22, fontWeight: 600, color: "rgba(245,239,230,0.6)" }}>
          <div style={{ display: "flex", width: 12, height: 12, borderRadius: 99, background: "#FF5A36", boxShadow: "0 0 0 5px rgba(255,90,54,0.2)" }} />
          Year-end notes, {year}
        </div>

        <div style={{ display: "flex", flexDirection: "column", marginTop: 18, fontWeight: 800, letterSpacing: -3, lineHeight: 1.02 }}>
          <div style={{ display: "flex", fontSize: 76 }}>{line1}</div>
          <div style={{ display: "flex", flexDirection: "column", alignSelf: "flex-start", marginTop: 4 }}>
            <div style={{ display: "flex", fontSize: big }}>{line2}</div>
            <img src={squiggle(squiggleW)} width={squiggleW} height={26} style={{ marginTop: -4 }} alt="" />
          </div>
        </div>

        <div style={{ display: "flex", marginTop: "auto", fontSize: 25, lineHeight: 1.45, color: "rgba(245,239,230,0.66)", maxWidth: 520 }}>
          {sub}
        </div>
      </div>

      {/* Right: notes and stickers */}
      <div style={{ display: "flex", position: "relative", flex: 1 }}>
        <Note
          bg="#A4D6FF"
          edge="#73BBF5"
          ink="#0E2A45"
          mood="A MEMORY"
          to={`Dear ${name ?? "Tobi"},`}
          body="Remember when we stayed up till 3am fixing it?"
          from="Kemi"
          rotate={-9}
          style={{ top: 120, left: 70, opacity: 0.95 }}
        />
        <Note
          bg="#FFE07A"
          edge="#F4C744"
          ink="#3B2A12"
          mood="THANK YOU"
          to={`Dear ${name ?? "Tobi"},`}
          body="The way you showed up for people this year? Proud of you fr."
          from="Bayo"
          rotate={5}
          style={{ top: 92, left: 120 }}
        />
        <img
          src={heartSvg}
          width={146}
          height={132}
          style={{ position: "absolute", top: 46, left: 390, transform: "rotate(14deg)" }}
          alt=""
        />
        <img src={sparkle("#CDBBFF", 46)} width={46} height={46} style={{ position: "absolute", top: 520, left: 50 }} alt="" />
        <img src={sparkle("#FFC93C", 30)} width={30} height={30} style={{ position: "absolute", top: 40, left: 80 }} alt="" />
      </div>
    </div>
  );
}

/** Every character the card can draw, so the font download stays tiny. */
export const ogText = (name = "") =>
  `Drop a Note Year-end notes, 0123456789 Get notes from your people Drop a note for ${name} A thank-you, a memory or a wish for . Only gets to read it. Your own link. Sticky notes from friends. Only you get to read them. Dear Tobi, Remember when we stayed up till 3am fixing it? The way you showed up for people this year? Proud of you fr. — Kemi Bayo MEMORY THANK YOU`;
