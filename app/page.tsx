import Link from "next/link";
import { Landing } from "@/components/Landing";
import { Nav } from "@/components/Nav";
import { currentUser } from "@/lib/supabase/server";

export default async function Home() {
  const { user } = await currentUser().catch(() => ({ user: null }));
  return (
    <main className="stage">
      <Nav>
        {user ? (
          <Link href="/inbox" className="btn btn-sm">
            My inbox
          </Link>
        ) : (
          <>
            <Link href="/login" className="nav-link">
              Sign in
            </Link>
            <Link href="/signup" className="btn btn-sm">
              Get your link
            </Link>
          </>
        )}
      </Nav>
      <Landing signedIn={!!user} />
    </main>
  );
}
