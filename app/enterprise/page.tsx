import Link from "next/link";
import type { Metadata } from "next";
import { EnterpriseDiagram } from "@/components/enterprise-diagram";
import {
  ENTERPRISE_BACK,
  ENTERPRISE_DESCRIPTION,
  ENTERPRISE_EYEBROW,
  ENTERPRISE_GOVERNANCE,
  ENTERPRISE_HEADING,
  ENTERPRISE_NOTE,
  ENTERPRISE_OPENING,
  ENTERPRISE_PIECES,
  ENTERPRISE_TITLE,
} from "@/lib/enterprise";
import { getCurrentUser } from "@/lib/auth";
import { shareMetadata } from "@/lib/share";

export const metadata: Metadata = shareMetadata({
  title: ENTERPRISE_TITLE,
  description: ENTERPRISE_DESCRIPTION,
  path: "/enterprise",
});

export default async function EnterprisePage() {
  const user = await getCurrentUser();
  return (
    <article className={user ? "how-page enterprise-page" : "page how-page enterprise-page"}>
      <header className="enterprise-header">
        <p className="enterprise-eyebrow">{ENTERPRISE_EYEBROW}</p>
        <h1>{ENTERPRISE_HEADING}</h1>
        <p className="lede">{ENTERPRISE_OPENING}</p>
        <p className="enterprise-note">{ENTERPRISE_NOTE}</p>
      </header>
      <EnterpriseDiagram />
      <h2>What each piece does</h2>
      <ol className="enterprise-pieces">
        {ENTERPRISE_PIECES.map((piece, index) => (
          <li key={piece.id}>
            <span className="enterprise-badge">0{index + 1}</span>
            <strong>{piece.title}</strong>
            <span>{piece.shared}</span>
            {piece.example ? <span className="enterprise-example">{piece.example}</span> : null}
          </li>
        ))}
      </ol>
      <h2>Governance</h2>
      <ul className="enterprise-gov">
        {ENTERPRISE_GOVERNANCE.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <p className="enterprise-back">
        <Link href="/how-it-was-built">{ENTERPRISE_BACK}</Link>
      </p>
    </article>
  );
}
