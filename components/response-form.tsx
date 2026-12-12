"use client";

import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { submitAction, type FormState } from "@/app/actions";

const initial: FormState = { error: "" };

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending}>
      {pending ? "Saving…" : label}
    </button>
  );
}

export function ResponseForm({
  programId,
  siteId,
  returnTo,
  heading,
}: {
  programId: number;
  siteId: number;
  returnTo: string;
  heading: string;
}) {
  const [state, action] = useActionState(submitAction, initial);
  const [type, setType] = useState("attestation");

  return (
    <form className="stack" action={action}>
      <h2>{heading}</h2>
      <input type="hidden" name="programId" value={programId} />
      <input type="hidden" name="siteId" value={siteId} />
      <input type="hidden" name="returnTo" value={returnTo} />
      <fieldset className="choices">
        <legend className="muted">Response</legend>
        <label className="choice">
          <input type="radio" name="type" value="attestation" checked={type === "attestation"} onChange={() => setType("attestation")} />
          <span>
            <strong>Attest</strong>
            <small className="muted"> The site meets the obligation.</small>
          </span>
        </label>
        <label className="choice">
          <input type="radio" name="type" value="exception" checked={type === "exception"} onChange={() => setType("exception")} />
          <span>
            <strong>Exception</strong>
            <small className="muted"> A temporary deviation. An end date is required.</small>
          </span>
        </label>
        <label className="choice">
          <input type="radio" name="type" value="exemption" checked={type === "exemption"} onChange={() => setType("exemption")} />
          <span>
            <strong>Exemption</strong>
            <small className="muted"> A waiver. It is still reviewed.</small>
          </span>
        </label>
      </fieldset>
      <label>
        Justification
        <textarea name="justification" required placeholder="Write the reason for this response." />
      </label>
      {type === "exception" ? (
        <>
          <label>
            Exception end date
            <input type="date" name="exceptionEndDate" required />
          </label>
          <label className="check">
            <input type="checkbox" name="blocking" />
            <span>This exception blocks the site until it is resolved. A site owner, privacy contact, or lead can later supersede it by attesting.</span>
          </label>
        </>
      ) : null}
      {state.error ? (
        <p className="form-error" role="alert">
          {state.error}
        </p>
      ) : null}
      <div className="actions">
        <SubmitButton label="Submit for review" />
      </div>
    </form>
  );
}
