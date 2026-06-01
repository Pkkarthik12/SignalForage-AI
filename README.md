# SignalForge AI

SignalForge AI is a browser-native launch intelligence cockpit. It turns messy product notes, customer feedback, incident logs, and sales objections into a scored launch brief, risk register, opportunity stack, and execution roadmap.

The app runs without an API key. Its local inference engine is deterministic, inspectable, and easy to replace with a hosted model later.

## Features

- Local AI-style analysis engine for classification, scoring, risk detection, and roadmap synthesis.
- Polished SaaS dashboard with sample scenarios, tuning controls, evidence trails, charts, and JSON export.
- Zero install dependencies for the default workflow.
- GitHub-ready docs, tests, license, and static server.

## Run locally

```bash
npm start
```

Open [http://127.0.0.1:4173](http://127.0.0.1:4173).

## Test

```bash
npm test
```

## Project structure

```text
.
├── assets/
│   └── signal-map.png
├── docs/
│   ├── architecture.md
│   └── product-spec.md
├── src/
│   ├── analysis.mjs
│   ├── app.mjs
│   └── sampleData.mjs
├── tests/
│   └── analysis.test.mjs
├── index.html
├── styles.css
├── server.mjs
└── package.json
```

## Deployment

This is a static app. You can deploy it with GitHub Pages, Netlify, Vercel, Cloudflare Pages, or any static host. For GitHub Pages, publish the repository root.

## Model extension path

`src/analysis.mjs` exposes `analyzeLaunchSignals(input, options)`. A hosted LLM adapter can call that same function for local pre-processing, then enrich or override generated sections server-side.
