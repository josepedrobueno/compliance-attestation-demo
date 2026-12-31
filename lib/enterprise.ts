export const ENTERPRISE_EYEBROW = "Reference architecture";
export const ENTERPRISE_HEADING = "Enterprise version";
export const ENTERPRISE_OPENING =
  "This demo is intentionally lightweight. Here's how it would run in an enterprise.";
export const ENTERPRISE_NOTE =
  "A generic Azure reference picture for the fictional Northbridge Retail compliance attestation workflow. Not a live system, and no real company data.";
export const ENTERPRISE_TITLE = "Enterprise version | Northbridge Retail";
export const ENTERPRISE_DESCRIPTION = ENTERPRISE_OPENING;
export const ENTERPRISE_CAPTION =
  "A person signs in, the app uses managed services, and a person approves the result. Logging records what happened.";
export const ENTERPRISE_BACK = "← Back to How it was built";
export const HOW_ENTERPRISE_HEADING = "Enterprise version";
export const HOW_ENTERPRISE_COPY =
  "This demo stays small on purpose: no sign-in and no database. See how it would run in an enterprise.";

export const ENTERPRISE_FLOW = [
  "Person",
  "Sign-in & roles (Entra ID)",
  "Attestation portal",
  "Human approval (Logic Apps or Functions)",
  "Saved record & audit trail (Azure SQL or Postgres)",
] as const;

export const ENTERPRISE_SUPPORT = [
  "No stored passwords (Managed Identity + Key Vault)",
  "AI help, optional (Azure OpenAI or Foundry)",
  "Logging (Monitor + Application Insights)",
] as const;

export const ENTERPRISE_PIECES = [
  {
    id: "signin",
    title: "Sign-in and roles",
    shared: "People sign in with their work account through Entra ID, and a role decides what each person can do.",
    example: "Site owner, lead, reviewer and privacy contact stay separate jobs.",
  },
  {
    id: "passwords",
    title: "No stored passwords",
    shared:
      "The app proves who it is with Managed Identity, so there are no passwords in the code. Any remaining keys, such as for outside services, sit in Key Vault.",
    example: "",
  },
  {
    id: "approvals",
    title: "Reminders and approvals",
    shared: "Logic Apps or Functions send reminders and wait for a person to approve the next step.",
    example: "A site owner is reminded before an attestation expires.",
  },
  {
    id: "ai",
    title: "AI where it helps",
    shared: "Azure OpenAI or Foundry can draft suggestions. A person always reviews them.",
    example: "Drafting a reminder or summarising the review queue.",
  },
  {
    id: "records",
    title: "Saved records and audit trail",
    shared: "Azure SQL or Postgres keeps every record over time, with a log of who changed what.",
    example: "Each submission, decision, replacement and expiry stays on file.",
  },
  {
    id: "logging",
    title: "Logging",
    shared: "Monitor and Application Insights show errors and usage so support can see what happened.",
    example: "",
  },
] as const;

export const ENTERPRISE_GOVERNANCE = [
  "Data retention: keep records only as long as the policy says, then archive or delete them.",
  "Access reviews: on a schedule, someone checks who still holds each role.",
  "Human approval gates: automation never closes a decision on its own; a person approves.",
] as const;
