import { formatDate, formatDateTime } from "./format";
import { STATUS_LABEL, TYPE_LABEL } from "./labels";
import type { AuditRow } from "./dashboard";

export const AUDIT_CSV_HEADERS = [
  "Site",
  "Department",
  "Program",
  "In scope",
  "Status",
  "Response",
  "Attested by",
  "Submitted at",
  "Decision by",
  "Decision",
  "Decision comment",
  "Decision at",
  "Expires at",
  "Justification",
] as const;

function cell(value: string): string {
  const safe = /^[=+\-@]/.test(value) ? `'${value}` : value;
  if (/[",\n\r]/.test(safe)) return `"${safe.replaceAll('"', '""')}"`;
  return safe;
}

export function auditToCsv(rows: AuditRow[]): string {
  const lines = [AUDIT_CSV_HEADERS.join(",")];
  for (const row of rows) {
    lines.push(
      [
        row.siteName,
        row.department,
        row.programName,
        row.inScope ? "Yes" : "No",
        STATUS_LABEL[row.status],
        row.responseType ? TYPE_LABEL[row.responseType] : "",
        row.attestedBy ?? "",
        row.submittedAt ? formatDateTime(row.submittedAt) : "",
        row.decisionBy ?? "",
        row.decision === "—" ? "" : row.decision,
        row.decisionComment ?? "",
        row.decisionAt ? formatDateTime(row.decisionAt) : "",
        row.expiresAt ? formatDate(row.expiresAt) : "",
        row.justification ?? "",
      ]
        .map(cell)
        .join(","),
    );
  }
  return `${lines.join("\n")}\n`;
}
