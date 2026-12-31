import fs from "fs";
import path from "path";
import { describe, expect, it } from "vitest";
import {
  ENTERPRISE_BACK,
  ENTERPRISE_CAPTION,
  ENTERPRISE_DESCRIPTION,
  ENTERPRISE_EYEBROW,
  ENTERPRISE_FLOW,
  ENTERPRISE_GOVERNANCE,
  ENTERPRISE_HEADING,
  ENTERPRISE_NOTE,
  ENTERPRISE_OPENING,
  ENTERPRISE_PIECES,
  ENTERPRISE_SUPPORT,
  ENTERPRISE_TITLE,
  HOW_ENTERPRISE_COPY,
  HOW_ENTERPRISE_HEADING,
} from "../lib/enterprise";
import { ENTERPRISE_HREF, ENTERPRISE_NAV_LABEL, portalLinks } from "../lib/nav";
import { OG_IMAGE_URL, SITE_URL, shareMetadata } from "../lib/share";

describe("enterprise version page", () => {
  it("adds an Enterprise link to the portal nav for every role", () => {
    for (const role of ["site_owner", "lead", "reviewer", "privacy_contact"] as const) {
      expect(portalLinks(role)).toContainEqual({ href: ENTERPRISE_HREF, label: ENTERPRISE_NAV_LABEL });
    }
    expect(ENTERPRISE_NAV_LABEL).toBe("Enterprise");
  });

  it("keeps the shared headings, card titles, and governance text", () => {
    expect(ENTERPRISE_EYEBROW).toBe("Reference architecture");
    expect(ENTERPRISE_HEADING).toBe("Enterprise version");
    expect(ENTERPRISE_OPENING).toBe(
      "This demo is intentionally lightweight. Here's how it would run in an enterprise.",
    );
    expect(ENTERPRISE_NOTE).toBe(
      "A generic Azure reference picture for the fictional Northbridge Retail compliance attestation workflow. Not a live system, and no real company data.",
    );
    expect(ENTERPRISE_FLOW).toEqual([
      "Person",
      "Sign-in & roles (Entra ID)",
      "Attestation portal",
      "Human approval (Logic Apps or Functions)",
      "Saved record & audit trail (Azure SQL or Postgres)",
    ]);
    expect(ENTERPRISE_SUPPORT).toEqual([
      "No stored passwords (Managed Identity + Key Vault)",
      "AI help, optional (Azure OpenAI or Foundry)",
      "Logging (Monitor + Application Insights)",
    ]);
    expect(ENTERPRISE_CAPTION).toBe(
      "A person signs in, the app uses managed services, and a person approves the result. Logging records what happened.",
    );
    expect(ENTERPRISE_PIECES.map((piece) => piece.title)).toEqual([
      "Sign-in and roles",
      "No stored passwords",
      "Reminders and approvals",
      "AI where it helps",
      "Saved records and audit trail",
      "Logging",
    ]);
    expect(ENTERPRISE_PIECES[0]?.example).toBe(
      "Site owner, lead, reviewer and privacy contact stay separate jobs.",
    );
    expect(ENTERPRISE_GOVERNANCE).toEqual([
      "Data retention: keep records only as long as the policy says, then archive or delete them.",
      "Access reviews: on a schedule, someone checks who still holds each role.",
      "Human approval gates: automation never closes a decision on its own; a person approves.",
    ]);
    expect(ENTERPRISE_BACK).toBe("← Back to How it was built");
  });

  it("links the page from How it was built and keeps the spec wording", () => {
    const how = fs.readFileSync(path.join(process.cwd(), "app/how-it-was-built/page.tsx"), "utf8");
    const page = fs.readFileSync(path.join(process.cwd(), "app/enterprise/page.tsx"), "utf8");
    const diagram = fs.readFileSync(path.join(process.cwd(), "components/enterprise-diagram.tsx"), "utf8");
    const shell = fs.readFileSync(path.join(process.cwd(), "components/shell.tsx"), "utf8");
    expect(how).toContain(HOW_ENTERPRISE_HEADING);
    expect(how).toContain("This demo stays small on purpose: no sign-in and no database.");
    expect(how).toContain('href="/enterprise"');
    expect(how).toContain("See how it would run in an enterprise.");
    expect(HOW_ENTERPRISE_COPY).toContain("See how it would run in an enterprise.");
    expect(page).toContain("What each piece does");
    expect(page).toContain("ENTERPRISE_BACK");
    expect(page).not.toContain("Harbor");
    expect(diagram).toContain("strokeDasharray");
    expect(page).toContain("enterprise-example");
    expect(page).toContain("enterprise-badge");
    expect(diagram).toContain("enterprise-diagram-title");
    expect(shell).toContain("portalLinks");
  });

  it("gives the enterprise page its own metadata and does not name Microsoft", () => {
    const meta = shareMetadata({
      title: ENTERPRISE_TITLE,
      description: ENTERPRISE_DESCRIPTION,
      path: "/enterprise",
    });
    const page = fs.readFileSync(path.join(process.cwd(), "app/enterprise/page.tsx"), "utf8");
    const copy = fs.readFileSync(path.join(process.cwd(), "lib/enterprise.ts"), "utf8");
    expect(ENTERPRISE_TITLE).toBe("Enterprise version | Northbridge Retail");
    expect(ENTERPRISE_DESCRIPTION).toBe(ENTERPRISE_OPENING);
    expect(meta.alternates?.canonical).toBe(`${SITE_URL}/enterprise`);
    expect(meta.openGraph).toMatchObject({ url: `${SITE_URL}/enterprise` });
    expect(meta.openGraph?.images).toEqual([expect.objectContaining({ url: OG_IMAGE_URL })]);
    expect(page).toContain('path: "/enterprise"');
    expect(copy).not.toMatch(/microsoft/i);
    expect(page).not.toMatch(/microsoft/i);
  });
});
