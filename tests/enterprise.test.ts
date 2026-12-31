import fs from "fs";
import path from "path";
import { describe, expect, it } from "vitest";
import { ENTERPRISE_GOVERNANCE, ENTERPRISE_OPENING, ENTERPRISE_PIECES } from "../lib/enterprise";
import { ENTERPRISE_HREF, ENTERPRISE_NAV_LABEL, portalLinks } from "../lib/nav";

describe("enterprise version page", () => {
  it("adds an Enterprise link to the portal nav for every role", () => {
    for (const role of ["site_owner", "lead", "reviewer", "privacy_contact"] as const) {
      const links = portalLinks(role);
      expect(links).toContainEqual({ href: ENTERPRISE_HREF, label: ENTERPRISE_NAV_LABEL });
    }
    expect(portalLinks("site_owner").some((link) => link.href === "/work")).toBe(true);
    expect(portalLinks("lead").some((link) => link.href === "/work")).toBe(false);
  });

  it("keeps the required opening line and one plain line per Azure piece", () => {
    expect(ENTERPRISE_OPENING).toBe(
      "This demo is intentionally lightweight. Here's how it would run in an enterprise.",
    );
    expect(ENTERPRISE_PIECES.map((piece) => piece.title)).toEqual([
      "Entra ID sign-in and roles",
      "Managed Identity and Key Vault",
      "Logic Apps or Functions",
      "Azure OpenAI or Foundry",
      "A persistent database",
      "Monitor and Application Insights",
    ]);
    expect(ENTERPRISE_GOVERNANCE.map((item) => item.title)).toEqual([
      "Data retention",
      "Access reviews",
      "Human approval gates",
    ]);
    for (const piece of ENTERPRISE_PIECES) {
      expect(piece.line.length).toBeGreaterThan(20);
    }
  });

  it("links the page from How it was built and renders the enterprise copy", () => {
    const how = fs.readFileSync(path.join(process.cwd(), "app/how-it-was-built/page.tsx"), "utf8");
    const page = fs.readFileSync(path.join(process.cwd(), "app/enterprise/page.tsx"), "utf8");
    const shell = fs.readFileSync(path.join(process.cwd(), "components/shell.tsx"), "utf8");
    expect(how).toContain('href="/enterprise"');
    expect(page).toContain("ENTERPRISE_OPENING");
    expect(page).toContain("EnterpriseDiagram");
    expect(page).toContain("Harbor &amp; Pine Flagship");
    expect(shell).toContain("portalLinks");
  });
});
