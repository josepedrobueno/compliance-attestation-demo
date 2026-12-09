import { describe, expect, it } from "vitest";
import { applyClock } from "../lib/clock";
import { migrate, openDatabase } from "../lib/db";
import { APPROVAL_DAYS } from "../lib/rules";
import { seed } from "../lib/seed";
import { DEPARTMENTS } from "../lib/types";

const NOW = new Date("2026-06-01T00:00:00.000Z");

function seeded() {
  const db = openDatabase(":memory:");
  migrate(db);
  seed(db, NOW);
  applyClock(db, NOW);
  return db;
}

describe("seed", () => {
  it("creates one fictional user for each demo role", () => {
    const db = seeded();
    const roles = db.prepare("SELECT role, name FROM users ORDER BY id").all() as { role: string; name: string }[];
    expect(roles.map((row) => row.role)).toEqual(["site_owner", "lead", "reviewer", "privacy_contact"]);
    expect(roles.map((row) => row.name)).toEqual(["Morgan Hale", "Riley Okonkwo", "Samira Patel", "Quinn Adler"]);
  });

  it("seeds three programs, 20 sites, and all four departments", () => {
    const db = seeded();
    const programs = db.prepare("SELECT name FROM programs ORDER BY id").all() as { name: string }[];
    expect(programs.map((row) => row.name)).toEqual(["Privacy Notice", "Cookie Consent", "Accessibility"]);

    const sites = db.prepare("SELECT department FROM sites").all() as { department: string }[];
    expect(sites).toHaveLength(20);
    for (const department of DEPARTMENTS) {
      expect(sites.some((site) => site.department === department)).toBe(true);
    }
  });

  it("gives each program a different in-scope site list", () => {
    const db = seeded();
    const lists = db
      .prepare(
        `SELECT p.slug AS slug, s.slug AS site
         FROM programs p
         JOIN program_sites ps ON ps.program_id = p.id
         JOIN sites s ON s.id = ps.site_id
         ORDER BY s.slug`,
      )
      .all() as { slug: string; site: string }[];
    const byProgram = (slug: string) => lists.filter((row) => row.slug === slug).map((row) => row.site);
    const privacy = byProgram("privacy-notice");
    const cookies = byProgram("cookie-consent");
    const access = byProgram("accessibility");
    expect(privacy.length).toBeGreaterThan(0);
    expect(cookies).not.toEqual(privacy);
    expect(access).not.toEqual(privacy);
    expect(privacy).toContain("lakeside-outlet");
    expect(cookies).not.toContain("lakeside-outlet");
    expect(cookies).toContain("lookbook");
    expect(privacy).not.toContain("lookbook");
  });

  it("includes a pending blocking exception and an approval that has already expired", () => {
    const db = seeded();
    const blocking = db
      .prepare(
        `SELECT COUNT(*) AS count FROM submissions
         WHERE status = 'pending' AND type = 'exception' AND blocking = 1`,
      )
      .get() as { count: number };
    expect(blocking.count).toBeGreaterThan(0);

    const expired = db
      .prepare("SELECT COUNT(*) AS count FROM submissions WHERE status = 'expired'")
      .get() as { count: number };
    expect(expired.count).toBeGreaterThan(0);
  });

  it("sets approval expiry 365 days after the decision", () => {
    const db = seeded();
    const row = db
      .prepare(
        `SELECT decision_at, expires_at FROM submissions
         WHERE status = 'approved' AND decision_at IS NOT NULL
         LIMIT 1`,
      )
      .get() as { decision_at: string; expires_at: string };
    const delta = new Date(row.expires_at).getTime() - new Date(row.decision_at).getTime();
    expect(delta).toBe(APPROVAL_DAYS * 24 * 60 * 60 * 1000);
  });
});
