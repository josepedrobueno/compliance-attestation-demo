import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HistoryList } from "@/components/history-list";
import { PageHeader } from "@/components/page-header";
import { ResponseForm } from "@/components/response-form";
import { ReviewForm } from "@/components/review-form";
import { StatusBadge } from "@/components/status-badge";
import { SupersedeForm } from "@/components/supersede-form";
import { requireUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { formatDate, formatDateTime } from "@/lib/format";
import { TYPE_LABEL } from "@/lib/labels";
import { scopeDetail } from "@/lib/queries";
import { shareMetadata } from "@/lib/share";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ programSlug: string; siteSlug: string }>;
}): Promise<Metadata> {
  const { programSlug, siteSlug } = await params;
  return shareMetadata({
    title: "Attestation item — Northbridge Retail",
    description: "One fictional site and program record, with the response, decision, and history.",
    path: `/items/${programSlug}/${siteSlug}`,
  });
}

export default async function ItemPage({ params }: { params: Promise<{ programSlug: string; siteSlug: string }> }) {
  const user = await requireUser();
  const { programSlug, siteSlug } = await params;
  const detail = scopeDetail(getDb(), programSlug, siteSlug);
  if (!detail) notFound();
  const { row, program, site, history } = detail;
  const returnTo = `/items/${program.slug}/${site.slug}`;
  const ownerHere = user.role === "site_owner" && user.id === site.ownerUserId;
  const canSubmit = ownerHere && row.inScope && ["needs_attestation", "rejected", "expired"].includes(row.status);
  const canReview = (user.role === "lead" || user.role === "reviewer") && (row.status === "pending" || row.status === "blocked");
  const canSupersede =
    row.status === "blocked" &&
    (user.role === "lead" || user.role === "privacy_contact" || ownerHere);

  return (
    <>
      <PageHeader kicker={program.name} title={site.name} lede={program.obligation} />
      <p className="meta">
        {site.department} · {site.city} · Site owner {site.ownerName} · <Link href={`/sites/${site.slug}`}>Site history</Link>
      </p>
      {!row.inScope ? <p className="banner note">This site is not in scope for {program.name}. It does not need an attestation here.</p> : null}
      {row.status === "blocked" ? (
        <p className="banner" data-testid="blocked-banner">
          A pending exception is blocking this site. The site is not frozen: the site owner, the privacy contact, or the lead can
          supersede it by attesting. The exception stays in the history.
        </p>
      ) : null}
      {row.status === "expired" ? (
        <p className="banner note" data-testid="expired-banner">
          This approval has expired. It no longer counts as compliant. The site owner can attest again.
        </p>
      ) : null}

      <div className="split">
        <section className="panel">
          <p className="kicker">Current record</p>
          <h2>
            <StatusBadge status={row.status} testId="item-status" />
          </h2>
          {row.submissionId ? (
            <dl className="record">
              <dt>Response</dt>
              <dd>{row.responseType ? TYPE_LABEL[row.responseType] : "—"}</dd>
              <dt>Attested by</dt>
              <dd>
                {row.attestedBy} · {formatDateTime(row.submittedAt)}
              </dd>
              <dt>Justification</dt>
              <dd>{row.justification}</dd>
              {row.exceptionEndDate ? (
                <>
                  <dt>Exception end date</dt>
                  <dd>{formatDate(row.exceptionEndDate)}</dd>
                </>
              ) : null}
              <dt>Decision</dt>
              <dd>
                {row.decision === "—" ? "Waiting for review" : `${row.decision} by ${row.decisionBy}`}
                {row.decisionAt ? ` · ${formatDateTime(row.decisionAt)}` : ""}
              </dd>
              {row.decisionComment ? (
                <>
                  <dt>Comment</dt>
                  <dd>{row.decisionComment}</dd>
                </>
              ) : null}
              <dt>Expires</dt>
              <dd>{row.expiresAt ? formatDate(row.expiresAt) : "—"}</dd>
            </dl>
          ) : (
            <p>No response is on file. This in-scope item needs an attestation.</p>
          )}
        </section>
        <section className="panel">
          {canSubmit && row.status === "expired" ? (
            <ResponseForm programId={row.programId} siteId={row.siteId} returnTo={returnTo} heading="Attest again" />
          ) : null}
          {canSubmit && row.status !== "expired" ? (
            <ResponseForm programId={row.programId} siteId={row.siteId} returnTo={returnTo} heading="Submit a response" />
          ) : null}
          {canReview && row.submissionId ? <ReviewForm submissionId={row.submissionId} returnTo={returnTo} /> : null}
          {canSupersede && row.submissionId ? <SupersedeForm submissionId={row.submissionId} returnTo={returnTo} /> : null}
          {row.status === "blocked" && user.role === "reviewer" ? (
            <p className="banner note">A reviewer can approve or reject this request. Superseding it is for the site owner, the privacy contact, or the lead.</p>
          ) : null}
          {!canSubmit && !canReview && !canSupersede ? (
            <p className="muted">
              {user.role === "site_owner"
                ? "There is nothing for you to file on this item right now."
                : "You can read this record. Filing a response is for the site owner, except when superseding a blocking exception."}
            </p>
          ) : null}
        </section>
      </div>

      <section style={{ marginTop: "1.6rem" }}>
        <h2>History for this program</h2>
        <HistoryList events={history} />
      </section>
    </>
  );
}
