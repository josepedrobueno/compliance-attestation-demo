import { getSimulatedNow } from "./clock";
import type { SqlDatabase } from "./db";
import { siteHistory } from "./history";
import { loadAudit, type AuditRow } from "./dashboard";
import { mapProgram, mapSite, mapUser, type ProgramRow, type SiteRow, type UserRow } from "./mappers";
import type { HistoryEvent, Program, Site, User } from "./types";

export function simulatedNow(db: SqlDatabase): Date {
  return getSimulatedNow(db);
}

export function listUsers(db: SqlDatabase): User[] {
  return (db.prepare("SELECT id, name, role, title FROM users ORDER BY id").all() as UserRow[]).map(mapUser);
}

export function userById(db: SqlDatabase, id: number): User | null {
  const row = db.prepare("SELECT id, name, role, title FROM users WHERE id = ?").get(id) as UserRow | undefined;
  return row ? mapUser(row) : null;
}

export function userByRole(db: SqlDatabase, role: string): User | null {
  const row = db.prepare("SELECT id, name, role, title FROM users WHERE role = ?").get(role) as UserRow | undefined;
  return row ? mapUser(row) : null;
}

export type ProgramCard = Program & { inScopeCount: number; siteCount: number };

export function listPrograms(db: SqlDatabase): ProgramCard[] {
  const rows = db
    .prepare(
      `SELECT p.*,
        (SELECT COUNT(*) FROM program_sites ps WHERE ps.program_id = p.id) AS in_scope_count,
        (SELECT COUNT(*) FROM sites) AS site_count
      FROM programs p
      ORDER BY p.id`,
    )
    .all() as (ProgramRow & { in_scope_count: number; site_count: number })[];
  return rows.map((row) => ({ ...mapProgram(row), inScopeCount: row.in_scope_count, siteCount: row.site_count }));
}

export function programBySlug(db: SqlDatabase, slug: string): ProgramCard | null {
  return listPrograms(db).find((program) => program.slug === slug) ?? null;
}

export function siteBySlug(db: SqlDatabase, slug: string): (Site & { ownerName: string }) | null {
  const row = db
    .prepare(
      `SELECT s.*, u.name AS owner_name
       FROM sites s JOIN users u ON u.id = s.owner_user_id
       WHERE s.slug = ?`,
    )
    .get(slug) as (SiteRow & { owner_name: string }) | undefined;
  if (!row) return null;
  return { ...mapSite(row), ownerName: row.owner_name };
}

export function programRows(db: SqlDatabase, programSlug: string, now = simulatedNow(db)): AuditRow[] {
  return loadAudit(db, now, { program: programSlug }).rows.filter((row) => row.inScope);
}

export function ownerRows(db: SqlDatabase, ownerId: number, now = simulatedNow(db)): AuditRow[] {
  const rows = loadAudit(db, now).rows;
  const owned = new Set(
    (db.prepare("SELECT id FROM sites WHERE owner_user_id = ?").all(ownerId) as { id: number }[]).map((row) => row.id),
  );
  return rows.filter((row) => row.inScope && owned.has(row.siteId));
}

export function reviewRows(db: SqlDatabase, now = simulatedNow(db)): AuditRow[] {
  return loadAudit(db, now).rows
    .filter((row) => row.status === "pending" || row.status === "blocked")
    .sort((a, b) => (a.submittedAt ?? "").localeCompare(b.submittedAt ?? ""));
}

export function scopeDetail(
  db: SqlDatabase,
  programSlug: string,
  siteSlug: string,
  now = simulatedNow(db),
): { row: AuditRow; program: ProgramCard; site: Site & { ownerName: string }; history: HistoryEvent[] } | null {
  const program = programBySlug(db, programSlug);
  const site = siteBySlug(db, siteSlug);
  if (!program || !site) return null;
  const row = loadAudit(db, now).rows.find((item) => item.programSlug === programSlug && item.siteSlug === siteSlug);
  if (!row) return null;
  return { row, program, site, history: siteHistory(db, site.id, now, program.id) };
}

export function siteRecord(
  db: SqlDatabase,
  siteSlug: string,
  now = simulatedNow(db),
): { site: Site & { ownerName: string }; rows: AuditRow[]; history: HistoryEvent[] } | null {
  const site = siteBySlug(db, siteSlug);
  if (!site) return null;
  const rows = loadAudit(db, now).rows.filter((row) => row.siteId === site.id);
  return { site, rows, history: siteHistory(db, site.id, now) };
}
