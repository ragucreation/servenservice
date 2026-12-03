const FRAMEWORK_MILESTONES: Record<string, string[]> = {
  BRSR: [
    "Double Materiality & Gap Diagnostic",
    "Scope 1–2 Energy & Water Control Matrix",
    "BRSR Core Pre-Assurance Dry Run",
    "Board & Statutory Disclosure Sign-off",
  ],
  CSRD: [
    "ESRS Double Materiality (IRO) Assessment",
    "Datapoint Mapping & Value-Chain Audit",
    "Limited Assurance Evidence Pack",
    "CSRD Management Report Sign-off",
  ],
  GRI: [
    "Stakeholder Engagement & Material Topics",
    "GRI Universal & Topic Disclosures",
    "Internal Data Verification",
    "Final Sustainability Report Publication",
  ],
  "ISO 14064": [
    "Organizational & Operational Boundaries",
    "Scope 1–3 Activity Data Collection",
    "GHG Inventory Calculation & Uncertainty Check",
    "Third-Party Verification Statement",
  ],
  "ESG Training": [
    "Training Needs & Curriculum Tailoring",
    "Leadership & Supervisor Cohort Delivery",
    "Practical Carbon Literacy Assessment",
    "Completion Certificates & Feedback Report",
  ],
};

export function getDefaultMilestones(framework: string): string[] {
  return (
    FRAMEWORK_MILESTONES[framework] ?? [
      "Kickoff & Baseline Diagnostic",
      "Data Collection & Control Setup",
      "Draft Review & Pre-Assurance",
      "Final Delivery Sign-off",
    ]
  );
}
