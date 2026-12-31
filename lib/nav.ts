import type { Role } from "./types";

export type NavLink = { href: string; label: string };

export const ENTERPRISE_HREF = "/enterprise";
export const ENTERPRISE_NAV_LABEL = "Enterprise";

export function portalLinks(role: Role): NavLink[] {
  return [
    { href: "/programs", label: "Programs" },
    ...(role === "site_owner" ? [{ href: "/work", label: "My sites" }] : []),
    { href: "/review", label: "Review" },
    { href: "/audit", label: "Audit" },
    { href: "/how-it-was-built", label: "How it was built" },
    { href: ENTERPRISE_HREF, label: ENTERPRISE_NAV_LABEL },
  ];
}
