import Link from "next/link";
import { signOut } from "@/app/actions";
import { DemoClock } from "@/components/demo-clock";
import { getClockOffsetDays, getSimulatedNow } from "@/lib/clock";
import { getDb } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { ROLE_LABEL } from "@/lib/labels";
import type { Role, User } from "@/lib/types";
import { NavLinks } from "@/components/nav-links";

function Brand() {
  return (
    <Link href="/programs" className="brand">
      <svg viewBox="0 0 36 36" aria-hidden="true">
        <path d="M4 24h28M8 24V16h20v8M7 16c5.5-8 16.5-8 22 0" fill="none" stroke="currentColor" strokeWidth="1.7" />
        <path d="M18 11.5v4.5" stroke="currentColor" strokeWidth="1.7" />
      </svg>
      <span>
        <strong>Northbridge</strong>
        <small>Compliance self-attestation</small>
      </span>
    </Link>
  );
}

export function AppShell({ user, children }: { user: User; children: React.ReactNode }) {
  const db = getDb();
  const now = getSimulatedNow(db);
  const offset = getClockOffsetDays(db);
  const links: { href: string; label: string }[] = [
    { href: "/programs", label: "Programs" },
    ...(user.role === "site_owner" ? [{ href: "/work", label: "My sites" }] : []),
    { href: "/review", label: "Review" },
    { href: "/audit", label: "Audit" },
    { href: "/how-it-was-built", label: "How it was built" },
  ];

  return (
    <div className="shell">
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header className="topbar">
        <Brand />
        <NavLinks links={links} />
        <div className="who">
          <div data-testid="current-role">
            <strong>{user.name}</strong>
            <span>{ROLE_LABEL[user.role as Role]}</span>
          </div>
          <form action={signOut}>
            <button className="secondary" type="submit">
              Switch role
            </button>
          </form>
        </div>
      </header>
      <DemoClock dateLabel={formatDate(now.toISOString())} offsetDays={offset} />
      <main id="main" className="page">
        {children}
      </main>
    </div>
  );
}
