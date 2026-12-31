import Link from "next/link";
import type { Metadata } from "next";
import { ArchitectureDiagram } from "@/components/architecture-diagram";
import { PageHeader } from "@/components/page-header";
import { getCurrentUser } from "@/lib/auth";
import { EXPLAINER_SCENES } from "@/lib/explainer-script";
import { shareMetadata } from "@/lib/share";

export const metadata: Metadata = shareMetadata({
  title: "How it was built — Northbridge Retail",
  description: "How the fictional Northbridge compliance self-attestation demo was built.",
  path: "/how-it-was-built",
});

export default async function HowItWasBuiltPage() {
  const user = await getCurrentUser();

  return (
    <article className={user ? "how-page" : "page how-page"}>
      {!user ? (
        <p>
          <Link href="/">Demo login</Link>
        </p>
      ) : null}
      <PageHeader
        kicker="How it was built"
        title="A record of who was in scope, who replied, and who approved"
        lede="This page is about the demo itself. Northbridge Retail, the sites, and the people in the portal are fictional."
      />

      <h2>The problem</h2>
      <p>
        A compliance program has a simple question to answer later: which sites were in scope, who responded, and when an
        approval happened. Spreadsheets and inboxes lose that thread. A site can be in scope for one program and not another.
        An exception can sit open. An approval from last year can still look current. An auditor then has to reconstruct the
        story from memory.
      </p>

      <h2>The approach</h2>
      <p>
        Northbridge Retail keeps the record in one portal. Each program lists its own in-scope sites. The site owner attests
        that the obligation is met, requests a temporary exception with an end date, or requests an exemption. A lead or a
        reviewer approves or rejects, and a comment is required. The decision stores the person, the outcome, and the time.
      </p>
      <p>
        A stalled exception that blocks a site does not freeze the work. The site owner, the privacy contact, or the lead can
        supersede it by attesting. The old request stays in the history. An approval lasts 365 days. After that the status is
        Expired, the item no longer counts as compliant, and it can be attested again. The audit view shows the evidence and a
        compliance score for each department, with the counts behind the percentage.
      </p>
      <p>The rules live on the server. The buttons in the browser are not the enforcement.</p>

      <h2>Whiteboard explainer</h2>
      <p>
        The recording below is a 60-second whiteboard explainer of the same workflow. It is the explainer for this demo.
      </p>
      <figure className="video-frame">
        <video controls playsInline preload="metadata" src="/media/how-it-was-built.mp4">
          60-second whiteboard explainer of the Northbridge compliance self-attestation workflow.
        </video>
        <figcaption>Whiteboard explainer, about 60 seconds. Fictional Northbridge Retail only.</figcaption>
      </figure>
      <h3>Chapters</h3>
      <ol className="chapters">
        {EXPLAINER_SCENES.map((scene, index) => (
          <li key={scene.id}>
            <span className="architecture-index">0{index + 1}</span>
            <span>
              <strong>{scene.title}</strong>
              {scene.narration}
            </span>
          </li>
        ))}
      </ol>

      <h2>System architecture and stack</h2>
      <p>
        The portal is a Next.js 15 App Router application on React 19, written in TypeScript from the page to the database.
        Server components and route handlers read the session and run the workflow. The client renders forms and the demo
        clock. It does not decide who may approve, supersede, or export.
      </p>
      <h2>Enterprise version</h2>
      <p>
        This demo stays small on purpose: no sign-in and no database.{" "}
        <Link href="/enterprise">See how it would run in an enterprise.</Link>
      </p>
      <ArchitectureDiagram />
      <p>
        A submission moves through a small state machine: pending, approved, rejected, superseded, or expired. Display status
        is derived on the server from that row, the scope flag, and the simulated clock. The audit table and the CSV export
        call the same query, so a filter on screen is the filter in the file.
      </p>

      <h2>Domain model and server-enforced access</h2>
      <p>Four roles are seeded. Signing in is a demo button, not a password. The server still checks the role on every write.</p>
      <ul>
        <li>
          <strong>Site owner.</strong> Morgan Hale attests, requests an exception, or requests an exemption for the sites they
          own. A justification is required. An exception also needs an end date after the simulated today.
        </li>
        <li>
          <strong>Lead.</strong> Riley Okonkwo approves or rejects with a comment, and can supersede a blocking exception by
          attesting.
        </li>
        <li>
          <strong>Reviewer.</strong> Samira Patel approves or rejects with a comment. A reviewer cannot supersede.
        </li>
        <li>
          <strong>Privacy contact.</strong> Quinn Adler can read the queue and can supersede a blocking exception. A privacy
          contact cannot approve or reject.
        </li>
      </ul>
      <p>
        Supersede does not overwrite the stalled request. The exception row is marked superseded, with who did it and when,
        and a new attestation is inserted for review. History is the set of rows, in time order, including the decision and
        the later expiry.
      </p>
      <p>
        An approval stores an expiry 365 days after the decision time. When the simulated clock reaches that instant, the row
        becomes Expired and drops out of the department score. The owner can submit again. The earlier approval remains in the
        history.
      </p>

      <h2>Data layer and infrastructure</h2>
      <p>
        The store is SQLite through <code>better-sqlite3</code>. On first boot the app creates the schema if it is missing and
        seeds the fictional catalog when the seed version is absent or out of date. Seeding is idempotent for a given version:
        a matching database is left as it is.
      </p>
      <p>
        <code>DATABASE_PATH</code> chooses the file. Locally that is <code>data/compliance.sqlite</code>. A serverless preview
        can set <code>DATABASE_PATH=/tmp/compliance.sqlite</code>. That disk is ephemeral and is not shared across instances,
        which is enough for a click-through preview. A multi-instance production store would move the same tables to Postgres
        and keep the workflow functions in front of the driver. That move is not in this demo.
      </p>
      <p>
        The demo clock is an integer day offset in <code>app_settings</code>. Reads and writes use that offset plus the real
        clock. Tests pass an explicit timestamp instead, so expiration can be asserted without waiting a year. Advancing the
        control marks due approvals expired. Resetting it restores an approval whose expiry is still ahead.
      </p>

      <h2>Quality and testing</h2>
      <p>
        <code>npm test</code> runs Vitest against an in-memory database. The suite checks the seed (four roles, three programs,
        twenty sites, four departments, different in-scope lists), required justification, required exception end date, who
        may approve or reject, a comment on every decision, who may supersede, the 365-day expiry, the department score with
        expired rows left out, and the CSV columns for a filtered export.
      </p>

      <h2>How the demo was delivered</h2>
      <p>
        The work started from written GitHub issues. Each issue named the behavior and the acceptance criteria. Cloud coding
        agents implemented that specification on an isolated branch and opened a pull request. Automated tests ran with the
        change. A person play-tested the branch before any merge. The data stayed fictional, and the repository stayed the
        system of record for the demo.
      </p>
    </article>
  );
}
