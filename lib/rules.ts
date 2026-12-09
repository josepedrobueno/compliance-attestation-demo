import { addDays } from "./format";
import type { Department, DepartmentScore, DisplayStatus, ResponseType, Role, Submission } from "./types";

export const APPROVAL_DAYS = 365;

const REVIEW_ROLES: Role[] = ["lead", "reviewer"];
const SUPERSEDE_ROLES: Role[] = ["site_owner", "privacy_contact", "lead"];

export function approvalExpiresAt(approvedAt: Date): Date {
  return addDays(approvedAt, APPROVAL_DAYS);
}

export function isBlank(value: string | null | undefined): boolean {
  return !value || value.trim().length === 0;
}

export function isCalendarDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

export function canReview(role: Role): boolean {
  return REVIEW_ROLES.includes(role);
}

export function canSupersede(role: Role): boolean {
  return SUPERSEDE_ROLES.includes(role);
}

export function validateJustification(justification: string): string | null {
  if (isBlank(justification)) return "A justification is required.";
  return null;
}

export function validateExceptionEndDate(endDate: string | null | undefined, now: Date): string | null {
  if (!endDate || isBlank(endDate)) return "An exception needs an end date.";
  if (!isCalendarDate(endDate)) return "The exception end date is not a real date.";
  const today = now.toISOString().slice(0, 10);
  if (endDate <= today) return "The exception end date has to be after today.";
  return null;
}

export function validateComment(comment: string): string | null {
  if (isBlank(comment)) return "A comment is required.";
  return null;
}

export function validateResponse(input: {
  type: ResponseType;
  justification: string;
  exceptionEndDate?: string | null;
  now: Date;
}): string | null {
  const justificationError = validateJustification(input.justification);
  if (justificationError) return justificationError;
  if (input.type === "exception") return validateExceptionEndDate(input.exceptionEndDate, input.now);
  return null;
}

type CurrentLike = Pick<Submission, "status" | "type" | "blocking" | "expiresAt"> | null;

export function displayStatus(inScope: boolean, current: CurrentLike, now: Date): DisplayStatus {
  if (!inScope) return "not_in_scope";
  if (!current || current.status === "superseded") return "needs_attestation";
  if (current.status === "approved") {
    if (current.expiresAt && new Date(current.expiresAt).getTime() <= now.getTime()) return "expired";
    return "approved";
  }
  if (current.status === "expired") return "expired";
  if (current.status === "rejected") return "rejected";
  if (current.status === "pending" && current.type === "exception" && current.blocking) return "blocked";
  if (current.status === "pending") return "pending";
  return "needs_attestation";
}

export function isCompliant(status: DisplayStatus): boolean {
  return status === "approved";
}

export type ScoreRow = {
  department: Department;
  inScope: boolean;
  status: DisplayStatus;
};

export function departmentScores(rows: ScoreRow[], departments: readonly Department[]): DepartmentScore[] {
  return departments.map((department) => {
    const scoped = rows.filter((row) => row.department === department && row.inScope);
    const compliant = scoped.filter((row) => isCompliant(row.status)).length;
    const total = scoped.length;
    return {
      department,
      compliant,
      total,
      percent: total === 0 ? 0 : Math.round((100 * compliant) / total),
    };
  });
}
