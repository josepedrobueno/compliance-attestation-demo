import Link from "next/link";
import type { Metadata } from "next";
import { shareMetadata } from "@/lib/share";

export const metadata: Metadata = shareMetadata({
  title: "Page not found — Northbridge Retail",
  description: "That page is not in the fictional Northbridge compliance portal.",
  path: "/",
});

export default function NotFound() {
  return (
    <div className="page">
      <p className="kicker">Missing</p>
      <h1>That page is not in the portal.</h1>
      <p>
        <Link href="/programs">Back to programs</Link>
      </p>
    </div>
  );
}
