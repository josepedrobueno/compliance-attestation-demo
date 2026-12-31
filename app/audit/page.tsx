import Link from "next/link";
import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";
import { StatusBadge } from "@/components/status-badge";
import { requireUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { formatDate, formatDateTime } from "@/lib/format";
import { STATUS_LABEL } from "@/lib/labels";
import { listPrograms, simulatedNow } from "@/lib/queries";
import { loadAudit } from "@/lib/dashboard";
import { shareMetadata } from "@/lib/share";
import { DEPARTMENTS, DISPLAY_STATUSES } from "@/lib/types";

export const metadata: Metadata = shareMetadata({
  title: "Audit — Northbridge Retail",
  description: "Evidence, department scores, and the fictional audit trail for Northbridge Retail.",
  path: "/audit",
});

function queryString(filters: { program?: string; department?: string; status?: string }): string {
  const params = new URLSearchParams();
  if (filters.program) params.set("program", filters.program);
  if (filters.department) params.set("department", filters.department);
  if (filters.status) params.set("status", filters.status);
  const value = params.toString();
  return value ? `?${value}` : "";
}

export default async function AuditPage({
  searchParams,
}: {
  searchParams: Promise<{ program?: string; department?: string; status?: string }>;
}) {
  await requireUser();
  const filters = await searchParams;
  const db = getDb();
  const programs = listPrograms(db);
  const { rows, scores } = loadAudit(db, simulatedNow(db), {
    program: filters.program || undefined,
    department: filters.department || undefined,
    status: filters.status || undefined,
  });
  const exportHref = `/audit/export${queryString(filters)}`;

  return (
    <>
      <PageHeader
        kicker="Audit"
        title="Evidence and department scores"
        lede="For each site and program: whether it is in scope, the current status, who responded, who approved or rejected, when, and when the approval expires."
      />
      <p className="muted">
        A department score is the share of its in-scope items whose current status is Approved. An expired, pending, rejected, or
        blocked item is not compliant. Scores use every program. Filters change the table only.
      </p>
      <section className="scores" data-testid="department-scores">
        {scores.map((score) => (
          <article key={score.department} className="score" data-testid={`score-${score.department}`}>
            <p className="kicker">{score.department}</p>
            <p className="fraction">
              {score.compliant}
              <span className="muted">/{score.total}</span>
            </p>
            <p>{score.total === 0 ? "No in-scope items" : `${score.percent}% compliant`}</p>
            <div className="bar" aria-hidden="true">
              <span style={{ width: `${score.percent}%` }} />
            </div>
          </article>
        ))}
      </section>

      <form className="filters" method="get">
        <label>
          Program
          <select name="program" defaultValue={filters.program ?? ""}>
            <option value="">All programs</option>
            {programs.map((program) => (
              <option key={program.id} value={program.slug}>
                {program.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Department
          <select name="department" defaultValue={filters.department ?? ""}>
            <option value="">All departments</option>
            {DEPARTMENTS.map((department) => (
              <option key={department} value={department}>
                {department}
              </option>
            ))}
          </select>
        </label>
        <label>
          Status
          <select name="status" defaultValue={filters.status ?? ""}>
            <option value="">All statuses</option>
            {DISPLAY_STATUSES.map((status) => (
              <option key={status} value={status}>
                {STATUS_LABEL[status]}
              </option>
            ))}
          </select>
        </label>
        <button type="submit">Apply filters</button>
        <Link className="button secondary" href="/audit">
          Clear
        </Link>
        <a className="button secondary" href={exportHref} data-testid="export-csv">
          Export CSV
        </a>
      </form>

      <div className="table-wrap">
        <table className="data">
          <caption className="sr-only">Audit rows</caption>
          <thead>
            <tr>
              <th>Site</th>
              <th>Department</th>
              <th>Program</th>
              <th>In scope</th>
              <th>Status</th>
              <th>Attested by</th>
              <th>Decision by</th>
              <th>Decision</th>
              <th>Decision at</th>
              <th>Expires</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={`${row.siteId}-${row.programId}`} className={row.inScope ? undefined : "row-muted"}>
                <td>
                  <Link href={`/sites/${row.siteSlug}`}>{row.siteName}</Link>
                </td>
                <td>{row.department}</td>
                <td>
                  <Link href={`/items/${row.programSlug}/${row.siteSlug}`}>{row.programName}</Link>
                </td>
                <td>{row.inScope ? "Yes" : "No"}</td>
                <td>
                  <StatusBadge status={row.status} />
                </td>
                <td>{row.attestedBy ?? "—"}</td>
                <td>{row.decisionBy ?? "—"}</td>
                <td>{row.decision}</td>
                <td>{formatDateTime(row.decisionAt)}</td>
                <td>{formatDate(row.expiresAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="footnote">{rows.length} rows. Times are in UTC. Decision comments are included in the CSV export.</p>
    </>
  );
}
