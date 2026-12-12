import Link from "next/link";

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
