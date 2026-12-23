import Link from "next/link";
import { Nav } from "@/components/Nav";
import { Sticker } from "@/components/Sticker";

export default function NotFound() {
  return (
    <main className="stage">
      <Nav />
      <section className="empty" style={{ flex: 1, display: "grid", placeContent: "center" }}>
        <div style={{ display: "flex", justifyContent: "center" }}>
          <Sticker id="smile" size={96} />
        </div>
        <h2>Nobody lives here (yet).</h2>
        <p>This link isn&apos;t taken. It could be yours.</p>
        <Link href="/signup" className="btn">
          Claim a link
        </Link>
      </section>
    </main>
  );
}
