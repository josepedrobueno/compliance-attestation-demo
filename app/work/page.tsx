import Link from "next/link";
import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";
import { StatusBadge } from "@/components/status-badge";
import { requireUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { listPrograms, ownerRows, userByRole } from "@/lib/queries";
import { shareMetadata } from "@/lib/share";

export const metadata: Metadata = shareMetadata({
  title: "My sites — Northbridge Retail",
  description: "In-scope items for the fictional sites a Northbridge owner is responsible for.",
  path: "/work",
});

export default async function WorkPage() {
  const user = await requireUser();
  const db = getDb();
  const owner = user.role === "site_owner" ? user : userByRole(db, "site_owner");
  if (!owner) return null;
  const rows = ownerRows(db, owner.id);
  const programs = listPrograms(db);
  const open = rows.filter((row) => row.status !== "approved").length;

  return (
    <>
      <PageHeader
        kicker="Site owner"
        title={user.role === "site_owner" ? "Sites you own" : `Sites owned by ${owner.name}`}
        lede="These are the in-scope items for the sites this owner is responsible for. Each one needs an attestation until a response is on file."
      />
      <p className="meta" data-testid="owner-summary">
        {rows.length} in-scope items · {open} are not currently approved
      </p>
      {programs.map((program) => {
        const items = rows.filter((row) => row.programId === program.id);
        if (items.length === 0) return null;
        return (
          <section key={program.id} className="group">
            <h2>{program.name}</h2>
            <div className="table-wrap">
              <table className="data">
                <thead>
                  <tr>
                    <th>Site</th>
                    <th>Department</th>
                    <th>Status</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((row) => (
                    <tr key={`${row.programId}-${row.siteId}`}>
                      <td>{row.siteName}</td>
                      <td>{row.department}</td>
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
          </section>
        );
      })}
    </>
  );
}
