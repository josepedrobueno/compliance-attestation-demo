import { applyClock } from "./clock";
import type { SqlDatabase } from "./db";
import { decisionLabel } from "./labels";
import { mapSubmission, type SubmissionRow } from "./mappers";
import { departmentScores, displayStatus } from "./rules";
import { DEPARTMENTS, type Department, type DepartmentScore, type DisplayStatus, type ResponseType } from "./types";

export type AuditFilters = {
  program?: string;
  department?: string;
  status?: string;
};

export type AuditRow = {
  siteId: number;
  siteSlug: string;
  siteName: string;
  department: Department;
  city: string;
  programId: number;
  programSlug: string;
  programName: string;
  inScope: boolean;
  status: DisplayStatus;
  responseType: ResponseType | null;
  blocking: boolean;
  submissionId: number | null;
  attestedBy: string | null;
  submittedAt: string | null;
  decisionBy: string | null;
  decision: string;
  decisionComment: string | null;
  decisionAt: string | null;
  expiresAt: string | null;
  justification: string | null;
  exceptionEndDate: string | null;
};

type Raw = {
  site_id: number;
  site_slug: string;
  site_name: string;
  department: Department;
  city: string;
  program_id: number;
  program_slug: string;
  program_name: string;
  in_scope: number;
  sub_id: number | null;
  sub_type: ResponseType | null;
  sub_justification: string | null;
  sub_exception_end_date: string | null;
  sub_blocking: number | null;
  sub_submitted_at: string | null;
  sub_status: SubmissionRow["status"] | null;
  sub_decision_comment: string | null;
  sub_decision_at: string | null;
  sub_expires_at: string | null;
  submitter_name: string | null;
  decider_name: string | null;
};

export function loadAudit(db: SqlDatabase, now: Date, filters: AuditFilters = {}): { rows: AuditRow[]; scores: DepartmentScore[] } {
  applyClock(db, now);
  const raw = db
    .prepare(
      `SELECT
        s.id AS site_id,
        s.slug AS site_slug,
        s.name AS site_name,
        s.department AS department,
        s.city AS city,
        p.id AS program_id,
        p.slug AS program_slug,
        p.name AS program_name,
        CASE WHEN ps.site_id IS NULL THEN 0 ELSE 1 END AS in_scope,
        sub.id AS sub_id,
        sub.type AS sub_type,
        sub.justification AS sub_justification,
        sub.exception_end_date AS sub_exception_end_date,
        sub.blocking AS sub_blocking,
        sub.submitted_at AS sub_submitted_at,
        sub.status AS sub_status,
        sub.decision_comment AS sub_decision_comment,
        sub.decision_at AS sub_decision_at,
        sub.expires_at AS sub_expires_at,
        submitter.name AS submitter_name,
        decider.name AS decider_name
      FROM sites s
      CROSS JOIN programs p
      LEFT JOIN program_sites ps ON ps.site_id = s.id AND ps.program_id = p.id
      LEFT JOIN submissions sub ON sub.id = (
        SELECT id FROM submissions
        WHERE site_id = s.id AND program_id = p.id AND status != 'superseded'
        ORDER BY submitted_at DESC, id DESC
        LIMIT 1
      )
      LEFT JOIN users submitter ON submitter.id = sub.submitted_by_user_id
      LEFT JOIN users decider ON decider.id = sub.decision_by_user_id
      ORDER BY s.department, s.name, p.name`,
    )
    .all() as Raw[];

  const rows = raw.map((row) => {
    const current = row.sub_id
      ? mapSubmission({
          id: row.sub_id,
          program_id: row.program_id,
          site_id: row.site_id,
          type: row.sub_type as ResponseType,
          justification: row.sub_justification ?? "",
          exception_end_date: row.sub_exception_end_date,
          blocking: row.sub_blocking ?? 0,
          submitted_by_user_id: 0,
          submitted_at: row.sub_submitted_at ?? "",
          status: row.sub_status ?? "pending",
          decision_by_user_id: null,
          decision_comment: row.sub_decision_comment,
          decision_at: row.sub_decision_at,
          expires_at: row.sub_expires_at,
          superseded_by_submission_id: null,
          superseded_by_user_id: null,
          superseded_at: null,
        })
      : null;
    const status = displayStatus(row.in_scope === 1, current, now);
    return {
      siteId: row.site_id,
      siteSlug: row.site_slug,
      siteName: row.site_name,
      department: row.department,
      city: row.city,
      programId: row.program_id,
      programSlug: row.program_slug,
      programName: row.program_name,
      inScope: row.in_scope === 1,
      status,
      responseType: current?.type ?? null,
      blocking: Boolean(current?.blocking && current.status === "pending"),
      submissionId: current?.id ?? null,
      attestedBy: current ? row.submitter_name : null,
      submittedAt: current?.submittedAt ?? null,
      decisionBy: row.decider_name,
      decision: decisionLabel(current?.status ?? null),
      decisionComment: current?.decisionComment ?? null,
      decisionAt: current?.decisionAt ?? null,
      expiresAt: current?.expiresAt ?? null,
      justification: current?.justification ?? null,
      exceptionEndDate: current?.exceptionEndDate ?? null,
    } satisfies AuditRow;
  });

  const scores = departmentScores(
    rows.map((row) => ({ department: row.department, inScope: row.inScope, status: row.status })),
    DEPARTMENTS,
  );

  const departmentOrder = new Map(DEPARTMENTS.map((department, index) => [department, index]));
  const filtered = rows
    .filter((row) => {
      if (filters.program && row.programSlug !== filters.program) return false;
      if (filters.department && row.department !== filters.department) return false;
      if (filters.status && row.status !== filters.status) return false;
      return true;
    })
    .sort((a, b) => {
      const byDepartment = (departmentOrder.get(a.department) ?? 0) - (departmentOrder.get(b.department) ?? 0);
      if (byDepartment !== 0) return byDepartment;
      const bySite = a.siteName.localeCompare(b.siteName);
      if (bySite !== 0) return bySite;
      return a.programName.localeCompare(b.programName);
    });

  return { rows: filtered, scores };
}
