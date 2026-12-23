import Link from "next/link";
import { signOut } from "@/app/auth/actions";
import { Nav } from "./Nav";

/** Nav for signed-in pages: inbox, own page, settings, sign out. */
export function AccountNav({ handle, current }: { handle?: string; current?: "inbox" | "settings" }) {
  return (
    <Nav compact={!!handle}>
      {handle && (
        <>
          <Link href="/inbox" className={`nav-link ${current === "inbox" ? "active" : ""}`}>
            Inbox
          </Link>
          <Link href="/settings" className={`nav-link ${current === "settings" ? "active" : ""}`}>
            Edit page
          </Link>
          <Link href={`/${handle}`} className="btn btn-sm btn-ghost">
            <span className="wide-only">View my page</span>
            <span className="narrow-only">My page</span> ↗
          </Link>
        </>
      )}
      <form action={signOut}>
        <button className="nav-link" type="submit">
          Sign out
        </button>
      </form>
    </Nav>
  );
}
