import { describe, expect, it } from "vitest";
import { applyClock } from "../lib/clock";
import { auditToCsv, AUDIT_CSV_HEADERS } from "../lib/csv";
import { loadAudit } from "../lib/dashboard";
import { migrate, openDatabase } from "../lib/db";
import { departmentScores } from "../lib/rules";
import { seed } from "../lib/seed";
import { DEPARTMENTS, type Department, type DisplayStatus } from "../lib/types";
import { decideSubmission, submitResponse } from "../lib/workflow";
import { addDays } from "../lib/format";
import { fixture, NOW } from "./helpers";

describe("department score", () => {
  it("counts approved in-scope items and ignores expired ones", () => {
    const fx = fixture();
    const supportSiteId = Number(
      fx.db
        .prepare("INSERT INTO sites (slug, name, department, city, owner_user_id) VALUES (?, ?, ?, ?, ?)")
        .run("help-center", "Help Center", "Support", "Halston", fx.users.site_owner).lastInsertRowid,
    );
    fx.db.prepare("INSERT INTO program_sites (program_id, site_id) VALUES (?, ?)").run(fx.programId, fx.marketingSiteId);
    fx.db.prepare("INSERT INTO program_sites (program_id, site_id) VALUES (?, ?)").run(fx.programId, supportSiteId);
    fx.db
      .prepare("INSERT INTO sites (slug, name, department, city, owner_user_id) VALUES (?, ?, ?, ?, ?)")
      .run("company-intranet", "Company Intranet", "Corporate", "Halston", fx.users.site_owner);

    const file = (siteId: number, justification: string) => {
      const created = submitResponse(fx.db, {
        actorId: fx.users.site_owner,
        programId: fx.programId,
        siteId,
        type: siteId === supportSiteId ? "exemption" : "attestation",
        justification,
        now: fx.now,
      });
      if (!created.ok || !created.id) throw new Error(created.ok ? "missing id" : created.error);
      return created.id;
    };

    const retailId = file(fx.retailSiteId, "Retail notice is current.");
    const marketingId = file(fx.marketingSiteId, "Marketing notice is current.");
    const supportId = file(supportSiteId, "Support preview is not public.");
    for (const id of [retailId, marketingId, supportId]) {
      decideSubmission(fx.db, {
        actorId: fx.users.reviewer,
        submissionId: id,
        decision: "approved",
        comment: "Recorded.",
        now: fx.now,
      });
    }

    applyClock(fx.db, addDays(fx.now, 365));
    const expiredView = loadAudit(fx.db, addDays(fx.now, 365));
    const retail = expiredView.scores.find((score) => score.department === "Retail");
    const marketing = expiredView.scores.find((score) => score.department === "Marketing");
    expect(retail).toEqual({ department: "Retail", compliant: 0, total: 1, percent: 0 });
    expect(marketing).toEqual({ department: "Marketing", compliant: 0, total: 1, percent: 0 });
    expect(expiredView.rows.find((row) => row.siteId === fx.retailSiteId)?.status).toBe("expired");

    applyClock(fx.db, fx.now);
    const current = loadAudit(fx.db, fx.now);
    expect(current.scores).toEqual([
      { department: "Retail", compliant: 1, total: 1, percent: 100 },
      { department: "Marketing", compliant: 1, total: 1, percent: 100 },
      { department: "Support", compliant: 1, total: 1, percent: 100 },
      { department: "Corporate", compliant: 0, total: 0, percent: 0 },
    ]);

    expect(current.rows.some((row) => row.department === "Corporate" && !row.inScope)).toBe(true);
    expect(current.scores.reduce((sum, score) => sum + score.total, 0)).toBe(3);
  });

  it("matches a direct count of the seeded portal, with expired items left out", () => {
    const db = openDatabase(":memory:");
    migrate(db);
    seed(db, NOW);
    const { rows, scores } = loadAudit(db, NOW);
    const manual = DEPARTMENTS.map((department: Department) => {
      const scoped = rows.filter((row) => row.department === department && row.inScope);
      const compliant = scoped.filter((row) => row.status === "approved").length;
      return {
        department,
        compliant,
        total: scoped.length,
        percent: scoped.length === 0 ? 0 : Math.round((100 * compliant) / scoped.length),
      };
    });
    expect(scores).toEqual(manual);
    const expired = rows.filter((row) => row.status === "expired" && row.inScope);
    expect(expired.length).toBeGreaterThan(0);
    for (const row of expired) {
      const score = scores.find((item) => item.department === row.department);
      expect(score && score.compliant < score.total).toBe(true);
    }
  });

  it("uses only approved rows in the pure score helper", () => {
    const rows: { department: Department; inScope: boolean; status: DisplayStatus }[] = [
      { department: "Retail", inScope: true, status: "approved" },
      { department: "Retail", inScope: true, status: "expired" },
      { department: "Retail", inScope: true, status: "pending" },
      { department: "Retail", inScope: false, status: "approved" },
    ];
    expect(departmentScores(rows, DEPARTMENTS)[0]).toEqual({
      department: "Retail",
      compliant: 1,
      total: 3,
      percent: 33,
    });
  });
});

describe("csv export", () => {
  it("writes the audit columns and the filtered status", () => {
    const db = openDatabase(":memory:");
    migrate(db);
    seed(db, NOW);
    const { rows } = loadAudit(db, NOW, { status: "blocked" });
    const csv = auditToCsv(rows);
    expect(csv.split("\n")[0]).toBe(AUDIT_CSV_HEADERS.join(","));
    expect(csv).toContain("Harbor & Pine Flagship");
    expect(csv).toContain("Blocked");
    expect(rows.every((row) => row.status === "blocked")).toBe(true);
  });
});
