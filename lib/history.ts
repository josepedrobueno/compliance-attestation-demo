import type { SqlDatabase } from "./db";
import { TYPE_LABEL } from "./labels";
import type { HistoryEvent } from "./types";

type Row = {
  id: number;
  program_name: string;
  type: "attestation" | "exception" | "exemption";
  justification: string;
  blocking: number;
  submitted_at: string;
  submitter_name: string;
  status: string;
  decision_comment: string | null;
  decision_at: string | null;
  decider_name: string | null;
  expires_at: string | null;
  superseded_at: string | null;
  superseder_name: string | null;
};

export function siteHistory(db: SqlDatabase, siteId: number, now: Date, programId?: number): HistoryEvent[] {
  const rows = db
    .prepare(
      `SELECT
        sub.id,
        p.name AS program_name,
        sub.type,
        sub.justification,
        sub.blocking,
        sub.submitted_at,
        submitter.name AS submitter_name,
        sub.status,
        sub.decision_comment,
        sub.decision_at,
        decider.name AS decider_name,
        sub.expires_at,
        sub.superseded_at,
        superseder.name AS superseder_name
      FROM submissions sub
      JOIN programs p ON p.id = sub.program_id
      JOIN users submitter ON submitter.id = sub.submitted_by_user_id
      LEFT JOIN users decider ON decider.id = sub.decision_by_user_id
      LEFT JOIN users superseder ON superseder.id = sub.superseded_by_user_id
      WHERE sub.site_id = ? AND (? IS NULL OR sub.program_id = ?)
      ORDER BY sub.submitted_at ASC, sub.id ASC`,
    )
    .all(siteId, programId ?? null, programId ?? null) as Row[];

  const events: HistoryEvent[] = [];
  for (const row of rows) {
    const kindLabel = TYPE_LABEL[row.type];
    const blockingNote = row.blocking ? " Marked as blocking the site." : "";
    events.push({
      at: row.submitted_at,
      kind: "submitted",
      programName: row.program_name,
      actorName: row.submitter_name,
      summary: `Submitted an ${kindLabel.toLowerCase()}`,
      detail: `${row.justification}${blockingNote}`,
      submissionId: row.id,
    });
    if (row.decision_at && row.decider_name && (row.status === "approved" || row.status === "rejected" || row.status === "expired")) {
      events.push({
        at: row.decision_at,
        kind: row.status === "rejected" ? "rejected" : "approved",
        programName: row.program_name,
        actorName: row.decider_name,
        summary: row.status === "rejected" ? "Rejected" : "Approved",
        detail: row.decision_comment ?? "",
        submissionId: row.id,
      });
    }
    if (row.superseded_at && row.superseder_name) {
      events.push({
        at: row.superseded_at,
        kind: "superseded",
        programName: row.program_name,
        actorName: row.superseder_name,
        summary: "Superseded",
        detail: "Replaced by a new attestation. This request stays in the history.",
        submissionId: row.id,
      });
    }
    if (row.expires_at && (row.status === "expired" || new Date(row.expires_at).getTime() <= now.getTime())) {
      events.push({
        at: row.expires_at,
        kind: "expired",
        programName: row.program_name,
        actorName: "Demo clock",
        summary: "Expired",
        detail: "The approval reached 365 days and no longer counts as compliant.",
        submissionId: row.id,
      });
    }
  }

  const order = { submitted: 0, approved: 1, rejected: 1, superseded: 2, expired: 3 };
  return events.sort((a, b) => a.at.localeCompare(b.at) || order[a.kind] - order[b.kind] || a.submissionId - b.submissionId);
}
