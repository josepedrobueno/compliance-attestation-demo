const FLOW = [
  { title: "People", detail: "Entra ID sign-in and roles" },
  { title: "Attestation portal", detail: "Same workflow as this demo" },
  { title: "Reminders and approvals", detail: "Logic Apps or Functions" },
];

const SUPPORT = [
  { title: "No stored passwords", detail: "Managed Identity and Key Vault" },
  { title: "Optional AI help", detail: "Azure OpenAI or Foundry" },
  { title: "What happened", detail: "Monitor and Application Insights" },
];

export function EnterpriseDiagram() {
  return (
    <figure className="enterprise-diagram">
      <ol className="enterprise-flow">
        {FLOW.map((step) => (
          <li key={step.title}>
            <strong>{step.title}</strong>
            <span>{step.detail}</span>
          </li>
        ))}
      </ol>
      <ul className="enterprise-support">
        {SUPPORT.map((step) => (
          <li key={step.title}>
            <strong>{step.title}</strong>
            <span>{step.detail}</span>
          </li>
        ))}
      </ul>
      <p className="enterprise-store">
        <strong>Persistent record and audit trail</strong>
        <span>Azure SQL or Postgres. Submissions, decisions, and expiry stay on file.</span>
      </p>
      <figcaption>
        Generic Azure reference for this attestation workflow. Governance sits around the picture: retention, access
        reviews, and a human approval gate. Fictional Northbridge Retail only.
      </figcaption>
    </figure>
  );
}
