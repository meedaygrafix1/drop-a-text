import Link from "next/link";
import { Brand } from "./Brand";

/** The frosted nav pill for pages outside the note-writing flow. */
export function Nav({ children }: { children?: React.ReactNode }) {
  return (
    <header className="topbar">
      <nav className="nav-pill">
        <Link href="/" className="nav-brand" aria-label="Drop a Note home">
          <Brand />
        </Link>
        {children && <div className="nav-actions">{children}</div>}
      </nav>
    </header>
  );
}
