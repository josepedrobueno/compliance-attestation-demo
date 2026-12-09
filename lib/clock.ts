import type { SqlDatabase } from "./db";
import { addDays } from "./format";

export function getClockOffsetDays(db: SqlDatabase): number {
  const row = db.prepare("SELECT value FROM app_settings WHERE key = 'clock_offset_days'").get() as
    | { value: string }
    | undefined;
  return Number(row?.value ?? 0);
}

export function getSimulatedNow(db: SqlDatabase, realNow = new Date()): Date {
  return addDays(realNow, getClockOffsetDays(db));
}

export function applyClock(db: SqlDatabase, now: Date): void {
  const iso = now.toISOString();
  db.prepare(
    `UPDATE submissions
     SET status = 'expired'
     WHERE status = 'approved' AND expires_at IS NOT NULL AND expires_at <= ?`,
  ).run(iso);
  db.prepare(
    `UPDATE submissions
     SET status = 'approved'
     WHERE status = 'expired' AND expires_at IS NOT NULL AND expires_at > ?`,
  ).run(iso);
}

export function shiftDemoClock(db: SqlDatabase, days: number | "reset", realNow = new Date()): Date {
  const next = days === "reset" ? 0 : getClockOffsetDays(db) + days;
  db.prepare("UPDATE app_settings SET value = ? WHERE key = 'clock_offset_days'").run(String(next));
  const now = getSimulatedNow(db, realNow);
  applyClock(db, now);
  return now;
}
