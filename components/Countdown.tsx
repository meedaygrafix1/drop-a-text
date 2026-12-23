"use client";
import { useEffect, useState } from "react";

/** A quiet live countdown to the new year. */
export function Countdown() {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  if (now === null) return <p className="countdown-line">&nbsp;</p>;
  const year = new Date(now).getFullYear();
  const s = Math.max(0, Math.floor((new Date(year + 1, 0, 1).getTime() - now) / 1000));
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;

  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    <p className="countdown-line">
      <span className="live" />
      <span className="num">
        {d}d {pad(h)}h {pad(m)}m {pad(sec)}s
      </span>
      <span>left in {year}</span>
    </p>
  );
}
