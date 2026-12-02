---
title: evalgate
year: 2026
role: Solo build
tags: [Python, Typer, Pydantic, LLM-as-judge, CI]
repo: https://github.com/Surge77/evalgate
---

**pytest for AI quality.** LLM apps break silently: a prompt tweak, a model swap or a retrieval
change, and the bot starts getting things wrong. evalgate turns quality into a number and puts
a regression gate on it, the same way tests gate normal code.

```
golden dataset ─▶ your app (python / http) ─▶ rule scorers + LLM judge
              ─▶ scorecard ─▶ SQLite history ─▶ gate vs baseline ─▶ CI exit 0/1
```

## Measured

- **92.2% judge–human agreement** over 90 hand labels (faithfulness 93.3%, correctness 83.3%,
  relevance 100%), clearing the 85% bar set before the run.
- 60 golden cases across 5 categories. The rule-check path runs offline in 1.3 s for $0.
- 187 tests with no network calls; scorers and the gate at 100% coverage.

## Design

- Targets are a Python callable or any HTTP endpoint, so it can grade an app it didn't build.
- The judge provider is pluggable: Anthropic, the Claude CLI, Gemini or Groq.
- `evalgate baseline promote` commits a known-good run; `evalgate gate` fails the build when
  quality drops below it.
