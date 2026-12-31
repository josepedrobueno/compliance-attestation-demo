import Link from "next/link";
import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";
import { ReviewForm } from "@/components/review-form";
import { StatusBadge } from "@/components/status-badge";
import { requireUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { formatDate, formatDateTime } from "@/lib/format";
import { TYPE_LABEL } from "@/lib/labels";
import { reviewRows } from "@/lib/queries";
import { shareMetadata } from "@/lib/share";

export const metadata: Metadata = shareMetadata({
  title: "Review queue — Northbridge Retail",
  description: "Pending fictional submissions waiting for a lead or a reviewer.",
  path: "/review",
});

export default async function ReviewPage() {
  const user = await requireUser();
  const rows = reviewRows(getDb());
  const canReview = user.role === "lead" || user.role === "reviewer";

  return (
    <>
      <PageHeader
        kicker="Review queue"
        title="Pending submissions"
        lede="A lead or a reviewer approves or rejects with a comment. The record stores who decided, the decision, the comment, and when."
      />
      {!canReview ? (
        <p className="banner note">
          {user.role === "site_owner"
            ? "A site owner cannot approve or reject. You can read what is waiting."
            : "A privacy contact can read this queue. Approval is for a lead or a reviewer. You can supersede a blocking exception from the item."}
        </p>
      ) : null}
      {rows.length === 0 ? <p>The queue is empty.</p> : null}
      <div className="queue">
        {rows.map((row) => (
          <article key={row.submissionId} className="queue-card" data-testid={`queue-${row.siteSlug}-${row.programSlug}`}>
            <header>
              <div>
                <p className="kicker">{row.department}</p>
                <h2>
                  {row.siteName} · {row.programName}
                </h2>
                <p className="meta">
                  {row.responseType ? TYPE_LABEL[row.responseType] : "Response"} · {row.attestedBy} · {formatDateTime(row.submittedAt)}
                  {row.exceptionEndDate ? ` · exception ends ${formatDate(row.exceptionEndDate)}` : ""}
                </p>
              </div>
              <StatusBadge status={row.status} />
            </header>
            <p>{row.justification}</p>
            <p>
              <Link href={`/items/${row.programSlug}/${row.siteSlug}`}>Open the item</Link>
            </p>
            {canReview && row.submissionId ? (
              <ReviewForm submissionId={row.submissionId} returnTo="/review" />
            ) : null}
          </article>
        ))}
      </div>
    </>
  );
}
