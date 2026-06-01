# SignalForge AI Architecture

## Overview

SignalForge AI is designed as a static, dependency-light product intelligence application.

```text
Browser UI
  ├── Input studio
  ├── Results dashboard
  ├── Canvas charts
  └── JSON export
Local inference engine
  ├── Text normalization
  ├── Signal extraction
  ├── Theme scoring
  ├── Risk synthesis
  ├── Opportunity ranking
  └── Roadmap generation
```

## Core modules

- `src/app.mjs` owns DOM rendering, state transitions, chart drawing, and export behavior.
- `src/analysis.mjs` owns deterministic product-signal analysis.
- `src/sampleData.mjs` provides realistic seed scenarios for demos.
- `server.mjs` serves the static app with safe MIME types.

## Analysis pipeline

1. Normalize text into sentences and tokens.
2. Match domain dictionaries across product, revenue, trust, support, integration, performance, and adoption.
3. Score themes using keyword frequency, severity hints, market pressure, and model strictness.
4. Detect risk patterns, then assign probability, impact, owner, and mitigation.
5. Rank opportunities based on evidence density, urgency, confidence, and strategic leverage.
6. Generate a roadmap with Now, Next, and Later horizons.

## Why local inference

The product is designed to be useful immediately after cloning. Local inference also makes the scoring transparent, fast, and private. A hosted model can be added later as an optional adapter without changing the UI contract.
