import type { DisplayStatus, ResponseType, Role, StoredStatus } from "./types";

export const ROLE_LABEL: Record<Role, string> = {
  site_owner: "Site owner",
  lead: "Lead",
  reviewer: "Reviewer",
  privacy_contact: "Privacy contact",
};

export const TYPE_LABEL: Record<ResponseType, string> = {
  attestation: "Attestation",
  exception: "Exception",
  exemption: "Exemption",
};

export const STATUS_LABEL: Record<DisplayStatus, string> = {
  not_in_scope: "Not in scope",
  needs_attestation: "Needs attestation",
  pending: "Pending review",
  blocked: "Blocked",
  approved: "Approved",
  rejected: "Rejected",
  expired: "Expired",
};

export const STORED_STATUS_LABEL: Record<StoredStatus, string> = {
  pending: "Pending review",
  approved: "Approved",
  rejected: "Rejected",
  superseded: "Superseded",
  expired: "Expired",
};

export function decisionLabel(status: StoredStatus | null): string {
  if (status === "approved" || status === "expired") return "Approved";
  if (status === "rejected") return "Rejected";
  return "—";
}
