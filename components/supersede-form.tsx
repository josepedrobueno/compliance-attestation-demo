"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { supersedeAction, type FormState } from "@/app/actions";

const initial: FormState = { error: "" };

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending}>
      {pending ? "Saving…" : "Supersede with an attestation"}
    </button>
  );
}

export function SupersedeForm({ submissionId, returnTo }: { submissionId: number; returnTo: string }) {
  const [state, action] = useActionState(supersedeAction, initial);
  return (
    <form className="stack" action={action}>
      <h2>Supersede this exception</h2>
      <p className="muted">The pending exception stays in the history, marked with your name and the time. The new attestation goes to review.</p>
      <input type="hidden" name="submissionId" value={submissionId} />
      <input type="hidden" name="returnTo" value={returnTo} />
      <label>
        Attestation
        <textarea name="justification" required placeholder="Say how the obligation is now met." />
      </label>
      {state.error ? (
        <p className="form-error" role="alert">
          {state.error}
        </p>
      ) : null}
      <div className="actions">
        <SubmitButton />
      </div>
    </form>
  );
}
