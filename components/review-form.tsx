"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { reviewAction, type FormState } from "@/app/actions";

const initial: FormState = { error: "" };

function Buttons() {
  const { pending } = useFormStatus();
  return (
    <div className="actions">
      <button type="submit" name="decision" value="approved" disabled={pending}>
        {pending ? "Saving…" : "Approve"}
      </button>
      <button className="danger" type="submit" name="decision" value="rejected" disabled={pending}>
        Reject
      </button>
    </div>
  );
}

export function ReviewForm({ submissionId, returnTo }: { submissionId: number; returnTo: string }) {
  const [state, action] = useActionState(reviewAction, initial);
  return (
    <form className="stack" action={action}>
      <h2>Review</h2>
      <input type="hidden" name="submissionId" value={submissionId} />
      <input type="hidden" name="returnTo" value={returnTo} />
      <label>
        Comment
        <textarea name="comment" required placeholder="Say why you approve or reject. A comment is required." />
      </label>
      {state.error ? (
        <p className="form-error" role="alert">
          {state.error}
        </p>
      ) : null}
      <Buttons />
    </form>
  );
}
