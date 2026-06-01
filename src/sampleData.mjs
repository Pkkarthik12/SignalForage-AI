export const sampleScenarios = [
  {
    id: "founder-launch",
    name: "Founder launch brief",
    text: `Beta customers love the automated onboarding checklist, but several teams say setup still takes too long. Security reviewers keep asking for SOC 2 evidence, SSO, audit logs, and clearer data retention language. Two enterprise prospects said they will not move forward until Salesforce and HubSpot syncs are reliable. Support is seeing repeated confusion around workspace roles, especially for invited collaborators. The strongest positive signal is that managers say the weekly launch report saves three hours every Friday. Sales wants a confident launch date, but engineering is worried about slow dashboard loading when accounts have more than 10,000 records.`
  },
  {
    id: "incident-recovery",
    name: "Incident recovery",
    text: `A regional outage caused delayed notifications for premium customers. Support tickets mentioned missing alerts, unclear status updates, and anxiety about whether automations had failed. The core workflow recovered quickly, but the status page lagged behind the real incident timeline. Several customers asked for exportable audit trails and admin-level alert controls. Product usage has not dropped, but expansion conversations paused until the reliability review is complete. The team believes queue monitoring, customer-facing incident notes, and a stronger retry system would reduce future risk.`
  },
  {
    id: "market-expansion",
    name: "Market expansion",
    text: `The healthcare pilot group wants HIPAA-ready workflows, granular permissions, and a way to redact patient identifiers from generated summaries. Clinicians like the note synthesis experience because it reduces manual documentation, but administrators need reporting that maps to existing compliance reviews. Procurement asked for implementation pricing, EHR integration timing, and proof that response latency stays low during peak clinic hours. Competitors have stronger compliance language, but users prefer our interface and faster setup.`
  }
];

export const defaultScenarioId = "founder-launch";
