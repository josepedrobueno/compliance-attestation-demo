import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getDb } from "./db";
import { ROLE_LABEL } from "./labels";
import { userById, userByRole } from "./queries";
import type { Role, User } from "./types";

export const SESSION_COOKIE = "northbridge_demo_user";

export function homePath(role: Role): string {
  return role === "site_owner" ? "/work" : "/review";
}

export async function getCurrentUser(): Promise<User | null> {
  const jar = await cookies();
  const raw = jar.get(SESSION_COOKIE)?.value;
  const id = Number(raw);
  if (!Number.isInteger(id) || id <= 0) return null;
  return userById(getDb(), id);
}

export async function requireUser(): Promise<User> {
  const user = await getCurrentUser();
  if (!user) redirect("/");
  return user;
}

export async function signInAsRole(role: string): Promise<void> {
  const user = userByRole(getDb(), role);
  if (!user) redirect("/");
  const jar = await cookies();
  jar.set(SESSION_COOKIE, String(user.id), { httpOnly: true, sameSite: "lax", path: "/" });
  redirect(homePath(user.role));
}

export async function signOut(): Promise<void> {
  const jar = await cookies();
  jar.delete(SESSION_COOKIE);
  redirect("/");
}

export function roleLabel(user: User): string {
  return ROLE_LABEL[user.role];
}
