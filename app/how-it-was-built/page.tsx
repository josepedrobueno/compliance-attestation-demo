import fs from "fs";
import path from "path";
import Link from "next/link";
import { ExplainerPlayer, ExplainerStoryboard } from "@/components/explainer";
import { PageHeader } from "@/components/page-header";
import { getCurrentUser } from "@/lib/auth";
import { EXPLAINER_DURATION_SECONDS, EXPLAINER_SCENES } from "@/lib/explainer-script";

export default async function HowItWasBuiltPage() {
  const user = await getCurrentUser();
  const videoPath = path.join(process.cwd(), "public", "explainer", "workflow-sketch.mp4");
  const hasVideo = fs.existsSync(videoPath);

  return (
    <article className={user ? "prose" : "page prose"} style={user ? undefined : { width: "min(820px, calc(100% - 2rem))", margin: "0 auto", padding: "2rem 0 4rem" }}>
      {!user ? (
        <p>
          <Link href="/">Demo login</Link>
        </p>
      ) : null}
      <PageHeader
        kicker="How it was built"
        title="A record of who was in scope, who replied, and who approved"
        lede="This page is about the demo itself. The company, the sites, and the people in the portal are fictional."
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
        Northbridge Retail, a fictional retailer, keeps the record in one portal. Each program lists its own in-scope sites.
        The site owner attests that the obligation is met, requests a temporary exception with an end date, or requests an
        exemption. A lead or a reviewer approves or rejects, and a comment is required. The decision stores the person, the
        outcome, and the time.
      </p>
      <p>
        A stalled exception that blocks a site does not freeze the work. The site owner, the privacy contact, or the lead can
        supersede it by attesting. The old request stays in the history. An approval lasts 365 days. After that the status is
        Expired, the item no longer counts as compliant, and it can be attested again. The audit view shows the evidence and a
        compliance score for each department, with the counts behind the percentage.
      </p>
      <p>The rules live on the server. The buttons in the browser are not the enforcement.</p>

      <h2>Built with AI coding agents</h2>
      <p>
        The demo was built with AI coding agents from a written specification, in a clean room. The agents scaffolded the
        Next.js application, the SQLite model, the workflow rules, the tests, and this page. A person reviewed the result
        against that specification. The data is fictional. The page does not describe an employer system, an internal tool, or
        a real filing.
      </p>

      <h2>Hand-drawn explainer</h2>
      <p>
        The player below is a hand-drawn style animation of about {EXPLAINER_DURATION_SECONDS} seconds. Pen strokes draw the
        workflow in the browser, as if someone were sketching it. It is not footage of a person drawing on paper. Static frames
        of the same sketch sit underneath the player. A screen recording of the animation, when one is in this repository, is
        linked here and does not change what the animation is.
      </p>
      <ExplainerPlayer />
      {hasVideo ? (
        <>
          <video controls preload="metadata" src="/explainer/workflow-sketch.mp4" style={{ width: "100%", borderRadius: 8 }}>
            Screen recording of the hand-drawn style animation.
          </video>
          <p className="muted">
            This recording is a screen capture of the player above. It is not footage of a person drawing on paper.
          </p>
        </>
      ) : (
        <p>A separate video file of a person drawing is not included. The animation and the storyboard on this page are the explainer.</p>
      )}
      <h3>Storyboard</h3>
      <ExplainerStoryboard />
      <h3>Narration</h3>
      {EXPLAINER_SCENES.map((scene) => (
        <p key={scene.id}>
          <strong>{scene.title}. </strong>
          {scene.narration}
        </p>
      ))}
    </article>
  );
}
