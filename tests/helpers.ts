import { openDatabase, migrate, type SqlDatabase } from "../lib/db";
import type { Role } from "../lib/types";

export const NOW = new Date("2026-06-01T12:00:00.000Z");

export type Fixture = {
  db: SqlDatabase;
  now: Date;
  users: Record<Role, number>;
  programId: number;
  retailSiteId: number;
  marketingSiteId: number;
};

export function fixture(now = NOW): Fixture {
  const db = openDatabase(":memory:");
  migrate(db);
  db.prepare("INSERT INTO app_settings (key, value) VALUES ('seed_version', 'test')").run();
  db.prepare("INSERT INTO app_settings (key, value) VALUES ('clock_offset_days', '0')").run();

  const insertUser = db.prepare("INSERT INTO users (name, role, title) VALUES (?, ?, ?)");
  const users = {
    site_owner: Number(insertUser.run("Morgan Hale", "site_owner", "Site owner").lastInsertRowid),
    lead: Number(insertUser.run("Riley Okonkwo", "lead", "Program lead").lastInsertRowid),
    reviewer: Number(insertUser.run("Samira Patel", "reviewer", "Reviewer").lastInsertRowid),
    privacy_contact: Number(insertUser.run("Quinn Adler", "privacy_contact", "Privacy contact").lastInsertRowid),
  };

  const programId = Number(
    db
      .prepare("INSERT INTO programs (slug, name, summary, obligation) VALUES (?, ?, ?, ?)")
      .run("privacy-notice", "Privacy Notice", "A notice.", "Show the notice.").lastInsertRowid,
  );
  const retailSiteId = Number(
    db
      .prepare("INSERT INTO sites (slug, name, department, city, owner_user_id) VALUES (?, ?, ?, ?, ?)")
      .run("harbor-pine", "Harbor & Pine Flagship", "Retail", "Harbor City", users.site_owner).lastInsertRowid,
  );
  const marketingSiteId = Number(
    db
      .prepare("INSERT INTO sites (slug, name, department, city, owner_user_id) VALUES (?, ?, ?, ?, ?)")
      .run("brand-hub", "Brand Campaign Hub", "Marketing", "Halston", users.site_owner).lastInsertRowid,
  );
  db.prepare("INSERT INTO program_sites (program_id, site_id) VALUES (?, ?)").run(programId, retailSiteId);

  return { db, now, users, programId, retailSiteId, marketingSiteId };
}
