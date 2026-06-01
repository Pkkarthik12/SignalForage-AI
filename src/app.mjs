// SignalForge AI — src/app.mjs
import { analyzeLaunchSignals } from "./analysis.mjs";
import { sampleScenarios, defaultScenarioId } from "./sampleData.mjs";

const palette = ["#0f8b8d", "#e67e22", "#8e44ad", "#2980b9", "#27ae60", "#c0392b", "#16a085"];

const selectors = {
  sampleSelect:    "#sampleSelect",
  signalInput:     "#signalInput",
  pressureRange:   "#pressureRange",
  pressureValue:   "#pressureValue",
  strictnessRange: "#strictnessRange",
  strictnessValue: "#strictnessValue",
  toleranceRange:  "#toleranceRange",
  toleranceValue:  "#toleranceValue",
  analyzeButton:   "#analyzeButton",
  exportButton:    "#exportButton",
  readinessScore:  "#readinessScore",
  confidenceScore: "#confidenceScore",
  sentimentScore:  "#sentimentScore",
  analysisId:      "#analysisId",
  briefList:       "#briefList",
  themeCanvas:     "#themeCanvas",
  themeLegend:     "#themeLegend",
  opportunityList: "#opportunityList",
  riskCanvas:      "#riskCanvas",
  riskList:        "#riskList",
  roadmapList:     "#roadmapList",
  evidenceList:    "#evidenceList",
  tabButtons:      "[role='tab']",
  tabPanels:       "[data-panel]"
};

const state = { analysis: null };

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => Array.from(document.querySelectorAll(selector));

function init() {
  populateSampleSelect();
  bindControls();
  const firstScenario = sampleScenarios.find((s) => s.id === defaultScenarioId) || sampleScenarios[0];
  if (firstScenario) $(selectors.signalInput).value = firstScenario.text;
  runAnalysis();
}

function populateSampleSelect() {
  const select = $(selectors.sampleSelect);
  sampleScenarios.forEach((scenario) => {
    const option = document.createElement("option");
    option.value = scenario.id;
    option.textContent = scenario.name;
    if (scenario.id === defaultScenarioId) option.selected = true;
    select.append(option);
  });
}

function bindControls() {
  $(selectors.sampleSelect).addEventListener("change", (event) => {
    const scenario = sampleScenarios.find((s) => s.id === event.target.value);
    if (scenario) $(selectors.signalInput).value = scenario.text;
    runAnalysis();
  });

  $(selectors.analyzeButton).addEventListener("click", runAnalysis);
  $(selectors.exportButton).addEventListener("click", exportCurrentAnalysis);

  [
    [selectors.pressureRange, selectors.pressureValue],
    [selectors.strictnessRange, selectors.strictnessValue],
    [selectors.toleranceRange, selectors.toleranceValue]
  ].forEach(([rangeSelector, valueSelector]) => {
    $(rangeSelector).addEventListener("input", (event) => {
      $(valueSelector).textContent = event.target.value;
    });
  });

  $$(selectors.tabButtons).forEach((button) => {
    button.addEventListener("click", () => activateTab(button.dataset.tab));
  });
}

function runAnalysis() {
  const input = $(selectors.signalInput).value;
  const options = {
    marketPressure: Number($(selectors.pressureRange).value),
    modelStrictness: Number($(selectors.strictnessRange).value),
    riskTolerance: Number($(selectors.toleranceRange).value)
  };

  const analysis = analyzeLaunchSignals(input, options);
  state.analysis = analysis;
  renderAnalysis(analysis);
}

function renderAnalysis(analysis) {
  $(selectors.readinessScore).textContent = analysis.readiness;
  $(selectors.confidenceScore).textContent = `${analysis.confidence}%`;
  $(selectors.sentimentScore).textContent = analysis.sentiment > 0 ? `+${analysis.sentiment}` : String(analysis.sentiment);
  $(selectors.analysisId).textContent = analysis.id;

  renderBrief(analysis.brief);
  drawThemeCanvas(analysis.themeScores);
  renderThemeLegend(analysis.themeScores);
  renderOpportunities(analysis.opportunities);
  renderRisks(analysis.risks);
  drawRiskCanvas(analysis.risks);
  renderRoadmap(analysis.roadmap);
  renderEvidence(analysis.evidenceLedger);
}

function renderBrief(brief) {
  $(selectors.briefList).innerHTML = brief
    .map((line) => `<li>${escapeHtml(line)}</li>`)
    .join("");
}

function renderThemeLegend(themeScores) {
  $(selectors.themeLegend).innerHTML = themeScores
    .slice(0, 7)
    .map((theme, index) => `
      <li>
        <span class="legend-dot" style="background:${palette[index % palette.length]}"></span>
        ${escapeHtml(theme.label)} <em>(${theme.score})</em>
      </li>`)
    .join("");
}

function renderOpportunities(opportunities) {
  $(selectors.opportunityList).innerHTML = opportunities.length === 0
    ? `<p style="color:var(--color-muted);font-size:13px">No strong opportunities detected. Add more context.</p>`
    : opportunities.map((opp) => `
        <div class="result-card">
          <div class="result-card-header">
            <span class="result-card-title">${escapeHtml(opp.title)}</span>
            <span class="score-badge">${opp.score}</span>
          </div>
          <div class="result-card-meta">Owner: ${escapeHtml(opp.owner)} · Theme: ${escapeHtml(opp.theme)}</div>
          <div>${escapeHtml(opp.action)}</div>
          <blockquote class="result-card-excerpt">${escapeHtml(opp.evidence)}</blockquote>
        </div>`).join("");
}

function renderRisks(risks) {
  $(selectors.riskList).innerHTML = risks.map((risk, index) => {
    const severityClass = risk.severity === "Critical" ? "risk-card--critical" :
                          risk.severity === "High" ? "risk-card--high" : "risk-card--watch";
    const severityColor = risk.severity === "Critical" ? "risk-severity--critical" :
                          risk.severity === "High" ? "risk-severity--high" : "risk-severity--watch";
    return `
      <div class="risk-card ${severityClass}">
        <div class="risk-severity ${severityColor}">${index + 1}. ${escapeHtml(risk.severity)}</div>
        <div class="risk-title">${escapeHtml(risk.title)}</div>
        <div class="risk-mitigation">${escapeHtml(risk.mitigation)}</div>
      </div>`;
  }).join("");
}

function renderRoadmap(roadmap) {
  $(selectors.roadmapList).innerHTML = roadmap.map((item) => `
    <li class="roadmap-item">
      <span class="roadmap-horizon">${escapeHtml(item.horizon)}</span>
      <span class="roadmap-title">${escapeHtml(item.title)}</span>
      <span class="roadmap-effort">Effort: ${escapeHtml(item.effort)}</span>
      <span class="roadmap-impact">${escapeHtml(item.impact)}</span>
    </li>`).join("");
}

function renderEvidence(ledger) {
  $(selectors.evidenceList).innerHTML = ledger.map((item) => `
    <li class="evidence-item">
      <div class="evidence-type">${escapeHtml(item.type)} · strength ${item.strength}</div>
      <div class="evidence-label">${escapeHtml(item.label)}</div>
      <blockquote class="evidence-excerpt">${escapeHtml(item.excerpt)}</blockquote>
    </li>`).join("");
}

function drawThemeCanvas(themeScores) {
  const canvas = $(selectors.themeCanvas);
  const context = prepareCanvas(canvas);
  const { width, height } = canvas.getBoundingClientRect();
  const centerX = width / 2;
  const centerY = height / 2;
  const radius = Math.min(width, height) * 0.34;
  const data = themeScores.slice(0, 7);

  context.clearRect(0, 0, width, height);
  context.lineWidth = 1;
  context.strokeStyle = "rgba(19, 31, 36, 0.14)";

  for (let ring = 1; ring <= 4; ring += 1) {
    context.beginPath();
    context.arc(centerX, centerY, (radius / 4) * ring, 0, Math.PI * 2);
    context.stroke();
  }

  data.forEach((theme, index) => {
    const angle = (Math.PI * 2 * index) / data.length - Math.PI / 2;
    const endX = centerX + Math.cos(angle) * radius;
    const endY = centerY + Math.sin(angle) * radius;
    context.beginPath();
    context.moveTo(centerX, centerY);
    context.lineTo(endX, endY);
    context.stroke();
    context.fillStyle = "#24343a";
    context.font = "12px system-ui, sans-serif";
    context.textAlign = endX < centerX ? "right" : "left";
    context.fillText(theme.label.split(" ")[0], endX + (endX < centerX ? -8 : 8), endY + 4);
  });

  context.beginPath();
  data.forEach((theme, index) => {
    const angle = (Math.PI * 2 * index) / data.length - Math.PI / 2;
    const scaledRadius = radius * (theme.score / 100);
    const pointX = centerX + Math.cos(angle) * scaledRadius;
    const pointY = centerY + Math.sin(angle) * scaledRadius;
    if (index === 0) context.moveTo(pointX, pointY);
    else context.lineTo(pointX, pointY);
  });
  context.closePath();
  context.fillStyle = "rgba(15, 139, 141, 0.24)";
  context.strokeStyle = "#0f8b8d";
  context.lineWidth = 2;
  context.fill();
  context.stroke();

  data.forEach((theme, index) => {
    const angle = (Math.PI * 2 * index) / data.length - Math.PI / 2;
    const scaledRadius = radius * (theme.score / 100);
    context.beginPath();
    context.fillStyle = palette[index % palette.length];
    context.arc(centerX + Math.cos(angle) * scaledRadius, centerY + Math.sin(angle) * scaledRadius, 5, 0, Math.PI * 2);
    context.fill();
  });
}

function drawRiskCanvas(risks) {
  const canvas = $(selectors.riskCanvas);
  const context = prepareCanvas(canvas);
  const { width, height } = canvas.getBoundingClientRect();
  const padding = 34;

  context.clearRect(0, 0, width, height);
  context.strokeStyle = "rgba(19, 31, 36, 0.14)";
  context.lineWidth = 1;

  for (let step = 0; step <= 4; step += 1) {
    const x = padding + ((width - padding * 2) / 4) * step;
    const y = padding + ((height - padding * 2) / 4) * step;
    context.beginPath();
    context.moveTo(x, padding);
    context.lineTo(x, height - padding);
    context.moveTo(padding, y);
    context.lineTo(width - padding, y);
    context.stroke();
  }

  context.fillStyle = "#5b686c";
  context.font = "12px system-ui, sans-serif";
  context.fillText("Probability", width - 104, height - 12);
  context.save();
  context.translate(14, 112);
  context.rotate(-Math.PI / 2);
  context.fillText("Impact", 0, 0);
  context.restore();

  risks.forEach((risk, index) => {
    const x = padding + (risk.probability / 100) * (width - padding * 2);
    const y = height - padding - (risk.impact / 100) * (height - padding * 2);
    const bubble = 9 + risk.score / 13;
    context.beginPath();
    context.fillStyle = palette[(index + 1) % palette.length];
    context.globalAlpha = 0.86;
    context.arc(x, y, bubble, 0, Math.PI * 2);
    context.fill();
    context.globalAlpha = 1;
    context.fillStyle = "#24343a";
    context.font = "12px system-ui, sans-serif";
    context.fillText(`${index + 1}`, x - 4, y + 4);
  });
}

function prepareCanvas(canvas) {
  const ratio = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  canvas.width = Math.floor(rect.width * ratio);
  canvas.height = Math.floor(rect.height * ratio);
  const context = canvas.getContext("2d");
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  return context;
}

function activateTab(tabName) {
  $$(selectors.tabButtons).forEach((button) => {
    const active = button.dataset.tab === tabName;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-selected", String(active));
  });
  $$(selectors.tabPanels).forEach((panel) => {
    panel.hidden = panel.dataset.panel !== tabName;
  });
}

function exportCurrentAnalysis() {
  if (!state.analysis) return;
  const payload = JSON.stringify(state.analysis, null, 2);
  const blob = new Blob([payload], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${state.analysis.id}.json`;
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

window.addEventListener("resize", () => {
  if (state.analysis) {
    drawThemeCanvas(state.analysis.themeScores);
    drawRiskCanvas(state.analysis.risks);
  }
});

init();
