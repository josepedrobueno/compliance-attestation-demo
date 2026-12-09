export const ROLES = ["site_owner", "lead", "reviewer", "privacy_contact"] as const;
export type Role = (typeof ROLES)[number];

export const DEPARTMENTS = ["Retail", "Marketing", "Support", "Corporate"] as const;
export type Department = (typeof DEPARTMENTS)[number];

export const RESPONSE_TYPES = ["attestation", "exception", "exemption"] as const;
export type ResponseType = (typeof RESPONSE_TYPES)[number];

export const STORED_STATUSES = ["pending", "approved", "rejected", "superseded", "expired"] as const;
export type StoredStatus = (typeof STORED_STATUSES)[number];

export const DISPLAY_STATUSES = [
  "not_in_scope",
  "needs_attestation",
  "pending",
  "blocked",
  "approved",
  "rejected",
  "expired",
] as const;
export type DisplayStatus = (typeof DISPLAY_STATUSES)[number];

export type User = {
  id: number;
  name: string;
  role: Role;
  title: string;
};

export type Site = {
  id: number;
  slug: string;
  name: string;
  department: Department;
  city: string;
  ownerUserId: number;
};

export type Program = {
  id: number;
  slug: string;
  name: string;
  summary: string;
  obligation: string;
};

export type Submission = {
  id: number;
  programId: number;
  siteId: number;
  type: ResponseType;
  justification: string;
  exceptionEndDate: string | null;
  blocking: boolean;
  submittedByUserId: number;
  submittedAt: string;
  status: StoredStatus;
  decisionByUserId: number | null;
  decisionComment: string | null;
  decisionAt: string | null;
  expiresAt: string | null;
  supersededBySubmissionId: number | null;
  supersededByUserId: number | null;
  supersededAt: string | null;
};

export type ActionResult = { ok: true; id?: number } | { ok: false; error: string };

export type DepartmentScore = {
  department: Department;
  compliant: number;
  total: number;
  percent: number;
};

export type HistoryEvent = {
  at: string;
  kind: "submitted" | "approved" | "rejected" | "superseded" | "expired";
  programName: string;
  actorName: string;
  summary: string;
  detail: string;
  submissionId: number;
};
