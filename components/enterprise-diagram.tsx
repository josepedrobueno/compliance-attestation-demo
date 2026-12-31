const FLOW = [
  { title: "People", detail: "Site owners, leads, and reviewers" },
  { title: "Sign-in", detail: "Entra ID and roles" },
  { title: "Attestation portal", detail: "Same workflow as this demo" },
  { title: "Reminders and approvals", detail: "Logic Apps or Functions" },
  { title: "Record", detail: "Azure SQL or Postgres audit trail" },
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
        {FLOW.map((step, index) => (
          <li key={step.title}>
            <strong>{step.title}</strong>
            <span>{step.detail}</span>
            {index < FLOW.length - 1 ? (
              <span className="enterprise-arrow" aria-hidden="true">
                ↓
              </span>
            ) : null}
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
      <figcaption>
        Generic Azure reference for this attestation workflow. Governance sits around the picture: retention, access
        reviews, and a human approval gate. Fictional Northbridge Retail only.
      </figcaption>
    </figure>
  );
}
