import { describe, expect, it } from "vitest";
import { applyClock, shiftDemoClock } from "../lib/clock";
import { siteHistory } from "../lib/history";
import { displayStatus } from "../lib/rules";
import { currentSubmission, decideSubmission, submitResponse, supersedeBlockingException } from "../lib/workflow";
import { addDays } from "../lib/format";
import { fixture } from "./helpers";

function submitAttestation(fx = fixture(), justification = "The privacy notice is current and names a contact route.") {
  return submitResponse(fx.db, {
    actorId: fx.users.site_owner,
    programId: fx.programId,
    siteId: fx.retailSiteId,
    type: "attestation",
    justification,
    now: fx.now,
  });
}

describe("submission", () => {
  it("rejects an empty justification", () => {
    const fx = fixture();
    const result = submitAttestation(fx, "   ");
    expect(result).toEqual({ ok: false, error: "A justification is required." });
  });

  it("rejects an exception without an end date", () => {
    const fx = fixture();
    const result = submitResponse(fx.db, {
      actorId: fx.users.site_owner,
      programId: fx.programId,
      siteId: fx.retailSiteId,
      type: "exception",
      justification: "The new notice is scheduled with the next release.",
      now: fx.now,
    });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toBe("An exception needs an end date.");
  });

  it("stores an attestation, an exemption, and a pending review", () => {
    const fx = fixture();
    const attestation = submitAttestation(fx);
    expect(attestation.ok).toBe(true);
    const row = currentSubmission(fx.db, fx.programId, fx.retailSiteId);
    expect(row?.status).toBe("pending");
    expect(row?.type).toBe("attestation");
    expect(row?.submittedByUserId).toBe(fx.users.site_owner);
    expect(row?.submittedAt).toBe(fx.now.toISOString());

    const other = fixture();
    const exemption = submitResponse(other.db, {
      actorId: other.users.site_owner,
      programId: other.programId,
      siteId: other.retailSiteId,
      type: "exemption",
      justification: "This signed-in preview does not collect visitor data.",
      now: other.now,
    });
    expect(exemption.ok).toBe(true);
    expect(currentSubmission(other.db, other.programId, other.retailSiteId)?.type).toBe("exemption");
  });

  it("stores an exception when the end date is present", () => {
    const fx = fixture();
    const result = submitResponse(fx.db, {
      actorId: fx.users.site_owner,
      programId: fx.programId,
      siteId: fx.retailSiteId,
      type: "exception",
      justification: "Checkout still names the previous legal entity.",
      exceptionEndDate: "2026-08-01",
      blocking: true,
      now: fx.now,
    });
    expect(result.ok).toBe(true);
    const row = currentSubmission(fx.db, fx.programId, fx.retailSiteId);
    expect(row?.exceptionEndDate).toBe("2026-08-01");
    expect(row?.blocking).toBe(true);
    expect(displayStatus(true, row, fx.now)).toBe("blocked");
  });

  it("rejects a reviewer trying to submit a normal response", () => {
    const fx = fixture();
    const result = submitResponse(fx.db, {
      actorId: fx.users.reviewer,
      programId: fx.programId,
      siteId: fx.retailSiteId,
      type: "attestation",
      justification: "The reviewer should not file this.",
      now: fx.now,
    });
    expect(result.ok).toBe(false);
  });
});

describe("review", () => {
  it("rejects a decision without a comment", () => {
    const fx = fixture();
    const created = submitAttestation(fx);
    if (!created.ok || !created.id) throw new Error("setup failed");
    const result = decideSubmission(fx.db, {
      actorId: fx.users.reviewer,
      submissionId: created.id,
      decision: "approved",
      comment: " ",
      now: fx.now,
    });
    expect(result).toEqual({ ok: false, error: "A comment is required." });
    expect(currentSubmission(fx.db, fx.programId, fx.retailSiteId)?.status).toBe("pending");
  });

  it("rejects a site owner and a privacy contact", () => {
    const fx = fixture();
    const created = submitAttestation(fx);
    if (!created.ok || !created.id) throw new Error("setup failed");
    for (const actorId of [fx.users.site_owner, fx.users.privacy_contact]) {
      const result = decideSubmission(fx.db, {
        actorId,
        submissionId: created.id,
        decision: "approved",
        comment: "Looks fine.",
        now: fx.now,
      });
      expect(result.ok).toBe(false);
      if (!result.ok) expect(result.error).toMatch(/lead or a reviewer/);
    }
    expect(currentSubmission(fx.db, fx.programId, fx.retailSiteId)?.status).toBe("pending");
  });

  it("records an approval and a rejection", () => {
    const approved = fixture();
    const created = submitAttestation(approved);
    if (!created.ok || !created.id) throw new Error("setup failed");
    const decisionTime = addDays(approved.now, 1);
    const result = decideSubmission(approved.db, {
      actorId: approved.users.reviewer,
      submissionId: created.id,
      decision: "approved",
      comment: "Notice matches the current template.",
      now: decisionTime,
    });
    expect(result.ok).toBe(true);
    const row = currentSubmission(approved.db, approved.programId, approved.retailSiteId);
    expect(row?.status).toBe("approved");
    expect(row?.decisionByUserId).toBe(approved.users.reviewer);
    expect(row?.decisionComment).toBe("Notice matches the current template.");
    expect(row?.decisionAt).toBe(decisionTime.toISOString());
    expect(row?.expiresAt).toBe(addDays(decisionTime, 365).toISOString());

    const rejected = fixture();
    const pending = submitAttestation(rejected);
    if (!pending.ok || !pending.id) throw new Error("setup failed");
    const rejection = decideSubmission(rejected.db, {
      actorId: rejected.users.lead,
      submissionId: pending.id,
      decision: "rejected",
      comment: "The notice is missing a contact route.",
      now: rejected.now,
    });
    expect(rejection.ok).toBe(true);
    const rejectedRow = currentSubmission(rejected.db, rejected.programId, rejected.retailSiteId);
    expect(rejectedRow?.status).toBe("rejected");
    expect(rejectedRow?.decisionByUserId).toBe(rejected.users.lead);
    expect(rejectedRow?.expiresAt).toBeNull();
  });
});

describe("supersede", () => {
  function blocking(fx = fixture()) {
    const created = submitResponse(fx.db, {
      actorId: fx.users.site_owner,
      programId: fx.programId,
      siteId: fx.retailSiteId,
      type: "exception",
      justification: "Old legal entity name is still on the checkout page.",
      exceptionEndDate: "2026-09-01",
      blocking: true,
      now: fx.now,
    });
    if (!created.ok || !created.id) throw new Error("setup failed");
    return { fx, id: created.id };
  }

  it("lets the site owner, privacy contact, and lead supersede, and keeps the old request", () => {
    for (const role of ["site_owner", "privacy_contact", "lead"] as const) {
      const { fx, id } = blocking();
      const when = addDays(fx.now, 2);
      const result = supersedeBlockingException(fx.db, {
        actorId: fx.users[role],
        submissionId: id,
        justification: "The current notice is published, so this attestation replaces the exception.",
        now: when,
      });
      expect(result.ok).toBe(true);
      const current = currentSubmission(fx.db, fx.programId, fx.retailSiteId);
      expect(current?.type).toBe("attestation");
      expect(current?.status).toBe("pending");
      expect(current?.submittedByUserId).toBe(fx.users[role]);
      expect(displayStatus(true, current, when)).toBe("pending");

      const old = fx.db.prepare("SELECT * FROM submissions WHERE id = ?").get(id) as {
        status: string;
        superseded_by_user_id: number;
        superseded_at: string;
        superseded_by_submission_id: number;
      };
      expect(old.status).toBe("superseded");
      expect(old.superseded_by_user_id).toBe(fx.users[role]);
      expect(old.superseded_at).toBe(when.toISOString());
      expect(old.superseded_by_submission_id).toBe(current?.id);

      const history = siteHistory(fx.db, fx.retailSiteId, when);
      expect(history.some((event) => event.kind === "superseded" && event.actorName.length > 0)).toBe(true);
    }
  });

  it("does not let a reviewer supersede", () => {
    const { fx, id } = blocking();
    const result = supersedeBlockingException(fx.db, {
      actorId: fx.users.reviewer,
      submissionId: id,
      justification: "A reviewer should not replace this exception.",
      now: fx.now,
    });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toMatch(/cannot supersede|Only a site owner/);
    const row = currentSubmission(fx.db, fx.programId, fx.retailSiteId);
    expect(row?.id).toBe(id);
    expect(row?.status).toBe("pending");
  });
});

describe("expiration", () => {
  it("expires an approval after 365 days and allows a new attestation", () => {
    const fx = fixture();
    const created = submitAttestation(fx);
    if (!created.ok || !created.id) throw new Error("setup failed");
    decideSubmission(fx.db, {
      actorId: fx.users.lead,
      submissionId: created.id,
      decision: "approved",
      comment: "Approved for this cycle.",
      now: fx.now,
    });

    const before = addDays(fx.now, 364);
    applyClock(fx.db, before);
    expect(currentSubmission(fx.db, fx.programId, fx.retailSiteId)?.status).toBe("approved");

    const onExpiry = addDays(fx.now, 365);
    applyClock(fx.db, onExpiry);
    const expired = currentSubmission(fx.db, fx.programId, fx.retailSiteId);
    expect(expired?.status).toBe("expired");
    expect(displayStatus(true, expired, onExpiry)).toBe("expired");

    const again = submitResponse(fx.db, {
      actorId: fx.users.site_owner,
      programId: fx.programId,
      siteId: fx.retailSiteId,
      type: "attestation",
      justification: "The notice was reviewed again after the approval expired.",
      now: onExpiry,
    });
    expect(again.ok).toBe(true);
    expect(currentSubmission(fx.db, fx.programId, fx.retailSiteId)?.status).toBe("pending");
  });

  it("follows the demo clock forward and back", () => {
    const fx = fixture();
    const created = submitAttestation(fx);
    if (!created.ok || !created.id) throw new Error("setup failed");
    decideSubmission(fx.db, {
      actorId: fx.users.reviewer,
      submissionId: created.id,
      decision: "approved",
      comment: "Approved for the demo clock.",
      now: fx.now,
    });

    shiftDemoClock(fx.db, 365, fx.now);
    expect(currentSubmission(fx.db, fx.programId, fx.retailSiteId)?.status).toBe("expired");
    shiftDemoClock(fx.db, "reset", fx.now);
    expect(currentSubmission(fx.db, fx.programId, fx.retailSiteId)?.status).toBe("approved");
  });
});
