import { redirect } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { signIn } from "@/app/actions";
import { getCurrentUser, homePath } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { ROLE_LABEL } from "@/lib/labels";
import { listUsers } from "@/lib/queries";
import { shareMetadata } from "@/lib/share";
import type { Role } from "@/lib/types";

export const metadata: Metadata = shareMetadata({ path: "/" });

const COPY: Record<Role, string> = {
  site_owner: "Attests for the sites they own, or asks for an exception or an exemption.",
  lead: "Approves or rejects with a comment, and can supersede a blocking exception.",
  reviewer: "Approves or rejects with a comment. Cannot supersede a blocking exception.",
  privacy_contact: "Reads submissions, and can supersede a blocking exception.",
};

export default async function LoginPage() {
  const current = await getCurrentUser();
  if (current) redirect(homePath(current.role));
  const users = listUsers(getDb());

  return (
    <div className="login">
      <section className="login-story">
        <div>
          <svg className="mark" viewBox="0 0 36 36" aria-hidden="true">
            <path d="M4 24h28M8 24V16h20v8M7 16c5.5-8 16.5-8 22 0" fill="none" stroke="currentColor" strokeWidth="1.7" />
            <path d="M18 11.5v4.5" stroke="currentColor" strokeWidth="1.7" />
          </svg>
          <p className="kicker">Fictional public demo</p>
          <h1>Northbridge Retail</h1>
          <p>
            A compliance self-attestation portal. Site owners respond for each in-scope site. A lead or a reviewer decides.
            Approvals last a year. Nothing here is a real company, a real person, or a real filing.
          </p>
        </div>
        <p>
          <Link href="/how-it-was-built">How it was built</Link>
        </p>
      </section>
      <section className="login-panel">
        <p className="kicker">Demo login</p>
        <h2>Choose a role</h2>
        <p className="lede">One button per role. There is no password.</p>
        <div className="role-list">
          {users.map((user, index) => (
            <form key={user.id} action={signIn}>
              <input type="hidden" name="role" value={user.role} />
              <button className="role-button" type="submit" data-testid={`login-${user.role}`}>
                <span className="role-index">0{index + 1}</span>
                <span>
                  <strong>{ROLE_LABEL[user.role]}</strong>
                  <em>{user.name}</em>
                  <small>{COPY[user.role]}</small>
                </span>
              </button>
            </form>
          ))}
        </div>
      </section>
    </div>
  );
}
