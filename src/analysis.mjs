// SignalForge AI — src/analysis.mjs
// Deterministic product-signal analysis engine.

const severityTerms = [
  "critical", "blocker", "blocked", "broken", "outage", "urgent", "failed",
  "failure", "risk", "delay", "concern", "problem", "issue", "bug", "slow",
  "confused", "confusion", "missing", "gap", "friction", "complaint"
];

const positiveTerms = [
  "love", "great", "excellent", "fast", "easy", "save", "saving", "reliable",
  "prefer", "positive", "strong", "clear", "happy", "works", "smooth",
  "efficient", "helpful", "delight", "best", "better"
];

const themeDefinitions = [
  {
    id: "product-quality",
    label: "Product Quality",
    owner: "Engineering",
    terms: ["bug", "slow", "broken", "performance", "loading", "latency", "crash", "error", "timeout", "lag"]
  },
  {
    id: "security-compliance",
    label: "Security & Compliance",
    owner: "Security",
    terms: ["soc 2", "sso", "audit", "hipaa", "gdpr", "compliance", "security", "permission", "retention", "encrypt"]
  },
  {
    id: "revenue-growth",
    label: "Revenue & Growth",
    owner: "Sales",
    terms: ["revenue", "pricing", "enterprise", "deal", "contract", "prospect", "upsell", "expansion", "close", "quota"]
  },
  {
    id: "customer-trust",
    label: "Customer Trust",
    owner: "Customer Success",
    terms: ["trust", "reliable", "uptime", "outage", "incident", "status", "alert", "notification", "support ticket"]
  },
  {
    id: "integrations",
    label: "Integrations",
    owner: "Platform",
    terms: ["salesforce", "hubspot", "slack", "jira", "linear", "github", "integration", "sync", "api", "webhook", "ehr"]
  },
  {
    id: "onboarding-adoption",
    label: "Onboarding & Adoption",
    owner: "Product",
    terms: ["onboarding", "setup", "checklist", "invite", "role", "workspace", "collaborator", "activation", "walkthrough"]
  },
  {
    id: "market-positioning",
    label: "Market Positioning",
    owner: "Marketing",
    terms: ["competitor", "market", "positioning", "differentiat", "brand", "messaging", "win rate", "churn", "alternative"]
  }
];

const opportunityCopy = {
  "product-quality":      { title: "Harden core performance",          action: "Profile and fix top three latency regressions before launch." },
  "security-compliance":  { title: "Accelerate compliance program",     action: "Ship SOC 2 readiness kit and SSO to unblock enterprise pipeline." },
  "revenue-growth":       { title: "Accelerate enterprise pipeline",    action: "Close two stalled enterprise deals with a dedicated success sprint." },
  "customer-trust":       { title: "Strengthen reliability posture",    action: "Publish runbook and launch proactive incident comms channel." },
  "integrations":         { title: "Unlock integration-led growth",     action: "Stabilize top two integrations and publish a connector roadmap." },
  "onboarding-adoption":  { title: "Compress time-to-value",            action: "Redesign onboarding flow to cut median setup time by 40%." },
  "market-positioning":   { title: "Sharpen competitive messaging",     action: "Publish comparison page and arm sales with new battlecards." }
};

const riskDefinitions = [
  {
    id: "security-blocker",
    title: "Security gaps may block enterprise deals",
    owner: "Security",
    patterns: ["soc 2", "sso", "audit log", "hipaa", "compliance", "security review"],
    severity: "Critical",
    mitigation: "Prioritize SOC 2 Type I report and SSO rollout in the next sprint."
  },
  {
    id: "integration-reliability",
    title: "Unreliable integrations stall expansion revenue",
    owner: "Platform",
    patterns: ["integration", "sync", "salesforce", "hubspot", "ehr", "api"],
    severity: "High",
    mitigation: "Run end-to-end integration regression suite weekly and publish reliability SLA."
  },
  {
    id: "performance-scalability",
    title: "Performance degrades at scale, risking churn",
    owner: "Engineering",
    patterns: ["slow", "loading", "latency", "performance", "10,000", "scale"],
    severity: "High",
    mitigation: "Benchmark at 10× current record count; optimize before general availability."
  },
  {
    id: "onboarding-friction",
    title: "Onboarding friction limits activation rate",
    owner: "Product",
    patterns: ["setup", "onboarding", "role", "confused", "confusion", "collaborator"],
    severity: "Watch",
    mitigation: "Instrument setup funnel and A/B test a guided checklist against current flow."
  },
  {
    id: "incident-trust",
    title: "Past incidents may have eroded buyer confidence",
    owner: "Customer Success",
    patterns: ["outage", "incident", "downtime", "alert", "notification", "reliability"],
    severity: "High",
    mitigation: "Publish post-mortem, implement proactive status page, and offer SLA credits."
  }
];

function normalizeText(input) {
  return String(input || "").replace(/\s+/g, " ").trim();
}

function splitSentences(text) {
  return text
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 8);
}

function tokenize(text) {
  return text.toLowerCase().split(/\W+/).filter((t) => t.length > 2);
}

function countTerms(text, terms) {
  return terms.reduce((count, term) => count + (text.includes(term.toLowerCase()) ? 1 : 0), 0);
}

function sentenceHasTerms(sentence, terms) {
  const lower = sentence.toLowerCase();
  return terms.some((term) => lower.includes(term.toLowerCase()));
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function round(value) {
  return Math.round(value);
}

function hashString(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (Math.imul(31, hash) + str.charCodeAt(i)) | 0;
  }
  return Math.abs(hash).toString(16).padStart(8, "0").slice(0, 8);
}

function buildThemeScores(text, sentences, options) {
  const lower = text.toLowerCase();

  return themeDefinitions.map((theme) => {
    const termHits = countTerms(lower, theme.terms);
    const severityHits = sentences.filter(
      (s) => sentenceHasTerms(s, theme.terms) && sentenceHasTerms(s, severityTerms)
    ).length;
    const positiveHitCount = sentences.filter(
      (s) => sentenceHasTerms(s, theme.terms) && sentenceHasTerms(s, positiveTerms)
    ).length;
    const evidence = sentences.filter((s) => sentenceHasTerms(s, theme.terms)).slice(0, 3);

    const baseScore = termHits * 10 + severityHits * 8 + positiveHitCount * 5;
    const pressureBoost = options.marketPressure * 0.06;
    const strictnessPenalty = options.modelStrictness * 0.04;
    const score = clamp(round(baseScore + pressureBoost - strictnessPenalty), 0, 100);

    return { ...theme, score, termHits, severityHits, positiveHits: positiveHitCount, evidence };
  }).sort((a, b) => b.score - a.score);
}

const themeMap = new Map(themeDefinitions.map((t, i) => [t.id, 40 + i * 4]));

function buildRisks(text, options, scoredThemes) {
  const lower = text.toLowerCase();

  const detectedRisks = riskDefinitions
    .map((risk) => {
      const hits = countTerms(lower, risk.patterns);
      if (hits === 0) return null;

      const matchingTheme = scoredThemes.find((t) =>
        risk.patterns.some((p) => t.terms && t.terms.some((tt) => tt.includes(p) || p.includes(tt)))
      );
      const themeBoost = matchingTheme ? matchingTheme.score * 0.2 : 0;
      const toleranceMod = (100 - options.riskTolerance) * 0.12;
      const score = clamp(round(hits * 14 + themeBoost + toleranceMod), 18, 94);
      const probability = clamp(round(28 + hits * 9 + toleranceMod * 0.5), 12, 88);
      const impact = clamp(round(38 + score * 0.42), 22, 92);

      return { ...risk, score, probability, impact, evidenceCount: hits, patterns: risk.patterns };
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score);

  if (detectedRisks.length > 0) return detectedRisks.slice(0, 5);

  const fallbackTheme = scoredThemes.find((theme) => theme.score > 0) || scoredThemes[0];
  const fallbackScore = clamp(round((themeMap.get(fallbackTheme.id) || 36) * 0.72), 22, 58);

  return [
    {
      id: "signal-thinness",
      title: "Signal base may be too thin for a major launch decision",
      owner: fallbackTheme.owner,
      score: fallbackScore,
      probability: clamp(round(30 + fallbackScore * 0.45), 15, 70),
      impact: clamp(round(34 + fallbackScore * 0.5), 20, 78),
      severity: "Watch",
      evidenceCount: 0,
      mitigation: "Collect five more buyer or user examples before locking launch commitments."
    }
  ];
}

function buildOpportunities(scoredThemes, sentences, options) {
  return scoredThemes
    .filter((theme) => theme.score > 0)
    .slice(0, 5)
    .map((theme, index) => {
      const copy = opportunityCopy[theme.id];
      const urgencyBoost = options.marketPressure * 0.18 + theme.severityHits * 4;
      const confidencePenalty = Math.max(0, 18 - theme.evidence.length * 4);
      const score = clamp(round(theme.score + urgencyBoost - confidencePenalty - index * 2), 12, 98);

      return {
        id: `opp-${theme.id}`,
        title: copy.title,
        action: copy.action,
        owner: theme.owner,
        score,
        theme: theme.label,
        evidence: theme.evidence[0] || sentences[index % Math.max(sentences.length, 1)] || "No source sentence detected."
      };
    });
}

function buildRoadmap(opportunities, risks, readiness) {
  const now = opportunities.slice(0, 2).map((opportunity) => ({
    horizon: "Now",
    title: opportunity.title,
    owner: opportunity.owner,
    effort: opportunity.score > 72 ? "M" : "S",
    impact: opportunity.score > 72 ? "High" : "Medium"
  }));

  const riskItems = risks.slice(0, 2).map((risk) => ({
    horizon: readiness < 68 ? "Now" : "Next",
    title: risk.title,
    owner: risk.owner,
    effort: risk.score > 72 ? "L" : "M",
    impact: risk.severity
  }));

  const later = opportunities.slice(2, 5).map((opportunity) => ({
    horizon: "Later",
    title: opportunity.action,
    owner: opportunity.owner,
    effort: "M",
    impact: opportunity.score > 65 ? "High" : "Medium"
  }));

  return [...now, ...riskItems, ...later].slice(0, 7);
}

function buildEvidenceLedger(scoredThemes, risks, sentences) {
  const themeEvidence = scoredThemes
    .filter((theme) => theme.evidence.length > 0)
    .slice(0, 5)
    .map((theme) => ({
      type: "Theme",
      label: theme.label,
      strength: theme.score,
      excerpt: theme.evidence[0]
    }));

  const riskEvidence = risks
    .filter((risk) => risk.evidenceCount > 0)
    .slice(0, 3)
    .map((risk) => ({
      type: "Risk",
      label: risk.title,
      strength: risk.score,
      excerpt: sentences.find((sentence) => sentenceHasTerms(sentence, risk.patterns)) || risk.mitigation
    }));

  return [...themeEvidence, ...riskEvidence]
    .sort((left, right) => right.strength - left.strength)
    .slice(0, 7);
}

function buildBrief({ readiness, confidence, scoredThemes, opportunities, risks, sentiment }) {
  const topTheme = scoredThemes.find((theme) => theme.score > 0) || scoredThemes[0];
  const topOpportunity = opportunities[0];
  const topRisk = risks[0];
  const launchTone =
    readiness >= 78 ? "launch posture is strong" :
    readiness >= 62 ? "launch posture is promising but gated" :
    "launch posture needs focused hardening";
  const sentimentTone =
    sentiment >= 18 ? "customer energy is clearly positive" :
    sentiment <= -18 ? "customer energy is strained" :
    "customer energy is mixed";

  return [
    `Readiness is ${readiness}/100, so the ${launchTone}.`,
    `The strongest signal is ${topTheme.label.toLowerCase()}, with ${sentimentTone} and ${confidence}% model confidence.`,
    topOpportunity ? `Best move: ${topOpportunity.action}` : "Best move: collect more concrete buyer and user evidence.",
    topRisk ? `Main risk: ${topRisk.title.toLowerCase()}.` : "Main risk: current evidence is too thin for a confident launch decision."
  ];
}

export function analyzeLaunchSignals(input, options = {}) {
  const text = normalizeText(input);
  const sentences = splitSentences(text);
  const tokens = tokenize(text);
  const normalizedOptions = {
    marketPressure: clamp(Number(options.marketPressure ?? 68), 0, 100),
    modelStrictness: clamp(Number(options.modelStrictness ?? 62), 0, 100),
    riskTolerance: clamp(Number(options.riskTolerance ?? 42), 0, 100),
    now: options.now
  };

  const workingText = text || "No launch notes supplied. The team needs more concrete customer, product, and risk evidence.";
  const workingSentences = sentences.length > 0 ? sentences : splitSentences(workingText);
  const scoredThemes = buildThemeScores(workingText, workingSentences, normalizedOptions);
  const risks = buildRisks(workingText, normalizedOptions, scoredThemes);
  const opportunities = buildOpportunities(scoredThemes, workingSentences, normalizedOptions);
  const negativeHits = countTerms(workingText.toLowerCase(), severityTerms);
  const positiveHits = countTerms(workingText.toLowerCase(), positiveTerms);
  const sentiment = clamp(round((positiveHits - negativeHits) * 8), -100, 100);
  const riskDrag = risks.reduce((total, risk) => total + risk.score, 0) / Math.max(risks.length, 1);
  const opportunityLift = opportunities.reduce((total, opportunity) => total + opportunity.score, 0) / Math.max(opportunities.length, 1);
  const readiness = clamp(
    round(58 + opportunityLift * 0.32 - riskDrag * 0.28 + sentiment * 0.12 - normalizedOptions.modelStrictness * 0.08 + normalizedOptions.riskTolerance * 0.07),
    12,
    96
  );
  const confidence = clamp(
    round(38 + Math.log(tokens.length + 1) * 9 + scoredThemes.filter((theme) => theme.score > 0).length * 3 - normalizedOptions.modelStrictness * 0.05),
    text ? 35 : 22,
    94
  );
  const roadmap = buildRoadmap(opportunities, risks, readiness);
  const evidenceLedger = buildEvidenceLedger(scoredThemes, risks, workingSentences);
  const brief = buildBrief({ readiness, confidence, scoredThemes, opportunities, risks, sentiment });

  return {
    id: `sf-${hashString(`${workingText}${JSON.stringify(normalizedOptions)}`)}`,
    createdAt: normalizedOptions.now || new Date().toISOString(),
    readiness,
    confidence,
    sentiment,
    themeScores: scoredThemes.map(({ id, label, owner, score, termHits, severityHits, positiveHits, evidence }) => ({
      id, label, owner, score, termHits, severityHits, positiveHits, evidence
    })),
    risks,
    opportunities,
    roadmap,
    evidenceLedger,
    brief
  };
}
