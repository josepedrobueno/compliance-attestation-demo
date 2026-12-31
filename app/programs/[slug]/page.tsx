import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/page-header";
import { StatusBadge } from "@/components/status-badge";
import { requireUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { programBySlug, programRows } from "@/lib/queries";
import { shareMetadata } from "@/lib/share";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  return shareMetadata({
    title: "Program — Northbridge Retail",
    description: "In-scope fictional sites for one Northbridge compliance program.",
    path: `/programs/${slug}`,
  });
}

export default async function ProgramPage({ params }: { params: Promise<{ slug: string }> }) {
  await requireUser();
  const { slug } = await params;
  const db = getDb();
  const program = programBySlug(db, slug);
  if (!program) notFound();
  const rows = programRows(db, slug);
  const outside = program.siteCount - program.inScopeCount;

  return (
    <>
      <PageHeader kicker="In scope" title={program.name} lede={program.obligation} />
      <p className="meta" data-testid="scope-count">
        {rows.length} sites are in scope for this program. {outside} Northbridge sites are outside it.
      </p>
      <div className="table-wrap">
        <table className="data">
          <thead>
            <tr>
              <th>Site</th>
              <th>Department</th>
              <th>City</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.siteId}>
                <td>{row.siteName}</td>
                <td>{row.department}</td>
                <td>{row.city}</td>
                <td>
                  <StatusBadge status={row.status} />
                </td>
                <td>
                  <Link href={`/items/${program.slug}/${row.siteSlug}`}>Open</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
