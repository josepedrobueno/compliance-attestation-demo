import { addDays, toIso } from "./format";
import { approvalExpiresAt } from "./rules";
import type { SqlDatabase } from "./db";
import type { Department, ResponseType, Role } from "./types";

export const SEED_VERSION = "1";

type SiteSeed = {
  slug: string;
  name: string;
  department: Department;
  city: string;
};

const SITES: SiteSeed[] = [
  { slug: "harbor-pine", name: "Harbor & Pine Flagship", department: "Retail", city: "Harbor City" },
  { slug: "lakeside-outlet", name: "Lakeside Outlet", department: "Retail", city: "Redcedar" },
  { slug: "midtown-market", name: "Midtown Market", department: "Retail", city: "Halston" },
  { slug: "cedar-plaza", name: "Cedar Plaza", department: "Retail", city: "Halston" },
  { slug: "riverside-galleria", name: "Riverside Galleria", department: "Retail", city: "Port Elowen" },
  { slug: "north-wharf", name: "North Wharf Store", department: "Retail", city: "Port Elowen" },
  { slug: "brand-hub", name: "Brand Campaign Hub", department: "Marketing", city: "Halston" },
  { slug: "lookbook", name: "Seasonal Lookbook", department: "Marketing", city: "Halston" },
  { slug: "email-studio", name: "Email Studio", department: "Marketing", city: "Halston" },
  { slug: "social-storefront", name: "Social Storefront", department: "Marketing", city: "Halston" },
  { slug: "loyalty-journal", name: "Loyalty Journal", department: "Marketing", city: "Halston" },
  { slug: "help-center", name: "Help Center", department: "Support", city: "Halston" },
  { slug: "returns-desk", name: "Returns Desk", department: "Support", city: "Redcedar" },
  { slug: "order-tracker", name: "Order Tracker", department: "Support", city: "Halston" },
  { slug: "chat-assist", name: "Chat Assist", department: "Support", city: "Halston" },
  { slug: "investor-briefing", name: "Investor Briefing", department: "Corporate", city: "Halston" },
  { slug: "careers-portal", name: "Careers Portal", department: "Corporate", city: "Halston" },
  { slug: "supplier-gateway", name: "Supplier Gateway", department: "Corporate", city: "Halston" },
  { slug: "ethics-line", name: "Ethics Line", department: "Corporate", city: "Halston" },
  { slug: "company-intranet", name: "Company Intranet", department: "Corporate", city: "Halston" },
];

const PROGRAMS = [
  {
    slug: "privacy-notice",
    name: "Privacy Notice",
    summary: "Customer-facing sites must show a current privacy notice.",
    obligation:
      "Each in-scope site displays a privacy notice that names the data collected, why it is collected, and a contact route for privacy questions.",
    sites: [
      "harbor-pine",
      "lakeside-outlet",
      "midtown-market",
      "cedar-plaza",
      "riverside-galleria",
      "north-wharf",
      "brand-hub",
      "loyalty-journal",
      "help-center",
      "returns-desk",
      "careers-portal",
    ],
  },
  {
    slug: "cookie-consent",
    name: "Cookie Consent",
    summary: "Sites that store non-essential cookies need a recorded choice.",
    obligation:
      "Each in-scope site asks for a choice before non-essential cookies are stored, and the visitor can change that choice later.",
    sites: [
      "harbor-pine",
      "midtown-market",
      "riverside-galleria",
      "brand-hub",
      "lookbook",
      "email-studio",
      "social-storefront",
      "loyalty-journal",
      "order-tracker",
    ],
  },
  {
    slug: "accessibility",
    name: "Accessibility",
    summary: "Public sites must meet the demo accessibility checklist.",
    obligation:
      "Each in-scope site meets the checklist: labeled controls, a visible focus style, and text alternatives for meaningful images.",
    sites: [
      "harbor-pine",
      "lakeside-outlet",
      "midtown-market",
      "cedar-plaza",
      "riverside-galleria",
      "north-wharf",
      "brand-hub",
      "lookbook",
      "social-storefront",
      "help-center",
      "returns-desk",
      "order-tracker",
      "chat-assist",
      "investor-briefing",
      "careers-portal",
    ],
  },
];

const USERS: { name: string; role: Role; title: string }[] = [
  { name: "Morgan Hale", role: "site_owner", title: "Site owner" },
  { name: "Riley Okonkwo", role: "lead", title: "Program lead" },
  { name: "Samira Patel", role: "reviewer", title: "Reviewer" },
  { name: "Quinn Adler", role: "privacy_contact", title: "Privacy contact" },
];

function idBy<T extends { id: number }>(rows: T[], key: (row: T) => string): Map<string, number> {
  return new Map(rows.map((row) => [key(row), row.id]));
}

export function resetAndSeed(db: SqlDatabase, now = new Date()): void {
  db.exec(`
    DELETE FROM submissions;
    DELETE FROM program_sites;
    DELETE FROM sites;
    DELETE FROM programs;
    DELETE FROM users;
    DELETE FROM app_settings;
  `);
  seed(db, now);
}

export function seed(db: SqlDatabase, now = new Date()): void {
  const insertUser = db.prepare("INSERT INTO users (name, role, title) VALUES (?, ?, ?)");
  for (const user of USERS) insertUser.run(user.name, user.role, user.title);

  const users = db.prepare("SELECT id, role FROM users").all() as { id: number; role: Role }[];
  const userId = new Map(users.map((user) => [user.role, user.id]));
  const ownerId = userId.get("site_owner");
  if (!ownerId) throw new Error("Seed failed: site owner missing");

  const insertSite = db.prepare(
    "INSERT INTO sites (slug, name, department, city, owner_user_id) VALUES (?, ?, ?, ?, ?)",
  );
  for (const site of SITES) insertSite.run(site.slug, site.name, site.department, site.city, ownerId);

  const sites = db.prepare("SELECT id, slug FROM sites").all() as { id: number; slug: string }[];
  const siteId = idBy(sites, (site) => site.slug);

  const insertProgram = db.prepare("INSERT INTO programs (slug, name, summary, obligation) VALUES (?, ?, ?, ?)");
  for (const program of PROGRAMS) insertProgram.run(program.slug, program.name, program.summary, program.obligation);

  const programs = db.prepare("SELECT id, slug FROM programs").all() as { id: number; slug: string }[];
  const programId = idBy(programs, (program) => program.slug);

  const insertScope = db.prepare("INSERT INTO program_sites (program_id, site_id) VALUES (?, ?)");
  for (const program of PROGRAMS) {
    const pid = programId.get(program.slug);
    if (!pid) throw new Error(`Missing program ${program.slug}`);
    for (const slug of program.sites) {
      const sid = siteId.get(slug);
      if (!sid) throw new Error(`Missing site ${slug}`);
      insertScope.run(pid, sid);
    }
  }

  db.prepare("INSERT INTO app_settings (key, value) VALUES ('seed_version', ?)").run(SEED_VERSION);
  db.prepare("INSERT INTO app_settings (key, value) VALUES ('clock_offset_days', '0')").run();

  const insert = db.prepare(`
    INSERT INTO submissions (
      program_id, site_id, type, justification, exception_end_date, blocking,
      submitted_by_user_id, submitted_at, status,
      decision_by_user_id, decision_comment, decision_at, expires_at,
      superseded_by_submission_id, superseded_by_user_id, superseded_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  function at(daysAgo: number): string {
    return toIso(addDays(now, -daysAgo));
  }

  function add(input: {
    site: string;
    program: string;
    type: ResponseType;
    justification: string;
    exceptionEndDate?: string | null;
    blocking?: boolean;
    by: Role;
    daysAgo: number;
    status?: "pending" | "approved" | "rejected" | "superseded" | "expired";
    decisionBy?: Role;
    decisionComment?: string;
    decisionDaysAgo?: number;
    supersededBySubmissionId?: number | null;
    supersededBy?: Role;
    supersededDaysAgo?: number;
  }): number {
    const status = input.status ?? (input.decisionBy ? "approved" : "pending");
    let decisionAt: string | null = null;
    let expiresAt: string | null = null;
    let decisionById: number | null = null;
    if (input.decisionBy && input.decisionDaysAgo !== undefined) {
      decisionAt = at(input.decisionDaysAgo);
      decisionById = userId.get(input.decisionBy) ?? null;
      if (status === "approved" || status === "expired") {
        expiresAt = toIso(approvalExpiresAt(new Date(decisionAt)));
      }
    }
    const info = insert.run(
      programId.get(input.program),
      siteId.get(input.site),
      input.type,
      input.justification,
      input.exceptionEndDate ?? null,
      input.blocking ? 1 : 0,
      userId.get(input.by),
      at(input.daysAgo),
      status,
      decisionById,
      input.decisionComment ?? null,
      decisionAt,
      expiresAt,
      input.supersededBySubmissionId ?? null,
      input.supersededBy ? userId.get(input.supersededBy) : null,
      input.supersededDaysAgo !== undefined ? at(input.supersededDaysAgo) : null,
    );
    return Number(info.lastInsertRowid);
  }

  const approved = (
    site: string,
    program: string,
    justification: string,
    comment: string,
    daysAgo = 2,
  ) =>
    add({
      site,
      program,
      type: "attestation",
      justification,
      by: "site_owner",
      daysAgo: daysAgo + 1,
      status: "approved",
      decisionBy: "reviewer",
      decisionComment: comment,
      decisionDaysAgo: daysAgo,
    });

  approved(
    "lakeside-outlet",
    "privacy-notice",
    "The privacy notice on Lakeside Outlet matches the current Northbridge template, including the contact route.",
    "Notice matches the current template.",
    1,
  );
  add({
    site: "midtown-market",
    program: "privacy-notice",
    type: "attestation",
    justification: "Midtown Market published the 2025 privacy notice.",
    by: "site_owner",
    daysAgo: 401,
    status: "approved",
    decisionBy: "lead",
    decisionComment: "Approved against the 2025 notice.",
    decisionDaysAgo: 400,
  });
  approved(
    "brand-hub",
    "privacy-notice",
    "Brand Campaign Hub links the privacy notice from the footer of every campaign page.",
    "Footer link is present on the sampled pages.",
  );
  approved(
    "help-center",
    "privacy-notice",
    "Help Center shows the privacy notice before the contact form.",
    "Notice sits above the contact form.",
  );
  approved(
    "careers-portal",
    "privacy-notice",
    "Careers Portal describes applicant data and the retention window.",
    "Applicant section matches the template.",
  );

  approved(
    "harbor-pine",
    "cookie-consent",
    "Harbor & Pine stores a cookie choice before analytics cookies run.",
    "Choice appears before the analytics tag.",
  );
  approved(
    "midtown-market",
    "cookie-consent",
    "Midtown Market shows the cookie panel on the first visit.",
    "Panel blocks non-essential tags until a choice is stored.",
  );
  approved(
    "riverside-galleria",
    "cookie-consent",
    "Riverside Galleria records accept and reject, and both can be changed from the footer.",
    "Reject path checked.",
  );
  add({
    site: "email-studio",
    program: "cookie-consent",
    type: "exception",
    justification: "Email Studio is migrating its preference center. Non-essential cookies stay off until the new center ships.",
    exceptionEndDate: addDays(now, 90).toISOString().slice(0, 10),
    blocking: false,
    by: "site_owner",
    daysAgo: 6,
    status: "approved",
    decisionBy: "lead",
    decisionComment: "Temporary exception accepted while cookies stay off.",
    decisionDaysAgo: 5,
  });
  approved(
    "loyalty-journal",
    "cookie-consent",
    "Loyalty Journal asks for a choice and stores it against the visitor.",
    "Choice control is on the first screen.",
  );

  approved(
    "harbor-pine",
    "accessibility",
    "Harbor & Pine controls have labels, focus is visible, and product images have alternatives.",
    "Checklist passed on the home page and a product page.",
  );
  approved(
    "lakeside-outlet",
    "accessibility",
    "Lakeside Outlet keyboard focus is visible on menus and the search field.",
    "Focus style checked.",
  );
  approved(
    "cedar-plaza",
    "accessibility",
    "Cedar Plaza images that convey price include a text alternative.",
    "Price images have alternatives.",
  );
  approved(
    "riverside-galleria",
    "accessibility",
    "Riverside Galleria form fields are labeled and errors are named in text.",
    "Form labels checked.",
  );
  approved(
    "north-wharf",
    "accessibility",
    "North Wharf menus can be used with a keyboard.",
    "Keyboard pass on the main menu.",
  );
  approved(
    "brand-hub",
    "accessibility",
    "Brand Campaign Hub campaign tiles have text alternatives.",
    "Tile text checked.",
  );
  approved(
    "social-storefront",
    "accessibility",
    "Social Storefront controls are named and focus is visible.",
    "Named controls and focus style.",
  );
  approved(
    "help-center",
    "accessibility",
    "Help Center search and article links are labeled.",
    "Search label is present.",
  );
  approved(
    "returns-desk",
    "accessibility",
    "Returns Desk fields have visible labels, not placeholder-only names.",
    "Labels sit outside the fields.",
  );
  approved(
    "order-tracker",
    "accessibility",
    "Order Tracker status text is available without relying on color alone.",
    "Status is written in words.",
  );
  approved(
    "investor-briefing",
    "accessibility",
    "Investor Briefing tables have headers and the PDF link names the file type.",
    "Table headers present.",
  );

  add({
    site: "harbor-pine",
    program: "privacy-notice",
    type: "exception",
    justification:
      "Checkout still names the previous legal entity. Replacement copy is written and waiting on a content publish. The site should stay blocked until this is resolved or superseded.",
    exceptionEndDate: addDays(now, 45).toISOString().slice(0, 10),
    blocking: true,
    by: "site_owner",
    daysAgo: 4,
    status: "pending",
  });
  add({
    site: "cedar-plaza",
    program: "privacy-notice",
    type: "attestation",
    justification: "Cedar Plaza published the privacy notice on the footer of the storefront this week.",
    by: "site_owner",
    daysAgo: 1,
    status: "pending",
  });
  add({
    site: "returns-desk",
    program: "privacy-notice",
    type: "exception",
    justification: "Returns Desk still links to last year's notice. The new page is scheduled with the next content release.",
    exceptionEndDate: addDays(now, 21).toISOString().slice(0, 10),
    blocking: false,
    by: "site_owner",
    daysAgo: 2,
    status: "pending",
  });
  add({
    site: "brand-hub",
    program: "cookie-consent",
    type: "exemption",
    justification: "Brand Campaign Hub is a signed-in staff preview. It does not set cookies on a public browser.",
    by: "site_owner",
    daysAgo: 3,
    status: "pending",
  });
  add({
    site: "lookbook",
    program: "cookie-consent",
    type: "exception",
    justification: "Seasonal Lookbook still loads a campaign cookie before the choice panel. A fix is in the next release.",
    exceptionEndDate: addDays(now, 30).toISOString().slice(0, 10),
    blocking: false,
    by: "site_owner",
    daysAgo: 2,
    status: "pending",
  });
  add({
    site: "midtown-market",
    program: "accessibility",
    type: "attestation",
    justification: "Midtown Market menus and search are labeled, and focus is visible against the green header.",
    by: "site_owner",
    daysAgo: 1,
    status: "pending",
  });
  add({
    site: "chat-assist",
    program: "accessibility",
    type: "attestation",
    justification: "Chat Assist names the message field and the send button, and focus stays visible in the widget.",
    by: "site_owner",
    daysAgo: 1,
    status: "pending",
  });

  add({
    site: "riverside-galleria",
    program: "privacy-notice",
    type: "attestation",
    justification: "Riverside Galleria shows a short privacy line in the footer.",
    by: "site_owner",
    daysAgo: 9,
    status: "rejected",
    decisionBy: "reviewer",
    decisionComment: "The notice is missing a contact route. Please add one and submit again.",
    decisionDaysAgo: 8,
  });
  add({
    site: "social-storefront",
    program: "cookie-consent",
    type: "attestation",
    justification: "Social Storefront shows a cookie banner.",
    by: "site_owner",
    daysAgo: 7,
    status: "rejected",
    decisionBy: "lead",
    decisionComment: "The banner has no reject path. A banner alone is not a recorded choice.",
    decisionDaysAgo: 6,
  });

  const oldExceptionId = add({
    site: "north-wharf",
    program: "privacy-notice",
    type: "exception",
    justification: "North Wharf was waiting on legal copy and asked to keep the old notice up for two weeks.",
    exceptionEndDate: addDays(now, -5).toISOString().slice(0, 10),
    blocking: true,
    by: "site_owner",
    daysAgo: 20,
    status: "superseded",
  });
  const replacementId = add({
    site: "north-wharf",
    program: "privacy-notice",
    type: "attestation",
    justification: "The current privacy notice is now on North Wharf. This attestation supersedes the blocking exception.",
    by: "lead",
    daysAgo: 18,
    status: "approved",
    decisionBy: "reviewer",
    decisionComment: "New notice confirmed. The earlier exception is no longer the open request.",
    decisionDaysAgo: 17,
  });
  db.prepare(
    `UPDATE submissions
     SET superseded_by_submission_id = ?, superseded_by_user_id = ?, superseded_at = ?
     WHERE id = ?`,
  ).run(replacementId, userId.get("lead"), at(18), oldExceptionId);
}
