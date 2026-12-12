"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { signInAsRole, signOut as clearSession, requireUser } from "@/lib/auth";
import { getSimulatedNow, shiftDemoClock } from "@/lib/clock";
import { getDb } from "@/lib/db";
import { decideSubmission, submitResponse, supersedeBlockingException } from "@/lib/workflow";
import { RESPONSE_TYPES, type ResponseType } from "@/lib/types";

export type FormState = { error: string };

function safeReturn(value: FormDataEntryValue | null): string {
  const path = String(value ?? "/programs");
  if (!path.startsWith("/") || path.startsWith("//") || path.includes("\\") || path.includes("://")) return "/programs";
  return path;
}

export async function signIn(formData: FormData): Promise<void> {
  await signInAsRole(String(formData.get("role") ?? ""));
}

export async function signOut(): Promise<void> {
  await clearSession();
}

export async function shiftClock(formData: FormData): Promise<void> {
  await requireUser();
  const db = getDb();
  const raw = String(formData.get("days") ?? "");
  if (raw === "reset") shiftDemoClock(db, "reset");
  else {
    const days = Number(raw);
    if (!Number.isInteger(days) || days < 1 || days > 3650) redirect(safeReturn(formData.get("returnTo")));
    shiftDemoClock(db, days);
  }
  revalidatePath("/", "layout");
  redirect(safeReturn(formData.get("returnTo")));
}

export async function submitAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const db = getDb();
  const type = String(formData.get("type") ?? "");
  if (!RESPONSE_TYPES.includes(type as ResponseType)) return { error: "Choose attest, exception, or exemption." };
  const result = submitResponse(db, {
    actorId: user.id,
    programId: Number(formData.get("programId")),
    siteId: Number(formData.get("siteId")),
    type: type as ResponseType,
    justification: String(formData.get("justification") ?? ""),
    exceptionEndDate: String(formData.get("exceptionEndDate") ?? ""),
    blocking: formData.get("blocking") === "on",
    now: getSimulatedNow(db),
  });
  if (!result.ok) return { error: result.error };
  revalidatePath("/", "layout");
  redirect(safeReturn(formData.get("returnTo")));
}

export async function reviewAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const db = getDb();
  const decision = String(formData.get("decision") ?? "");
  if (decision !== "approved" && decision !== "rejected") return { error: "Choose approve or reject." };
  const result = decideSubmission(db, {
    actorId: user.id,
    submissionId: Number(formData.get("submissionId")),
    decision,
    comment: String(formData.get("comment") ?? ""),
    now: getSimulatedNow(db),
  });
  if (!result.ok) return { error: result.error };
  revalidatePath("/", "layout");
  redirect(safeReturn(formData.get("returnTo")));
}

export async function supersedeAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const db = getDb();
  const result = supersedeBlockingException(db, {
    actorId: user.id,
    submissionId: Number(formData.get("submissionId")),
    justification: String(formData.get("justification") ?? ""),
    now: getSimulatedNow(db),
  });
  if (!result.ok) return { error: result.error };
  revalidatePath("/", "layout");
  redirect(safeReturn(formData.get("returnTo")));
}
