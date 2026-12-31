import Link from "next/link";
import type { Metadata } from "next";
import { EnterpriseDiagram } from "@/components/enterprise-diagram";
import { PageHeader } from "@/components/page-header";
import { getCurrentUser } from "@/lib/auth";
import {
  ENTERPRISE_DESCRIPTION,
  ENTERPRISE_GOVERNANCE,
  ENTERPRISE_OG_IMAGE,
  ENTERPRISE_OPENING,
  ENTERPRISE_PIECES,
  ENTERPRISE_TITLE,
  ENTERPRISE_URL,
} from "@/lib/enterprise";

export const metadata: Metadata = {
  title: ENTERPRISE_TITLE,
  description: ENTERPRISE_DESCRIPTION,
  alternates: { canonical: ENTERPRISE_URL },
  openGraph: {
    title: ENTERPRISE_TITLE,
    description: ENTERPRISE_DESCRIPTION,
    url: ENTERPRISE_URL,
    type: "website",
    images: [{ url: ENTERPRISE_OG_IMAGE }],
  },
  twitter: {
    card: "summary_large_image",
    title: ENTERPRISE_TITLE,
    description: ENTERPRISE_DESCRIPTION,
    images: [ENTERPRISE_OG_IMAGE],
  },
};

export default async function EnterprisePage() {
  const user = await getCurrentUser();

  return (
    <article className={user ? "how-page enterprise-page" : "page how-page enterprise-page"}>
      {!user ? (
        <p>
          <Link href="/">Demo login</Link>
          {" · "}
          <Link href="/how-it-was-built">How it was built</Link>
        </p>
      ) : null}
      <PageHeader
        kicker="Enterprise version"
        title="How this workflow would run at a larger scale"
        lede={ENTERPRISE_OPENING}
      />
      <p>
        Northbridge Retail is fictional. The picture below is a generic Azure reference for the same question: which sites
        were in scope, who replied, and who approved.
      </p>
      <EnterpriseDiagram />
      <ol className="enterprise-pieces">
        {ENTERPRISE_PIECES.map((piece, index) => (
          <li key={piece.id}>
            <span className="architecture-index">0{index + 1}</span>
            <strong>{piece.title}</strong>
            <span>{piece.line}</span>
          </li>
        ))}
      </ol>
      <h2>Governance</h2>
      <ul className="enterprise-gov">
        {ENTERPRISE_GOVERNANCE.map((item) => (
          <li key={item.title}>
            <strong>{item.title}.</strong> {item.line}
          </li>
        ))}
      </ul>
      <p className="footnote">
        Example: Harbor &amp; Pine Flagship asks for a blocking exception. A reminder can go out. Riley Okonkwo still has to
        decide. Nothing here is a real company or a real filing.
      </p>
    </article>
  );
}
