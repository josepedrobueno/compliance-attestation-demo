import { applyClock } from "./clock";
import type { SqlDatabase } from "./db";
import { toIso } from "./format";
import { mapSubmission, type SubmissionRow } from "./mappers";
import {
  approvalExpiresAt,
  canReview,
  canSupersede,
  displayStatus,
  validateComment,
  validateResponse,
} from "./rules";
import type { ActionResult, ResponseType, Role, Submission } from "./types";

type Actor = { id: number; role: Role };

function actor(db: SqlDatabase, userId: number): Actor | undefined {
  return db.prepare("SELECT id, role FROM users WHERE id = ?").get(userId) as Actor | undefined;
}

function siteOwnerId(db: SqlDatabase, siteId: number): number | undefined {
  const row = db.prepare("SELECT owner_user_id FROM sites WHERE id = ?").get(siteId) as
    | { owner_user_id: number }
    | undefined;
  return row?.owner_user_id;
}

function inScope(db: SqlDatabase, programId: number, siteId: number): boolean {
  const row = db
    .prepare("SELECT 1 AS ok FROM program_sites WHERE program_id = ? AND site_id = ?")
    .get(programId, siteId) as { ok: number } | undefined;
  return Boolean(row);
}

export function currentSubmission(db: SqlDatabase, programId: number, siteId: number): Submission | null {
  const row = db
    .prepare(
      `SELECT * FROM submissions
       WHERE program_id = ? AND site_id = ? AND status != 'superseded'
       ORDER BY submitted_at DESC, id DESC
       LIMIT 1`,
    )
    .get(programId, siteId) as SubmissionRow | undefined;
  return row ? mapSubmission(row) : null;
}

export function getSubmission(db: SqlDatabase, id: number): Submission | null {
  const row = db.prepare("SELECT * FROM submissions WHERE id = ?").get(id) as SubmissionRow | undefined;
  return row ? mapSubmission(row) : null;
}

export function submitResponse(
  db: SqlDatabase,
  input: {
    actorId: number;
    programId: number;
    siteId: number;
    type: ResponseType;
    justification: string;
    exceptionEndDate?: string | null;
    blocking?: boolean;
    now: Date;
  },
): ActionResult {
  const who = actor(db, input.actorId);
  if (!who) return { ok: false, error: "You need to sign in." };
  if (who.role !== "site_owner" || siteOwnerId(db, input.siteId) !== who.id) {
    return { ok: false, error: "Only the site owner can submit this response." };
  }
  if (!inScope(db, input.programId, input.siteId)) {
    return { ok: false, error: "This site is not in scope for the program." };
  }
  const invalid = validateResponse({
    type: input.type,
    justification: input.justification,
    exceptionEndDate: input.exceptionEndDate,
    now: input.now,
  });
  if (invalid) return { ok: false, error: invalid };

  applyClock(db, input.now);
  const current = currentSubmission(db, input.programId, input.siteId);
  const status = displayStatus(true, current, input.now);
  if (status === "pending" || status === "blocked") {
    return { ok: false, error: "A submission is already awaiting review." };
  }
  if (status === "approved") {
    return { ok: false, error: "This item is already approved." };
  }

  const blocking = input.type === "exception" && input.blocking ? 1 : 0;
  const info = db
    .prepare(
      `INSERT INTO submissions (
        program_id, site_id, type, justification, exception_end_date, blocking,
        submitted_by_user_id, submitted_at, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending')`,
    )
    .run(
      input.programId,
      input.siteId,
      input.type,
      input.justification.trim(),
      input.type === "exception" ? input.exceptionEndDate : null,
      blocking,
      who.id,
      toIso(input.now),
    );
  return { ok: true, id: Number(info.lastInsertRowid) };
}

export function decideSubmission(
  db: SqlDatabase,
  input: {
    actorId: number;
    submissionId: number;
    decision: "approved" | "rejected";
    comment: string;
    now: Date;
  },
): ActionResult {
  const who = actor(db, input.actorId);
  if (!who) return { ok: false, error: "You need to sign in." };
  if (!canReview(who.role)) {
    return { ok: false, error: "Only a lead or a reviewer can approve or reject." };
  }
  const commentError = validateComment(input.comment);
  if (commentError) return { ok: false, error: commentError };
  if (input.decision !== "approved" && input.decision !== "rejected") {
    return { ok: false, error: "Choose approve or reject." };
  }

  const submission = getSubmission(db, input.submissionId);
  if (!submission) return { ok: false, error: "That submission was not found." };
  if (submission.status !== "pending") {
    return { ok: false, error: "This submission is not awaiting review." };
  }

  const expiresAt = input.decision === "approved" ? toIso(approvalExpiresAt(input.now)) : null;
  db.prepare(
    `UPDATE submissions
     SET status = ?, decision_by_user_id = ?, decision_comment = ?, decision_at = ?, expires_at = ?
     WHERE id = ? AND status = 'pending'`,
  ).run(input.decision, who.id, input.comment.trim(), toIso(input.now), expiresAt, submission.id);
  return { ok: true, id: submission.id };
}

export function supersedeBlockingException(
  db: SqlDatabase,
  input: {
    actorId: number;
    submissionId: number;
    justification: string;
    now: Date;
  },
): ActionResult {
  const who = actor(db, input.actorId);
  if (!who) return { ok: false, error: "You need to sign in." };
  if (!canSupersede(who.role)) {
    return { ok: false, error: "Only a site owner, privacy contact, or lead can supersede a blocking exception." };
  }
  const justificationError = validateResponse({
    type: "attestation",
    justification: input.justification,
    now: input.now,
  });
  if (justificationError) return { ok: false, error: justificationError };

  const submission = getSubmission(db, input.submissionId);
  if (!submission || submission.status !== "pending" || submission.type !== "exception" || !submission.blocking) {
    return { ok: false, error: "Only a pending blocking exception can be superseded." };
  }
  if (who.role === "site_owner" && siteOwnerId(db, submission.siteId) !== who.id) {
    return { ok: false, error: "Only the site owner can submit this response." };
  }

  const create = db.prepare(
    `INSERT INTO submissions (
      program_id, site_id, type, justification, exception_end_date, blocking,
      submitted_by_user_id, submitted_at, status
    ) VALUES (?, ?, 'attestation', ?, NULL, 0, ?, ?, 'pending')`,
  );
  const mark = db.prepare(
    `UPDATE submissions
     SET status = 'superseded', superseded_by_submission_id = ?, superseded_by_user_id = ?, superseded_at = ?
     WHERE id = ? AND status = 'pending'`,
  );

  const run = db.transaction(() => {
    const info = create.run(
      submission.programId,
      submission.siteId,
      input.justification.trim(),
      who.id,
      toIso(input.now),
    );
    const newId = Number(info.lastInsertRowid);
    const updated = mark.run(newId, who.id, toIso(input.now), submission.id);
    if (updated.changes !== 1) throw new Error("The exception was already resolved.");
    return newId;
  });

  try {
    return { ok: true, id: run() };
  } catch (error) {
    const message = error instanceof Error ? error.message : "The exception could not be superseded.";
    return { ok: false, error: message };
  }
}
