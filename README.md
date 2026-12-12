# Northbridge Retail — compliance self-attestation demo

A fictional, public, click-through demo of a compliance self-attestation portal. Northbridge Retail is not a real company. The sites, people, and programs are invented. The interface is in English.

The portal is a system of record for a short question: which sites are in scope for a program, who responded, who approved or rejected, and when that approval expires.

## Roles

Demo login is one button per role. There is no password.

| Role | Person | What they can do |
| --- | --- | --- |
| Site owner | Morgan Hale | Attest, request an exception, or request an exemption for the sites they own. |
| Lead | Riley Okonkwo | Approve or reject with a comment. Supersede a blocking exception by attesting. |
| Reviewer | Samira Patel | Approve or reject with a comment. Cannot supersede a blocking exception. |
| Privacy contact | Quinn Adler | Read submissions. Supersede a blocking exception by attesting. |

A site owner cannot approve or reject. Rules are enforced on the server.

## What is in the demo

Three programs, each with its own in-scope sites:

- **Privacy Notice** — the site shows what data is collected, why, and a contact route.
- **Cookie Consent** — the site records a choice before non-essential cookies are stored.
- **Accessibility** — labeled controls, visible focus, and text alternatives.

Twenty fictional sites sit in four departments: Retail, Marketing, Support, and Corporate. A site can be in scope for one program and outside another.

From an in-scope item the site owner submits one of three responses, with a justification:

- **Attest** — the obligation is met.
- **Exception** — a temporary deviation. An end date is required. It can be marked as blocking the site.
- **Exemption** — a waiver, still reviewed.

A lead or a reviewer approves or rejects. The comment is required. The record stores who decided, the decision, the comment, and when. An approval expires 365 days later. The status becomes **Expired**, the item no longer counts as compliant, and the owner can attest again.

A pending exception that blocks the site does not freeze it. The site owner, the privacy contact, or the lead can supersede it by attesting. The old request stays in the history with who superseded it and when. A reviewer cannot supersede.

The audit view lists every site and program with in-scope, status, who attested, who approved or rejected, when, and expiry. It shows a compliance score for each department (approved in-scope items over in-scope items, with the counts). Filters narrow the table. CSV export uses the same filters. Each site has a history.

A **Demo control** in the header advances the application clock so expiration can be shown without waiting a year. It is labeled as a demo control.

## Run it locally

Node.js 20 or newer.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and choose a role.

The SQLite database is created and seeded on first launch at `data/compliance.sqlite` (or `DATABASE_PATH` if that variable is set). Delete that file and restart to restore the fictional seed. `npm run seed` creates it without starting the server.

```bash
npm test
```

## Tests

`npm test` covers:

- seed data: four roles, three programs, 20 sites, four departments, different in-scope lists
- submission rules: justification required, exception end date required
- review permissions: comment required, site owner and privacy contact cannot decide, lead and reviewer can
- supersede permissions: site owner, privacy contact, and lead can; reviewer cannot; history keeps the old request
- expiration: 365 days, expired items are not compliant, an expired item can be attested again, the demo clock moves forward and back
- department score and CSV columns

## Preview on Vercel

This repository is not deployed. To open a **preview** later, without a production domain:

1. Import the GitHub repository in Vercel and deploy this branch as a Preview. Do not promote it to production.
2. Framework preset: Next.js. Install command `npm install`. Build command `npm run build`.
3. `better-sqlite3` compiles a native addon. The default Node.js build image provides a compiler toolchain.
4. Set `DATABASE_PATH=/tmp/compliance.sqlite`. Serverless instances can write to `/tmp` only. The app seeds that file the first time an instance uses it. The data is ephemeral and is not shared across instances. That is enough for a click-through preview and is not a durable deployment.
5. Do not attach a custom domain.

## How it was built

The in-app page **How it was built** explains the problem, the approach, and that the demo was made with AI coding agents from written issues, with tests and a human play-test before merge. It embeds a 60-second whiteboard explainer at `/media/how-it-was-built.mp4`, with a short chapter list under the player. The same page describes the Next.js App Router, the server-side role checks, the SQLite audit history, the demo clock, and the Vitest suite.

## Clean room

Built from scratch for this repository. Fictional data only. No employer names, internal tools, or private material.
