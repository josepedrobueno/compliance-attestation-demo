export const ENTERPRISE_OPENING =
  "This demo is intentionally lightweight. Here's how it would run in an enterprise.";
export const ENTERPRISE_TITLE = "Enterprise version — Northbridge Retail";
export const ENTERPRISE_DESCRIPTION =
  "How the fictional Northbridge attestation workflow would run in an enterprise.";
export const ENTERPRISE_URL = "https://compliance-attestation-demo.vercel.app/enterprise";
export const ENTERPRISE_OG_IMAGE = "https://compliance-attestation-demo.vercel.app/og.png";

export const ENTERPRISE_PIECES = [
  {
    id: "entra",
    title: "Entra ID sign-in and roles",
    line: "People sign in with their work account. Site owner, lead, reviewer, and privacy contact stay separate jobs.",
  },
  {
    id: "identity",
    title: "Managed Identity and Key Vault",
    line: "The app proves who it is without a stored password. Any remaining secrets, such as third-party keys, sit in Key Vault.",
  },
  {
    id: "orchestration",
    title: "Logic Apps or Functions",
    line: "Reminders, review requests, and approval hand-offs run as small automated steps. A person still decides.",
  },
  {
    id: "ai",
    title: "Azure OpenAI or Foundry",
    line: "If a later version drafts a reminder or summarises a queue, that help would go through Azure OpenAI or Foundry. A person still approves.",
  },
  {
    id: "database",
    title: "A persistent database",
    line: "Azure SQL or Postgres keeps the record. Each submission, decision, replacement, and expiry stays in the audit trail.",
  },
  {
    id: "monitor",
    title: "Monitor and Application Insights",
    line: "Sign-ins, failed writes, and slow pages are logged so an operator can see what happened.",
  },
] as const;

export const ENTERPRISE_GOVERNANCE = [
  {
    title: "Data retention",
    line: "Keep the audit trail for the period the policy names, then archive or delete it.",
  },
  {
    title: "Access reviews",
    line: "Someone checks, on a schedule, who still holds each role.",
  },
  {
    title: "Human approval gates",
    line: "A lead or a reviewer still has to approve or reject. Automation does not close the record on its own.",
  },
] as const;
