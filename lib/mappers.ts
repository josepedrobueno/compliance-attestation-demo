import type { Program, ResponseType, Role, Site, StoredStatus, Submission, User } from "./types";

export type UserRow = { id: number; name: string; role: Role; title: string };
export type SiteRow = {
  id: number;
  slug: string;
  name: string;
  department: Site["department"];
  city: string;
  owner_user_id: number;
};
export type ProgramRow = { id: number; slug: string; name: string; summary: string; obligation: string };
export type SubmissionRow = {
  id: number;
  program_id: number;
  site_id: number;
  type: ResponseType;
  justification: string;
  exception_end_date: string | null;
  blocking: number;
  submitted_by_user_id: number;
  submitted_at: string;
  status: StoredStatus;
  decision_by_user_id: number | null;
  decision_comment: string | null;
  decision_at: string | null;
  expires_at: string | null;
  superseded_by_submission_id: number | null;
  superseded_by_user_id: number | null;
  superseded_at: string | null;
};

export function mapUser(row: UserRow): User {
  return { id: row.id, name: row.name, role: row.role, title: row.title };
}

export function mapSite(row: SiteRow): Site {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    department: row.department,
    city: row.city,
    ownerUserId: row.owner_user_id,
  };
}

export function mapProgram(row: ProgramRow): Program {
  return row;
}

export function mapSubmission(row: SubmissionRow): Submission {
  return {
    id: row.id,
    programId: row.program_id,
    siteId: row.site_id,
    type: row.type,
    justification: row.justification,
    exceptionEndDate: row.exception_end_date,
    blocking: row.blocking === 1,
    submittedByUserId: row.submitted_by_user_id,
    submittedAt: row.submitted_at,
    status: row.status,
    decisionByUserId: row.decision_by_user_id,
    decisionComment: row.decision_comment,
    decisionAt: row.decision_at,
    expiresAt: row.expires_at,
    supersededBySubmissionId: row.superseded_by_submission_id,
    supersededByUserId: row.superseded_by_user_id,
    supersededAt: row.superseded_at,
  };
}
