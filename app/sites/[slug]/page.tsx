import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HistoryList } from "@/components/history-list";
import { PageHeader } from "@/components/page-header";
import { StatusBadge } from "@/components/status-badge";
import { requireUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { siteRecord } from "@/lib/queries";
import { shareMetadata } from "@/lib/share";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  return shareMetadata({
    title: "Site history — Northbridge Retail",
    description: "Program status and history for one fictional Northbridge site.",
    path: `/sites/${slug}`,
  });
}

export default async function SitePage({ params }: { params: Promise<{ slug: string }> }) {
  await requireUser();
  const { slug } = await params;
  const record = siteRecord(getDb(), slug);
  if (!record) notFound();
  const { site, rows, history } = record;

  return (
    <>
      <PageHeader
        kicker={site.department}
        title={site.name}
        lede={`${site.city}. Site owner ${site.ownerName}. History is in time order and keeps superseded requests.`}
      />
      <div className="table-wrap">
        <table className="data">
          <thead>
            <tr>
              <th>Program</th>
              <th>In scope</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.programId}>
                <td>{row.programName}</td>
                <td>{row.inScope ? "Yes" : "No"}</td>
                <td>
                  <StatusBadge status={row.status} />
                </td>
                <td>
                  <Link href={`/items/${row.programSlug}/${row.siteSlug}`}>Open</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <section style={{ marginTop: "1.5rem" }}>
        <h2>History</h2>
        <HistoryList events={history} />
      </section>
    </>
  );
}
