const STEPS = [
  {
    title: "Browser UI",
    detail: "Programs, owner responses, review, audit, and the demo clock.",
  },
  {
    title: "Next.js App Router",
    detail: "Server components and route handlers. Role checks and the state machine stay on the server.",
  },
  {
    title: "SQLite audit store",
    detail: "better-sqlite3. Submissions are appended. Supersede and expiry keep the earlier rows.",
  },
  {
    title: "Export and tests",
    detail: "Filter-aware CSV from the same query as the dashboard. Vitest covers the rules.",
  },
];

export function ArchitectureDiagram() {
  return (
    <figure className="architecture">
      <figcaption className="sr-only">
        Architecture: browser UI, then the Next.js App Router and server rules, then SQLite with an immutable audit history, then CSV export and the Vitest suite.
      </figcaption>
      <ol>
        {STEPS.map((step, index) => (
          <li key={step.title}>
            <span className="architecture-index">0{index + 1}</span>
            <strong>{step.title}</strong>
            <span>{step.detail}</span>
          </li>
        ))}
      </ol>
    </figure>
  );
}
